const fs = require('fs').promises;
const path = require('path');

// For Vercel, we'll use a simple in-memory storage for demo purposes
// In production, you should use a proper database
const userDataStore = new Map();

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { url, method } = req;
  console.log(`${method} ${url}`);

  // Parse the path and query from the URL
  const urlParts = new URL(url, `http://${req.headers.host}`);
  const pathname = urlParts.pathname;
  const query = Object.fromEntries(urlParts.searchParams);

  // Handle different API endpoints
  try {
    // User data endpoints
    if (pathname.startsWith('/api/users')) {
      return handleUserData(req, res, query);
    }
    
    // Resume processing endpoint
    if (pathname.startsWith('/api/process-resume')) {
      return handleResumeProcessing(req, res);
    }

    // Default response for unhandled routes
    return res.status(404).json({ error: 'Not found' });
  } catch (error) {
    console.error('API error:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
};

// Handler for user data operations
async function handleUserData(req, res, query) {
  const { path } = query;
  
  if (!path) {
    return res.status(400).json({ error: 'Path parameter is required' });
  }

  // GET requests - retrieve data
  if (req.method === 'GET') {
    try {
      // First check our in-memory store
      if (userDataStore.has(path)) {
        return res.status(200).json(userDataStore.get(path));
      }
      
      // Otherwise try to load from the static files
      const staticFilePath = `users/${path}`;
      
      // In development, we can read from the filesystem
      if (process.env.NODE_ENV === 'development') {
        try {
          const data = await fs.readFile(staticFilePath, 'utf8');
          const jsonData = JSON.parse(data);
          userDataStore.set(path, jsonData); // Cache it
          return res.status(200).json(jsonData);
        } catch (error) {
          // File might not exist or other error
          console.error(`Error reading ${staticFilePath}:`, error);
        }
      }
      
      // For demo/development fallbacks
      return provideFallbackData(res, path);
    } catch (error) {
      console.error('Error handling GET request:', error);
      return res.status(500).json({ error: 'Internal server error', message: error.message });
    }
  }
  
  // POST/PUT requests - save data
  if (req.method === 'POST' || req.method === 'PUT') {
    try {
      // Parse the request body
      const body = req.body;
      
      // Store in our in-memory data store
      userDataStore.set(path, body);
      
      // In development, we might also write to file
      if (process.env.NODE_ENV === 'development') {
        try {
          const dirPath = path.split('/').slice(0, -1).join('/');
          await fs.mkdir(`users/${dirPath}`, { recursive: true });
          await fs.writeFile(`users/${path}`, JSON.stringify(body, null, 2));
        } catch (writeError) {
          console.error(`Warning: Could not write to file system:`, writeError);
          // Continue even if file write fails
        }
      }
      
      return res.status(200).json({ 
        success: true, 
        message: 'Data saved successfully',
        path
      });
    } catch (error) {
      console.error('Error handling POST/PUT request:', error);
      return res.status(500).json({ error: 'Internal server error', message: error.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Handler for resume processing
async function handleResumeProcessing(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    // In a real app, this would process resume data
    // For demo purposes, we'll just return some mock data
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    return res.status(200).json({
      success: true,
      data: {
        personalInfo: {
          name: "Simon Johnson",
          title: "Frontend Developer",
          email: "simon.johnson@example.com",
          phone: "(555) 123-4567",
          location: "San Francisco, CA"
        },
        experiences: [
          {
            title: "Senior Frontend Developer",
            company: "TechCorp Inc.",
            location: "San Francisco, CA",
            startDate: "Jan 2020",
            endDate: "Present",
            description: "Lead frontend development for the company's main product."
          },
          {
            title: "Frontend Developer",
            company: "WebSolutions",
            location: "San Francisco, CA",
            startDate: "Mar 2017",
            endDate: "Dec 2019",
            description: "Developed and maintained multiple client websites using React."
          }
        ],
        education: [
          {
            degree: "Bachelor of Science in Computer Science",
            institution: "University of California, Berkeley",
            location: "Berkeley, CA",
            year: "2011 - 2015",
            description: "Graduated with honors."
          }
        ],
        skills: ["JavaScript", "React", "HTML", "CSS", "Node.js"]
      }
    });
  } catch (error) {
    console.error('Error processing resume:', error);
    return res.status(500).json({ error: 'Resume processing failed', message: error.message });
  }
}

// Provide fallback data for demo purposes
function provideFallbackData(res, path) {
  // Fallback for status ratings
  if (path.includes('progress/ratings.json') || path.includes('status_ratings/current.json')) {
    const data = {
      userId: "user1",
      technicalSkills: 7,
      interviewPreparation: 5,
      resumeReadiness: 8,
      jobSearchActivity: 4,
      lastUpdated: new Date().toISOString(),
      history: [
        {
          date: new Date(Date.now() - 7*24*60*60*1000).toISOString(),
          technicalSkills: 6,
          interviewPreparation: 4,
          resumeReadiness: 7,
          jobSearchActivity: 3
        },
        {
          date: new Date().toISOString(),
          technicalSkills: 7,
          interviewPreparation: 5,
          resumeReadiness: 8,
          jobSearchActivity: 4
        }
      ]
    };
    return res.status(200).json(data);
  }
  
  // Fallback for user profile info
  if (path.includes('profile/info.json')) {
    const data = {
      userId: "user1",
      fullName: "Simon Johnson",
      email: "simon.johnson@example.com",
      phone: "(555) 123-4567",
      location: "San Francisco, CA",
      title: "Frontend Developer",
      about: "Experienced frontend developer with a passion for creating intuitive user interfaces.",
      skills: ["JavaScript", "React", "HTML", "CSS", "Node.js"],
      socialLinks: {
        linkedin: "linkedin.com/in/simonjohnson",
        github: "github.com/simonjohnson",
        twitter: "twitter.com/simonjohnson"
      }
    };
    return res.status(200).json(data);
  }
  
  // Fallback for todos
  if (path.includes('progress/todos.json')) {
    const data = {
      userId: "user1",
      todos: [
        {
          id: "todo1",
          title: "Update resume with latest experience",
          deadline: new Date(Date.now() + 2*24*60*60*1000).toISOString(),
          completed: false,
          icon: "file-alt",
          actionText: "Edit Resume",
          actionUrl: "/resume.html"
        },
        {
          id: "todo2",
          title: "Apply to Frontend Developer position at Google",
          deadline: new Date(Date.now() + 5*24*60*60*1000).toISOString(),
          completed: false,
          icon: "briefcase",
          actionText: "Apply",
          actionUrl: "/jobs.html"
        },
        {
          id: "todo3",
          title: "Prepare for technical interview",
          deadline: new Date(Date.now() + 7*24*60*60*1000).toISOString(),
          completed: false,
          icon: "code",
          actionText: "Practice",
          actionUrl: "/planner.html"
        }
      ]
    };
    return res.status(200).json(data);
  }
  
  // Default fallback for unknown paths
  return res.status(404).json({ error: 'Not found' });
} 
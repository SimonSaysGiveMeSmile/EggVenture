// Users API endpoint
const fs = require('fs').promises;
const path = require('path');

// In-memory data store for user data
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

  // Get the path parameter from query
  const { path: dataPath } = req.query;
  
  if (!dataPath) {
    return res.status(400).json({ error: 'Path parameter is required' });
  }

  console.log(`${req.method} request for user data: ${dataPath}`);

  try {
    // GET requests - retrieve data
    if (req.method === 'GET') {
      // First check our in-memory store
      if (userDataStore.has(dataPath)) {
        return res.status(200).json(userDataStore.get(dataPath));
      }
      
      // Try to load from the static files
      const staticFilePath = `users/${dataPath}`;
      
      // In development, we can read from the filesystem
      if (process.env.NODE_ENV === 'development') {
        try {
          const data = await fs.readFile(staticFilePath, 'utf8');
          const jsonData = JSON.parse(data);
          userDataStore.set(dataPath, jsonData); // Cache it
          return res.status(200).json(jsonData);
        } catch (error) {
          console.error(`Error reading ${staticFilePath}:`, error);
          // Fall through to fallback data
        }
      }
      
      // For demo/development fallbacks
      return provideFallbackData(res, dataPath);
    }
    
    // POST/PUT requests - save data
    if (req.method === 'POST' || req.method === 'PUT') {
      // Check we have a body
      if (!req.body) {
        return res.status(400).json({ error: 'Request body is required' });
      }
      
      // Store in our in-memory data store
      userDataStore.set(dataPath, req.body);
      
      // In development, also write to file system
      if (process.env.NODE_ENV === 'development') {
        try {
          const dirPath = path.dirname(`users/${dataPath}`);
          await fs.mkdir(dirPath, { recursive: true });
          await fs.writeFile(`users/${dataPath}`, JSON.stringify(req.body, null, 2));
          console.log(`Saved data to ${dirPath}`);
        } catch (writeError) {
          console.error(`Warning: Could not write to file system:`, writeError);
          // Continue even if file write fails
        }
      }
      
      return res.status(200).json({ 
        success: true, 
        message: 'Data saved successfully',
        path: dataPath
      });
    }
    
    // Handle DELETE requests
    if (req.method === 'DELETE') {
      // Remove from in-memory store
      userDataStore.delete(dataPath);
      
      // In development, also delete from file system
      if (process.env.NODE_ENV === 'development') {
        try {
          await fs.unlink(`users/${dataPath}`);
          console.log(`Deleted ${dataPath}`);
        } catch (deleteError) {
          console.error(`Warning: Could not delete file:`, deleteError);
          // Continue even if file deletion fails
        }
      }
      
      return res.status(200).json({
        success: true,
        message: 'Data deleted successfully',
        path: dataPath
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error(`Error handling ${req.method} request for ${dataPath}:`, error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
};

// Provide fallback data for demo purposes
function provideFallbackData(res, dataPath) {
  // Fallback for status ratings
  if (dataPath.includes('progress/ratings.json') || dataPath.includes('status_ratings/current.json')) {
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
  if (dataPath.includes('profile/info.json')) {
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
  if (dataPath.includes('progress/todos.json')) {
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
// Specialized endpoint for resume processing
const fs = require('fs').promises;
const path = require('path');

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    // Get the resume data from request body
    const { fileData, fileType, userId = 'user1' } = req.body;
    
    if (!fileData) {
      return res.status(400).json({ error: 'Missing file data' });
    }
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // In a real implementation, this would use a library to parse the resume
    // For demo purposes, we'll return mock data
    const parsedData = {
      success: true,
      userId,
      parseTimestamp: new Date().toISOString(),
      data: {
        personalInfo: {
          name: "Simon Johnson",
          title: "Frontend Developer",
          email: "simon.johnson@example.com",
          phone: "(555) 123-4567",
          location: "San Francisco, CA"
        },
        summary: "Experienced frontend developer with 5+ years of experience creating responsive web applications. Proficient in React, JavaScript, and CSS.",
        experiences: [
          {
            title: "Senior Frontend Developer",
            company: "TechCorp Inc.",
            location: "San Francisco, CA",
            startDate: "Jan 2020",
            endDate: "Present",
            description: "Lead frontend development for the company's main product, implementing new features and improving performance."
          },
          {
            title: "Frontend Developer",
            company: "WebSolutions",
            location: "San Francisco, CA",
            startDate: "Mar 2017",
            endDate: "Dec 2019",
            description: "Developed and maintained multiple client websites using React, Redux, and modern CSS practices."
          }
        ],
        education: [
          {
            degree: "Bachelor of Science in Computer Science",
            institution: "University of California, Berkeley",
            location: "Berkeley, CA",
            year: "2011 - 2015",
            description: "Graduated with honors. Coursework included Web Development, Algorithms, and Database Systems."
          }
        ],
        skills: [
          "JavaScript", "React", "Redux", "HTML5", "CSS3", "Responsive Design", 
          "TypeScript", "Node.js", "Git", "Webpack", "Jest", "Performance Optimization"
        ]
      }
    };
    
    // In development environment, try to save the parsed data to file system
    if (process.env.NODE_ENV === 'development') {
      try {
        const userDir = `users/${userId}/resumes`;
        await fs.mkdir(userDir, { recursive: true });
        await fs.writeFile(
          `${userDir}/parsed_${Date.now()}.json`, 
          JSON.stringify(parsedData, null, 2)
        );
      } catch (writeError) {
        console.error('Warning: Could not write parsed resume to file system:', writeError);
        // Continue even if file write fails
      }
    }
    
    return res.status(200).json(parsedData);
  } catch (error) {
    console.error('Error processing resume:', error);
    return res.status(500).json({ 
      error: 'Resume processing failed', 
      message: error.message 
    });
  }
}; 
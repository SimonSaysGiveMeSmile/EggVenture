# JobHatch Resume Processing System

JobHatch is a job search platform that helps users manage their job applications, resumes, and cover letters. This repository includes a new resume processing system with GPT integration for resume improvement.

## Features

- **PDF Resume Upload & Parsing**: Upload your resume PDF and automatically extract job experiences.
- **Resume Improvement with GPT**: Use AI to enhance your resume with improved descriptions and suggestions.
- **PDF Generation**: Generate professional PDF resumes with your improved content.
- **Cover Letter Enhancement**: Upload cover letters and improve them using GPT.
- **Experience Management**: View, edit, and manage your work experiences.

## Installation & Setup

### Prerequisites

- Python 3.8 or higher
- Node.js and npm (if using npm scripts)
- Web browser

### Setup Instructions

1. Clone the repository:
   ```
   git clone <repository-url>
   cd JobHatch
   ```

2. Start the application:
   ```
   python start.py
   ```

This will:
- Install required Python dependencies
- Start the backend server (Flask)
- Start a simple HTTP server for the frontend
- Open your browser to the application

## Usage

### Resume Management

1. Navigate to the "Resume" tab in the application
2. Click on "Upload Existing" to upload your resume PDF
3. Review the parsed job experiences
4. Click "Improve Resume with AI" to enhance your resume
5. Review the AI suggestions and download your improved resume

### Cover Letter Management

1. Navigate to the "Cover Letters" tab
2. Upload an existing cover letter or write one from scratch
3. Use the AI enhancement feature to improve your cover letter
4. Download the improved PDF

## Architecture

The system consists of:

- **Frontend**: HTML, CSS, and JavaScript for the user interface
- **Backend**: Python Flask server for processing and AI integration
- **Storage**: Local file system organized by user
- **AI**: GPT integration for resume and cover letter improvement

## Technical Details

### Backend Components

- `server.py`: Main Flask server that handles API requests
- `parser.py`: PDF parsing functionality using pdfplumber and PyPDF2
- `resume_editor.py`: Resume improvement with GPT integration
- `api_handler.py`: API endpoints for frontend-backend communication

### Frontend Components

- `resume_service.js`: JavaScript service for API communication
- `resume_handler.js`: JavaScript handlers for UI interactions

## Development

For development or customization:

1. Backend code is in the `server/` directory
2. Frontend code is in the `src/` directory
3. User data is stored in the `users/` directory

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- OpenAI for the GPT API
- Flask for the backend framework
- ReportLab for PDF generation

## Deploying to Vercel

The application is designed to be easily deployed to Vercel with serverless functions handling backend operations. Follow these steps to deploy:

### Prerequisites

- A Vercel account (https://vercel.com)
- Node.js installed locally (version 14.x or higher)
- Vercel CLI (optional, but recommended for local development)

### Deployment Steps

1. **Install Vercel CLI** (optional but recommended):
   ```
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```
   vercel login
   ```

3. **Deploy to Vercel**:
   ```
   vercel --prod
   ```
   
   Alternatively, you can connect your GitHub repository to Vercel for automatic deployments.

### Local Development

To run the app locally with Vercel dev:

1. Install dependencies:
   ```
   npm install
   ```

2. Start the development server:
   ```
   npm run dev
   ```

3. Open your browser to `http://localhost:3000`

## Backend Architecture for Vercel

The application uses Vercel serverless functions for backend operations:

- `/api/users.js` - Handles user data operations (GET, POST, PUT, DELETE)
- `/api/process-resume.js` - Handles resume processing

In production, user data is stored in memory during the function execution. For a production environment, consider using:

- Vercel KV Storage
- MongoDB Atlas
- Firebase Firestore
- AWS S3

## Static Files

The static files (HTML, CSS, JS) are served directly by Vercel's CDN.

## Environment Variables

For a production deployment, you might want to set the following environment variables in your Vercel project:

- `NODE_ENV` - Set to `production` for production deployments
- `DATABASE_URL` - If you integrate a database
- `STORAGE_URL` - If you use external storage for files

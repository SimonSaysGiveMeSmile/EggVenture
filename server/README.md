# JobHatch Resume Parser and Enhancer

This server component provides the backend functionality for the JobHatch resume parsing, storage, and improvement features.

## Features

- Resume and cover letter PDF uploads
- PDF text extraction and parsing
- GPT-powered resume improvement
- Experience comparison and merging
- PDF generation
- REST API endpoints for frontend integration

## Setup

1. Install Python 3.8 or higher
2. Install dependencies:
   ```
   pip install -r requirements.txt
   ```
3. Create the necessary user directories:
   ```
   mkdir -p users/user1/resumes
   mkdir -p users/user1/cover_letters
   mkdir -p users/user1/experiences
   ```

## Running the Server

To start the server, run:

```
python server.py
```

The server will start on port 5000 by default.

## API Endpoints

### Resume Management

- `POST /api/upload/resume` - Upload and parse a resume PDF
- `GET /api/resume/experiences` - Get a user's saved experiences
- `POST /api/resume/experiences` - Update a user's experiences
- `POST /api/resume/generate` - Generate an improved resume with GPT
- `GET /api/resume/download/<user_id>/<filename>` - Download a generated resume PDF

### Cover Letter Management

- `POST /api/upload/coverletter` - Upload and parse a cover letter PDF
- `POST /api/coverletter/generate` - Generate an improved cover letter with GPT
- `GET /api/coverletter/download/<user_id>/<filename>` - Download a generated cover letter PDF

## File Structure

- `server.py` - Main server file with API routes
- `parser.py` - PDF parsing functionality
- `resume_editor.py` - Resume improvement with GPT and PDF generation
- `api_handler.py` - API endpoint handler logic

## Dependencies

See requirements.txt for a full list of dependencies.

## Notes

- The OpenAI API key is hardcoded for demonstration purposes only. In a production environment, use environment variables or a secure key management system.
- PDF parsing accuracy may vary depending on the original file format and structure.
- GPT processing may take time, especially for complex resumes with many experiences. 
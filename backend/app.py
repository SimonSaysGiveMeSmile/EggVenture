from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import os
import json
from api_handler import APIHandler
from resume_editor import ResumeEditor
from pdf_parser import PDFParser
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

# Initialize API handler
api_handler = APIHandler()

# Get OpenAI API key from environment or use the provided key
openai_api_key = os.environ.get("OPENAI_API_KEY", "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")
print(f"[DEBUG] Using OpenAI API Key: {openai_api_key[:5]}...{openai_api_key[-4:]}")

# Initialize resume editor with OpenAI API key
resume_editor = ResumeEditor(openai_api_key=openai_api_key)

# Initialize PDF parser with OpenAI API key
pdf_parser = PDFParser(openai_api_key=openai_api_key)

# Create users directory if it doesn't exist
os.makedirs(os.path.join(os.path.dirname(__file__), 'users'), exist_ok=True)

# Create prompts directory if it doesn't exist
prompts_dir = os.path.join(os.path.dirname(__file__), 'prompts')
os.makedirs(prompts_dir, exist_ok=True)

# Create static directories if they don't exist
static_dir = os.path.join(os.path.dirname(__file__), 'static')
previews_dir = os.path.join(static_dir, 'previews')
resume_previews_dir = os.path.join(previews_dir, 'resume')
cover_previews_dir = os.path.join(previews_dir, 'cover')
samples_dir = os.path.join(static_dir, 'samples')
resume_samples_dir = os.path.join(samples_dir, 'resume')
cover_samples_dir = os.path.join(samples_dir, 'cover')

os.makedirs(static_dir, exist_ok=True)
os.makedirs(previews_dir, exist_ok=True)
os.makedirs(resume_previews_dir, exist_ok=True)
os.makedirs(cover_previews_dir, exist_ok=True)
os.makedirs(samples_dir, exist_ok=True)
os.makedirs(resume_samples_dir, exist_ok=True)
os.makedirs(cover_samples_dir, exist_ok=True)

# Print working directory for debugging
print(f"[DEBUG] Current working directory: {os.getcwd()}")
print(f"[DEBUG] Static directory: {static_dir}")
print(f"[DEBUG] Previews directory: {previews_dir}")

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "message": "Backend API is running"})

@app.route('/api/user/<user_id>/profile', methods=['GET'])
def get_user_profile(user_id):
    profile = api_handler.get_user_profile(user_id)
    if profile:
        return jsonify(profile)
    return jsonify({"error": "User not found"}), 404

@app.route('/api/user/<user_id>/progress/ratings', methods=['GET'])
def get_user_ratings(user_id):
    ratings = api_handler.get_user_ratings(user_id)
    if ratings:
        return jsonify(ratings)
    return jsonify({"error": "Ratings not found"}), 404

@app.route('/api/user/<user_id>/progress/ratings', methods=['POST'])
def update_user_ratings(user_id):
    data = request.json
    success = api_handler.update_user_ratings(user_id, data)
    if success:
        return jsonify({"status": "ok", "message": "Ratings updated successfully"})
    return jsonify({"error": "Failed to update ratings"}), 500

@app.route('/api/user/<user_id>/progress/todos', methods=['GET'])
def get_user_todos(user_id):
    todos = api_handler.get_user_todos(user_id)
    if todos:
        return jsonify(todos)
    return jsonify({"error": "Todos not found"}), 404

@app.route('/api/upload/resume', methods=['POST'])
def upload_resume():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    user_id = request.form.get('user_id', 'user1')
    file = request.files['file']
    use_ai = request.form.get('use_ai', 'false').lower() == 'true'
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    if file:
        # Create user directory if it doesn't exist
        user_dir = os.path.join(os.path.dirname(__file__), 'users', user_id)
        os.makedirs(user_dir, exist_ok=True)
        
        # Save file to user's directory
        filename = secure_filename(file.filename)
        file_path = os.path.join(user_dir, f"resume_{filename}")
        file.save(file_path)
        
        print(f"[DEBUG] Uploaded file saved to: {file_path}")
        print(f"[DEBUG] File type: {file.content_type}")
        
        # Parse the file based on file type
        try:
            # Determine if the file is an image
            is_image = file.content_type.startswith('image/')
            
            if is_image:
                print(f"[DEBUG] Processing as image file")
                # Use image parsing
                if use_ai:
                    # Only image parsing uses AI now
                    resume_data = pdf_parser.parse_resume_image(file_path)
                    experiences = resume_data.get("experience", [])
                    
                    # Create educational experiences if available
                    if "education" in resume_data and resume_data["education"]:
                        for edu in resume_data["education"]:
                            # Convert education entry to an experience-like format for storage
                            edu_exp = {
                                "is_education": True,
                                "company": edu.get("institution", ""),
                                "title": f"{edu.get('degree', '')} in {edu.get('field', '')}",
                                "startDate": "",
                                "endDate": edu.get("date", ""),
                                "description": "Education"
                            }
                            experiences.append(edu_exp)
                            
                    # Add personal info and summary if available
                    personal_info = resume_data.get("personal_info", {})
                    summary = resume_data.get("summary", "")
                else:
                    # If AI is disabled, just return a mock response
                    experiences = pdf_parser.get_mock_experiences()
                    personal_info = {}
                    summary = ""
            else:
                print(f"[DEBUG] Processing as PDF file")
                # Use PDF parsing
                if use_ai:
                    # Use AI to parse the PDF
                    resume_data = pdf_parser.parse_pdf_with_ai(file_path)
                    experiences = resume_data.get("experience", pdf_parser.parse_pdf(file_path))
                    personal_info = resume_data.get("personal_info", {})
                    summary = resume_data.get("summary", "")
                else:
                    # Use traditional parsing
                    experiences = pdf_parser.parse_pdf(file_path)
                    personal_info = {}
                    summary = ""
            
            # Save experiences to user's JSON file
            experiences_file = os.path.join(user_dir, 'experiences.json')
            
            # Check if the file exists and load existing experiences
            existing_experiences = []
            added_experiences = []
            
            if os.path.exists(experiences_file):
                with open(experiences_file, 'r') as f:
                    try:
                        existing_experiences = json.load(f)
                    except json.JSONDecodeError:
                        existing_experiences = []
            
            # Add new experiences and mark them as added
            for exp in experiences:
                if not any(e.get('company') == exp.get('company') and 
                          e.get('title') == exp.get('title') for e in existing_experiences):
                    exp['id'] = len(existing_experiences) + len(added_experiences) + 1
                    added_experiences.append(exp)
            
            # Combine and save all experiences
            all_experiences = existing_experiences + added_experiences
            with open(experiences_file, 'w') as f:
                json.dump(all_experiences, f)
            
            # Also save personal info if available
            if personal_info:
                info_file = os.path.join(user_dir, 'personal_info.json')
                with open(info_file, 'w') as f:
                    json.dump(personal_info, f)
                    
            # Save summary if available
            if summary:
                summary_file = os.path.join(user_dir, 'summary.txt')
                with open(summary_file, 'w') as f:
                    f.write(summary)
            
            return jsonify({
                "status": "ok",
                "message": "Resume uploaded and parsed successfully",
                "experiences": all_experiences,
                "added_experiences": added_experiences,
                "personal_info": personal_info,
                "summary": summary,
                "filename": f"resume_{filename}"
            })
            
        except Exception as e:
            print(f"[DEBUG] Error parsing resume: {str(e)}")
            return jsonify({"error": str(e)}), 500
    
    return jsonify({"error": "Unhandled file upload error"}), 500

@app.route('/api/resume/experiences', methods=['GET'])
def get_resume_experiences():
    user_id = request.args.get('user_id', 'user1')
    
    # Check if user directory exists
    user_dir = os.path.join(os.path.dirname(__file__), 'users', user_id)
    experiences_file = os.path.join(user_dir, 'experiences.json')
    
    if not os.path.exists(experiences_file):
        return jsonify({"experiences": []})
    
    # Load experiences from file
    try:
        with open(experiences_file, 'r') as f:
            experiences = json.load(f)
        return jsonify({"experiences": experiences})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/resume/experiences', methods=['POST'])
def update_resume_experiences():
    user_id = request.args.get('user_id', 'user1')
    experiences = request.json
    
    # Create user directory if it doesn't exist
    user_dir = os.path.join(os.path.dirname(__file__), 'users', user_id)
    os.makedirs(user_dir, exist_ok=True)
    
    # Save experiences to file
    experiences_file = os.path.join(user_dir, 'experiences.json')
    
    try:
        with open(experiences_file, 'w') as f:
            json.dump(experiences, f)
        return jsonify({"status": "ok", "message": "Experiences updated successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/templates/resume', methods=['GET'])
def get_resume_templates():
    """Get list of available resume templates"""
    template_dir = os.path.join(os.path.dirname(__file__), 'template', 'resume')
    
    print(f"[DEBUG] Looking for resume templates in: {template_dir}")
    
    if not os.path.exists(template_dir):
        print(f"[DEBUG] Template directory not found: {template_dir}")
        return jsonify({"error": "Template directory not found"}), 404
    
    templates = []
    for filename in os.listdir(template_dir):
        if filename.endswith('.docx'):
            template_name = os.path.splitext(filename)[0]
            
            # Check if a preview image exists
            preview_filename = f"{template_name}.png"
            preview_path = os.path.join(os.path.dirname(__file__), 'static', 'previews', 'resume', preview_filename)
            preview_available = os.path.exists(preview_path)
            
            print(f"[DEBUG] Template: {template_name}, Preview available: {preview_available}, Path: {preview_path}")
            
            templates.append({
                "id": template_name.lower().replace(' ', '_'),
                "name": template_name,
                "filename": filename,
                "preview_available": preview_available,
                "preview_url": f"/api/templates/preview/resume/{preview_filename}" if preview_available else None
            })
    
    print(f"[DEBUG] Found {len(templates)} resume templates")
    return jsonify({"templates": templates})

@app.route('/api/templates/cover', methods=['GET'])
def get_cover_letter_templates():
    """Get list of available cover letter templates"""
    template_dir = os.path.join(os.path.dirname(__file__), 'template', 'cover')
    
    print(f"[DEBUG] Looking for cover letter templates in: {template_dir}")
    
    if not os.path.exists(template_dir):
        print(f"[DEBUG] Template directory not found: {template_dir}")
        return jsonify({"error": "Template directory not found"}), 404
    
    templates = []
    for filename in os.listdir(template_dir):
        if filename.endswith('.docx'):
            template_name = os.path.splitext(filename)[0]
            
            # Check if a preview image exists
            preview_filename = f"{template_name}.png"
            preview_path = os.path.join(os.path.dirname(__file__), 'static', 'previews', 'cover', preview_filename)
            preview_available = os.path.exists(preview_path)
            
            print(f"[DEBUG] Template: {template_name}, Preview available: {preview_available}, Path: {preview_path}")
            
            templates.append({
                "id": template_name.lower().replace(' ', '_'),
                "name": template_name,
                "filename": filename,
                "preview_available": preview_available,
                "preview_url": f"/api/templates/preview/cover/{preview_filename}" if preview_available else None
            })
    
    print(f"[DEBUG] Found {len(templates)} cover letter templates")
    return jsonify({"templates": templates})

@app.route('/api/templates/preview/<template_type>/<filename>', methods=['GET'])
def get_template_preview(template_type, filename):
    """Serve template preview files"""
    # Validate template type
    if template_type not in ['resume', 'cover']:
        print(f"[DEBUG] Invalid template type: {template_type}")
        return jsonify({"error": "Invalid template type"}), 400
    
    # Validate filename to prevent directory traversal
    if '..' in filename or '/' in filename:
        print(f"[DEBUG] Invalid filename (security check): {filename}")
        return jsonify({"error": "Invalid filename"}), 400
    
    print(f"[DEBUG] Request for preview: {template_type}/{filename}")
    
    # Check if this is a request for a preview image
    if filename.endswith('.png'):
        preview_dir = os.path.join(os.path.dirname(__file__), 'static', 'previews', template_type)
        preview_path = os.path.join(preview_dir, filename)
        
        print(f"[DEBUG] Looking for preview at: {preview_path}")
        
        # Check if preview exists
        if os.path.exists(preview_path):
            print(f"[DEBUG] Preview found, serving: {preview_path}")
            return send_from_directory(preview_dir, filename, mimetype='image/png')
        
        # If preview doesn't exist, try to generate it
        # First get the template name from the filename
        template_name = os.path.splitext(filename)[0] + '.docx'
        template_dir = os.path.join(os.path.dirname(__file__), 'template', template_type)
        template_path = os.path.join(template_dir, template_name)
        
        # Check if the template exists
        if os.path.exists(template_path):
            print(f"[DEBUG] Template found, generating preview: {template_path}")
            # Generate preview using PDF parser
            try:
                pdf_parser.generate_template_preview(template_type, template_name)
                
                # Check if preview was created
                if os.path.exists(preview_path):
                    print(f"[DEBUG] Preview generated successfully: {preview_path}")
                    return send_from_directory(preview_dir, filename, mimetype='image/png')
            except Exception as e:
                print(f"[DEBUG] Error generating preview: {str(e)}")
        
        # If still not found, check for a default sample
        sample_file = f"default_{template_type}.png"
        sample_dir = os.path.join(os.path.dirname(__file__), 'static', 'samples', template_type)
        sample_path = os.path.join(sample_dir, sample_file)
        
        print(f"[DEBUG] Preview not found, looking for sample at: {sample_path}")
        
        if os.path.exists(sample_path):
            print(f"[DEBUG] Sample found, serving: {sample_path}")
            
            # Copy the sample to the preview location to cache it for next time
            try:
                import shutil
                os.makedirs(os.path.dirname(preview_path), exist_ok=True)
                shutil.copy(sample_path, preview_path)
                print(f"[DEBUG] Copied sample to preview location: {preview_path}")
            except Exception as e:
                print(f"[DEBUG] Error copying sample: {str(e)}")
                
            return send_from_directory(sample_dir, sample_file, mimetype='image/png')
        
        # If no sample exists, try to get any sample file
        try:
            sample_files = [f for f in os.listdir(sample_dir) if f.endswith('.png')]
            if sample_files:
                fallback_sample = sample_files[0]
                print(f"[DEBUG] Using fallback sample: {fallback_sample}")
                
                # Copy the fallback to the preview location to cache it for next time
                try:
                    import shutil
                    os.makedirs(os.path.dirname(preview_path), exist_ok=True)
                    shutil.copy(os.path.join(sample_dir, fallback_sample), preview_path)
                    print(f"[DEBUG] Copied fallback to preview location: {preview_path}")
                except Exception as e:
                    print(f"[DEBUG] Error copying fallback: {str(e)}")
                    
                return send_from_directory(sample_dir, fallback_sample, mimetype='image/png')
        except Exception as e:
            print(f"[DEBUG] Error finding fallback sample: {str(e)}")
        
        # If all else fails, generate a preview image on the fly
        try:
            from template_previews import create_sample_image
            os.makedirs(os.path.dirname(preview_path), exist_ok=True)
            create_sample_image(preview_path, template_type)
            print(f"[DEBUG] Created sample image on the fly: {preview_path}")
            
            if os.path.exists(preview_path):
                return send_from_directory(preview_dir, filename, mimetype='image/png')
        except Exception as e:
            print(f"[DEBUG] Error creating sample image on the fly: {str(e)}")
        
        # Return a 404 if no preview/sample found
        print(f"[DEBUG] No preview or sample found for {template_type}/{filename}")
        return jsonify({"error": "Preview image not found"}), 404
    
    # For DOCX files, serve from the template directory
    template_dir = os.path.join(os.path.dirname(__file__), 'template', template_type)
    template_path = os.path.join(template_dir, filename)
    
    # Check if file exists
    if not os.path.exists(template_path):
        print(f"[DEBUG] Template file not found: {template_path}")
        return jsonify({"error": "Template file not found"}), 404
    
    # Set correct content type for Word documents
    mimetype = None
    if filename.endswith('.docx'):
        mimetype = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    
    print(f"[DEBUG] Serving template file: {template_path}")
    return send_from_directory(template_dir, filename, as_attachment=False, mimetype=mimetype)

@app.route('/api/resume/generate', methods=['POST'])
def generate_resume():
    user_id = request.args.get('user_id', 'user1')
    data = request.json
    template_id = data.get('template_id', None)
    use_ai = data.get('use_ai', False)
    
    # Load user experiences
    user_dir = os.path.join(os.path.dirname(__file__), 'users', user_id)
    experiences_file = os.path.join(user_dir, 'experiences.json')
    
    if not os.path.exists(experiences_file):
        return jsonify({"error": "No experiences found for this user"}), 404
    
    try:
        with open(experiences_file, 'r') as f:
            experiences = json.load(f)
        
        # Create a resume data structure
        resume_data = {
            "experience": experiences,
            "personal_info": data.get("personal_info", {}),
            "summary": data.get("summary", ""),
            "education": data.get("education", []),
            "skills": data.get("skills", [])
        }
        
        # Enhance resume with AI if requested
        if use_ai:
            enhanced_resume_data = resume_editor.enhance_resume_with_ai(resume_data)
            improved_experiences = enhanced_resume_data.get("experience", [])
        else:
            # Use rule-based improvement
            improved_experiences = resume_editor.improve_experiences(experiences)
            enhanced_resume_data = resume_data.copy()
            enhanced_resume_data["experience"] = improved_experiences
        
        # Generate suggestions
        suggestions = [
            {
                "title": "Use stronger action verbs",
                "description": "Begin bullet points with strong action verbs like 'Orchestrated', 'Spearheaded', or 'Transformed' instead of weaker verbs like 'Helped' or 'Worked on'."
            },
            {
                "title": "Quantify achievements",
                "description": "Include specific metrics and numbers to illustrate your impact. For example, 'Increased sales by 25%' is more effective than 'Increased sales'."
            },
            {
                "title": "Tailor to job description",
                "description": "Customize your resume for each job application by highlighting relevant skills and experiences that match the job requirements."
            }
        ]
        
        # Generate PDF (for download later)
        pdf_filename = f"improved_resume_{user_id}.pdf"
        if template_id:
            pdf_filename = f"{template_id}_{user_id}.pdf"
        pdf_path = os.path.join(user_dir, pdf_filename)
        
        # In a real implementation, we would generate a PDF here using the template
        # For now, just create an empty file
        with open(pdf_path, 'w') as f:
            f.write("Generated Resume Placeholder")
        
        return jsonify({
            "status": "ok",
            "message": "Resume generated successfully",
            "experiences": improved_experiences,
            "resume_data": enhanced_resume_data,
            "suggestions": suggestions,
            "pdf_url": f"/api/download/{user_id}/{pdf_filename}"
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/resume/download/<user_id>/<filename>', methods=['GET'])
def download_resume(user_id, filename):
    user_dir = os.path.join(os.path.dirname(__file__), 'users', user_id)
    
    # Validate filename to prevent directory traversal
    if '..' in filename or '/' in filename:
        return jsonify({"error": "Invalid filename"}), 400
    
    file_path = os.path.join(user_dir, filename)
    
    if not os.path.exists(file_path):
        return jsonify({"error": "File not found"}), 404
    
    # Determine the directory and filename
    directory = os.path.dirname(file_path)
    filename = os.path.basename(file_path)
    
    return send_from_directory(directory, filename, as_attachment=True)

@app.route('/api/parse-resume', methods=['POST'])
def parse_resume():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    use_ai = request.form.get('use_ai', 'false').lower() == 'true'
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    if file:
        # Save file temporarily
        temp_path = os.path.join('/tmp', file.filename)
        file.save(temp_path)
        
        # Parse the PDF
        try:
            if use_ai:
                # Use AI-enhanced parsing
                resume_data = pdf_parser.parse_pdf_with_ai(temp_path)
                return jsonify({
                    "status": "ok",
                    "message": "Resume parsed successfully with AI",
                    "resume_data": resume_data
                })
            else:
                # Use traditional parsing
                experiences = pdf_parser.parse_pdf(temp_path)
                return jsonify({
                    "status": "ok",
                    "message": "Resume parsed successfully",
                    "experiences": experiences
                })
        except Exception as e:
            # Clean up in case of error
            if os.path.exists(temp_path):
                os.remove(temp_path)
            return jsonify({"error": str(e)}), 500
    
    return jsonify({"error": "Something went wrong"}), 500

@app.route('/api/enhance-resume', methods=['POST'])
def enhance_resume():
    """Enhance a resume using OpenAI GPT-4o"""
    try:
        data = request.json
        user_id = request.args.get('user_id', 'user1')
        
        print(f"[DEBUG] Enhancing resume for user: {user_id}")
        print(f"[DEBUG] Request data sections: {list(data.keys())}")
        
        # Enhance resume with AI
        enhanced_resume = resume_editor.enhance_resume_with_ai(data)
        
        print(f"[DEBUG] Resume enhanced successfully")
        
        # Save enhanced resume if user_id is provided
        if user_id != 'user1':
            user_dir = os.path.join(os.path.dirname(__file__), 'users', user_id)
            os.makedirs(user_dir, exist_ok=True)
            
            # Save enhanced resume
            enhanced_file = os.path.join(user_dir, 'enhanced_resume.json')
            with open(enhanced_file, 'w') as f:
                json.dump(enhanced_resume, f)
            
            print(f"[DEBUG] Saved enhanced resume to: {enhanced_file}")
        
        return jsonify({
            "status": "ok",
            "message": "Resume enhanced successfully",
            "enhanced_resume": enhanced_resume
        })
    
    except Exception as e:
        print(f"[DEBUG] Error enhancing resume: {str(e)}")
        return jsonify({"error": str(e)}), 500

# Serve static files
@app.route('/static/<path:filename>')
def serve_static(filename):
    return send_from_directory('static', filename)

# Make sure the app initializes template previews on startup
if not os.path.exists(os.path.join(os.path.dirname(__file__), 'static', 'previews')):
    try:
        print("[DEBUG] Generating template thumbnails during initialization")
        from template_previews import generate_template_thumbnails
        generate_template_thumbnails()
        print("[DEBUG] Template thumbnails generated successfully")
    except Exception as e:
        print(f"[DEBUG] Failed to generate template previews: {str(e)}")
        # Create the static directories if they don't exist
        os.makedirs(os.path.join(os.path.dirname(__file__), 'static', 'previews', 'resume'), exist_ok=True)
        os.makedirs(os.path.join(os.path.dirname(__file__), 'static', 'previews', 'cover'), exist_ok=True)
else:
    print("[DEBUG] Template previews directory already exists")

# Default route for index
@app.route('/')
def index():
    return jsonify({
        "message": "JobHatch Backend API",
        "version": "1.0",
        "endpoints": [
            "/api/health",
            "/api/user/<user_id>/profile",
            "/api/user/<user_id>/progress/ratings",
            "/api/user/<user_id>/progress/todos",
            "/api/parse-resume",
            "/api/enhance-resume",
            "/api/upload/resume",
            "/api/resume/experiences",
            "/api/resume/generate",
            "/api/resume/download/<user_id>/<filename>",
            "/api/templates/resume",
            "/api/templates/cover",
            "/api/templates/preview/<template_type>/<filename>"
        ]
    })

# Add route for generating a temporary resume
@app.route('/api/resume/generate-temp', methods=['POST'])
def generate_temp_resume():
    """Generate a temporary resume from current edit state"""
    try:
        data = request.json
        user_id = request.args.get('user_id', 'user1')
        
        print(f"[DEBUG] Generating temporary resume for user: {user_id}")
        print(f"[DEBUG] Request data sections: {list(data.keys())}")
        
        # Create user directory if it doesn't exist
        user_dir = os.path.join(os.path.dirname(__file__), 'users', user_id)
        os.makedirs(user_dir, exist_ok=True)
        
        # Generate a temporary filename
        import time
        timestamp = int(time.time())
        pdf_filename = f"temp_resume_{timestamp}.pdf"
        docx_filename = f"temp_resume_{timestamp}.docx"
        
        # Save data to a temporary file
        temp_json_path = os.path.join(user_dir, f"temp_resume_{timestamp}.json")
        with open(temp_json_path, 'w') as f:
            json.dump(data, f)
        
        print(f"[DEBUG] Saved temp resume data to: {temp_json_path}")
        
        # Save experiences if they exist
        experiences_file = os.path.join(user_dir, 'experiences.json')
        if 'experience' in data and data['experience']:
            # Get existing experiences
            existing_experiences = []
            if os.path.exists(experiences_file):
                try:
                    with open(experiences_file, 'r') as f:
                        existing_experiences = json.load(f)
                except json.JSONDecodeError:
                    existing_experiences = []
            
            # Add new experiences with IDs
            new_experiences = data['experience']
            for exp in new_experiences:
                # Generate ID if not exists
                if 'id' not in exp:
                    exp['id'] = len(existing_experiences) + 1
                
                # Check if this experience already exists
                if not any(e.get('company') == exp.get('company') and 
                          e.get('title') == exp.get('title') for e in existing_experiences):
                    existing_experiences.append(exp)
            
            # Save updated experiences
            with open(experiences_file, 'w') as f:
                json.dump(existing_experiences, f)
                
            print(f"[DEBUG] Updated experiences file with {len(data['experience'])} new entries")
        
        # For demonstration purposes, we'll just return the filenames
        # In a real implementation, this would generate actual PDF and DOCX files
        return jsonify({
            "id": timestamp,
            "status": "success",
            "message": "Resume generated and saved temporarily",
            "pdf_filename": pdf_filename,
            "docx_filename": docx_filename,
            "filename": pdf_filename  # For compatibility with existing code
        })
    except Exception as e:
        print(f"[DEBUG] Error generating temp resume: {str(e)}")
        return jsonify({"error": str(e)}), 500

# Vercel requires a handler function
def handler(event, context):
    return app(event, context)

if __name__ == '__main__':
    # Make sure the static directories exist
    os.makedirs(os.path.join(os.path.dirname(__file__), 'static', 'previews', 'resume'), exist_ok=True)
    os.makedirs(os.path.join(os.path.dirname(__file__), 'static', 'previews', 'cover'), exist_ok=True)
    os.makedirs(os.path.join(os.path.dirname(__file__), 'static', 'samples', 'resume'), exist_ok=True)
    os.makedirs(os.path.join(os.path.dirname(__file__), 'static', 'samples', 'cover'), exist_ok=True)
    
    # Run the template previews generator
    try:
        print("[DEBUG] Generating template thumbnails before server start")
        from template_previews import generate_template_thumbnails
        generate_template_thumbnails()
        print("[DEBUG] Template thumbnails generated successfully")
        
        # List template directories for debugging
        template_dir = os.path.join(os.path.dirname(__file__), 'template')
        if os.path.exists(template_dir):
            print(f"[DEBUG] Template directory contents:")
            for item in os.listdir(template_dir):
                print(f"  - {item}")
            
            resume_template_dir = os.path.join(template_dir, 'resume')
            if os.path.exists(resume_template_dir):
                print(f"[DEBUG] Resume template directory contents:")
                for item in os.listdir(resume_template_dir):
                    print(f"  - {item}")
        
        # List preview directories for debugging
        previews_dir = os.path.join(os.path.dirname(__file__), 'static', 'previews')
        if os.path.exists(previews_dir):
            print(f"[DEBUG] Previews directory contents:")
            for item in os.listdir(previews_dir):
                print(f"  - {item}")
            
            resume_previews_dir = os.path.join(previews_dir, 'resume')
            if os.path.exists(resume_previews_dir):
                print(f"[DEBUG] Resume previews directory contents:")
                for item in os.listdir(resume_previews_dir):
                    print(f"  - {item}")
    except ImportError:
        print("[DEBUG] Template preview generator not available")
    
    app.run(debug=True, host='0.0.0.0', port=5000) 
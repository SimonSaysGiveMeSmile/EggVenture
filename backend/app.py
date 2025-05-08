from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import os
import json
from api_handler import APIHandler
from resume_editor import ResumeEditor
from pdf_parser import PDFParser

app = Flask(__name__)
CORS(app)

# Initialize API handler
api_handler = APIHandler()


# Initialize resume editor
resume_editor = ResumeEditor()

# Initialize PDF parser
pdf_parser = PDFParser()

# Create users directory if it doesn't exist
os.makedirs(os.path.join(os.path.dirname(__file__), 'users'), exist_ok=True)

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
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    if file:
        # Create user directory if it doesn't exist
        user_dir = os.path.join(os.path.dirname(__file__), 'users', user_id)
        os.makedirs(user_dir, exist_ok=True)
        
        # Save file to user's directory
        file_path = os.path.join(user_dir, f"resume_{file.filename}")
        file.save(file_path)
        
        # Parse the PDF
        try:
            experiences = pdf_parser.parse_pdf(file_path)
            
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
            
            return jsonify({
                "status": "ok",
                "message": "Resume uploaded and parsed successfully",
                "experiences": all_experiences,
                "added_experiences": added_experiences,
                "filename": f"resume_{file.filename}"
            })
            
        except Exception as e:
            return jsonify({"error": str(e)}), 500
    
    return jsonify({"error": "Something went wrong"}), 500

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
    
    if not os.path.exists(template_dir):
        return jsonify({"error": "Template directory not found"}), 404
    
    templates = []
    for filename in os.listdir(template_dir):
        if filename.endswith('.docx'):
            template_name = os.path.splitext(filename)[0]
            templates.append({
                "id": template_name.lower().replace(' ', '_'),
                "name": template_name,
                "filename": filename,
                "preview_available": True  # Set to True if previews are generated
            })
    
    return jsonify({"templates": templates})

@app.route('/api/templates/cover', methods=['GET'])
def get_cover_letter_templates():
    """Get list of available cover letter templates"""
    template_dir = os.path.join(os.path.dirname(__file__), 'template', 'cover')
    
    if not os.path.exists(template_dir):
        return jsonify({"error": "Template directory not found"}), 404
    
    templates = []
    for filename in os.listdir(template_dir):
        if filename.endswith('.docx'):
            template_name = os.path.splitext(filename)[0]
            templates.append({
                "id": template_name.lower().replace(' ', '_'),
                "name": template_name,
                "filename": filename,
                "preview_available": True  # Set to True if previews are generated
            })
    
    return jsonify({"templates": templates})

@app.route('/api/templates/preview/<template_type>/<filename>', methods=['GET'])
def get_template_preview(template_type, filename):
    """Serve template preview files"""
    # Validate template type
    if template_type not in ['resume', 'cover']:
        return jsonify({"error": "Invalid template type"}), 400
    
    # Validate filename to prevent directory traversal
    if '..' in filename or '/' in filename:
        return jsonify({"error": "Invalid filename"}), 400
    
    template_dir = os.path.join(os.path.dirname(__file__), 'template', template_type)
    
    # Check if file exists
    if not os.path.exists(os.path.join(template_dir, filename)):
        return jsonify({"error": "Template file not found"}), 404
    
    return send_from_directory(template_dir, filename, as_attachment=True)

@app.route('/api/resume/generate', methods=['POST'])
def generate_resume():
    user_id = request.args.get('user_id', 'user1')
    data = request.json
    template_id = data.get('template_id', None)
    
    # Load user experiences
    user_dir = os.path.join(os.path.dirname(__file__), 'users', user_id)
    experiences_file = os.path.join(user_dir, 'experiences.json')
    
    if not os.path.exists(experiences_file):
        return jsonify({"error": "No experiences found for this user"}), 404
    
    try:
        with open(experiences_file, 'r') as f:
            experiences = json.load(f)
        
        # Improve experiences using resume editor
        improved_experiences = resume_editor.improve_experiences(experiences)
        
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
            "improved_experiences": improved_experiences,
            "suggestions": suggestions,
            "filename": pdf_filename,
            "template_id": template_id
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
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    
    if file:
        # Save file temporarily
        temp_path = os.path.join('/tmp', file.filename)
        file.save(temp_path)
        
        # Parse the PDF
        try:
            experiences = pdf_parser.parse_pdf(temp_path)
            # Clean up
            os.remove(temp_path)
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

@app.route('/api/improve-resume', methods=['POST'])
def improve_resume():
    data = request.json
    if not data or 'experiences' not in data:
        return jsonify({"error": "No experience data provided"}), 400
    
    try:
        improved_experiences = resume_editor.improve_experiences(data['experiences'])
        return jsonify({
            "status": "ok",
            "message": "Resume improved successfully",
            "improved_experiences": improved_experiences
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Handle serving static files for Vercel deployment
@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('static', path)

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
            "/api/improve-resume",
            "/api/upload/resume",
            "/api/resume/experiences",
            "/api/resume/generate",
            "/api/resume/download/<user_id>/<filename>",
            "/api/templates/resume",
            "/api/templates/cover",
            "/api/templates/preview/<template_type>/<filename>"
        ]
    })

# Vercel requires a handler function
def handler(event, context):
    return app(event, context)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8000))
    app.run(host='0.0.0.0', port=port, debug=True) 
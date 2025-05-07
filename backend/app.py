from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import os
import json
from api_handler import APIHandler
from parser import PDFParser
from resume_editor import ResumeEditor

app = Flask(__name__)
CORS(app)

# Initialize API handler
api_handler = APIHandler()

# Initialize PDF parser
pdf_parser = PDFParser()

# Initialize resume editor
resume_editor = ResumeEditor()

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
            "/api/improve-resume"
        ]
    })

# Vercel requires a handler function
def handler(event, context):
    return app(event, context)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8000))
    app.run(host='0.0.0.0', port=port, debug=True) 
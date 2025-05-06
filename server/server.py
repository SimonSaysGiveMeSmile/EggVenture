from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
import json
from werkzeug.utils import secure_filename
import time
from parser import ResumeParser
from resume_editor import ResumeEditor
from api_handler import APIHandler

app = Flask(__name__)
CORS(app)
app.config['UPLOAD_FOLDER'] = 'users'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max upload size

# Initialize components
parser = ResumeParser()
resume_editor = ResumeEditor()
api_handler = APIHandler(parser, resume_editor)

# Routes for resumes
@app.route('/api/upload/resume', methods=['POST'])
def upload_resume():
    return api_handler.upload_resume()

@app.route('/api/resume/experiences', methods=['GET'])
def get_resume_experiences():
    user_id = request.args.get('user_id', 'user1')
    return api_handler.get_experiences(user_id)

@app.route('/api/resume/experiences', methods=['POST'])
def update_resume_experiences():
    user_id = request.args.get('user_id', 'user1')
    experiences = request.json
    return api_handler.update_experiences(user_id, experiences)

@app.route('/api/resume/generate', methods=['POST'])
def generate_improved_resume():
    user_id = request.args.get('user_id', 'user1')
    return api_handler.generate_improved_resume(user_id)

@app.route('/api/resume/download/<user_id>/<filename>', methods=['GET'])
def download_resume(user_id, filename):
    return api_handler.download_resume(user_id, filename)

# Routes for cover letters
@app.route('/api/upload/coverletter', methods=['POST'])
def upload_cover_letter():
    return api_handler.upload_cover_letter()

@app.route('/api/coverletter/generate', methods=['POST'])
def generate_improved_cover_letter():
    user_id = request.args.get('user_id', 'user1')
    return api_handler.generate_improved_cover_letter(user_id)

@app.route('/api/coverletter/download/<user_id>/<filename>', methods=['GET'])
def download_cover_letter(user_id, filename):
    return api_handler.download_cover_letter(user_id, filename)

# Basic Auth endpoint
@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    if username == 'admin@admin.com' and password == 'password':
        return jsonify({'success': True, 'message': 'Login successful'}), 200
    else:
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

# Health check endpoint
@app.route('/api/status', methods=['GET'])
def status():
    return jsonify({'status': 'ok'})

# Static file serving for development
@app.route('/')
def serve_root():
    return send_file('../app.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_file(f'../{path}')

if __name__ == '__main__':
    # Ensure required directories exist
    os.makedirs('users/user1/resumes', exist_ok=True)
    os.makedirs('users/user1/cover_letters', exist_ok=True)
    os.makedirs('users/user1/experiences', exist_ok=True)
    
    print("Starting JobHatch resume processing server...")
    app.run(host='0.0.0.0', port=5000, debug=True) 
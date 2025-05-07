import os
import json
import time
from datetime import datetime
from flask import request, jsonify, send_file
from werkzeug.utils import secure_filename

class APIHandler:
    def __init__(self, parser, resume_editor):
        self.parser = parser
        self.resume_editor = resume_editor
    
    def _get_user_folder(self, user_id):
        """Get the user's folder path and ensure it exists."""
        user_folder = f"users/{user_id}"
        os.makedirs(user_folder, exist_ok=True)
        return user_folder
    
    def upload_resume(self):
        """Handle resume file upload and parsing."""
        try:
            # Check if file exists in request
            if 'file' not in request.files:
                return jsonify({'error': 'No file provided'}), 400
            
            file = request.files['file']
            
            # Check if file has a name
            if file.filename == '':
                return jsonify({'error': 'No file selected'}), 400
            
            # Get user ID from request
            user_id = request.form.get('user_id', 'user1')
            
            # Create user directories if they don't exist
            resumes_folder = f"users/{user_id}/resumes"
            experiences_folder = f"users/{user_id}/experiences"
            os.makedirs(resumes_folder, exist_ok=True)
            os.makedirs(experiences_folder, exist_ok=True)
            
            # Save the file
            timestamp = int(time.time())
            filename = secure_filename(f"{timestamp}_{file.filename}")
            file_path = os.path.join(resumes_folder, filename)
            file.save(file_path)
            
            # Parse the resume
            resume_data = self.parser.parse_resume(file_path)
            
            if not resume_data:
                return jsonify({'error': 'Failed to parse resume'}), 400
            
            # Get existing experiences
            existing_experiences = self.parser.load_experiences(user_id)
            
            # Merge with new experiences
            merged_experiences, added_experiences = self.parser.merge_experiences(
                existing_experiences, 
                resume_data.get('experiences', [])
            )
            
            # Save merged experiences
            self.parser.save_experiences(user_id, merged_experiences)
            
            # Return success response with parsed data
            return jsonify({
                'success': True,
                'message': 'Resume uploaded and parsed successfully',
                'file_path': file_path,
                'experiences': merged_experiences,
                'added_experiences': added_experiences
            })
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    def get_experiences(self, user_id):
        """Get a user's saved experiences."""
        try:
            experiences = self.parser.load_experiences(user_id)
            return jsonify({'experiences': experiences})
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    def update_experiences(self, user_id, experiences):
        """Update a user's experiences."""
        try:
            success = self.parser.save_experiences(user_id, experiences)
            if success:
                return jsonify({'success': True, 'message': 'Experiences updated successfully'})
            else:
                return jsonify({'error': 'Failed to update experiences'}), 500
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    def generate_improved_resume(self, user_id):
        """Generate an improved resume using GPT."""
        try:
            # Get user data
            experiences = self.parser.load_experiences(user_id)
            
            if not experiences:
                return jsonify({'error': 'No experiences found for this user'}), 400
            
            # Use GPT to improve experience descriptions
            improved_experiences = self.resume_editor.improve_experiences(experiences)
            
            # Get user info for the resume
            user_info_file = f"users/{user_id}/profile/info.json"
            user_data = {
                'name': 'John Doe',
                'contact_info': {
                    'email': 'john.doe@example.com',
                    'phone': '555-555-5555',
                    'location': 'New York, NY'
                },
                'experiences': improved_experiences
            }
            
            # If user info file exists, load and merge it
            if os.path.exists(user_info_file):
                with open(user_info_file, 'r') as f:
                    try:
                        profile_data = json.load(f)
                        user_data['name'] = profile_data.get('fullName', user_data['name'])
                        
                        if 'contactInfo' in profile_data:
                            user_data['contact_info']['email'] = profile_data['contactInfo'].get('email', user_data['contact_info']['email'])
                            user_data['contact_info']['phone'] = profile_data['contactInfo'].get('phone', user_data['contact_info']['phone'])
                            user_data['contact_info']['location'] = profile_data['contactInfo'].get('location', user_data['contact_info']['location'])
                    except json.JSONDecodeError:
                        pass
            
            # Generate resume PDF
            timestamp = int(time.time())
            pdf_filename = f"users/{user_id}/resumes/resume-improved-{timestamp}.pdf"
            
            pdf_path = self.resume_editor.generate_improved_resume_pdf(user_id, user_data, pdf_filename)
            
            if not pdf_path:
                return jsonify({'error': 'Failed to generate resume PDF'}), 500
            
            # Generate suggestions
            suggestions = self.resume_editor.generate_resume_suggestions({
                'experiences': improved_experiences
            })
            
            # Create resume metadata
            resume_metadata = {
                'file_path': pdf_path,
                'created_date': datetime.now().isoformat(),
                'experiences': improved_experiences,
                'suggestions': suggestions.get('suggestions', [])
            }
            
            # Save metadata
            metadata_file = f"users/{user_id}/resumes/resume-improved-{timestamp}.json"
            with open(metadata_file, 'w') as f:
                json.dump(resume_metadata, f, indent=2)
            
            return jsonify({
                'success': True,
                'message': 'Resume improved successfully',
                'pdf_path': pdf_path,
                'filename': os.path.basename(pdf_path),
                'suggestions': suggestions.get('suggestions', [])
            })
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    def download_resume(self, user_id, filename):
        """Download a generated resume PDF."""
        try:
            file_path = f"users/{user_id}/resumes/{filename}"
            
            if not os.path.exists(file_path):
                return jsonify({'error': 'File not found'}), 404
            
            return send_file(
                file_path,
                as_attachment=True,
                download_name=filename
            )
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    def upload_cover_letter(self):
        """Handle cover letter file upload and parsing."""
        try:
            # Check if file exists in request
            if 'file' not in request.files:
                return jsonify({'error': 'No file provided'}), 400
            
            file = request.files['file']
            
            # Check if file has a name
            if file.filename == '':
                return jsonify({'error': 'No file selected'}), 400
            
            # Get user ID from request
            user_id = request.form.get('user_id', 'user1')
            
            # Create user directories if they don't exist
            cover_letters_folder = f"users/{user_id}/cover_letters"
            os.makedirs(cover_letters_folder, exist_ok=True)
            
            # Save the file
            timestamp = int(time.time())
            filename = secure_filename(f"{timestamp}_{file.filename}")
            file_path = os.path.join(cover_letters_folder, filename)
            file.save(file_path)
            
            # Parse the cover letter
            cover_letter_data = self.parser.parse_cover_letter(file_path)
            
            if not cover_letter_data:
                return jsonify({'error': 'Failed to parse cover letter'}), 400
            
            # Save cover letter data
            metadata_file = f"users/{user_id}/cover_letters/{timestamp}_metadata.json"
            with open(metadata_file, 'w') as f:
                json.dump(cover_letter_data, f, indent=2)
            
            # Return success response
            return jsonify({
                'success': True,
                'message': 'Cover letter uploaded and parsed successfully',
                'file_path': file_path,
                'content': cover_letter_data.get('content', '')
            })
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    def generate_improved_cover_letter(self, user_id):
        """Generate an improved cover letter using GPT."""
        try:
            # Get data from request
            data = request.json
            if not data:
                return jsonify({'error': 'No data provided'}), 400
            
            job_details = data.get('job_details', {})
            cover_letter_content = data.get('content', '')
            
            if not cover_letter_content:
                return jsonify({'error': 'No cover letter content provided'}), 400
            
            # Generate improved cover letter
            result = self.resume_editor.generate_improved_cover_letter(
                user_id, 
                job_details,
                cover_letter_content
            )
            
            if 'error' in result:
                return jsonify({'error': result['error']}), 500
            
            return jsonify({
                'success': True,
                'message': 'Cover letter improved successfully',
                'pdf_path': result.get('pdf_path', ''),
                'filename': os.path.basename(result.get('pdf_path', '')),
                'content': result.get('content', '')
            })
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    def download_cover_letter(self, user_id, filename):
        """Download a generated cover letter PDF."""
        try:
            file_path = f"users/{user_id}/cover_letters/{filename}"
            
            if not os.path.exists(file_path):
                return jsonify({'error': 'File not found'}), 404
            
            return send_file(
                file_path,
                as_attachment=True,
                download_name=filename
            )
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500 
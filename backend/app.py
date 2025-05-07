from flask import Flask, jsonify, request
from flask_cors import CORS
import os
import json
from init_user_data import initialize_user_data

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Define where user data is stored
# Get the absolute path of the current file (app.py)
current_dir = os.path.dirname(os.path.abspath(__file__))
# Go one level up from backend to the project root where 'users' folder should be
USERS_DIR = os.path.join(os.path.dirname(current_dir), 'users')

@app.route('/api/health', methods=['GET'])
def health_check():
    """Simple health check endpoint"""
    return jsonify({"status": "healthy", "message": "Backend is running"})

@app.route('/api/user/<user_id>/profile', methods=['GET'])
def get_user_profile(user_id):
    """Get user profile data"""
    try:
        profile_path = os.path.join(USERS_DIR, user_id, 'profile', 'info.json')
        
        if not os.path.exists(profile_path):
            return jsonify({"error": "User profile not found"}), 404
            
        with open(profile_path, 'r') as f:
            profile_data = json.load(f)
            
        return jsonify(profile_data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/user/<user_id>/progress/ratings', methods=['GET'])
def get_user_ratings(user_id):
    """Get user ratings data"""
    try:
        ratings_path = os.path.join(USERS_DIR, user_id, 'progress', 'ratings.json')
        
        if not os.path.exists(ratings_path):
            return jsonify({"error": "User ratings not found"}), 404
            
        with open(ratings_path, 'r') as f:
            ratings_data = json.load(f)
            
        return jsonify(ratings_data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/user/<user_id>/progress/ratings', methods=['POST'])
def update_user_ratings(user_id):
    """Update user ratings data"""
    try:
        ratings_path = os.path.join(USERS_DIR, user_id, 'progress', 'ratings.json')
        
        # Load existing data first
        if os.path.exists(ratings_path):
            with open(ratings_path, 'r') as f:
                existing_data = json.load(f)
        else:
            existing_data = {"userId": user_id, "history": []}
        
        # Get new data from request
        new_data = request.get_json()
        
        # Update the existing data
        existing_data.update({
            "technicalSkills": new_data.get("technicalSkills", 0),
            "interviewPreparation": new_data.get("interviewPreparation", 0),
            "resumeReadiness": new_data.get("resumeReadiness", 0),
            "jobSearchActivity": new_data.get("jobSearchActivity", 0),
            "lastUpdated": new_data.get("lastUpdated")
        })
        
        # Add to history
        existing_data["history"].append({
            "date": new_data.get("lastUpdated"),
            "technicalSkills": new_data.get("technicalSkills", 0),
            "interviewPreparation": new_data.get("interviewPreparation", 0),
            "resumeReadiness": new_data.get("resumeReadiness", 0),
            "jobSearchActivity": new_data.get("jobSearchActivity", 0)
        })
        
        # Ensure directory exists
        os.makedirs(os.path.dirname(ratings_path), exist_ok=True)
        
        # Write updated data back to file
        with open(ratings_path, 'w') as f:
            json.dump(existing_data, f, indent=2)
            
        return jsonify({"success": True, "data": existing_data})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/user/<user_id>/progress/todos', methods=['GET'])
def get_user_todos(user_id):
    """Get user todos data"""
    try:
        todos_path = os.path.join(USERS_DIR, user_id, 'progress', 'todos.json')
        
        if not os.path.exists(todos_path):
            return jsonify({"error": "User todos not found"}), 404
            
        with open(todos_path, 'r') as f:
            todos_data = json.load(f)
            
        return jsonify(todos_data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    # Initialize user data
    initialize_user_data()
    
    # Print some helpful information
    print("Starting JobHatch Backend API server...")
    print("Server running at: http://localhost:8000")
    print("API endpoints available at:")
    print("  - GET /api/health")
    print("  - GET /api/user/<user_id>/profile")
    print("  - GET /api/user/<user_id>/progress/ratings")
    print("  - POST /api/user/<user_id>/progress/ratings")
    print("  - GET /api/user/<user_id>/progress/todos")
    
    # Run the Flask server
    app.run(host='0.0.0.0', port=8000, debug=True) 
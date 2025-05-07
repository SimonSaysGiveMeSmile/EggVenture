import os
import json
import shutil
from datetime import datetime

def initialize_user_data():
    """Create initial user data structure with mock data"""
    # Get the path to the users directory
    current_dir = os.path.dirname(os.path.abspath(__file__))
    users_dir = os.path.join(os.path.dirname(current_dir), 'users')
    
    # Create the users directory if it doesn't exist
    if not os.path.exists(users_dir):
        os.makedirs(users_dir)
        print(f"Created users directory: {users_dir}")
    
    # Create user1 structure
    user1_dir = os.path.join(users_dir, 'user1')
    if not os.path.exists(user1_dir):
        os.makedirs(user1_dir)
        print(f"Created user1 directory: {user1_dir}")
    
    # Create subdirectories
    profile_dir = os.path.join(user1_dir, 'profile')
    progress_dir = os.path.join(user1_dir, 'progress')
    
    os.makedirs(profile_dir, exist_ok=True)
    os.makedirs(progress_dir, exist_ok=True)
    
    # Create profile info.json file if it doesn't exist
    profile_path = os.path.join(profile_dir, 'info.json')
    if not os.path.exists(profile_path):
        profile_data = {
            "userId": "user1",
            "fullName": "Simon Johnson",
            "title": "Software Developer",
            "profession": "Software Developer", 
            "location": "San Francisco, CA",
            "email": "simon.johnson@example.com",
            "phone": "(123) 456-7890",
            "bio": "Experienced software engineer with a passion for building user-friendly applications.",
            "completionPercentage": 60,
            "experience": [
                {
                    "company": "Tech Solutions Inc.",
                    "role": "Junior Developer",
                    "startDate": "2023-01-15",
                    "endDate": None,
                    "current": True,
                    "description": "Developing web applications using modern JavaScript frameworks"
                },
                {
                    "company": "Digital Creations",
                    "role": "Intern",
                    "startDate": "2022-05-10",
                    "endDate": "2022-12-31",
                    "current": False,
                    "description": "Assisted in front-end development and UI design tasks"
                }
            ],
            "education": [
                {
                    "institution": "University of California, Berkeley",
                    "degree": "B.S. Computer Science",
                    "graduationDate": "2022-05-01"
                }
            ],
            "skills": [
                "JavaScript", "React", "Node.js", "HTML/CSS", "Python"
            ],
            "languages": [
                { "language": "English", "proficiency": "Native" },
                { "language": "Spanish", "proficiency": "Intermediate" }
            ],
            "interests": [
                "Web Development", "Mobile Apps", "UI/UX Design", "Open Source"
            ],
            "jobPreferences": {
                "roles": ["Frontend Developer", "Full Stack Developer", "UI Developer"],
                "locations": "Remote",
                "salary": "$80,000 - $120,000",
                "workMode": "Hybrid"
            },
            "links": {
                "linkedin": "https://linkedin.com",
                "github": "https://github.com",
                "portfolio": "https://portfolio.com"
            }
        }
        
        with open(profile_path, 'w') as f:
            json.dump(profile_data, f, indent=2)
        print(f"Created profile data: {profile_path}")
    
    # Create ratings.json file if it doesn't exist
    ratings_path = os.path.join(progress_dir, 'ratings.json')
    if not os.path.exists(ratings_path):
        # Get current date in ISO format
        current_date = datetime.now().isoformat()
        week_ago = datetime.now().replace(day=datetime.now().day - 7).isoformat()
        
        ratings_data = {
            "userId": "user1",
            "technicalSkills": 3,
            "interviewPreparation": 2,
            "resumeReadiness": 2,
            "jobSearchActivity": 1,
            "lastUpdated": current_date,
            "history": [
                {
                    "date": week_ago,
                    "technicalSkills": 2,
                    "interviewPreparation": 1,
                    "resumeReadiness": 1,
                    "jobSearchActivity": 0
                },
                {
                    "date": current_date,
                    "technicalSkills": 3,
                    "interviewPreparation": 2,
                    "resumeReadiness": 2,
                    "jobSearchActivity": 1
                }
            ]
        }
        
        with open(ratings_path, 'w') as f:
            json.dump(ratings_data, f, indent=2)
        print(f"Created ratings data: {ratings_path}")
    
    # Create todos.json file if it doesn't exist
    todos_path = os.path.join(progress_dir, 'todos.json')
    if not os.path.exists(todos_path):
        # Create dates for todos
        today = datetime.now()
        tomorrow = today.replace(day=today.day + 1).isoformat()
        next_week = today.replace(day=today.day + 7).isoformat()
        next_month = today.replace(month=today.month + 1 if today.month < 12 else 1).isoformat()
        
        todos_data = {
            "todos": [
                {
                    "id": "todo1",
                    "title": "Update resume with latest experience",
                    "deadline": tomorrow,
                    "completed": False,
                    "priority": "high"
                },
                {
                    "id": "todo2",
                    "title": "Complete mock interview preparation",
                    "deadline": next_week,
                    "completed": False,
                    "priority": "medium"
                },
                {
                    "id": "todo3",
                    "title": "Apply to TechSolutions Inc. job opening",
                    "deadline": next_month,
                    "completed": False,
                    "priority": "high"
                }
            ]
        }
        
        with open(todos_path, 'w') as f:
            json.dump(todos_data, f, indent=2)
        print(f"Created todos data: {todos_path}")
    
    print("\nUser data initialization complete!")
    print("You can now run the backend API with 'python app.py'")

if __name__ == "__main__":
    initialize_user_data() 
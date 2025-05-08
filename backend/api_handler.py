import os
import json

class APIHandler:
    def __init__(self):
        # Base directory for user data
        self.users_dir = os.path.join(os.path.dirname(__file__), 'users')
    
    def get_user_profile(self, user_id):
        """
        Get user profile information.
        
        Args:
            user_id (str): The user ID
            
        Returns:
            dict: User profile data
        """
        profile_path = os.path.join(self.users_dir, user_id, 'profile', 'info.json')
        
        try:
            if os.path.exists(profile_path):
                with open(profile_path, 'r') as file:
                    return json.load(file)
            else:
                # Return mock data if file doesn't exist
                return {
                    "id": user_id,
                    "fullName": "Default User",
                    "email": f"{user_id}@example.com",
                    "profession": "Software Developer",
                    "location": "San Francisco, CA",
                    "skills": ["JavaScript", "HTML/CSS", "Python"],
                    "profile_completed": True
                }
        except Exception as e:
            print(f"Error loading profile for {user_id}: {str(e)}")
            # Return mock data in case of error
            return {
                "id": user_id,
                "name": "Default User",
                "email": f"{user_id}@example.com",
                "profile_completed": False
            }
    
    def get_user_ratings(self, user_id):
        """
        Get user ratings.
        
        Args:
            user_id (str): The user ID
            
        Returns:
            dict: User ratings data
        """
        # Try both possible locations for ratings
        ratings_paths = [
            os.path.join(self.users_dir, user_id, 'progress', 'ratings.json'),
            os.path.join(self.users_dir, user_id, 'status_ratings', 'ratings.json')
        ]
        
        for ratings_path in ratings_paths:
            try:
                if os.path.exists(ratings_path):
                    with open(ratings_path, 'r') as file:
                        return json.load(file)
            except Exception as e:
                print(f"Error loading from {ratings_path}: {str(e)}")
        
        # Return mock data if no file found or error occurred
        return {
            "userId": user_id,
            "technicalSkills": 3,
            "interviewPreparation": 2,
            "resumeReadiness": 2,
            "jobSearchActivity": 1,
            "lastUpdated": "2025-05-01T10:30:00.000Z"
        }
    
    def update_user_ratings(self, user_id, ratings_data):
        """
        Update user ratings.
        
        Args:
            user_id (str): The user ID
            ratings_data (dict): The new ratings data
            
        Returns:
            bool: Success status
        """
        try:
            # Ensure the directory exists
            ratings_dir = os.path.join(self.users_dir, user_id, 'progress')
            os.makedirs(ratings_dir, exist_ok=True)
            
            # Save the ratings
            ratings_path = os.path.join(ratings_dir, 'ratings.json')
            with open(ratings_path, 'w') as file:
                json.dump(ratings_data, file, indent=2)
            
            return True
        except Exception as e:
            print(f"Error updating ratings for {user_id}: {str(e)}")
            return False
    
    def get_user_todos(self, user_id):
        """
        Get user todo items.
        
        Args:
            user_id (str): The user ID
            
        Returns:
            dict: Todo items data
        """
        todos_path = os.path.join(self.users_dir, user_id, 'progress', 'todos.json')
        
        try:
            if os.path.exists(todos_path):
                with open(todos_path, 'r') as file:
                    return json.load(file)
            else:
                # Return mock data if file doesn't exist
                return {
                    "userId": user_id,
                    "todos": [
                        {"id": "1", "task": "Update resume", "completed": False},
                        {"id": "2", "task": "Practice interview questions", "completed": True},
                        {"id": "3", "task": "Research companies", "completed": False}
                    ],
                    "lastUpdated": "2025-05-01T10:30:00.000Z"
                }
        except Exception as e:
            print(f"Error loading todos for {user_id}: {str(e)}")
            # Return mock data in case of error
            return {
                "userId": user_id,
                "todos": [],
                "lastUpdated": "2025-05-01T10:30:00.000Z"
            } 
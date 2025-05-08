import os
import json
import openai
import base64
from typing import Dict, List, Any

class OpenAIManager:
    def __init__(self, api_key=None):
        """
        Initialize the OpenAI Manager with API key
        """
        # Use provided key or environment variable
        self.api_key = api_key or os.environ.get("OPENAI_API_KEY")
        self.client = None
        
        print(f"[DEBUG] Initializing OpenAIManager with API key: {self.api_key[:5]}...{self.api_key[-4:] if self.api_key else 'None'}")
        
        if self.api_key:
            # Initialize OpenAI client with the API key
            openai.api_key = self.api_key
            self.client = openai.OpenAI(api_key=self.api_key)
            print("[DEBUG] Successfully initialized OpenAI client")
        else:
            print("[DEBUG] Warning: No OpenAI API key provided")
    
    def load_prompt(self, prompt_name: str) -> str:
        """
        Load prompt from the prompts directory
        """
        print(f"[DEBUG] Loading prompt: {prompt_name}")
        try:
            prompts_dir = os.path.join(os.path.dirname(__file__), 'prompts')
            prompt_path = os.path.join(prompts_dir, f"{prompt_name}.txt")
            
            if os.path.exists(prompt_path):
                with open(prompt_path, 'r') as f:
                    prompt_content = f.read()
                print(f"[DEBUG] Successfully loaded prompt from file: {prompt_path}")
                return prompt_content
            else:
                print(f"[DEBUG] Prompt file not found: {prompt_path}, using default prompt")
                return self._get_default_prompt(prompt_name)
        except Exception as e:
            print(f"[DEBUG] Error loading prompt {prompt_name}: {str(e)}")
            return self._get_default_prompt(prompt_name)
    
    def _get_default_prompt(self, prompt_name: str) -> str:
        """
        Return a default prompt if the prompt file is not found
        """
        default_prompts = {
            "enhance_resume": (
                "You are an expert resume enhancer with years of experience in hiring and HR. "
                "Analyze the following resume content and enhance it by:\n"
                "1. Improving the wording and impact of job descriptions\n"
                "2. Adding relevant metrics and achievements where possible\n"
                "3. Ensuring consistent formatting and bullet points\n"
                "4. Highlighting key skills and experiences relevant to the job market\n\n"
                "Original Resume Content:\n{resume_content}\n\n"
                "Provide the enhanced resume content in a clear, organized format that maintains "
                "the original structure but significantly improves the impact and readability."
            ),
            "analyze_resume": (
                "You are an expert resume analyzer with years of experience in hiring. "
                "Analyze the following resume content and provide insights on:\n"
                "1. Overall strength and weaknesses of the resume\n"
                "2. Specific improvement suggestions for each section\n"
                "3. Missing elements that should be included\n"
                "4. Industry-specific recommendations based on the content\n\n"
                "Resume Content:\n{resume_content}\n\n"
                "Provide a concise, actionable analysis that the candidate can use to improve their resume."
            ),
            "parse_resume_image": (
                "You are an expert resume parser. Carefully examine the image of this resume and extract the following information in a structured format:\n\n"
                "1. Personal Information: full name, email, phone number, location (if available)\n"
                "2. Professional Summary/Objective (if present)\n"
                "3. Work Experience: For each position include company name, job title, dates of employment, and detailed bullet points of responsibilities/achievements\n"
                "4. Education: All degree information, institutions, dates, and relevant academic achievements\n"
                "5. Skills: All technical and soft skills mentioned\n"
                "6. Additional sections such as certifications, volunteering, or other relevant information\n\n"
                "Respond with valid JSON structured exactly as follows (with all fields spelled exactly as shown):\n"
                "```json\n"
                "{\n"
                "  \"personal_info\": {\n"
                "    \"name\": \"Full Name\",\n"
                "    \"email\": \"email@example.com\",\n"
                "    \"phone\": \"Phone Number\",\n"
                "    \"location\": \"City, State\"\n"
                "  },\n"
                "  \"summary\": \"Professional summary text...\",\n"
                "  \"experience\": [\n"
                "    {\n"
                "      \"company\": \"Company Name\",\n"
                "      \"title\": \"Job Title\",\n"
                "      \"startDate\": \"Start Date\",\n"
                "      \"endDate\": \"End Date or Present\",\n"
                "      \"description\": \"Bullet points of responsibilities and achievements...\"\n"
                "    }\n"
                "  ],\n"
                "  \"education\": [\n"
                "    {\n"
                "      \"institution\": \"University Name\",\n"
                "      \"degree\": \"Degree Type\",\n"
                "      \"field\": \"Field of Study\",\n"
                "      \"date\": \"Graduation Date\"\n"
                "    }\n"
                "  ],\n"
                "  \"skills\": [\"Skill 1\", \"Skill 2\", ...]\n"
                "}\n"
                "```\n"
                "Be extremely careful to extract accurate information. If a section is missing from the resume, include the key but leave it as an empty array or empty string as appropriate."
            )
        }
        
        prompt = default_prompts.get(prompt_name, "Please provide the content to analyze.")
        print(f"[DEBUG] Using default prompt for {prompt_name}")
        return prompt
    
    def parse_resume_image(self, image_path: str) -> Dict[str, Any]:
        """
        Parse a resume image using GPT-4 Vision
        
        Args:
            image_path: Path to the resume image file
            
        Returns:
            Dictionary containing structured resume data
        """
        print(f"[DEBUG] Parsing resume image with GPT-4 Vision: {image_path}")
        
        if not self.client:
            print("[DEBUG] OpenAI client not initialized, returning empty structure")
            return {
                "personal_info": {},
                "summary": "",
                "experience": [],
                "education": [],
                "skills": []
            }
        
        try:
            # Load and encode the image
            with open(image_path, "rb") as image_file:
                base64_image = base64.b64encode(image_file.read()).decode('utf-8')
                
            print(f"[DEBUG] Successfully encoded image: {len(base64_image)} bytes")
            
            # Load the parsing prompt
            prompt = self.load_prompt("parse_resume_image")
            print(f"[DEBUG] Loaded image parsing prompt: {len(prompt)} characters")
            
            # Call the OpenAI API with Vision capabilities
            print("[DEBUG] Calling OpenAI API with model: gpt-4o")
            response = self.client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {
                        "role": "system", 
                        "content": "You are an expert resume parser that extracts structured information from resume images."
                    },
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/jpeg;base64,{base64_image}"
                                }
                            }
                        ]
                    }
                ],
                temperature=0.3,
                max_tokens=4000,
                response_format={"type": "json_object"}
            )
            
            # Extract the JSON response
            result_json = response.choices[0].message.content
            print(f"[DEBUG] Received JSON response from OpenAI: {len(result_json)} characters")
            
            # Parse the JSON
            try:
                parsed_data = json.loads(result_json)
                print("[DEBUG] Successfully parsed JSON response")
                return parsed_data
            except json.JSONDecodeError as e:
                print(f"[DEBUG] Error parsing JSON response: {str(e)}")
                print(f"[DEBUG] Response content: {result_json[:100]}...")
                # Return a minimal structure
                return {
                    "personal_info": {},
                    "summary": "",
                    "experience": [],
                    "education": [],
                    "skills": []
                }
            
        except Exception as e:
            print(f"[DEBUG] Error parsing resume image with OpenAI: {str(e)}")
            # Return a minimal structure
            return {
                "personal_info": {},
                "summary": "",
                "experience": [],
                "education": [],
                "skills": []
            }
    
    def enhance_resume(self, resume_content: Dict[str, Any]) -> Dict[str, Any]:
        """
        Enhance a resume using GPT-4o
        
        Args:
            resume_content: Dictionary containing resume data
            
        Returns:
            Enhanced resume content
        """
        print(f"[DEBUG] Enhancing resume with OpenAI GPT-4o")
        
        if not self.client:
            print("[DEBUG] OpenAI client not initialized, returning original content")
            return resume_content
        
        try:
            # Convert resume to text format
            resume_text = self._resume_to_text(resume_content)
            print(f"[DEBUG] Converted resume to text format: {len(resume_text)} characters")
            
            # Load the enhancement prompt
            prompt = self.load_prompt("enhance_resume")
            formatted_prompt = prompt.format(resume_content=resume_text)
            print(f"[DEBUG] Formatted prompt: {len(formatted_prompt)} characters")
            
            # Call the OpenAI API
            print("[DEBUG] Calling OpenAI API with model: gpt-4o")
            response = self.client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": "You are an expert resume enhancer that improves resume content while maintaining structure."},
                    {"role": "user", "content": formatted_prompt}
                ],
                temperature=0.7,
                max_tokens=2000
            )
            
            # Extract the enhanced text
            enhanced_text = response.choices[0].message.content
            print(f"[DEBUG] Received response from OpenAI: {len(enhanced_text)} characters")
            print(f"[DEBUG] First 100 characters of response: {enhanced_text[:100]}...")
            
            # Parse the enhanced text back into resume structure
            enhanced_resume = self._text_to_resume(enhanced_text, resume_content)
            print("[DEBUG] Successfully parsed enhanced text back to resume structure")
            
            return enhanced_resume
            
        except Exception as e:
            print(f"[DEBUG] Error enhancing resume with OpenAI: {str(e)}")
            return resume_content
    
    def _resume_to_text(self, resume_content: Dict[str, Any]) -> str:
        """
        Convert resume dictionary to text format for OpenAI processing
        """
        print(f"[DEBUG] Converting resume to text format")
        text_parts = []
        
        # Personal Information
        if "personal_info" in resume_content:
            info = resume_content["personal_info"]
            text_parts.append("# Personal Information")
            if "name" in info:
                text_parts.append(f"Name: {info['name']}")
            if "email" in info:
                text_parts.append(f"Email: {info['email']}")
            if "phone" in info:
                text_parts.append(f"Phone: {info['phone']}")
            if "location" in info:
                text_parts.append(f"Location: {info['location']}")
            text_parts.append("")
            print(f"[DEBUG] Added personal info section")
        
        # Summary
        if "summary" in resume_content and resume_content["summary"]:
            text_parts.append("# Professional Summary")
            text_parts.append(resume_content["summary"])
            text_parts.append("")
            print(f"[DEBUG] Added summary section")
        
        # Work Experience
        if "experience" in resume_content and resume_content["experience"]:
            text_parts.append("# Work Experience")
            print(f"[DEBUG] Processing {len(resume_content['experience'])} experience entries")
            for exp in resume_content["experience"]:
                company = exp.get("company", "")
                title = exp.get("title", "")
                start_date = exp.get("startDate", "")
                end_date = exp.get("endDate", "Present" if exp.get("current", False) else "")
                
                text_parts.append(f"{title} at {company}")
                text_parts.append(f"{start_date} - {end_date}")
                
                description = exp.get("description", "")
                # Handle both string and list descriptions
                if isinstance(description, list):
                    for bullet in description:
                        text_parts.append(f"• {bullet}")
                else:
                    # Split by newlines or bullet points
                    lines = description.split("\n")
                    for line in lines:
                        line = line.strip()
                        if line:
                            # Add bullet point if not present
                            if not line.startswith("•") and not line.startswith("-"):
                                line = f"• {line}"
                            text_parts.append(line)
                text_parts.append("")
        
        # Education
        if "education" in resume_content and resume_content["education"]:
            text_parts.append("# Education")
            print(f"[DEBUG] Processing {len(resume_content['education'])} education entries")
            for edu in resume_content["education"]:
                institution = edu.get("institution", "")
                degree = edu.get("degree", "")
                field = edu.get("field", "")
                date = edu.get("date", "")
                
                text_parts.append(f"{degree} {field}")
                text_parts.append(f"{institution}, {date}")
                text_parts.append("")
        
        # Skills
        if "skills" in resume_content and resume_content["skills"]:
            text_parts.append("# Skills")
            if isinstance(resume_content["skills"], list):
                text_parts.append(", ".join(resume_content["skills"]))
            else:
                text_parts.append(resume_content["skills"])
            text_parts.append("")
            print(f"[DEBUG] Added skills section")
        
        result = "\n".join(text_parts)
        print(f"[DEBUG] Resume text conversion complete: {len(result)} characters")
        return result
    
    def _text_to_resume(self, enhanced_text: str, original_resume: Dict[str, Any]) -> Dict[str, Any]:
        """
        Convert enhanced text back to resume dictionary structure
        """
        print(f"[DEBUG] Converting enhanced text back to resume structure")
        # Create a copy of the original resume to preserve structure
        enhanced_resume = original_resume.copy()
        
        # Parse the sections
        sections = self._parse_sections(enhanced_text)
        print(f"[DEBUG] Parsed sections: {list(sections.keys())}")
        
        # Update summary if present
        if "Professional Summary" in sections and "summary" in enhanced_resume:
            enhanced_resume["summary"] = sections["Professional Summary"].strip()
            print(f"[DEBUG] Updated summary section")
        
        # Update experience if present
        if "Work Experience" in sections and "experience" in enhanced_resume:
            work_exp_text = sections["Work Experience"]
            exp_blocks = self._parse_experience_blocks(work_exp_text)
            print(f"[DEBUG] Parsed {len(exp_blocks)} experience blocks")
            
            # Update each experience entry
            for i, exp_block in enumerate(exp_blocks):
                if i < len(enhanced_resume["experience"]):
                    # Update description while preserving other fields
                    if "bullet_points" in exp_block:
                        # Handle different description field names
                        for field in ["description", "responsibilities", "bullet_points", "details"]:
                            if field in enhanced_resume["experience"][i]:
                                enhanced_resume["experience"][i][field] = exp_block["bullet_points"]
                                print(f"[DEBUG] Updated experience {i+1} {field}")
                                break
                        else:
                            # If no matching field found, use "description"
                            enhanced_resume["experience"][i]["description"] = exp_block["bullet_points"]
                            print(f"[DEBUG] Updated experience {i+1} description (default)")
        
        # Update skills if present
        if "Skills" in sections and "skills" in enhanced_resume:
            skills_text = sections["Skills"].strip()
            
            # If original skills is a list
            if isinstance(enhanced_resume["skills"], list):
                # Split by commas and clean up
                skills_list = [skill.strip() for skill in skills_text.split(",")]
                enhanced_resume["skills"] = skills_list
                print(f"[DEBUG] Updated skills list: {len(skills_list)} skills")
            else:
                enhanced_resume["skills"] = skills_text
                print(f"[DEBUG] Updated skills text: {len(skills_text)} characters")
        
        print(f"[DEBUG] Resume structure conversion complete")
        return enhanced_resume
    
    def _parse_sections(self, text: str) -> Dict[str, str]:
        """
        Parse text into sections based on markdown headers
        """
        sections = {}
        current_section = "General"
        current_content = []
        
        for line in text.split("\n"):
            if line.startswith("# "):
                # Save previous section
                if current_content:
                    sections[current_section] = "\n".join(current_content)
                    current_content = []
                
                # Start new section
                current_section = line.replace("# ", "").strip()
            else:
                current_content.append(line)
        
        # Save the last section
        if current_content:
            sections[current_section] = "\n".join(current_content)
        
        return sections
    
    def _parse_experience_blocks(self, work_exp_text: str) -> List[Dict[str, Any]]:
        """
        Parse work experience text into structured blocks
        """
        exp_blocks = []
        lines = work_exp_text.split("\n")
        
        current_block = None
        bullet_points = []
        
        for line in lines:
            line = line.strip()
            if not line:
                # Empty line means end of block
                if current_block is not None and bullet_points:
                    current_block["bullet_points"] = bullet_points
                    exp_blocks.append(current_block)
                    current_block = None
                    bullet_points = []
            elif line.startswith("•") or line.startswith("-"):
                # This is a bullet point
                if current_block is not None:
                    bullet_point = line[1:].strip()
                    if bullet_point:
                        bullet_points.append(bullet_point)
            elif " at " in line and current_block is None:
                # This looks like a job title line
                current_block = {"title": line}
                bullet_points = []
        
        # Add the last block if it exists
        if current_block is not None and bullet_points:
            current_block["bullet_points"] = bullet_points
            exp_blocks.append(current_block)
        
        return exp_blocks 
class PDFParser:
    def __init__(self, openai_api_key=None):
        # Initialize any PDF parsing libraries or configurations here
        try:
            # Try to import PDF parsing libraries
            import pdfplumber
            self.pdfplumber = pdfplumber
            self.pdf_library_loaded = True
        except ImportError:
            print("Warning: pdfplumber not installed, using mock data for PDF parsing")
            self.pdf_library_loaded = False
            
        # Try to import document handling libraries for template previews
        try:
            import docx2pdf
            self.docx2pdf_loaded = True
        except ImportError:
            print("Warning: docx2pdf not installed, preview generation will be limited")
            self.docx2pdf_loaded = False
            
        # Initialize OpenAI Manager for AI capabilities
        self.openai_available = False
        self.openai_manager = None
        
        if openai_api_key:
            try:
                from openai_manager import OpenAIManager
                self.openai_manager = OpenAIManager(api_key=openai_api_key)
                self.openai_available = True
                print("OpenAI manager initialized for PDF parsing")
            except ImportError:
                print("Warning: OpenAI manager not available, AI functions will be limited")
    
    def parse_resume_image(self, image_path):
        """
        Parse a resume image using OpenAI Vision API
        
        Args:
            image_path (str): Path to the image file
            
        Returns:
            dict: Complete resume data structure
        """
        print(f"[DEBUG] Parsing resume from image: {image_path}")
        
        if not self.openai_available or not self.openai_manager:
            print("[DEBUG] OpenAI not available, returning mock data")
            return {"experience": self.get_mock_experiences()}
        
        try:
            # Use OpenAI to parse the image
            resume_data = self.openai_manager.parse_resume_image(image_path)
            print(f"[DEBUG] Successfully parsed resume image with OpenAI")
            
            # Make sure all required fields are present
            if not "experience" in resume_data or not resume_data["experience"]:
                resume_data["experience"] = []
            
            if not "education" in resume_data:
                resume_data["education"] = []
                
            if not "skills" in resume_data:
                resume_data["skills"] = []
                
            if not "personal_info" in resume_data:
                resume_data["personal_info"] = {}
                
            if not "summary" in resume_data:
                resume_data["summary"] = ""
            
            return resume_data
            
        except Exception as e:
            print(f"[DEBUG] Error parsing resume image: {str(e)}")
            return {"experience": self.get_mock_experiences()}
    
    def parse_pdf_with_ai(self, pdf_path):
        """
        Parse a PDF resume using OpenAI for enhanced extraction
        
        Args:
            pdf_path (str): Path to the PDF file
            
        Returns:
            dict: Complete resume data structure
        """
        # First extract text from PDF
        extracted_text = self._extract_text_from_pdf(pdf_path)
        
        if not extracted_text or not self.openai_available:
            print("Falling back to basic PDF parsing")
            return {"experience": self.parse_pdf(pdf_path)}
        
        try:
            # Create a prompt for GPT to extract structured data
            prompt = f"""
            Extract the following structured information from this resume:
            
            - Personal Information (name, email, phone, location)
            - Professional Summary
            - Work Experience (including title, company, dates, and descriptions)
            - Education
            - Skills
            
            Resume Text:
            {extracted_text}
            
            Respond with a clean, structured JSON format.
            """
            
            # Call OpenAI to extract structured data
            from openai import OpenAI
            client = OpenAI(api_key=self.openai_manager.api_key)
            
            response = client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": "You are an expert resume parser that extracts structured information from resume text."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=2000,
                response_format={"type": "json_object"}
            )
            
            # Parse JSON response
            import json
            try:
                parsed_data = json.loads(response.choices[0].message.content)
                return parsed_data
            except json.JSONDecodeError:
                print("Error parsing OpenAI response as JSON")
                return {"experience": self.parse_pdf(pdf_path)}
                
        except Exception as e:
            print(f"Error parsing PDF with AI: {str(e)}")
            return {"experience": self.parse_pdf(pdf_path)}
    
    def _extract_text_from_pdf(self, pdf_path):
        """
        Extract raw text from a PDF file
        
        Args:
            pdf_path (str): Path to the PDF file
            
        Returns:
            str: Extracted text from the PDF
        """
        if not self.pdf_library_loaded:
            return ""
            
        try:
            with self.pdfplumber.open(pdf_path) as pdf:
                text = ""
                for page in pdf.pages:
                    text += page.extract_text() or ""
                return text
        except Exception as e:
            print(f"Error extracting text from PDF: {str(e)}")
            return ""
    
    def parse_pdf(self, pdf_path):
        """
        Parse a PDF resume and extract experiences.
        
        Args:
            pdf_path (str): Path to the PDF file
            
        Returns:
            list: A list of experience dictionaries
        """
        try:
            print(f"Parsing PDF from {pdf_path}")
            
            # If we have a PDF library loaded, try to extract real data
            if self.pdf_library_loaded:
                try:
                    return self._extract_from_pdf(pdf_path)
                except Exception as e:
                    print(f"Error extracting from PDF, falling back to mock data: {str(e)}")
                    # Fall back to mock data if extraction fails
            
            # Mock response for demonstration purposes
            return self.get_mock_experiences()
            
        except Exception as e:
            print(f"Error parsing PDF: {str(e)}")
            return self.get_mock_experiences()
    
    def get_mock_experiences(self):
        """
        Generate mock experience data for demonstration
        
        Returns:
            list: A list of mock experience dictionaries
        """
        return [
            {
                "company": "Tech Solutions Inc.",
                "title": "Senior Software Engineer",
                "startDate": "January 2021",
                "endDate": "Present",
                "current": True,
                "description": "Led development of cloud-based applications using modern frameworks.\nImplemented CI/CD pipelines to improve deployment efficiency.\nMentored junior developers and conducted code reviews."
            },
            {
                "company": "Digital Innovations LLC",
                "title": "Software Developer",
                "startDate": "June 2018",
                "endDate": "December 2020",
                "current": False,
                "description": "Developed web applications using React and Node.js.\nImplemented RESTful APIs and integrated with third-party services.\nCollaborated with UX designers to implement responsive interfaces."
            }
        ]
    
    def _extract_from_pdf(self, pdf_path):
        """
        Extract experience data from a PDF using pdfplumber.
        
        Args:
            pdf_path (str): Path to the PDF file
            
        Returns:
            list: A list of experience dictionaries
        """
        experiences = []
        
        with self.pdfplumber.open(pdf_path) as pdf:
            text = ""
            # Extract text from all pages
            for page in pdf.pages:
                text += page.extract_text() or ""
            
            # Split text into sections
            sections = text.split("\n\n")
            
            # Look for experience sections
            experience_section = None
            for i, section in enumerate(sections):
                if "EXPERIENCE" in section.upper() or "EMPLOYMENT" in section.upper() or "WORK HISTORY" in section.upper():
                    experience_section = i
                    break
            
            if experience_section is not None:
                # Process experience section
                current_company = None
                current_title = None
                current_dates = None
                current_description = []
                
                # Look at blocks after the experience section
                for block in sections[experience_section+1:]:
                    # Skip short blocks that might be section headers
                    if len(block) < 20 and block.isupper():
                        break
                    
                    lines = block.strip().split("\n")
                    
                    # Check if this is likely a new job entry (has a date)
                    date_line = False
                    for line in lines:
                        # Check for date patterns
                        if any(date_indicator in line.lower() for date_indicator in ["present", "current", "2020", "2021", "2022", "2023", "2024", "jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]):
                            date_line = True
                            break
                    
                    if date_line:
                        # Save previous experience if we have one
                        if current_company and current_title:
                            experiences.append({
                                "company": current_company,
                                "title": current_title,
                                "startDate": current_dates.split("-")[0].strip() if "-" in current_dates else current_dates,
                                "endDate": current_dates.split("-")[1].strip() if "-" in current_dates else "Present",
                                "current": "present" in current_dates.lower() or "current" in current_dates.lower(),
                                "description": "\n".join(current_description)
                            })
                        
                        # Start new experience
                        current_dates = lines[0].strip()
                        current_company = lines[1].strip() if len(lines) > 1 else "Unknown Company"
                        current_title = lines[2].strip() if len(lines) > 2 else "Unknown Position"
                        current_description = []
                        
                        # Add bullet points if they exist
                        for line in lines[3:]:
                            if line.strip():
                                current_description.append(line.strip())
                    else:
                        # If not a date line, assume it's part of the current job description
                        for line in lines:
                            if line.strip():
                                current_description.append(line.strip())
                
                # Add the last experience
                if current_company and current_title:
                    experiences.append({
                        "company": current_company,
                        "title": current_title,
                        "startDate": current_dates.split("-")[0].strip() if "-" in current_dates else current_dates,
                        "endDate": current_dates.split("-")[1].strip() if "-" in current_dates else "Present",
                        "current": "present" in current_dates.lower() or "current" in current_dates.lower(),
                        "description": "\n".join(current_description)
                    })
        
        # If we couldn't extract any experiences, add a default one
        if not experiences:
            experiences.append({
                "title": "Position Extracted from Resume",
                "company": "Company Extracted from Resume",
                "startDate": "Date extracted from resume",
                "endDate": "Present",
                "current": True,
                "description": "Resume content extracted but needs formatting."
            })
        
        return experiences
    
    def generate_template_preview(self, template_type, template_name):
        """
        Generate a preview for a template.
        
        Args:
            template_type (str): Type of template ('resume' or 'cover')
            template_name (str): Name of the template file
            
        Returns:
            str: Path to the generated preview
        """
        import os
        
        # Calculate paths
        template_dir = os.path.join(os.path.dirname(__file__), 'template', template_type)
        preview_dir = os.path.join(os.path.dirname(__file__), 'static', 'previews', template_type)
        
        # Create directories if they don't exist
        os.makedirs(preview_dir, exist_ok=True)
        
        template_path = os.path.join(template_dir, template_name)
        preview_path = os.path.join(preview_dir, template_name.replace('.docx', '.png'))
        
        # Check if preview already exists
        if os.path.exists(preview_path):
            print(f"Preview for {template_name} already exists")
            return preview_path
        
        # For demonstration purposes, we'll just return the path without generating
        print(f"Would generate preview for {template_name}")
        return preview_path
    
    def apply_template(self, template_type, template_name, content_data, output_path):
        """
        Apply a template to content data and generate a document.
        
        Args:
            template_type (str): Type of template ('resume' or 'cover')
            template_name (str): Name of the template file
            content_data (dict): Content to populate the template with
            output_path (str): Path to save the generated document
            
        Returns:
            str: Path to the generated document
        """
        import os
        
        # Calculate template path
        template_dir = os.path.join(os.path.dirname(__file__), 'template', template_type)
        template_path = os.path.join(template_dir, template_name)
        
        if not os.path.exists(template_path):
            raise ValueError(f"Template {template_name} not found")
        
        # In a real implementation, this would generate a document using the template and content
        # For the scope of this task, we'll just copy the template
        import shutil
        shutil.copy(template_path, output_path)
        
        return output_path 
class ResumeEditor:
    def __init__(self, openai_api_key=None):
        # Initialize any configurations or models needed for resume editing
        self.action_verbs = [
            "achieved", "improved", "trained", "maintained", "managed", "created",
            "resolved", "volunteered", "influenced", "increased", "decreased",
            "researched", "authored", "developed", "launched", "implemented",
            "designed", "coordinated", "directed", "established", "generated",
            "led", "organized", "performed", "planned", "produced", "proposed",
            "provided", "reduced", "spearheaded", "transformed", "streamlined"
        ]
        
        self.metric_keywords = [
            "increased", "reduced", "improved", "generated", "achieved",
            "exceeded", "delivered", "under budget", "ahead of schedule",
            "percent", "%", "ROI", "revenue", "savings", "growth", "retention"
        ]
        
        # Cache available templates
        self._resume_templates = None
        self._cover_templates = None
        
        # Initialize OpenAI integration
        try:
            from openai_manager import OpenAIManager
            self.openai_manager = OpenAIManager(api_key=openai_api_key)
            self.openai_available = True
        except ImportError:
            print("OpenAI integration not available")
            self.openai_available = False
    
    def enhance_resume_with_ai(self, resume_data):
        """
        Enhance resume data using OpenAI GPT-4o
        
        Args:
            resume_data (dict): Resume data to enhance
            
        Returns:
            dict: Enhanced resume data
        """
        if not self.openai_available:
            print("OpenAI integration not available, falling back to rule-based enhancement")
            # If OpenAI is not available, fall back to rule-based improvement
            if "experience" in resume_data and resume_data["experience"]:
                resume_data["experience"] = self.improve_experiences(resume_data["experience"])
            return resume_data
        
        try:
            # Use OpenAI to enhance the resume
            enhanced_resume = self.openai_manager.enhance_resume(resume_data)
            return enhanced_resume
        except Exception as e:
            print(f"Error enhancing resume with AI: {str(e)}")
            # Fall back to rule-based improvement
            if "experience" in resume_data and resume_data["experience"]:
                resume_data["experience"] = self.improve_experiences(resume_data["experience"])
            return resume_data
    
    def improve_experiences(self, experiences):
        """
        Improve resume experiences by enhancing descriptions and formatting.
        
        Args:
            experiences (list): List of experience dictionaries
            
        Returns:
            list: List of improved experience dictionaries
        """
        improved_experiences = []
        
        for exp in experiences:
            # Create a copy of the experience to modify
            improved_exp = exp.copy()
            
            # Check if description field exists, and handle different possible keys
            description_key = None
            for key in ['description', 'responsibilities', 'bullet_points', 'details']:
                if key in improved_exp and improved_exp[key]:
                    description_key = key
                    break
            
            # No description to improve
            if description_key is None:
                improved_experiences.append(improved_exp)
                continue
            
            description = improved_exp[description_key]
            
            # If description is a string, convert to list for processing
            is_string = isinstance(description, str)
            if is_string:
                # Split by newlines or bullet points
                if '\n' in description:
                    descriptions = [d.strip() for d in description.split('\n') if d.strip()]
                elif '• ' in description:
                    descriptions = [d.strip() for d in description.split('• ') if d.strip()]
                elif '- ' in description:
                    descriptions = [d.strip() for d in description.split('- ') if d.strip()]
                else:
                    descriptions = [description]
            else:
                descriptions = description if isinstance(description, list) else [description]
            
            # Process each bullet point
            improved_descriptions = []
            for desc in descriptions:
                # Skip empty descriptions
                if not desc:
                    continue
                    
                # Add more powerful action verbs
                lower_desc = desc.lower()
                
                # Check if it starts with a weak verb
                has_action_verb = any(lower_desc.startswith(verb) for verb in self.action_verbs)
                if not has_action_verb:
                    # Find appropriate action verb based on context
                    if any(kw in lower_desc for kw in ["create", "build", "develop", "implement"]):
                        desc = f"Developed {desc[0].lower()}{desc[1:]}"
                    elif any(kw in lower_desc for kw in ["manage", "lead", "direct"]):
                        desc = f"Led {desc[0].lower()}{desc[1:]}"
                    elif any(kw in lower_desc for kw in ["increase", "grow", "improve"]):
                        desc = f"Improved {desc[0].lower()}{desc[1:]}"
                    else:
                        desc = f"Executed {desc[0].lower()}{desc[1:]}"
                
                # Add metrics if not present
                has_metrics = any(metric in lower_desc for metric in self.metric_keywords)
                if not has_metrics:
                    role_title = improved_exp.get('title', '').lower()
                    if "software" in role_title or "developer" in role_title:
                        desc = f"{desc}, resulting in 20% improved application performance"
                    elif "manager" in role_title or "lead" in role_title:
                        desc = f"{desc}, leading to 15% increase in team productivity"
                    elif "sales" in role_title or "marketing" in role_title:
                        desc = f"{desc}, contributing to 25% revenue growth"
                    else:
                        desc = f"{desc}, achieving 18% improved efficiency"
                
                improved_descriptions.append(desc)
            
            # Update the experience with improved descriptions
            if is_string:
                improved_exp[description_key] = '\n'.join(improved_descriptions)
            else:
                improved_exp[description_key] = improved_descriptions
            
            improved_experiences.append(improved_exp)
        
        return improved_experiences
    
    def get_resume_templates(self):
        """
        Get list of available resume templates.
        
        Returns:
            list: List of template dictionaries
        """
        # If templates are already cached, return them
        if self._resume_templates is not None:
            return self._resume_templates
        
        import os
        
        # Get templates from the template directory
        template_dir = os.path.join(os.path.dirname(__file__), 'template', 'resume')
        if not os.path.exists(template_dir):
            self._resume_templates = []
            return self._resume_templates
        
        templates = []
        for filename in os.listdir(template_dir):
            if filename.endswith('.docx'):
                template_name = os.path.splitext(filename)[0]
                templates.append({
                    "id": template_name.lower().replace(' ', '_'),
                    "name": template_name,
                    "filename": filename
                })
        
        # Cache templates for future use
        self._resume_templates = templates
        return templates
    
    def get_cover_templates(self):
        """
        Get list of available cover letter templates.
        
        Returns:
            list: List of template dictionaries
        """
        # If templates are already cached, return them
        if self._cover_templates is not None:
            return self._cover_templates
        
        import os
        
        # Get templates from the template directory
        template_dir = os.path.join(os.path.dirname(__file__), 'template', 'cover')
        if not os.path.exists(template_dir):
            self._cover_templates = []
            return self._cover_templates
        
        templates = []
        for filename in os.listdir(template_dir):
            if filename.endswith('.docx'):
                template_name = os.path.splitext(filename)[0]
                templates.append({
                    "id": template_name.lower().replace(' ', '_'),
                    "name": template_name,
                    "filename": filename
                })
        
        # Cache templates for future use
        self._cover_templates = templates
        return templates
    
    def get_template_by_id(self, template_type, template_id):
        """
        Get template details by ID.
        
        Args:
            template_type (str): Type of template (resume/cover)
            template_id (str): ID of the template
            
        Returns:
            dict: Template details or None if not found
        """
        templates = self.get_resume_templates() if template_type == 'resume' else self.get_cover_templates()
        
        for template in templates:
            if template['id'] == template_id:
                return template
        
        return None
    
    def apply_template_to_resume(self, resume_data, template_id):
        """
        Apply a template to resume data and generate a document.
        
        Args:
            resume_data (dict): Resume data to apply to the template
            template_id (str): ID of the template to use
            
        Returns:
            str: Path to the generated document
        """
        template = self.get_template_by_id('resume', template_id)
        if not template:
            raise ValueError(f"Template with ID '{template_id}' not found")
        
        # In a real implementation, this would fill the template with resume data
        # For the scope of this task, we'll just use the PDF parser to handle templating
        from pdf_parser import PDFParser
        parser = PDFParser()
        
        import os
        import tempfile
        
        # Create temporary output path
        output_path = tempfile.mktemp(suffix='.docx')
        
        # Apply template
        return parser.apply_template('resume', template['filename'], resume_data, output_path)
    
    def apply_template_to_cover_letter(self, cover_letter_data, template_id):
        """
        Apply a template to cover letter data and generate a document.
        
        Args:
            cover_letter_data (dict): Cover letter data to apply to the template
            template_id (str): ID of the template to use
            
        Returns:
            str: Path to the generated document
        """
        template = self.get_template_by_id('cover', template_id)
        if not template:
            raise ValueError(f"Template with ID '{template_id}' not found")
        
        # In a real implementation, this would fill the template with cover letter data
        # For the scope of this task, we'll just use the PDF parser to handle templating
        from pdf_parser import PDFParser
        parser = PDFParser()
        
        import os
        import tempfile
        
        # Create temporary output path
        output_path = tempfile.mktemp(suffix='.docx')
        
        # Apply template
        return parser.apply_template('cover', template['filename'], cover_letter_data, output_path) 
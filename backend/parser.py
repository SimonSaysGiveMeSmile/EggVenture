import os
import re
import json
import time
from datetime import datetime
import pdfplumber
import PyPDF2

class ResumeParser:
    def __init__(self):
        self.sections = {
            'experience': ['experience', 'employment', 'work history', 'professional experience'],
            'education': ['education', 'academic', 'qualifications'],
            'skills': ['skills', 'technical skills', 'competencies'],
            'summary': ['summary', 'profile', 'objective'],
            'contact': ['contact', 'personal details', 'contact information']
        }
    
    def extract_text_from_pdf(self, pdf_path):
        """Extract text from a PDF file using pdfplumber."""
        try:
            text = ""
            with pdfplumber.open(pdf_path) as pdf:
                for page in pdf.pages:
                    text += page.extract_text() or ""
            
            # If pdfplumber fails, try PyPDF2 as a fallback
            if not text.strip():
                print(f"pdfplumber failed, trying PyPDF2 for {pdf_path}")
                with open(pdf_path, 'rb') as file:
                    reader = PyPDF2.PdfReader(file)
                    for page in reader.pages:
                        text += page.extract_text() or ""
            
            return text
        except Exception as e:
            print(f"Error extracting text from PDF: {e}")
            return ""
    
    def detect_sections(self, text):
        """Detect different sections in the resume."""
        result = {}
        lines = text.split('\n')
        current_section = None
        
        # Define patterns for section headings
        section_patterns = {
            'experience': r'\b(work|professional|employment)\s*(experience|history)\b',
            'education': r'\b(education|academic|qualifications)\b',
            'skills': r'\b(skills|technical skills|competencies)\b',
            'summary': r'\b(summary|profile|objective)\b',
            'contact': r'\b(contact|personal details|contact information)\b'
        }
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            # Check if the line is a section heading
            for section, pattern in section_patterns.items():
                if re.search(pattern, line.lower()):
                    current_section = section
                    result[current_section] = []
                    break
            
            # Add line to current section
            if current_section and current_section in result:
                result[current_section].append(line)
        
        return result
    
    def parse_experiences(self, text):
        """Parse work experiences from text."""
        sections = self.detect_sections(text)
        experiences = []
        
        if 'experience' in sections:
            exp_text = '\n'.join(sections['experience'])
            
            # Define pattern for job entries with common formats
            # Looking for patterns like "Company Name | Position | Date - Date"
            # or "Position at Company Name, Date - Date"
            job_pattern = r'(.+?)(?:\s*[|@-]\s*|\bat\b\s*)(.+?)(?:\s*[|,]\s*)(.+?)\s*(?:-|to|–)\s*(.+?)(?:\n|$)'
            
            matches = re.findall(job_pattern, exp_text)
            
            for match in matches:
                # Determine which match component is likely the company, title, and dates
                components = list(match)
                # Clean and analyze components to determine which is which
                cleaned_components = [c.strip() for c in components]
                
                # Extract the job experience and add structured data
                exp = {
                    'company': '',
                    'title': '',
                    'startDate': '',
                    'endDate': '',
                    'description': '',
                    'id': f"exp_{int(time.time() * 1000)}_{len(experiences)}"
                }
                
                # Simple heuristic - if it contains date patterns, likely a date field
                date_pattern = r'\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december|\d{4}|\d{1,2}/\d{1,2}|\d{1,2}-\d{1,2})\b'
                
                # Assign components based on heuristics
                date_components = []
                non_date_components = []
                
                for comp in cleaned_components:
                    if re.search(date_pattern, comp.lower()):
                        date_components.append(comp)
                    else:
                        non_date_components.append(comp)
                
                # Assign dates if found
                if len(date_components) >= 2:
                    exp['startDate'] = date_components[0]
                    exp['endDate'] = date_components[1]
                elif len(date_components) == 1:
                    dates = date_components[0].split('-')
                    if len(dates) == 2:
                        exp['startDate'] = dates[0].strip()
                        exp['endDate'] = dates[1].strip()
                    else:
                        exp['startDate'] = date_components[0]
                        exp['endDate'] = 'Present'
                
                # Assign company and title
                if len(non_date_components) >= 2:
                    # Common pattern is "Position at Company"
                    if 'at' in non_date_components[0]:
                        parts = non_date_components[0].split('at')
                        exp['title'] = parts[0].strip()
                        exp['company'] = parts[1].strip()
                    else:
                        exp['title'] = non_date_components[0]
                        exp['company'] = non_date_components[1]
                elif len(non_date_components) == 1:
                    # If only one non-date component, it could be either company or title
                    exp['title'] = non_date_components[0]
                
                # Extract job description - find text that follows after the job header
                if match:
                    job_header = ''.join(match)
                    start_idx = exp_text.find(job_header) + len(job_header)
                    next_job_idx = float('inf')
                    
                    # Find the start of the next job entry
                    for m in matches:
                        other_header = ''.join(m)
                        if other_header != job_header:
                            idx = exp_text.find(other_header)
                            if idx > start_idx and idx < next_job_idx:
                                next_job_idx = idx
                    
                    # Extract text between current job and next job (or end of section)
                    end_idx = next_job_idx if next_job_idx != float('inf') else len(exp_text)
                    description = exp_text[start_idx:end_idx].strip()
                    
                    # Clean up the description
                    exp['description'] = description
                
                experiences.append(exp)
        
        return experiences
    
    def parse_resume(self, pdf_path):
        """Parse a resume PDF into structured data."""
        try:
            # Extract text from PDF
            text = self.extract_text_from_pdf(pdf_path)
            if not text:
                return None
            
            # Parse experiences
            experiences = self.parse_experiences(text)
            
            # Compose structured resume data
            resume_data = {
                'experiences': experiences,
                'parsed_date': datetime.now().isoformat(),
                'source_file': os.path.basename(pdf_path)
            }
            
            return resume_data
        except Exception as e:
            print(f"Error parsing resume: {e}")
            return None
    
    def merge_experiences(self, existing_experiences, new_experiences):
        """Merge new experiences with existing ones, avoiding duplicates."""
        if not existing_experiences:
            return new_experiences
        
        result = existing_experiences.copy()
        added_experiences = []
        
        for new_exp in new_experiences:
            is_duplicate = False
            
            # Check if this experience is already in the existing list
            for exist_exp in existing_experiences:
                # Check for similarity in company and title
                if (self._similarity(new_exp.get('company', ''), exist_exp.get('company', '')) > 0.7 and
                    self._similarity(new_exp.get('title', ''), exist_exp.get('title', '')) > 0.7):
                    is_duplicate = True
                    break
            
            if not is_duplicate:
                new_exp['id'] = f"exp_{int(time.time() * 1000)}_{len(result)}"
                result.append(new_exp)
                added_experiences.append(new_exp)
        
        return result, added_experiences
    
    def _similarity(self, str1, str2):
        """Calculate string similarity ratio (simplified)."""
        # Convert to lowercase and remove extra spaces
        s1 = ' '.join(str1.lower().split())
        s2 = ' '.join(str2.lower().split())
        
        # Quick check for exact match
        if s1 == s2:
            return 1.0
        
        # Very simple similarity check - can be improved with more sophisticated methods
        # like Levenshtein distance
        common_words = set(s1.split()) & set(s2.split())
        all_words = set(s1.split()) | set(s2.split())
        
        if not all_words:
            return 0.0
            
        return len(common_words) / len(all_words)
    
    def save_experiences(self, user_id, experiences):
        """Save experiences to the user's experiences file."""
        experiences_file = f"users/{user_id}/experiences/experiences.json"
        os.makedirs(os.path.dirname(experiences_file), exist_ok=True)
        
        with open(experiences_file, 'w') as f:
            json.dump({'experiences': experiences}, f, indent=2)
        
        return True
    
    def load_experiences(self, user_id):
        """Load experiences from the user's experiences file."""
        experiences_file = f"users/{user_id}/experiences/experiences.json"
        
        if not os.path.exists(experiences_file):
            return []
        
        with open(experiences_file, 'r') as f:
            data = json.load(f)
            return data.get('experiences', [])
    
    def parse_cover_letter(self, pdf_path):
        """Parse a cover letter PDF."""
        text = self.extract_text_from_pdf(pdf_path)
        
        # Simple cover letter parsing - extract recipient and content
        lines = text.split('\n')
        recipient = ""
        content = ""
        
        # Look for recipient info at beginning
        for i, line in enumerate(lines[:10]):  # Check first 10 lines for recipient
            if re.search(r'\b(dear|to|attention)\b', line.lower()):
                recipient = line
                content = '\n'.join(lines[i+1:])
                break
        
        if not recipient:
            # If no clear recipient found, take everything
            content = text
        
        return {
            'recipient': recipient,
            'content': content,
            'parsed_date': datetime.now().isoformat(),
            'source_file': os.path.basename(pdf_path)
        } 
import os
import json
import time
from datetime import datetime
import openai
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT

class ResumeEditor:
    def __init__(self):
        # Initialize OpenAI client with provided key
        self.gpt_client = openai.Client(api_key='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')
    
    def improve_experiences(self, experiences):
        """Use GPT to improve job experience descriptions."""
        improved_experiences = []
        
        for exp in experiences:
            # Prepare prompt for GPT
            prompt = f"""
            Please improve this job experience description, making it more impactful, concise, and effective for a resume:
            
            Company: {exp.get('company', '')}
            Title: {exp.get('title', '')}
            Period: {exp.get('startDate', '')} to {exp.get('endDate', '')}
            
            Original Description:
            {exp.get('description', '')}
            
            Improve the description with:
            1. Strong action verbs
            2. Quantifiable achievements
            3. Clear and concise bullet points
            4. Relevant skills and technologies
            5. Remove filler words and passive voice
            
            Return ONLY the improved description text.
            """
            
            try:
                response = self.gpt_client.chat.completions.create(
                    model="gpt-4o",
                    messages=[
                        {"role": "system", "content": "You are a professional resume writer with expertise in improving job descriptions to be more impactful."},
                        {"role": "user", "content": prompt}
                    ],
                    max_tokens=500
                )
                
                # Extract improved description from response
                improved_description = response.choices[0].message.content.strip()
                
                # Copy original experience and update description
                improved_exp = exp.copy()
                improved_exp['description'] = improved_description
                improved_exp['improved'] = True
                
                improved_experiences.append(improved_exp)
                
                # Avoid hitting rate limits
                time.sleep(1)
                
            except Exception as e:
                print(f"Error improving experience with GPT: {e}")
                # In case of error, keep the original
                improved_experiences.append(exp)
        
        return improved_experiences
    
    def generate_resume_suggestions(self, user_data):
        """Generate overall resume suggestions using GPT."""
        try:
            # Extract experiences to create a prompt
            experiences_text = ""
            
            if 'experiences' in user_data:
                for exp in user_data['experiences']:
                    experiences_text += f"Company: {exp.get('company', '')}\n"
                    experiences_text += f"Title: {exp.get('title', '')}\n"
                    experiences_text += f"Period: {exp.get('startDate', '')} to {exp.get('endDate', '')}\n"
                    experiences_text += f"Description: {exp.get('description', '')}\n\n"
            
            prompt = f"""
            Based on the following resume information, provide 3-5 specific suggestions for improving the overall resume:
            
            {experiences_text}
            
            Please provide actionable suggestions for improving:
            1. Structure and formatting
            2. Content and impact of descriptions
            3. Skills presentation
            4. Overall professional narrative
            
            Format your response as a JSON list of suggestion objects with "title" and "description" fields.
            """
            
            response = self.gpt_client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": "You are an expert resume consultant who helps job seekers improve their resumes."},
                    {"role": "user", "content": prompt}
                ],
                response_format={"type": "json_object"},
                max_tokens=800
            )
            
            # Extract suggestions from response
            suggestions_text = response.choices[0].message.content.strip()
            
            # Parse JSON response
            try:
                suggestions = json.loads(suggestions_text)
                return suggestions
            except json.JSONDecodeError:
                print("Error parsing GPT suggestions JSON")
                return {"suggestions": [{"title": "Error", "description": "Could not generate suggestions at this time."}]}
            
        except Exception as e:
            print(f"Error generating resume suggestions: {e}")
            return {"suggestions": [{"title": "Error", "description": "Could not generate suggestions at this time."}]}
    
    def generate_improved_resume_pdf(self, user_id, user_data, output_filename=None):
        """Generate an improved resume PDF with reportlab."""
        try:
            if not output_filename:
                timestamp = int(time.time())
                output_filename = f"users/{user_id}/resumes/resume-improved-{timestamp}.pdf"
            
            os.makedirs(os.path.dirname(output_filename), exist_ok=True)
            
            # Create the PDF document
            doc = SimpleDocTemplate(output_filename, pagesize=letter)
            elements = []
            
            # Define styles
            styles = getSampleStyleSheet()
            styles.add(ParagraphStyle(name='Title', parent=styles['Heading1'], alignment=TA_CENTER, fontName='Helvetica-Bold', fontSize=16))
            styles.add(ParagraphStyle(name='Subtitle', parent=styles['Heading2'], fontName='Helvetica-Bold', fontSize=12))
            styles.add(ParagraphStyle(name='ContactInfo', parent=styles['Normal'], alignment=TA_CENTER, fontSize=10))
            styles.add(ParagraphStyle(name='SectionTitle', parent=styles['Heading3'], fontName='Helvetica-Bold', fontSize=12, spaceAfter=6))
            styles.add(ParagraphStyle(name='CompanyTitle', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=11))
            styles.add(ParagraphStyle(name='JobDetails', parent=styles['Normal'], fontSize=10, leftIndent=20))
            
            # Add name and contact info
            elements.append(Paragraph(user_data.get('name', 'John Doe'), styles['Title']))
            elements.append(Spacer(1, 10))
            
            contact_info = user_data.get('contact_info', {})
            contact_text = f"{contact_info.get('email', 'email@example.com')} | {contact_info.get('phone', '555-555-5555')} | {contact_info.get('location', 'City, State')}"
            elements.append(Paragraph(contact_text, styles['ContactInfo']))
            elements.append(Spacer(1, 20))
            
            # Add summary if available
            if 'summary' in user_data:
                elements.append(Paragraph("PROFESSIONAL SUMMARY", styles['SectionTitle']))
                elements.append(Paragraph(user_data['summary'], styles['Normal']))
                elements.append(Spacer(1, 20))
            
            # Add experiences
            if 'experiences' in user_data and user_data['experiences']:
                elements.append(Paragraph("WORK EXPERIENCE", styles['SectionTitle']))
                elements.append(Spacer(1, 5))
                
                for exp in user_data['experiences']:
                    # Company and title
                    company_title = f"{exp.get('title', 'Position')} - {exp.get('company', 'Company')}"
                    elements.append(Paragraph(company_title, styles['CompanyTitle']))
                    
                    # Dates
                    date_range = f"{exp.get('startDate', '')} - {exp.get('endDate', '')}"
                    elements.append(Paragraph(date_range, styles['JobDetails']))
                    elements.append(Spacer(1, 5))
                    
                    # Description - convert bullet points if they exist
                    description = exp.get('description', '')
                    if description:
                        # Check if description contains bullet points
                        if '•' in description or '*' in description or '-' in description:
                            # Split by common bullet point markers
                            for line in description.split('\n'):
                                line = line.strip()
                                if line.startswith('•') or line.startswith('*') or line.startswith('-'):
                                    # Clean up the bullet point
                                    line = line.lstrip('•*- ').strip()
                                    elements.append(Paragraph(f"• {line}", styles['JobDetails']))
                                elif line:
                                    elements.append(Paragraph(line, styles['JobDetails']))
                        else:
                            # If no bullet points, add as regular paragraph
                            elements.append(Paragraph(description, styles['JobDetails']))
                    
                    elements.append(Spacer(1, 15))
            
            # Add education if available
            if 'education' in user_data and user_data['education']:
                elements.append(Paragraph("EDUCATION", styles['SectionTitle']))
                elements.append(Spacer(1, 5))
                
                for edu in user_data['education']:
                    # Degree and institution
                    degree_institution = f"{edu.get('degree', 'Degree')} - {edu.get('institution', 'Institution')}"
                    elements.append(Paragraph(degree_institution, styles['CompanyTitle']))
                    
                    # Year
                    if 'year' in edu:
                        elements.append(Paragraph(edu['year'], styles['JobDetails']))
                    
                    # Description if available
                    if 'description' in edu and edu['description']:
                        elements.append(Paragraph(edu['description'], styles['JobDetails']))
                    
                    elements.append(Spacer(1, 10))
            
            # Add skills if available
            if 'skills' in user_data and user_data['skills']:
                elements.append(Paragraph("SKILLS", styles['SectionTitle']))
                
                # Create a formatted list of skills
                skills_text = " | ".join(user_data['skills'])
                elements.append(Paragraph(skills_text, styles['Normal']))
            
            # Build the PDF
            doc.build(elements)
            
            return output_filename
            
        except Exception as e:
            print(f"Error generating resume PDF: {e}")
            return None
    
    def generate_improved_cover_letter(self, user_id, job_details, cover_letter_content):
        """Generate an improved cover letter using GPT."""
        try:
            prompt = f"""
            Please improve this cover letter for a {job_details.get('position', 'job position')} at {job_details.get('company', 'the company')}.
            
            Original cover letter content:
            {cover_letter_content}
            
            Improve the cover letter by:
            1. Making it more persuasive and tailored to the specific position
            2. Highlighting relevant skills and experiences
            3. Creating a compelling narrative
            4. Using professional language and fixing any grammatical issues
            5. Formatting it properly with appropriate sections
            
            Return the complete improved cover letter with proper formatting.
            """
            
            response = self.gpt_client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": "You are a professional cover letter writer with expertise in creating compelling, tailored cover letters."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=1000
            )
            
            # Extract improved cover letter from response
            improved_content = response.choices[0].message.content.strip()
            
            # Generate and save the cover letter PDF
            timestamp = int(time.time())
            output_filename = f"users/{user_id}/cover_letters/cover-letter-improved-{timestamp}.pdf"
            
            os.makedirs(os.path.dirname(output_filename), exist_ok=True)
            
            # Create the PDF document
            doc = SimpleDocTemplate(output_filename, pagesize=letter)
            elements = []
            
            # Define styles
            styles = getSampleStyleSheet()
            styles.add(ParagraphStyle(name='CoverLetterText', parent=styles['Normal'], fontSize=11, leading=14, spaceAfter=12))
            
            # Split the content by paragraphs and add to document
            paragraphs = improved_content.split('\n\n')
            for p in paragraphs:
                if p.strip():
                    elements.append(Paragraph(p.strip(), styles['CoverLetterText']))
            
            # Build the PDF
            doc.build(elements)
            
            return {
                'content': improved_content,
                'pdf_path': output_filename,
                'generated_date': datetime.now().isoformat()
            }
            
        except Exception as e:
            print(f"Error generating improved cover letter: {e}")
            return {
                'error': str(e),
                'content': cover_letter_content
            } 
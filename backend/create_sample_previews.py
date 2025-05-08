import os

def create_sample_previews():
    """
    Create sample text files for template previews
    """
    print("Creating sample preview text files...")
    
    # Create directories if they don't exist
    os.makedirs(os.path.join('static', 'previews', 'resume'), exist_ok=True)
    os.makedirs(os.path.join('static', 'previews', 'cover'), exist_ok=True)
    
    # Get template names
    resume_templates = get_template_names('template/resume')
    cover_templates = get_template_names('template/cover')
    
    # Create sample preview files for each template
    for template_name in resume_templates:
        create_sample_preview('resume', template_name)
    
    for template_name in cover_templates:
        create_sample_preview('cover', template_name)
    
    print("Sample preview files created successfully!")

def get_template_names(template_dir):
    """Get template names from a directory"""
    if not os.path.exists(template_dir):
        return []
    
    template_names = []
    for filename in os.listdir(template_dir):
        if filename.endswith('.docx'):
            template_name = os.path.splitext(filename)[0]
            template_names.append(template_name)
    
    return template_names

def create_sample_preview(template_type, template_name):
    """Create a sample preview text file for a template"""
    preview_path = os.path.join('static', 'previews', template_type, f"{template_name}.txt")
    
    # Create the preview file
    with open(preview_path, 'w') as f:
        f.write(f"Sample preview for {template_type} template: {template_name}\n")
        f.write(f"This is a placeholder for the actual preview image.\n")
        f.write(f"In a production environment, this would be a PNG image.\n")
    
    print(f"  Created preview file: {preview_path}")

if __name__ == "__main__":
    create_sample_previews() 
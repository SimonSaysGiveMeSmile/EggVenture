import os
import shutil
import random

def generate_template_thumbnails():
    """
    Generate template thumbnails by copying sample images
    """
    print("[DEBUG] Starting template thumbnails generation...")
    
    # Create previews directory if it doesn't exist
    previews_dir = os.path.join('static', 'previews')
    os.makedirs(previews_dir, exist_ok=True)
    
    # Create resume and cover letter subdirectories
    resume_previews_dir = os.path.join(previews_dir, 'resume')
    cover_previews_dir = os.path.join(previews_dir, 'cover')
    
    os.makedirs(resume_previews_dir, exist_ok=True)
    os.makedirs(cover_previews_dir, exist_ok=True)
    
    print(f"[DEBUG] Created preview directories:")
    print(f"  - {previews_dir}")
    print(f"  - {resume_previews_dir}")
    print(f"  - {cover_previews_dir}")
    
    # Create sample directories if they don't exist
    samples_dir = os.path.join('static', 'samples')
    resume_samples_dir = os.path.join(samples_dir, 'resume')
    cover_samples_dir = os.path.join(samples_dir, 'cover')
    
    os.makedirs(samples_dir, exist_ok=True)
    os.makedirs(resume_samples_dir, exist_ok=True)
    os.makedirs(cover_samples_dir, exist_ok=True)
    
    # Create default samples first
    create_default_samples()
    
    # Process resume templates
    process_templates('resume', resume_previews_dir)
    
    # Process cover letter templates
    process_templates('cover', cover_previews_dir)
    
    # Clean up any non-image files in the preview directories
    clean_preview_directories()
    
    # Create default templates if none exist
    create_default_templates()
    
    print("[DEBUG] Template thumbnails generation completed!")

def clean_preview_directories():
    """Clean up any non-PNG files in the preview directories"""
    preview_types = ['resume', 'cover']
    for preview_type in preview_types:
        preview_dir = os.path.join('static', 'previews', preview_type)
        if os.path.exists(preview_dir):
            for filename in os.listdir(preview_dir):
                if not filename.endswith('.png'):
                    try:
                        file_path = os.path.join(preview_dir, filename)
                        if os.path.isfile(file_path):
                            os.remove(file_path)
                            print(f"[DEBUG] Removed non-PNG file: {file_path}")
                    except Exception as e:
                        print(f"[DEBUG] Error removing file {filename}: {str(e)}")

def process_templates(template_type, output_dir):
    """Process templates of a specific type and generate thumbnails"""
    print(f"[DEBUG] Processing {template_type} templates...")
    
    # Get directory of templates
    template_dir = os.path.join('template', template_type)
    
    if not os.path.exists(template_dir):
        print(f"[DEBUG] Directory not found: {template_dir}")
        os.makedirs(template_dir, exist_ok=True)
        print(f"[DEBUG] Created template directory: {template_dir}")
        return
    
    # List templates
    templates = [f for f in os.listdir(template_dir) if f.endswith('.docx')]
    
    if not templates:
        print(f"[DEBUG] No {template_type} templates found in {template_dir}")
        # Create a sample template if none exists
        create_sample_template(template_type)
        templates = [f for f in os.listdir(template_dir) if f.endswith('.docx')]
    
    print(f"[DEBUG] Found {len(templates)} {template_type} templates: {templates}")
    
    # Get sample images to use as thumbnails
    sample_images = get_sample_images(template_type)
    
    if not sample_images:
        print(f"[DEBUG] No sample images found for {template_type} templates")
        return
    
    print(f"[DEBUG] Found {len(sample_images)} sample images for {template_type} templates")
    
    # Process each template file
    for filename in templates:
        template_name = os.path.splitext(filename)[0]
        thumbnail_path = os.path.join(output_dir, f"{template_name}.png")
        
        # Force regeneration of previews by removing old ones
        if os.path.exists(thumbnail_path):
            # Check if it's a valid PNG file
            try:
                with open(thumbnail_path, 'rb') as f:
                    header = f.read(8)
                    # Check PNG signature
                    if header != b'\x89PNG\r\n\x1a\n':
                        os.remove(thumbnail_path)
                        print(f"[DEBUG] Removed invalid PNG file: {thumbnail_path}")
                    else:
                        # Valid PNG but we'll refresh it
                        os.remove(thumbnail_path)
                        print(f"[DEBUG] Removed existing thumbnail to refresh: {thumbnail_path}")
            except Exception as e:
                # Remove if there's any issue with the file
                try:
                    os.remove(thumbnail_path)
                    print(f"[DEBUG] Removed problematic thumbnail: {thumbnail_path}")
                except:
                    pass
        
        # Choose a random sample image
        sample_image = random.choice(sample_images)
        
        # Copy sample image as thumbnail
        try:
            shutil.copy(sample_image, thumbnail_path)
            print(f"[DEBUG] Created new thumbnail for {template_name}: {thumbnail_path}")
            
            # Try to generate a real preview using PIL if possible
            try:
                # Use PIL to create a more representative preview if available
                improve_preview_with_template_info(thumbnail_path, template_name, template_type)
                print(f"[DEBUG] Enhanced preview for {template_name}")
            except Exception as e:
                print(f"[DEBUG] Could not enhance preview: {str(e)}")
        except Exception as e:
            print(f"[DEBUG] Error creating thumbnail for {template_name}: {str(e)}")

def improve_preview_with_template_info(thumbnail_path, template_name, template_type):
    """Add template name and styling to the preview image"""
    try:
        from PIL import Image, ImageDraw, ImageFont
        
        # Load the image
        img = Image.open(thumbnail_path)
        draw = ImageDraw.Draw(img)
        
        # Try to load a font, use default if not available
        try:
            font = ImageFont.truetype("arial.ttf", 28)
            small_font = ImageFont.truetype("arial.ttf", 16)
        except:
            font = ImageFont.load_default()
            small_font = ImageFont.load_default()
        
        # Format the template name nicely
        formatted_name = template_name.replace('_', ' ').title()
        
        # Add a gradient overlay at the top
        for y in range(60):
            alpha = int(200 * (1 - y/60))
            draw.line([(0, y), (img.width, y)], fill=(20, 60, 120, alpha), width=1)
        
        # Draw the template name
        draw.text((20, 20), formatted_name, fill=(255, 255, 255), font=font)
        
        # Add a template type label
        template_type_text = f"{template_type.capitalize()} Template"
        draw.text((20, 55), template_type_text, fill=(220, 220, 220), font=small_font)
        
        # Save the enhanced image
        img.save(thumbnail_path)
        return True
    except Exception as e:
        print(f"[DEBUG] Error enhancing preview with template info: {str(e)}")
        return False

def create_sample_template(template_type):
    """Create a sample template if none exists"""
    template_dir = os.path.join('template', template_type)
    os.makedirs(template_dir, exist_ok=True)
    
    # Create empty template files for testing
    templates = {
        'resume': ['Professional', 'Modern', 'Creative', 'Classic'],
        'cover': ['Formal', 'Simple', 'Elegant', 'Modern']
    }
    
    if template_type in templates:
        for name in templates[template_type]:
            template_path = os.path.join(template_dir, f"{name}.docx")
            if not os.path.exists(template_path):
                # Create an empty file
                with open(template_path, 'w') as f:
                    f.write(f"Sample {template_type} template: {name}")
                print(f"[DEBUG] Created sample template: {template_path}")

def get_sample_images(template_type):
    """Get sample images for the template type"""
    sample_dir = os.path.join('static', 'samples', template_type)
    
    # Create sample directories if they don't exist
    if not os.path.exists(sample_dir):
        os.makedirs(os.path.join('static', 'samples', 'resume'), exist_ok=True)
        os.makedirs(os.path.join('static', 'samples', 'cover'), exist_ok=True)
        
        # Create default sample images
        create_default_samples()
    
    # Get all PNG files in the sample directory
    samples = [os.path.join(sample_dir, f) for f in os.listdir(sample_dir) if f.endswith('.png')]
    
    print(f"[DEBUG] Found {len(samples)} sample images in {sample_dir}")
    
    # If no samples exist, create them now
    if not samples:
        create_default_samples()
        samples = [os.path.join(sample_dir, f) for f in os.listdir(sample_dir) if f.endswith('.png')]
        print(f"[DEBUG] Created {len(samples)} default sample images")
    
    return samples

def create_default_templates():
    """Create default templates if none exist"""
    resume_dir = os.path.join('template', 'resume')
    cover_dir = os.path.join('template', 'cover')
    
    os.makedirs(resume_dir, exist_ok=True)
    os.makedirs(cover_dir, exist_ok=True)
    
    # Check if directories are empty
    resume_files = [f for f in os.listdir(resume_dir) if f.endswith('.docx')]
    cover_files = [f for f in os.listdir(cover_dir) if f.endswith('.docx')]
    
    # Create sample templates if none exist
    if not resume_files:
        create_sample_template('resume')
    
    if not cover_files:
        create_sample_template('cover')

def create_default_samples():
    """Create default sample images for templates"""
    print("[DEBUG] Creating default sample images...")
    
    # Define sample image data (simple colored rectangles with text)
    samples = {
        'resume': [
            {'name': 'professional.png', 'color': (240, 240, 240)},
            {'name': 'modern.png', 'color': (230, 240, 250)},
            {'name': 'creative.png', 'color': (255, 245, 230)},
            {'name': 'classic.png', 'color': (245, 255, 245)},
        ],
        'cover': [
            {'name': 'formal.png', 'color': (240, 240, 250)},
            {'name': 'simple.png', 'color': (255, 255, 245)},
            {'name': 'elegant.png', 'color': (255, 240, 245)},
            {'name': 'modern.png', 'color': (235, 245, 255)},
        ]
    }
    
    # Create each sample image
    for template_type, template_samples in samples.items():
        sample_dir = os.path.join('static', 'samples', template_type)
        os.makedirs(sample_dir, exist_ok=True)
        
        for sample in template_samples:
            sample_path = os.path.join(sample_dir, sample['name'])
            create_sample_image(sample_path, template_type, sample['color'])
    
    # Also create default samples
    for template_type in ['resume', 'cover']:
        sample_dir = os.path.join('static', 'samples', template_type)
        default_sample = os.path.join(sample_dir, f"default_{template_type}.png")
        if not os.path.exists(default_sample):
            create_sample_image(default_sample, template_type, (245, 245, 250))
            print(f"[DEBUG] Created default sample image: {default_sample}")

def create_sample_image(filename, template_type, bg_color=(240, 240, 240)):
    """Create a simple sample image for templates"""
    try:
        # Use PIL if available to create sample images
        from PIL import Image, ImageDraw, ImageFont
        
        # Create a sample image (600x800 px)
        image = Image.new('RGB', (600, 800), color=bg_color)
        draw = ImageDraw.Draw(image)
        
        # Try to load a font, use default if not available
        try:
            font = ImageFont.truetype("arial.ttf", 26)
            small_font = ImageFont.truetype("arial.ttf", 16)
        except:
            font = ImageFont.load_default()
            small_font = ImageFont.load_default()
        
        # Draw sample template content based on type
        if template_type == 'resume':
            # Draw header
            draw.rectangle([(0, 0), (600, 100)], fill=(92, 147, 237))
            draw.text((50, 40), "Sample Resume Template", fill=(255, 255, 255), font=font)
            
            # Draw sections
            draw.text((50, 150), "Professional Summary", fill=(80, 80, 80), font=font)
            draw.line([(50, 185), (550, 185)], fill=(180, 180, 180), width=1)
            
            draw.text((50, 220), "Work Experience", fill=(80, 80, 80), font=font)
            draw.line([(50, 255), (550, 255)], fill=(180, 180, 180), width=1)
            
            # Add some mock bullet points
            for i, y in enumerate([285, 315, 345]):
                draw.ellipse([(55, y), (62, y+7)], fill=(100, 100, 100))
                line_width = random.randint(350, 480)
                draw.line([(70, y+3), (70 + line_width, y+3)], fill=(100, 100, 100), width=2)
            
            draw.text((50, 400), "Education", fill=(80, 80, 80), font=font)
            draw.line([(50, 435), (550, 435)], fill=(180, 180, 180), width=1)
            
            # Add education entry
            draw.line([(70, 465), (430, 465)], fill=(100, 100, 100), width=2)
            draw.line([(70, 495), (370, 495)], fill=(100, 100, 100), width=2)
            
            draw.text((50, 550), "Skills", fill=(80, 80, 80), font=font)
            draw.line([(50, 585), (550, 585)], fill=(180, 180, 180), width=1)
            
            # Add skill bubbles
            for i, x in enumerate([70, 170, 270, 370, 470]):
                for j, y in enumerate([615, 655, 695]):
                    if random.random() > 0.3:  # 70% chance to draw a bubble
                        bubble_width = random.randint(70, 100)
                        draw.rounded_rectangle(
                            [(x, y), (x + bubble_width, y + 30)],
                            radius=15,
                            fill=(220, 230, 240),
                            outline=(180, 190, 210)
                        )
        else:
            # Cover letter format
            draw.rectangle([(0, 0), (600, 80)], fill=(92, 147, 237))
            draw.text((50, 30), "Sample Cover Letter", fill=(255, 255, 255), font=font)
            
            # Letter content
            draw.text((50, 120), "Date: January 1, 2024", fill=(80, 80, 80), font=small_font)
            draw.text((50, 180), "Dear Hiring Manager,", fill=(80, 80, 80), font=small_font)
            
            # Body paragraphs represented by lines
            y = 240
            for i in range(4):
                for j in range(5):
                    linewidth = random.randint(300, 480)
                    draw.line([(50, y), (50 + linewidth, y)], fill=(100, 100, 100), width=3)
                    y += 30
                y += 20
            
            # Signature
            draw.text((50, 700), "Sincerely,", fill=(80, 80, 80), font=small_font)
            draw.text((50, 740), "Job Applicant", fill=(80, 80, 80), font=small_font)
        
        # Save the image
        os.makedirs(os.path.dirname(filename), exist_ok=True)
        image.save(filename)
        print(f"[DEBUG] Created sample image: {filename}")
        return True
        
    except ImportError:
        print("[DEBUG] PIL (Pillow) library not available; attempting to create a basic image file.")
        try:
            # Try to create a very basic image without PIL
            with open(filename, 'wb') as f:
                # A minimal valid PNG file (base64-encoded)
                png_data = bytearray.fromhex('89504e470d0a1a0a0000000d4948445200000280000003200802000000fd994dfc0000001c4944415478daedd0310100000c0320b066fe0d3794c0f5423007000043f009fd2c15cb0000000049454e44ae426082')
                f.write(png_data)
            print(f"[DEBUG] Created basic PNG file for {filename}")
            return True
        except Exception as e:
            print(f"[DEBUG] Failed to create basic image: {str(e)}")
            # Create an empty file as fallback
            with open(filename, 'w') as f:
                f.write('')
            print(f"[DEBUG] Created empty file as fallback: {filename}")
            return False

if __name__ == "__main__":
    print("[DEBUG] Running template_previews.py directly")
    generate_template_thumbnails() 
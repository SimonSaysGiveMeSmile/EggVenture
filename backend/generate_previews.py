import os
import sys
from docx2pdf import convert
from pdf2image import convert_from_path
import shutil

def generate_previews(template_dir='template'):
    """
    Generate PNG previews for all .docx templates
    """
    print("Generating template previews...")
    
    # Ensure temp directory exists
    if not os.path.exists('temp'):
        os.makedirs('temp')
    
    # Process resumes
    resume_dir = os.path.join(template_dir, 'resume')
    process_directory(resume_dir)
    
    # Process cover letters  
    cover_dir = os.path.join(template_dir, 'cover')
    process_directory(cover_dir)
    
    # Clean up temp directory
    shutil.rmtree('temp', ignore_errors=True)
    
    print("All previews generated successfully!")

def process_directory(directory):
    """Process all docx files in a directory to create PNG previews"""
    if not os.path.exists(directory):
        print(f"Directory not found: {directory}")
        return
    
    print(f"Processing templates in {directory}")
    
    for filename in os.listdir(directory):
        if filename.endswith('.docx'):
            generate_preview_for_file(directory, filename)

def generate_preview_for_file(directory, filename):
    """Generate a PNG preview for a single template file"""
    print(f"  Generating preview for {filename}")
    
    # Paths
    docx_path = os.path.join(directory, filename)
    pdf_path = os.path.join('temp', f"{os.path.splitext(filename)[0]}.pdf")
    png_path = os.path.join(directory, f"{os.path.splitext(filename)[0]}.png")
    
    try:
        # Convert DOCX to PDF (file conversion happens in place)
        convert(docx_path, pdf_path)
        
        # Convert PDF to PNG
        images = convert_from_path(pdf_path, dpi=150, fmt='png', first_page=1, last_page=1)
        if images:
            # Save first page as PNG
            images[0].save(png_path, 'PNG')
            print(f"    Created preview: {png_path}")
        else:
            print(f"    Error: No images generated for {filename}")
            
    except Exception as e:
        print(f"    Error processing {filename}: {str(e)}")

if __name__ == "__main__":
    # Allow specifying a different template directory
    template_dir = sys.argv[1] if len(sys.argv) > 1 else 'template'
    generate_previews(template_dir) 
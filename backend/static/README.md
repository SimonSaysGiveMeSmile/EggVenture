# Static Assets Directory

This directory contains static assets for the EggVenture backend, including:

- Template previews
- Sample images
- Other static assets

## Directory Structure

- `/previews/resume/`: Preview images for resume templates
- `/previews/cover/`: Preview images for cover letter templates
- `/samples/resume/`: Sample images for resume templates
- `/samples/cover/`: Sample images for cover letter templates

## Preview Generation

Template previews are automatically generated when the server starts using the `template_previews.py` script.

If you need to manually regenerate the previews, run:

```
python template_previews.py
```

## Adding Custom Preview Images

To add custom preview images for templates:

1. Create a PNG image with the same base name as the template
2. Place it in the appropriate directory (`previews/resume/` or `previews/cover/`)
3. The image should be at least 600x800 pixels for best results 
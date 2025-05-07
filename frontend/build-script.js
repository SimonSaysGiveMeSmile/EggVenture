const fs = require('fs-extra');
const path = require('path');

// Function to copy static content to build directory
async function copyStaticContent() {
  try {
    // Source and target paths
    const publicDir = path.join(__dirname, 'public');
    const buildDir = path.join(__dirname, 'build');
    
    // Create build directory if it doesn't exist
    await fs.ensureDir(buildDir);
    
    // Copy all HTML files and assets from public to build
    const files = await fs.readdir(publicDir);
    for (const file of files) {
      // Skip index.html since it's created by React build
      if (file === 'index.html') continue;
      
      const srcPath = path.join(publicDir, file);
      const destPath = path.join(buildDir, file);
      
      const stats = await fs.stat(srcPath);
      if (stats.isDirectory()) {
        // Copy directory recursively
        await fs.copy(srcPath, destPath);
      } else {
        // Copy file
        await fs.copy(srcPath, destPath);
      }
    }
    
    console.log('✅ Static content copied to build folder');
  } catch (error) {
    console.error('❌ Error copying static content:', error);
    process.exit(1);
  }
}

// Run the copy operation
copyStaticContent(); 
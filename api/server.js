// Simple server to handle API routing and serve static files
const http = require('http');
const fs = require('fs');
const path = require('path');
const { createProxyMiddleware } = require('http-proxy-middleware');

// Create proxy for API requests
const apiProxy = createProxyMiddleware({
  target: process.env.BACKEND_URL || 'http://localhost:5001',
  changeOrigin: true,
  pathRewrite: {
    '^/api': '/'
  }
});

// Define MIME types for common file extensions
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  // Handle API requests
  if (req.url.startsWith('/api/')) {
    return apiProxy(req, res);
  }
  
  // Handle static file requests
  let filePath = '';
  if (req.url === '/' || req.url === '') {
    // Default to index.html for root requests
    filePath = path.join(__dirname, '../frontend/public/index.html');
  } else {
    // For all other requests, try to serve from frontend/public
    filePath = path.join(__dirname, '../frontend/public', req.url);
  }

  // If the path ends with a slash, try to serve index.html from that directory
  if (filePath.endsWith('/')) {
    filePath = path.join(filePath, 'index.html');
  }

  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = mimeTypes[extname] || 'application/octet-stream';

  // Read the file
  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        // File not found - try serving index.html (SPA fallback)
        fs.readFile(path.join(__dirname, '../frontend/public/index.html'), (err, content) => {
          if (err) {
            res.writeHead(500);
            res.end('Error loading index.html');
          } else {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(content, 'utf-8');
          }
        });
      } else {
        // Server error
        res.writeHead(500);
        res.end(`Server Error: ${error.code}`);
      }
    } else {
      // Successful response
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Default page set to index.html`);
}); 
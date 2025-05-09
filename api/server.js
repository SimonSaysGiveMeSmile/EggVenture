// Simple server to handle API routing
const http = require('http');
const { createProxyMiddleware } = require('http-proxy-middleware');

// Create proxy for API requests
const apiProxy = createProxyMiddleware({
  target: process.env.BACKEND_URL || 'http://localhost:5000',
  changeOrigin: true,
  pathRewrite: {
    '^/api': '/'
  }
});

const server = http.createServer((req, res) => {
  // Handle API requests
  if (req.url.startsWith('/api/')) {
    return apiProxy(req, res);
  }
  
  // For non-API requests, return a 404 or whatever is appropriate
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}); 
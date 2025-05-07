// api/proxy.js
const { createProxyMiddleware } = require('http-proxy-middleware');

// Define backend API URL
const API_URL = process.env.API_URL || 'https://jobhatch-backend.vercel.app';

// Export serverless function handler
module.exports = (req, res) => {
  // Create proxy
  let proxy = createProxyMiddleware({
    target: API_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api': '/' // Remove /api prefix
    }
  });

  // Run proxy
  return proxy(req, res);
}; 
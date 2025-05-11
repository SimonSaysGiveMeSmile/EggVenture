const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = (req, res) => {
  // Create proxy instance
  const proxy = createProxyMiddleware({
    target: process.env.BACKEND_URL || 'http://localhost:5001',
    changeOrigin: true,
    pathRewrite: {
      '^/api': '/'
    }
  });

  // Apply the proxy middleware
  return proxy(req, res);
}; 
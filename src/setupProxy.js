const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  // Override CSP headers set by webpack-dev-server
  app.use('*', (req, res, next) => {
    // Remove restrictive CSP headers
    res.removeHeader('Content-Security-Policy');
    res.removeHeader('Content-Security-Policy-Report-Only');
    res.removeHeader('X-Content-Security-Policy');
    res.removeHeader('X-WebKit-CSP');
    
    // Set our own permissive CSP for development
    res.setHeader('Content-Security-Policy', 
      "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: https: blob: http:; " +
      "font-src 'self' data:; " +
      "connect-src 'self' https: http: ws: wss:; " +
      "object-src 'none'; " +
      "base-uri 'self'; " +
      "form-action 'self'; " +
      "media-src 'self' data: https:; " +
      "child-src 'self' data: blob:;"
    );
    
    next();
  });

  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://localhost:8000',
      changeOrigin: true,
      secure: false,
      logLevel: 'debug',
    })
  );
};

const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

/**
 * 1. BACKEND SERVER
 * Running on port 5000
 */
const backendApp = express();
backendApp.get('/hello', (req, res) => {
  res.send('Hello from Backend');
});
backendApp.listen(5000, () => {
  console.log('Backend server running on http://localhost:5000');
});

/**
 * 2. REVERSE PROXY & FRONTEND SERVER
 * Running on port 3000
 */
const proxyApp = express();

// Proxy configuration: forward /api/hello to http://localhost:5000/hello
proxyApp.use('/api', createProxyMiddleware({
  target: 'http://localhost:5000',
  changeOrigin: true,
  pathRewrite: {
    '^/api': '', // Remove /api from the beginning of the path
  },
}));

// Serve simple HTML frontend
proxyApp.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Reverse Proxy Demo</title>
      <style>
        body { font-family: sans-serif; text-align: center; margin-top: 50px; }
        #response { margin-top: 20px; font-weight: bold; color: blue; }
      </style>
    </head>
    <body>
      <h1>Reverse Proxy Demo</h1>
      <button id="btn">Call /api/hello</button>
      <div id="response"></div>

      <script>
        document.getElementById('btn').onclick = async () => {
          const responseDiv = document.getElementById('response');
          try {
            // Fetching via the proxy server
            const res = await fetch('/api/hello');
            const data = await res.text();
            responseDiv.innerText = data;
          } catch (err) {
            responseDiv.innerText = 'Error: ' + err.message;
          }
        };
      </script>
    </body>
    </html>
  `);
});

proxyApp.listen(3000, () => {
  console.log('Proxy server running on http://localhost:3000');
});

const { parse } = require('url');
const next = require('next');
const path = require('path');
const express = require('express');
const { execSync } = require('child_process');

let dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
let port = process.env.PORT || 5000;

// Function to check if port is in use and kill the process (Windows only)
function freePort(port) {
    try {
        const result = execSync(`netstat -ano | findstr :${port}`).toString();
        if (result) {
            const lines = result.split('\n').filter(Boolean);
            lines.forEach(line => {
                const pid = line.trim().split(/\s+/).pop();
                console.log(`Killing process ${pid} on port ${port}`);
                execSync(`taskkill /PID ${pid} /F`);
            });
        }
    } catch (err) {
        // Port is free
    }
}

freePort(port);

// Initialize Next.js
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const server = express();

    // Serve static files
    server.use("/vars", express.static(__dirname + "/plugins"));

    server.all('*', async (req, res) => {
        try {
            const parsedUrl = parse(req.url, true);
            const { pathname, query } = parsedUrl;

            // sanitize path
            const sanitizePath = path.normalize(parsedUrl.pathname).replace(/^(\.\.[\/\\])+/, '');
            const fileDirectory = path.join(__dirname, sanitizePath);

            // Example: check current route
            const curRoute = req.headers.referer !== undefined ? req.headers.referer.split(req.headers.host)[1] : '';

            if (pathname === '/a') {
                await app.render(req, res, '/a', query);
            } else if (pathname === '/b') {
                await app.render(req, res, '/b', query);
            } else {
                await handle(req, res, parsedUrl);
            }

        } catch (err) {
            console.error('Error occurred handling', req.url, err);
            res.statusCode = 500;
            res.end('internal server error');
        }
    });

    server.listen(port, (err) => {
        if (err) throw err;
        console.log(`> Ready on http://${hostname}:${port}`);
    });
});

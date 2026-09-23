import http from 'http';
import fs from 'fs';
import path from 'path';
import { EventEmitter } from 'events';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Step 1: Create an instance of EventEmitter
export const activityEmitter = new EventEmitter();

// In-memory data store for student activity
let currentStudent = null;
let assignmentSubmitted = false;
const activityLog = [];

// Helper function to save activities in history
function recordActivity(type, message) {
    const time = new Date().toLocaleTimeString();
    activityLog.push({ type, message, time });
}

// Step 2: Register Event Listeners for required events

// Event 1: login -> display: login successful
activityEmitter.on('login', (name) => {
    currentStudent = name || 'Student';
    const message = 'login successful';
    recordActivity('login', `${message} (${currentStudent})`);
    console.log(`[EVENT] login display: ${message}`);
});

// Event 2: assignment -> submitted or not submit now.
activityEmitter.on('assignment', (action) => {
    let message = '';
    if (action === 'submit') {
        assignmentSubmitted = true;
        message = 'assignment: submitted successfully';
    } else {
        if (assignmentSubmitted) {
            message = 'assignment: already submitted';
        } else {
            message = 'assignment: not submitted or not submit now.';
        }
    }
    recordActivity('assignment', message);
    console.log(`[EVENT] ${message}`);
});

// Event 3: logout
activityEmitter.on('logout', () => {
    const student = currentStudent || 'Student';
    currentStudent = null;
    const message = `student ${student} logged out`;
    recordActivity('logout', message);
    console.log(`[EVENT] logout: ${message}`);
});

// Event 4: exit -> display exiting application
activityEmitter.on('exit', () => {
    const message = 'exiting application';
    recordActivity('exit', message);
    console.log(`[EVENT] exit: display ${message}`);
});

// Step 3: Create HTTP server to serve HTML/CSS/JS and handle requests
export const server = http.createServer((req, res) => {
    // Parse URL
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const pathname = parsedUrl.pathname;

    // Helper to send JSON response
    const sendJson = (status, data) => {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
    };

    // Helper to parse POST request body
    const parseBody = (callback) => {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                callback(body ? JSON.parse(body) : {});
            } catch (e) {
                callback({});
            }
        });
    };

    // Serve static files
    if (req.method === 'GET') {
        if (pathname === '/' || pathname === '/Act-monitor-system.html') {
            fs.readFile(path.join(__dirname, 'Act-monitor-system.html'), (err, content) => {
                if (err) {
                    res.writeHead(500, { 'Content-Type': 'text/plain' });
                    return res.end('Error loading HTML file');
                }
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(content);
            });
            return;
        }

        if (pathname === '/style.css') {
            fs.readFile(path.join(__dirname, 'style.css'), (err, content) => {
                if (err) {
                    res.writeHead(404, { 'Content-Type': 'text/plain' });
                    return res.end('CSS not found');
                }
                res.writeHead(200, { 'Content-Type': 'text/css' });
                res.end(content);
            });
            return;
        }

        if (pathname === '/script.js') {
            fs.readFile(path.join(__dirname, 'script.js'), (err, content) => {
                if (err) {
                    res.writeHead(404, { 'Content-Type': 'text/plain' });
                    return res.end('JS not found');
                }
                res.writeHead(200, { 'Content-Type': 'application/javascript' });
                res.end(content);
            });
            return;
        }

        // Check assignment status (GET)
        if (pathname === '/api/assignment') {
            activityEmitter.emit('assignment', 'check');
            return sendJson(200, {
                status: 'success',
                message: assignmentSubmitted ? 'assignment: already submitted' : 'assignment: not submitted or not submit now.',
                submitted: assignmentSubmitted
            });
        }

        // Get activity metrics and logs
        if (pathname === '/api/metrics') {
            const total = activityLog.length;
            const completed = assignmentSubmitted ? 1 : 0;
            const pending = assignmentSubmitted ? 0 : 1;
            return sendJson(200, {
                currentStudent,
                assignmentSubmitted,
                total,
                pending,
                completed,
                logs: activityLog
            });
        }
    }

    // Handle POST API requests
    if (req.method === 'POST') {
        // Login event
        if (pathname === '/api/login') {
            parseBody((body) => {
                const name = body.name || 'Student';
                activityEmitter.emit('login', name);
                return sendJson(200, {
                    status: 'success',
                    message: 'login successful',
                    student: name
                });
            });
            return;
        }

        // Submit assignment event
        if (pathname === '/api/assignment') {
            activityEmitter.emit('assignment', 'submit');
            return sendJson(200, {
                status: 'success',
                message: 'assignment: submitted successfully',
                submitted: true
            });
        }

        // Logout event
        if (pathname === '/api/logout') {
            activityEmitter.emit('logout');
            return sendJson(200, {
                status: 'success',
                message: 'Logout successful'
            });
        }

        // Exit event
        if (pathname === '/api/exit') {
            activityEmitter.emit('exit');
            return sendJson(200, {
                status: 'success',
                message: 'exiting application'
            });
        }
    }

    // 404 Not Found
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
});

// Step 4: Export and run server
const PORT = 3000;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    server.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}/`);
        console.log('Events registered: login, assignment, logout, exit');
    });
}

# Student Activity Monitor System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Student Activity Monitor System in Node.js using the built-in `EventEmitter` module with an interactive HTML dashboard handling `login`, `assignment` ("submitted or not submit now."), `logout`, and `exit` ("exiting application") events.

**Architecture:** A decoupled architecture where `studentMonitor.js` encapsulates the event bus and event listener logic using Node's built-in `events` module. `server.js` provides a zero-dependency HTTP server delivering `Act-monitor-system.html` and handling API routes to trigger events. `Act-monitor-system.html` provides a dark glassmorphic UI displaying real-time event logs and controls.

**Tech Stack:** Node.js (v22), built-in modules (`node:events`, `node:http`, `node:fs`, `node:path`, `node:test`, `node:assert`), Vanilla HTML/CSS/JS.

**Spec:** [docs/superpowers/specs/2026-09-23-student-activity-monitor-design.md](file:///Users/suryanshdixit/Desktop/FSD%202n%20year/Exp/docs/superpowers/specs/2026-09-23-student-activity-monitor-design.md)

## Global Constraints
- Node.js built-in modules only (no external npm dependencies required).
- Event `login` must display: "login successful".
- Event `assignment` must display status and "submitted or not submit now."
- Event `logout` must log out the student.
- Event `exit` must display: "exiting application".
- Aesthetic UI must follow rich modern standards (Google Fonts, dark glassmorphism, responsive controls, live event log terminal).

---

### Task 1: Core EventEmitter Activity Monitor Module

**Files:**
- Create: `studentMonitor.js`
- Test: `test/studentMonitor.test.js`

**Interfaces:**
- Produces: `StudentActivityMonitor` class (instance `monitor`) exporting methods:
  - `emitLogin(studentName, studentId)`
  - `checkAssignment()`
  - `submitAssignment(title, notes)`
  - `emitLogout()`
  - `emitExit(reason)`
  - `getLogs()`
  - `getCurrentState()`

- [ ] **Step 1: Write the failing unit tests for StudentActivityMonitor**

```javascript
// test/studentMonitor.test.js
const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert');
const { StudentActivityMonitor } = require('../studentMonitor');

describe('StudentActivityMonitor', () => {
  let monitor;

  beforeEach(() => {
    monitor = new StudentActivityMonitor();
  });

  it('should emit login event and display "login successful"', () => {
    let captured = null;
    monitor.on('login', (data) => {
      captured = data;
    });

    const res = monitor.emitLogin('John Doe', 'CS101');
    assert.strictEqual(res.message, 'login successful');
    assert.strictEqual(captured.studentName, 'John Doe');
    assert.strictEqual(captured.studentId, 'CS101');
    assert.strictEqual(monitor.getCurrentState().isLoggedIn, true);
  });

  it('should handle assignment check ("submitted or not submit now.") and submission', () => {
    monitor.emitLogin('John Doe', 'CS101');
    
    // Initial check: not submitted
    const checkRes = monitor.checkAssignment();
    assert.strictEqual(checkRes.status, 'not_submitted');
    assert.match(checkRes.message, /not submit now/i);

    // Submit assignment
    const submitRes = monitor.submitAssignment('FSD Lab 3', 'Completed event emitter code');
    assert.strictEqual(submitRes.status, 'submitted');
    assert.strictEqual(submitRes.message, 'Assignment submitted successfully.');

    // Re-check: submitted
    const recheckRes = monitor.checkAssignment();
    assert.strictEqual(recheckRes.status, 'submitted');
    assert.strictEqual(recheckRes.message, 'Assignment is already submitted.');
  });

  it('should emit logout event and clear session', () => {
    monitor.emitLogin('John Doe', 'CS101');
    const res = monitor.emitLogout();
    assert.strictEqual(res.message, 'logged out successfully');
    assert.strictEqual(monitor.getCurrentState().isLoggedIn, false);
  });

  it('should emit exit event with message "exiting application"', () => {
    let exited = false;
    monitor.on('exit', () => {
      exited = true;
    });
    const res = monitor.emitExit('user triggered');
    assert.strictEqual(res.message, 'exiting application');
    assert.strictEqual(exited, true);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/studentMonitor.test.js`
Expected: FAIL with Cannot find module '../studentMonitor'

- [ ] **Step 3: Implement StudentActivityMonitor in studentMonitor.js**

```javascript
// studentMonitor.js
const EventEmitter = require('node:events');

class StudentActivityMonitor extends EventEmitter {
  constructor() {
    super();
    this.logs = [];
    this.state = {
      isLoggedIn: false,
      studentName: null,
      studentId: null,
      assignment: {
        submitted: false,
        title: null,
        notes: null,
        submittedAt: null
      }
    };

    this.setupDefaultListeners();
  }

  setupDefaultListeners() {
    this.on('login', (data) => {
      const logEntry = {
        event: 'login',
        timestamp: new Date().toISOString(),
        message: 'login successful',
        details: data
      };
      this.logs.push(logEntry);
      console.log(`\x1b[32m[EVENT: LOGIN]\x1b[0m login successful - Student: ${data.studentName} (${data.studentId})`);
    });

    this.on('assignment', (data) => {
      const logEntry = {
        event: 'assignment',
        timestamp: new Date().toISOString(),
        message: data.message,
        details: data
      };
      this.logs.push(logEntry);
      console.log(`\x1b[34m[EVENT: ASSIGNMENT]\x1b[0m ${data.message} - Student: ${this.state.studentName || 'Anonymous'}`);
    });

    this.on('logout', (data) => {
      const logEntry = {
        event: 'logout',
        timestamp: new Date().toISOString(),
        message: 'logged out successfully',
        details: data
      };
      this.logs.push(logEntry);
      console.log(`\x1b[33m[EVENT: LOGOUT]\x1b[0m Student logged out successfully`);
    });

    this.on('exit', (data) => {
      const logEntry = {
        event: 'exit',
        timestamp: new Date().toISOString(),
        message: 'exiting application',
        details: data
      };
      this.logs.push(logEntry);
      console.log(`\x1b[31m[EVENT: EXIT]\x1b[0m exiting application`);
    });
  }

  emitLogin(studentName, studentId) {
    if (!studentName || !studentId) {
      throw new Error('Student name and ID are required');
    }
    this.state.isLoggedIn = true;
    this.state.studentName = studentName;
    this.state.studentId = studentId;

    const payload = {
      studentName,
      studentId,
      timestamp: new Date().toISOString()
    };
    this.emit('login', payload);
    return {
      status: 'success',
      event: 'login',
      message: 'login successful',
      student: { studentName, studentId }
    };
  }

  checkAssignment() {
    if (this.state.assignment.submitted) {
      const payload = {
        action: 'check',
        status: 'submitted',
        message: 'Assignment is already submitted.',
        assignment: this.state.assignment
      };
      this.emit('assignment', payload);
      return payload;
    } else {
      const payload = {
        action: 'check',
        status: 'not_submitted',
        message: 'Assignment: not submitted or not submit now.',
        assignment: this.state.assignment
      };
      this.emit('assignment', payload);
      return payload;
    }
  }

  submitAssignment(title, notes = '') {
    if (!title) {
      throw new Error('Assignment title is required');
    }
    this.state.assignment = {
      submitted: true,
      title,
      notes,
      submittedAt: new Date().toISOString()
    };

    const payload = {
      action: 'submit',
      status: 'submitted',
      message: 'Assignment submitted successfully.',
      assignment: this.state.assignment
    };
    this.emit('assignment', payload);
    return payload;
  }

  emitLogout() {
    const prev = {
      studentName: this.state.studentName,
      studentId: this.state.studentId
    };
    this.state.isLoggedIn = false;
    this.state.studentName = null;
    this.state.studentId = null;

    this.emit('logout', prev);
    return {
      status: 'success',
      event: 'logout',
      message: 'logged out successfully'
    };
  }

  emitExit(reason = 'Normal shutdown') {
    const payload = {
      reason,
      timestamp: new Date().toISOString()
    };
    this.emit('exit', payload);
    return {
      status: 'success',
      event: 'exit',
      message: 'exiting application'
    };
  }

  getLogs() {
    return this.logs;
  }

  getCurrentState() {
    return this.state;
  }
}

module.exports = { StudentActivityMonitor };
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/studentMonitor.test.js`
Expected: PASS all 4 tests

---

### Task 2: HTTP Server & REST API Routes

**Files:**
- Create: `server.js`
- Test: `test/server.test.js`

**Interfaces:**
- Consumes: `StudentActivityMonitor` from `studentMonitor.js`
- Produces: HTTP Server running on `PORT` (default 3000), serving `Act-monitor-system.html` and handling API routes:
  - `GET /` -> serves `Act-monitor-system.html`
  - `POST /api/login`
  - `GET /api/assignment`
  - `POST /api/assignment`
  - `POST /api/logout`
  - `POST /api/exit`
  - `GET /api/logs`
  - `GET /api/state`

- [ ] **Step 1: Write integration tests for server API endpoints**

```javascript
// test/server.test.js
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { createServerInstance } = require('../server');

describe('HTTP Server & API Endpoints', () => {
  let server;
  let port;

  before((done) => {
    const app = createServerInstance();
    server = app.listen(0, () => {
      port = server.address().port;
      done();
    });
  });

  after((done) => {
    server.close(done);
  });

  const request = (method, path, body = null) => {
    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'localhost',
        port,
        path,
        method,
        headers: { 'Content-Type': 'application/json' }
      };
      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      });
      req.on('error', reject);
      if (body) req.write(JSON.stringify(body));
      req.end();
    });
  };

  it('GET / should return 200 with HTML content', async () => {
    const res = await request('GET', '/');
    assert.strictEqual(res.status, 200);
  });

  it('POST /api/login should return login successful', async () => {
    const res = await request('POST', '/api/login', { studentName: 'Alice', studentId: 'CS201' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.message, 'login successful');
  });

  it('GET /api/assignment should check assignment status', async () => {
    const res = await request('GET', '/api/assignment');
    assert.strictEqual(res.status, 200);
    assert.match(res.body.message, /not submit now/i);
  });

  it('POST /api/assignment should submit assignment', async () => {
    const res = await request('POST', '/api/assignment', { title: 'Lab 3 Emitter' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'submitted');
  });

  it('POST /api/logout should return logout status', async () => {
    const res = await request('POST', '/api/logout');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.message, 'logged out successfully');
  });

  it('POST /api/exit should return "exiting application"', async () => {
    const res = await request('POST', '/api/exit');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.message, 'exiting application');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/server.test.js`
Expected: FAIL with Cannot find module '../server'

- [ ] **Step 3: Implement server in server.js**

```javascript
// server.js
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { StudentActivityMonitor } = require('./studentMonitor');

function createServerInstance(monitor = new StudentActivityMonitor()) {
  const htmlPath = path.join(__dirname, 'Act-monitor-system.html');

  const sendJson = (res, statusCode, data) => {
    res.writeHead(statusCode, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify(data));
  };

  const parseJsonBody = (req) => {
    return new Promise((resolve, reject) => {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        try {
          resolve(body ? JSON.parse(body) : {});
        } catch (e) {
          reject(e);
        }
      });
      req.on('error', reject);
    });
  };

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;

    // CORS preflight
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      });
      return res.end();
    }

    // Serve HTML
    if (pathname === '/' && req.method === 'GET') {
      fs.readFile(htmlPath, 'utf8', (err, content) => {
        if (err) {
          res.writeHead(500, { 'Content-Type': 'text/plain' });
          return res.end('Error loading Act-monitor-system.html');
        }
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(content);
      });
      return;
    }

    // API Routes
    if (pathname === '/api/login' && req.method === 'POST') {
      try {
        const body = await parseJsonBody(req);
        const result = monitor.emitLogin(body.studentName, body.studentId);
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, 400, { status: 'error', message: err.message });
      }
    }

    if (pathname === '/api/assignment') {
      if (req.method === 'GET') {
        const result = monitor.checkAssignment();
        return sendJson(res, 200, result);
      } else if (req.method === 'POST') {
        try {
          const body = await parseJsonBody(req);
          const result = monitor.submitAssignment(body.title, body.notes);
          return sendJson(res, 200, result);
        } catch (err) {
          return sendJson(res, 400, { status: 'error', message: err.message });
        }
      }
    }

    if (pathname === '/api/logout' && req.method === 'POST') {
      const result = monitor.emitLogout();
      return sendJson(res, 200, result);
    }

    if (pathname === '/api/exit' && req.method === 'POST') {
      const result = monitor.emitExit('Client requested exit');
      sendJson(res, 200, result);
      return;
    }

    if (pathname === '/api/logs' && req.method === 'GET') {
      return sendJson(res, 200, { logs: monitor.getLogs() });
    }

    if (pathname === '/api/state' && req.method === 'GET') {
      return sendJson(res, 200, monitor.getCurrentState());
    }

    sendJson(res, 404, { status: 'error', message: 'Not found' });
  });

  return server;
}

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  const server = createServerInstance();
  server.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`  🎓 Student Activity Monitor System Running`);
    console.log(`  🚀 URL: http://localhost:${PORT}`);
    console.log(`  ⚡ Emitter Events: login, assignment, logout, exit`);
    console.log(`======================================================\n`);
  });
}

module.exports = { createServerInstance };
```

- [ ] **Step 4: Run server tests to verify they pass**

Run: `node --test test/server.test.js`
Expected: PASS all endpoints

---

### Task 3: Interactive UI Implementation in Act-monitor-system.html

**Files:**
- Modify: `Act-monitor-system.html`

- [ ] **Step 1: Build the complete, aesthetic HTML dashboard**
  - Modern typography: `Outfit` and `JetBrains Mono` from Google Fonts.
  - Dark glassmorphism with subtle glow, radial background gradients, translucent cards (`backdrop-filter: blur(16px)`).
  - Components:
    - Navbar: Logo, active server status pill ("● System Online"), live clock.
    - Status Banner: Current active student session state.
    - Card 1: Student Login (`studentName`, `studentId`, "Login" button).
    - Card 2: Assignment Activity ("Check Status", "Submit Now" form with assignment title & notes, current status pill: "Not submitted - submit now." or "Submitted").
    - Card 3: Session Management ("Logout", "Exit Application").
    - Card 4: Live Activity Monitor Terminal (styled real-time log terminal with filter tabs, clear button, copy logs button, and event pills for LOGIN, ASSIGNMENT, LOGOUT, EXIT).
  - Client-side JavaScript handling all API calls with smooth micro-animations, toast notifications, and optimistic UI updates.

- [ ] **Step 2: Verify HTML responsiveness and styling**
  - Test desktop and mobile viewport layout.
  - Ensure all 4 events display required texts cleanly.

---

### Task 4: End-to-End Verification & Walkthrough Creation

- [ ] **Step 1: Run complete test suite**
  - Run: `node --test test/*.test.js`
  - Ensure 100% test pass.

- [ ] **Step 2: Start server in background and verify live behavior with browser/curl**
  - Trigger `/api/login` -> verify console log and response "login successful".
  - Trigger `/api/assignment` (check) -> verify "submitted or not submit now."
  - Trigger `/api/assignment` (submit) -> verify "submitted".
  - Trigger `/api/logout` -> verify logout.
  - Trigger `/api/exit` -> verify "exiting application".
  - Use browser subagent to interactively verify the UI.

- [ ] **Step 3: Document walkthrough in walkthrough.md**
  - Document files created, how to run, and screenshot/recording of the interactive application.

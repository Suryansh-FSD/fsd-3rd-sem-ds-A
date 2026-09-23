# Student Activity Monitor System Specification

## 1. Overview
The Student Activity Monitor System is a full-stack educational Node.js application demonstrating the use of the Node.js `EventEmitter` module (`events`) paired with an interactive modern HTML interface. The system monitors student lifecycle events: student login, assignment status checking/submission, logout, and application exit.

## 2. Architecture & Tech Stack
- **Runtime**: Node.js (v22+)
- **Core Modules**: 
  - `events` (`EventEmitter`): Central event bus for handling all domain events.
  - `http`: Native HTTP server delivering static assets and API endpoints without third-party dependencies.
  - `fs` & `path`: Static file delivery and file logging (`activity_logs.json`).
- **Frontend**: Single-file rich HTML/CSS/JS (`Act-monitor-system.html`) featuring modern glassmorphic aesthetics, Google Fonts (`Outfit`), dynamic micro-animations, and asynchronous Fetch API communications.

## 3. Event Specifications
The central `EventEmitter` instance (`studentMonitor`) defines and listens to four distinct events:

1. **`login`**
   - **Trigger**: Student submits credentials (name & student ID).
   - **Emitter Payload**: `{ studentName, studentId, timestamp }`
   - **Console Output**: `[EVENT: LOGIN] login successful - Student: {studentName} ({studentId}) at {timestamp}`
   - **Response Payload**: `{ status: "success", event: "login", message: "login successful", student: { ... } }`

2. **`assignment`**
   - **Trigger**: Student checks assignment status or submits an assignment.
   - **Actions**:
     - *Check Status*: Evaluates current status. If unsubmitted, returns: `"assignment: not submitted - submit now."`
     - *Submit*: Accepts assignment title and details, updates status, and returns: `"assignment: submitted successfully."`
   - **Console Output**: `[EVENT: ASSIGNMENT] Status: {status} for student: {studentName}`
   - **Response Payload**: `{ status: "success", event: "assignment", message: "submitted" | "not submitted - submit now.", details: { ... } }`

3. **`logout`**
   - **Trigger**: Student clicks the Logout button.
   - **Emitter Payload**: `{ studentName, studentId, timestamp }`
   - **Console Output**: `[EVENT: LOGOUT] Student {studentName} logged out successfully at {timestamp}`
   - **Response Payload**: `{ status: "success", event: "logout", message: "logged out successfully" }`

4. **`exit`**
   - **Trigger**: User triggers application shutdown via UI or server signal.
   - **Emitter Payload**: `{ timestamp, reason }`
   - **Console Output**: `[EVENT: EXIT] exiting application`
   - **Response Payload**: `{ status: "success", event: "exit", message: "exiting application" }`
   - **System Behavior**: Notifies client, flushes logs to disk, and gracefully closes active connections.

## 4. REST API Endpoints
All API endpoints communicate via JSON over HTTP POST / GET:
- `GET /`: Serves `Act-monitor-system.html`.
- `POST /api/login`: Accepts `{ studentName, studentId }`, emits `login`.
- `GET /api/assignment`: Checks assignment status, emits `assignment` check.
- `POST /api/assignment`: Submits assignment `{ title, notes }`, emits `assignment` submission.
- `POST /api/logout`: Emits `logout`.
- `POST /api/exit`: Emits `exit`.
- `GET /api/logs`: Returns historical event logs.

## 5. UI / UX Design
- **Theme**: Premium Dark Glassmorphism with deep slate/indigo background, subtle gradients, and glowing accents.
- **Typography**: `Outfit` and `JetBrains Mono` for the terminal log.
- **Components**:
  - Header: System title, live server status indicator badge.
  - Active Student Profile Card: Displays logged-in student info or prompt to log in.
  - Assignment Monitor Card: Real-time visual badge ("Pending / Submit Now" or "Submitted"), title input, and submit action.
  - Control Bar: Interactive buttons for Login, Check Assignment, Submit Assignment, Logout, and Exit.
  - Real-time Activity Terminal / Event Feed: Styled console stream displaying server-emitted events with timestamps.

// ===============================================================
// Browser EventEmitter Class (matches Node.js 'events' module API)
// ===============================================================
class EventEmitter {
    constructor() {
        this.events = {};
    }

    on(event, listener) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        this.events[event].push(listener);
    }

    emit(event, ...args) {
        if (this.events[event]) {
            this.events[event].forEach(listener => listener(...args));
        }
    }
}

// Instantiate EventEmitter
const emitter = new EventEmitter();

// Dashboard state variables
let totalActivities = 0;
let pendingActivities = 1;
let completedActivities = 0;
let isAssignmentSubmitted = false;

// ===============================================================
// Registered Event Listeners
// ===============================================================

emitter.on('login', (name) => {
    console.log(`${name} logged in successfully`);
    updateStatus(`${name} logged in successfully`);
    addActivityToList('login', `${name} logged in successfully`);
    totalActivities++;
    updateMetrics();
});

emitter.on('assignment', (name) => {
    console.log(`${name} submitted the assignment`);
    isAssignmentSubmitted = true;
    updateStatus(`${name} submitted the assignment`);
    addActivityToList('assignment', `${name} submitted the assignment`);
    totalActivities++;
    pendingActivities = 0;
    completedActivities = 1;
    updateMetrics();
});

emitter.on('logout', (name) => {
    console.log(`${name} logged out`);
    updateStatus(`${name} logged out`);
    addActivityToList('logout', `${name} logged out`);
    totalActivities++;
    updateMetrics();
});

emitter.on('exit', () => {
    console.log("Exiting application");
    updateStatus("Exiting application");
    addActivityToList('exit', "Exiting application");
    totalActivities++;
    updateMetrics();

    // Disable action buttons to indicate application has exited
    const buttons = document.querySelectorAll('#student-controls button');
    buttons.forEach(btn => btn.disabled = true);
});

// ===============================================================
// Helper Functions for UI Updates
// ===============================================================

function getStudentName() {
    const input = document.getElementById('student-name');
    return (input && input.value.trim()) ? input.value.trim() : "Suryansh Dixit";
}

function updateStatus(message) {
    const statusDisplay = document.getElementById('status-display');
    if (statusDisplay) {
        statusDisplay.textContent = message;
    }
}

function addActivityToList(eventType, message) {
    const list = document.getElementById('activities');
    if (!list) return;
    const time = new Date().toLocaleTimeString();

    const li = document.createElement('li');
    li.innerHTML = `<span><strong>${eventType.toUpperCase()}:</strong> ${message}</span> <span class="timestamp">${time}</span>`;
    list.prepend(li);
}

function updateMetrics() {
    const totalEl = document.getElementById('total-activities');
    const pendingEl = document.getElementById('pending-activities');
    const completedEl = document.getElementById('completed-activities');

    if (totalEl) totalEl.textContent = totalActivities;
    if (pendingEl) pendingEl.textContent = pendingActivities;
    if (completedEl) completedEl.textContent = completedActivities;
}

// ===============================================================
// Button Actions (Bound to onclick in Act-monitor-system.html)
// ===============================================================

function loginStudent() {
    const student = getStudentName();
    emitter.emit('login', student);
}

function submitAssignment() {
    const student = getStudentName();
    emitter.emit('assignment', student);
}

function checkAssignment() {
    const student = getStudentName();
    if (isAssignmentSubmitted) {
        const message = `${student} assignment: already submitted`;
        console.log(message);
        updateStatus(message);
        addActivityToList('assignment', message);
    } else {
        const message = `${student} assignment: not submitted or not submit now.`;
        console.log(message);
        updateStatus(message);
        addActivityToList('assignment', message);
    }
    totalActivities++;
    updateMetrics();
}

function logoutStudent() {
    const student = getStudentName();
    emitter.emit('logout', student);
}

function exitApplication() {
    emitter.emit('exit');
}

function generateReport() {
    const student = getStudentName();
    const report = `Student Activity Report
------------------------------
Student: ${student}
Total Activities: ${totalActivities}
Pending Activities: ${pendingActivities}
Completed Activities: ${completedActivities}
Assignment Status: ${isAssignmentSubmitted ? 'Submitted' : 'Pending'}
------------------------------`;
    alert(report);
}

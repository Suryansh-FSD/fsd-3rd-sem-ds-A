let students = [];
try {
    const saved = localStorage.getItem('studentDashboardData');
    students = saved ? JSON.parse(saved) : [];
} catch (e) {
    students = [];
}

let editId = null;

const form = document.getElementById('student-form');
const formTitle = document.getElementById('form-title');
const nameIn = document.getElementById('name-input');
const classIn = document.getElementById('class-input');
const rollIn = document.getElementById('roll-input');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const list = document.getElementById('student-list');
const totalEl = document.getElementById('total-students');
const emptyMsg = document.getElementById('no-students-msg');
const table = document.getElementById('student-table');

function saveAndRender() {
    localStorage.setItem('studentDashboardData', JSON.stringify(students));
    totalEl.textContent = students.length;

    if (students.length === 0) {
        table.classList.add('hidden');
        emptyMsg.classList.remove('hidden');
    } else {
        table.classList.remove('hidden');
        emptyMsg.classList.add('hidden');
    }

    list.innerHTML = students.map(s => `
        <tr>
            <td><strong>${escapeHTML(s.name)}</strong></td>
            <td>${escapeHTML(s.className)}</td>
            <td>${escapeHTML(s.rollNumber)}</td>
            <td style="text-align: right;">
                <button class="btn-edit" onclick="editStudent(${s.id})">Edit</button>
                <button class="btn-delete" onclick="deleteStudent(${s.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function escapeHTML(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function resetForm() {
    form.reset();
    editId = null;
    formTitle.textContent = 'Add New Student';
    submitBtn.textContent = '+ Add Student';
    document.getElementById('name-error').textContent = '';
    document.getElementById('class-error').textContent = '';
    document.getElementById('roll-error').textContent = '';
}

form.onsubmit = (e) => {
    e.preventDefault();
    const name = nameIn.value.trim();
    const className = classIn.value.trim();
    const rollNumber = rollIn.value.trim();

    document.getElementById('name-error').textContent = name ? '' : 'Please enter name.';
    document.getElementById('class-error').textContent = className ? '' : 'Please enter class.';
    
    const duplicate = students.find(s => s.rollNumber.toLowerCase() === rollNumber.toLowerCase() && s.id !== editId);
    document.getElementById('roll-error').textContent = !rollNumber ? 'Please enter roll number.' : duplicate ? 'Roll number already taken.' : '';

    if (!name || !className || !rollNumber || duplicate) return;

    if (editId !== null) {
        const item = students.find(s => s.id === editId);
        item.name = name;
        item.className = className;
        item.rollNumber = rollNumber;
    } else {
        students.push({ id: Date.now(), name, className, rollNumber });
    }

    saveAndRender();
    resetForm();
};

function editStudent(id) {
    const s = students.find(item => item.id === id);
    if (!s) return;
    editId = s.id;
    nameIn.value = s.name;
    classIn.value = s.className;
    rollIn.value = s.rollNumber;
    formTitle.textContent = 'Edit Student';
    submitBtn.textContent = 'Save Changes';
}

function deleteStudent(id) {
    students = students.filter(s => s.id !== id);
    if (editId === id) resetForm();
    saveAndRender();
}

cancelBtn.onclick = resetForm;
saveAndRender();

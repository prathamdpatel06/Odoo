// Authentication Functions
document.addEventListener('DOMContentLoaded', function() {
    // Sign Up Form Handler
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignUp);
    }

    // Sign In Form Handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleSignIn);
    }

    // Leave Form Handler
    const leaveForm = document.getElementById('leaveForm');
    if (leaveForm) {
        leaveForm.addEventListener('submit', handleLeaveSubmission);
    }

    // Update current time for attendance page
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);

    // Load attendance data
    if (window.location.pathname.includes('attendance.html')) {
        loadAttendance();
    }
});

// Sign Up Handler
function handleSignUp(e) {
    e.preventDefault();
    const errorMessage = document.getElementById('errorMessage');
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const employeeId = document.getElementById('employeeId').value;
    const email = document.getElementById('email').value;
    const role = document.getElementById('role').value;

    // Clear previous errors
    errorMessage.classList.remove('show');
    errorMessage.textContent = '';

    // Validate password
    if (!validatePassword(password)) {
        errorMessage.textContent = 'Password must be at least 8 characters with uppercase, lowercase, number and special character';
        errorMessage.classList.add('show');
        return;
    }

    // Check password match
    if (password !== confirmPassword) {
        errorMessage.textContent = 'Passwords do not match';
        errorMessage.classList.add('show');
        return;
    }

    // Validate required fields
    if (!employeeId || !email || !role) {
        errorMessage.textContent = 'Please fill in all fields';
        errorMessage.classList.add('show');
        return;
    }

    // Store user data (in real app, this would be sent to server)
    const userData = {
        employeeId,
        email,
        password, // In real app, this should be hashed
        role
    };
    localStorage.setItem('userData', JSON.stringify(userData));

    // Show success and redirect
    alert('Account created successfully! Please sign in.');
    window.location.href = 'index.html';
}

// Password Validation
function validatePassword(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar;
}

// Sign In Handler
function handleSignIn(e) {
    e.preventDefault();
    const errorMessage = document.getElementById('errorMessage');
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    // Clear previous errors
    errorMessage.classList.remove('show');
    errorMessage.textContent = '';

    // Get stored user data
    const storedData = localStorage.getItem('userData');
    
    if (!storedData) {
        errorMessage.textContent = 'No account found. Please sign up first.';
        errorMessage.classList.add('show');
        return;
    }

    const userData = JSON.parse(storedData);

    // Validate credentials
    if (userData.email !== email || userData.password !== password) {
        errorMessage.textContent = 'Incorrect email or password';
        errorMessage.classList.add('show');
        return;
    }

    // Store current session
    sessionStorage.setItem('currentUser', JSON.stringify({
        email: userData.email,
        role: userData.role,
        employeeId: userData.employeeId
    }));

    // Redirect based on role
    if (userData.role === 'admin') {
        window.location.href = 'admin.html';
    } else {
        window.location.href = 'dashboard.html';
    }
}

// Profile Management
function toggleEditMode() {
    const editFields = ['fullName', 'phone', 'address'];
    const editActions = document.getElementById('editActions');
    const isEditing = editActions.style.display !== 'none';

    editFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.readOnly = isEditing;
            if (!isEditing) {
                field.style.background = 'white';
            } else {
                field.style.background = '#f3f4f6';
            }
        }
    });

    editActions.style.display = isEditing ? 'none' : 'block';
}

function saveProfile() {
    // In real app, this would send data to server
    alert('Profile updated successfully!');
    toggleEditMode();
}

function cancelEdit() {
    toggleEditMode();
    // Reload original values (in real app, fetch from server)
    location.reload();
}

// Profile Picture Upload
document.addEventListener('DOMContentLoaded', function() {
    const pictureInput = document.getElementById('pictureInput');
    if (pictureInput) {
        pictureInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    document.getElementById('profilePicture').src = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

// Attendance Functions
function updateCurrentTime() {
    const timeElement = document.getElementById('currentTime');
    if (timeElement) {
        const now = new Date();
        timeElement.textContent = now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit' 
        });
    }
}

let isCheckedIn = false;
let checkInTime = null;

function checkIn() {
    const now = new Date();
    checkInTime = now;
    isCheckedIn = true;

    document.getElementById('checkInStatus').innerHTML = 
        '<p>Status: <span id="statusText" style="color: #10b981; font-weight: 600;">Checked In</span></p>';
    document.getElementById('checkInBtn').style.display = 'none';
    document.getElementById('checkOutBtn').style.display = 'inline-block';
    document.getElementById('checkInTimes').style.display = 'block';
    document.getElementById('checkInTime').textContent = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    document.getElementById('checkOutTime').textContent = '-';

    // Store in localStorage
    const today = now.toISOString().split('T')[0];
    const attendance = JSON.parse(localStorage.getItem('attendance') || '{}');
    if (!attendance[today]) {
        attendance[today] = {};
    }
    attendance[today].checkIn = now.toISOString();
    attendance[today].status = 'Present';
    localStorage.setItem('attendance', JSON.stringify(attendance));

    alert('Checked in successfully!');
}

function checkOut() {
    const now = new Date();
    isCheckedIn = false;

    document.getElementById('checkInStatus').innerHTML = 
        '<p>Status: <span id="statusText" style="color: #6b7280; font-weight: 600;">Checked Out</span></p>';
    document.getElementById('checkInBtn').style.display = 'inline-block';
    document.getElementById('checkOutBtn').style.display = 'none';
    document.getElementById('checkOutTime').textContent = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });

    // Calculate hours worked
    if (checkInTime) {
        const hours = (now - checkInTime) / (1000 * 60 * 60);
        const attendance = JSON.parse(localStorage.getItem('attendance') || '{}');
        const today = now.toISOString().split('T')[0];
        if (attendance[today]) {
            attendance[today].checkOut = now.toISOString();
            attendance[today].hours = hours.toFixed(1);
        }
        localStorage.setItem('attendance', JSON.stringify(attendance));
    }

    alert('Checked out successfully!');
}

function switchView(view) {
    const dailyView = document.getElementById('dailyView');
    const weeklyView = document.getElementById('weeklyView');
    const tabs = document.querySelectorAll('.tab-btn');

    tabs.forEach(tab => tab.classList.remove('active'));

    if (view === 'daily') {
        dailyView.style.display = 'block';
        weeklyView.style.display = 'none';
        tabs[0].classList.add('active');
    } else {
        dailyView.style.display = 'none';
        weeklyView.style.display = 'block';
        tabs[1].classList.add('active');
    }
}

function loadAttendance() {
    // In real app, this would fetch from server
    // For now, we'll use localStorage data
    const attendance = JSON.parse(localStorage.getItem('attendance') || '{}');
    // Update table with data
}

function previousWeek() {
    // Implement week navigation
    alert('Previous week');
}

function nextWeek() {
    // Implement week navigation
    alert('Next week');
}

// Leave Management Functions
function showLeaveForm() {
    document.getElementById('leaveFormSection').style.display = 'block';
    document.getElementById('leaveFormSection').scrollIntoView({ behavior: 'smooth' });
}

function hideLeaveForm() {
    document.getElementById('leaveFormSection').style.display = 'none';
    document.getElementById('leaveForm').reset();
}

function handleLeaveSubmission(e) {
    e.preventDefault();
    const leaveType = document.getElementById('leaveType').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const remarks = document.getElementById('remarks').value;

    // Validate dates
    if (new Date(startDate) > new Date(endDate)) {
        alert('End date must be after start date');
        return;
    }

    // Calculate duration
    const start = new Date(startDate);
    const end = new Date(endDate);
    const duration = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Create leave request
    const leaveRequest = {
        id: Date.now(),
        type: leaveType,
        startDate,
        endDate,
        duration,
        remarks,
        status: 'pending',
        appliedOn: new Date().toISOString().split('T')[0]
    };

    // Store in localStorage
    const requests = JSON.parse(localStorage.getItem('leaveRequests') || '[]');
    requests.push(leaveRequest);
    localStorage.setItem('leaveRequests', JSON.stringify(requests));

    alert('Leave request submitted successfully!');
    hideLeaveForm();
    
    // Reload page to show new request
    setTimeout(() => {
        location.reload();
    }, 500);
}

function filterRequests(status) {
    const items = document.querySelectorAll('.request-item');
    const tabs = document.querySelectorAll('.request-tabs .tab-btn');

    tabs.forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');

    items.forEach(item => {
        if (status === 'all' || item.dataset.status === status) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Admin Functions
function viewEmployees() {
    alert('Viewing employee list...');
    // In real app, this would navigate or show employee list
}

function viewLeaveApprovals() {
    // Scroll to leave approvals section
    const section = document.querySelector('.admin-section:last-child');
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

function viewAttendance() {
    window.location.href = 'attendance.html';
}

function viewPayroll() {
    window.location.href = 'payroll.html';
}

function approveLeave(id) {
    if (confirm('Are you sure you want to approve this leave request?')) {
        // Update leave request status
        const requests = JSON.parse(localStorage.getItem('leaveRequests') || '[]');
        const request = requests.find(r => r.id === id);
        if (request) {
            request.status = 'approved';
            request.approvedOn = new Date().toISOString().split('T')[0];
            request.approvedBy = 'HR Manager';
            localStorage.setItem('leaveRequests', JSON.stringify(requests));
        }
        alert('Leave request approved!');
        location.reload();
    }
}

function rejectLeave(id) {
    const comment = prompt('Please provide a reason for rejection:');
    if (comment) {
        // Update leave request status
        const requests = JSON.parse(localStorage.getItem('leaveRequests') || '[]');
        const request = requests.find(r => r.id === id);
        if (request) {
            request.status = 'rejected';
            request.rejectedOn = new Date().toISOString().split('T')[0];
            request.rejectedBy = 'HR Manager';
            request.comments = comment;
            localStorage.setItem('leaveRequests', JSON.stringify(requests));
        }
        alert('Leave request rejected.');
        location.reload();
    }
}

// Reports Functions
function generateReport() {
    const reportType = document.getElementById('reportType').value;
    const employeeFilter = document.getElementById('employeeFilter').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;

    if (!startDate || !endDate) {
        alert('Please select date range');
        return;
    }

    alert(`Generating ${reportType} report for ${employeeFilter === 'all' ? 'all employees' : 'selected employee'} from ${startDate} to ${endDate}`);
    // In real app, this would fetch and display report data
}

// Utility Functions
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

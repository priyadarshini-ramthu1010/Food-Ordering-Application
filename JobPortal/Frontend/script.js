// Job Portal Client Script
const API_BASE = 'http://127.0.0.1:8000';

// Global Authentication Helpers
function getLoggedInUser() {
  const user = localStorage.getItem('loggedInUser');
  return user ? JSON.parse(user) : null;
}

function getLoggedInUserType() {
  return localStorage.getItem('loggedInUserType'); // 'candidate', 'employer', 'admin'
}

function setLoggedInUser(user, type) {
  localStorage.setItem('loggedInUser', JSON.stringify(user));
  localStorage.setItem('loggedInUserType', type);
}

function logout() {
  localStorage.removeItem('loggedInUser');
  localStorage.removeItem('loggedInUserType');
  window.location.href = 'index.html';
}

// Navigation UI Syncer
function syncNavbar() {
  const navAuthContainer = document.getElementById('nav-auth-container');
  if (!navAuthContainer) return;

  const userType = getLoggedInUserType();
  const user = getLoggedInUser();

  if (userType && user) {
    let dashboardLink = 'candidate_dashboard.html';
    let welcomeName = user.full_name || user.hr_name || 'User';
    
    if (userType === 'employer') {
      dashboardLink = 'employer_dashboard.html';
      welcomeName = user.company_name;
    } else if (userType === 'admin') {
      dashboardLink = 'admin_dashboard.html';
      welcomeName = 'Site Administrator';
    }

    navAuthContainer.innerHTML = `
      <span style="font-size: 0.9rem; color: #9ca3af; font-weight: 500; margin-right: 15px;">
        Hi, <strong>${welcomeName}</strong> (${userType})
      </span>
      <a href="${dashboardLink}" class="nav-link" style="margin-right: 15px;">Dashboard</a>
      <button onclick="logout()" class="nav-auth-btn" style="background: rgba(239, 68, 68, 0.15); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.3);">
        Logout
      </button>
    `;
  } else {
    navAuthContainer.innerHTML = `
      <a href="login.html" class="nav-link" style="margin-right: 15px;">Sign In</a>
      <a href="register.html" class="nav-auth-btn">Register</a>
    `;
  }
}

// Global alert utility
function showAlert(message, type = 'success') {
  const alertContainer = document.getElementById('global-alert-container') || document.body;
  const alertBar = document.createElement('div');
  alertBar.className = `alert-bar ${type} animate-fade-in`;
  alertBar.style.position = 'fixed';
  alertBar.style.top = '80px';
  alertBar.style.right = '20px';
  alertBar.style.zIndex = '9999';
  alertBar.style.minWidth = '300px';
  alertBar.style.boxShadow = '0 4px 12px rgba(0,0,0,0.5)';
  
  alertBar.innerHTML = `
    <span>${type === 'success' ? '✅' : '❌'}</span>
    <div>${message}</div>
  `;
  document.body.appendChild(alertBar);
  
  setTimeout(() => {
    alertBar.remove();
  }, 4000);
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  syncNavbar();
  
  // Detect active page triggers
  if (document.getElementById('home-page-trigger')) {
    initHomePage();
  } else if (document.getElementById('login-page-trigger')) {
    initLoginPage();
  } else if (document.getElementById('register-page-trigger')) {
    initRegisterPage();
  } else if (document.getElementById('jobs-page-trigger')) {
    initJobsPage();
  } else if (document.getElementById('applications-page-trigger')) {
    initApplicationsPage();
  } else if (document.getElementById('interviews-page-trigger')) {
    initInterviewsPage();
  } else if (document.getElementById('candidate-dashboard-trigger')) {
    initCandidateDashboard();
  } else if (document.getElementById('employer-dashboard-trigger')) {
    initEmployerDashboard();
  } else if (document.getElementById('admin-dashboard-trigger')) {
    initAdminDashboard();
  }
});

// ================= PAGE INITIALIZERS =================

// 1. Home Page Init
async function initHomePage() {
  try {
    const res = await fetch(`${API_BASE}/jobs/`);
    const jobs = await res.json();
    const jobsGrid = document.getElementById('featured-jobs-grid');
    if (!jobsGrid) return;
    
    // Sort jobs to show latest first
    const latestJobs = jobs.slice(-3).reverse();
    
    if (latestJobs.length === 0) {
      jobsGrid.innerHTML = '<p class="no-data">No jobs posted recently.</p>';
      return;
    }

    jobsGrid.innerHTML = latestJobs.map(job => `
      <div class="card job-card animate-fade-in">
        <div class="job-card-header">
          <div>
            <h3>${job.job_title}</h3>
            <p style="color: #818cf8; font-weight: 600;">${job.company_name}</p>
          </div>
          <span class="badge badge-indigo">${job.job_type}</span>
        </div>
        <div class="job-details-meta">
          <span>📍 ${job.location}</span>
          <span>💼 Exp: ${job.experience_required}+ years</span>
          <span>📅 Apply before: ${job.last_date}</span>
        </div>
        <div class="job-footer">
          <span class="salary-amount">₹${Number(job.salary).toLocaleString()}</span>
          <a href="jobs.html" class="btn btn-sm">Details</a>
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error("Error loading home page content:", err);
  }
}

// 2. Login Page Init
function initLoginPage() {
  const loginForm = document.getElementById('login-form');
  const roleSelect = document.getElementById('login-role');
  
  if (!loginForm) return;

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const role = roleSelect.value;

    if (role === 'admin') {
      if (email === 'admin@jobportal.com' && password === 'admin123') {
        setLoggedInUser({ email: 'admin@jobportal.com', full_name: 'System Admin' }, 'admin');
        showAlert('Logged in successfully as Administrator!');
        setTimeout(() => window.location.href = 'admin_dashboard.html', 1000);
      } else {
        showAlert('Invalid Administrator credentials!', 'error');
      }
      return;
    }

    try {
      if (role === 'candidate') {
        const res = await fetch(`${API_BASE}/candidates/`);
        const list = await res.json();
        const found = list.find(c => c.email === email && c.password === password);
        
        if (found) {
          setLoggedInUser(found, 'candidate');
          showAlert('Logged in successfully!');
          setTimeout(() => window.location.href = 'candidate_dashboard.html', 1000);
        } else {
          showAlert('Invalid Candidate credentials!', 'error');
        }
      } else if (role === 'employer') {
        const res = await fetch(`${API_BASE}/employers/`);
        const list = await res.json();
        // Since sample employer data doesn't require password, we'll verify by email and phone/default check
        const found = list.find(emp => emp.email === email);
        
        if (found) {
          setLoggedInUser(found, 'employer');
          showAlert('Logged in successfully as Employer!');
          setTimeout(() => window.location.href = 'employer_dashboard.html', 1000);
        } else {
          showAlert('Invalid Employer Email record!', 'error');
        }
      }
    } catch (err) {
      showAlert('API Connection failed. Ensure Django backend is running.', 'error');
    }
  });
}

// 3. Register Page Init
function initRegisterPage() {
  const regForm = document.getElementById('register-form');
  const roleSelect = document.getElementById('register-role');
  const candidateFields = document.getElementById('candidate-only-fields');
  const employerFields = document.getElementById('employer-only-fields');

  if (!regForm) return;

  roleSelect.addEventListener('change', () => {
    if (roleSelect.value === 'candidate') {
      candidateFields.style.display = 'block';
      employerFields.style.display = 'none';
      
      document.querySelectorAll('#candidate-only-fields input').forEach(inp => inp.required = true);
      document.querySelectorAll('#employer-only-fields input').forEach(inp => inp.required = false);
    } else {
      candidateFields.style.display = 'none';
      employerFields.style.display = 'block';

      document.querySelectorAll('#candidate-only-fields input').forEach(inp => inp.required = false);
      document.querySelectorAll('#employer-only-fields input').forEach(inp => inp.required = true);
    }
  });

  regForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const role = roleSelect.value;
    const email = document.getElementById('reg-email').value;
    const phone = document.getElementById('reg-phone').value;
    const password = document.getElementById('reg-password').value;

    try {
      if (role === 'candidate') {
        const fullName = document.getElementById('reg-fullname').value;
        const qualification = document.getElementById('reg-qualification').value;
        const skills = document.getElementById('reg-skills').value;
        const experience = document.getElementById('reg-experience').value;

        const body = {
          full_name: fullName,
          email,
          phone,
          qualification,
          skills,
          experience: Number(experience),
          password
        };

        const res = await fetch(`${API_BASE}/candidates/add/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (res.ok) {
          showAlert('Registration successful! Please login.');
          setTimeout(() => window.location.href = 'login.html', 1500);
        } else {
          const errData = await res.json();
          showAlert(errData.error || 'Registration failed.', 'error');
        }
      } else {
        const companyName = document.getElementById('reg-companyname').value;
        const hrName = document.getElementById('reg-hrname').value;
        const location = document.getElementById('reg-location').value;
        const industry = document.getElementById('reg-industry').value;

        const body = {
          company_name: companyName,
          hr_name: hrName,
          email,
          phone,
          location,
          industry
        };

        const res = await fetch(`${API_BASE}/employers/add/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (res.ok) {
          showAlert('Employer profile registered! Please log in.');
          setTimeout(() => window.location.href = 'login.html', 1500);
        } else {
          const errData = await res.json();
          showAlert(errData.error || 'Registration failed.', 'error');
        }
      }
    } catch (err) {
      showAlert('API request failed. Ensure Django backend is running.', 'error');
    }
  });
}

// 4. Jobs Catalog Page Init
let allJobs = [];
async function initJobsPage() {
  const jobsGrid = document.getElementById('jobs-catalog-grid');
  const searchInput = document.getElementById('job-search-input');
  const filterSelect = document.getElementById('job-type-filter');

  if (!jobsGrid) return;

  async function loadJobs() {
    try {
      const res = await fetch(`${API_BASE}/jobs/`);
      allJobs = await res.json();
      renderJobs(allJobs);
    } catch (err) {
      jobsGrid.innerHTML = '<p class="no-data">Unable to fetch jobs catalog from backend.</p>';
    }
  }

  function renderJobs(list) {
    if (list.length === 0) {
      jobsGrid.innerHTML = '<p class="no-data">No jobs found matching your criteria.</p>';
      return;
    }

    jobsGrid.innerHTML = list.map(job => `
      <div class="card job-card animate-fade-in">
        <div class="job-card-header">
          <div>
            <h3>${job.job_title}</h3>
            <p style="color: #818cf8; font-weight: 600;">${job.company_name}</p>
          </div>
          <span class="badge badge-indigo">${job.job_type}</span>
        </div>
        <div class="job-details-meta">
          <span>📍 ${job.location}</span>
          <span>💼 Required Exp: ${job.experience_required}+ years</span>
          <span>📅 Last Date: ${job.last_date}</span>
        </div>
        <div class="job-footer">
          <span class="salary-amount">₹${Number(job.salary).toLocaleString()}</span>
          <button onclick="triggerApplyModal('${job.company_name}', '${job.job_title}')" class="btn btn-sm">
            Apply Now
          </button>
        </div>
      </div>
    `).join('');
  }

  // Filter & Search Events
  const runFilter = () => {
    const searchVal = searchInput.value.toLowerCase();
    const typeVal = filterSelect.value;
    
    const filtered = allJobs.filter(job => {
      const matchesSearch = job.job_title.toLowerCase().includes(searchVal) || 
                            job.company_name.toLowerCase().includes(searchVal) ||
                            job.location.toLowerCase().includes(searchVal);
      const matchesType = typeVal === 'All' || job.job_type === typeVal;
      return matchesSearch && matchesType;
    });

    renderJobs(filtered);
  };

  searchInput.addEventListener('input', runFilter);
  filterSelect.addEventListener('change', runFilter);

  loadJobs();
}

// Job Application Modal Trigger
function triggerApplyModal(companyName, jobTitle) {
  const user = getLoggedInUser();
  const userType = getLoggedInUserType();

  if (userType !== 'candidate' || !user) {
    showAlert('Please log in as a Candidate to apply for jobs!', 'error');
    setTimeout(() => window.location.href = 'login.html', 1500);
    return;
  }

  // Populate application form fields in the modal
  document.getElementById('modal-candidate-name').value = user.full_name;
  document.getElementById('modal-company-name').value = companyName;
  document.getElementById('modal-job-title').value = jobTitle;
  
  // Show Modal
  document.getElementById('apply-modal').classList.add('active');
}

function closeApplyModal() {
  document.getElementById('apply-modal').classList.remove('active');
}

// Handle actual application submit via Fetch
async function submitJobApplication(e) {
  if (e) e.preventDefault();
  
  const candidateName = document.getElementById('modal-candidate-name').value;
  const companyName = document.getElementById('modal-company-name').value;
  const jobTitle = document.getElementById('modal-job-title').value;
  const resume = document.getElementById('modal-resume-file').value || 'resume.pdf';

  const body = {
    candidate_name: candidateName,
    company_name: companyName,
    job_title: jobTitle,
    resume: resume,
    application_status: 'Applied'
  };

  try {
    const res = await fetch(`${API_BASE}/applications/add/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (res.ok) {
      showAlert('Application submitted successfully!');
      closeApplyModal();
      // If we are on the dashboard, refresh it
      if (document.getElementById('candidate-dashboard-trigger')) {
        initCandidateDashboard();
      }
    } else {
      showAlert('Failed to submit application.', 'error');
    }
  } catch (err) {
    showAlert('Error submitting application.', 'error');
  }
}

// 5. Applications Status Tracker Page
async function initApplicationsPage() {
  const tableBody = document.getElementById('applications-table-body');
  if (!tableBody) return;

  try {
    const res = await fetch(`${API_BASE}/applications/`);
    const list = await res.json();

    if (list.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" class="no-data">No applications found.</td></tr>';
      return;
    }

    tableBody.innerHTML = list.map(app => {
      let badgeClass = 'badge-indigo';
      if (app.application_status === 'Selected') badgeClass = 'badge-green';
      else if (app.application_status === 'Rejected') badgeClass = 'badge-red';
      else if (app.application_status === 'Interview Scheduled') badgeClass = 'badge-cyan';
      else if (app.application_status === 'Shortlisted') badgeClass = 'badge-orange';

      return `
        <tr>
          <td><strong>${app.candidate_name}</strong></td>
          <td>${app.company_name}</td>
          <td>${app.job_title}</td>
          <td>${app.applied_date}</td>
          <td><span class="badge ${badgeClass}">${app.application_status}</span></td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    tableBody.innerHTML = '<tr><td colspan="5" class="no-data">Failed to load data.</td></tr>';
  }
}

// 6. Interviews Calendar/List Page
async function initInterviewsPage() {
  const tableBody = document.getElementById('interviews-table-body');
  if (!tableBody) return;

  try {
    const res = await fetch(`${API_BASE}/interviews/`);
    const list = await res.json();

    if (list.length === 0) {
      tableBody.innerHTML = '<tr><td colspan="6" class="no-data">No interviews scheduled yet.</td></tr>';
      return;
    }

    tableBody.innerHTML = list.map(iv => {
      let modeClass = iv.interview_mode === 'Online' ? 'badge-cyan' : 'badge-orange';
      let statusClass = 'badge-indigo';
      if (iv.interview_status === 'Selected') statusClass = 'badge-green';
      else if (iv.interview_status === 'Rejected') statusClass = 'badge-red';
      else if (iv.interview_status === 'Completed') statusClass = 'badge-green';

      return `
        <tr>
          <td><strong>${iv.candidate_name}</strong></td>
          <td>${iv.company_name}</td>
          <td>${iv.interview_date}</td>
          <td>${iv.interview_time}</td>
          <td><span class="badge ${modeClass}">${iv.interview_mode}</span></td>
          <td><span class="badge ${statusClass}">${iv.interview_status}</span></td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    tableBody.innerHTML = '<tr><td colspan="6" class="no-data">Failed to load interview schedules.</td></tr>';
  }
}

// 7. Candidate Dashboard Console
async function initCandidateDashboard() {
  const user = getLoggedInUser();
  const userType = getLoggedInUserType();

  if (userType !== 'candidate' || !user) {
    window.location.href = 'login.html';
    return;
  }

  // Populate profiles
  document.getElementById('dash-cand-name').innerText = user.full_name;
  document.getElementById('dash-cand-email').innerText = user.email;
  document.getElementById('dash-cand-phone').innerText = user.phone;
  document.getElementById('dash-cand-qual').innerText = user.qualification;
  document.getElementById('dash-cand-skills').innerText = user.skills;
  document.getElementById('dash-cand-exp').innerText = user.experience;

  // Sidebar controls
  setupDashboardSidebar();

  // Load candidate specific applied jobs & interviews
  try {
    // Applied jobs
    const appRes = await fetch(`${API_BASE}/applications/`);
    const apps = await appRes.json();
    const myApps = apps.filter(a => a.candidate_name === user.full_name);
    
    document.getElementById('stat-cand-applications').innerText = myApps.length;
    
    const appsGrid = document.getElementById('cand-applications-list');
    if (myApps.length === 0) {
      appsGrid.innerHTML = '<p class="no-data">You have not applied for any jobs yet.</p>';
    } else {
      appsGrid.innerHTML = myApps.map(app => {
        let badgeClass = 'badge-indigo';
        if (app.application_status === 'Selected') badgeClass = 'badge-green';
        else if (app.application_status === 'Rejected') badgeClass = 'badge-red';
        else if (app.application_status === 'Interview Scheduled') badgeClass = 'badge-cyan';
        
        return `
          <div class="card" style="margin-bottom: 12px; padding: 18px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <div>
                <h4 style="margin:0;">${app.job_title}</h4>
                <p style="margin:4px 0 0 0; font-size:0.85rem; color:#9ca3af;">${app.company_name} • Applied: ${app.applied_date}</p>
              </div>
              <span class="badge ${badgeClass}">${app.application_status}</span>
            </div>
          </div>
        `;
      }).join('');
    }

    // Interviews
    const ivRes = await fetch(`${API_BASE}/interviews/`);
    const ivs = await ivRes.json();
    const myIvs = ivs.filter(i => i.candidate_name === user.full_name);

    document.getElementById('stat-cand-interviews').innerText = myIvs.length;

    const ivList = document.getElementById('cand-interviews-list');
    if (myIvs.length === 0) {
      ivList.innerHTML = '<p class="no-data">No upcoming interviews scheduled.</p>';
    } else {
      ivList.innerHTML = myIvs.map(iv => `
        <div class="card" style="margin-bottom: 12px; padding: 18px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div>
              <h4 style="margin:0;">Interview with ${iv.company_name}</h4>
              <p style="margin:4px 0 0 0; font-size:0.85rem; color:#9ca3af;">📅 ${iv.interview_date} at ${iv.interview_time} • Mode: <strong>${iv.interview_mode}</strong></p>
            </div>
            <span class="badge badge-cyan">${iv.interview_status}</span>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error("Error populating candidate dashboard:", err);
  }
}

// 8. Employer Dashboard Console
async function initEmployerDashboard() {
  const user = getLoggedInUser();
  const userType = getLoggedInUserType();

  if (userType !== 'employer' || !user) {
    window.location.href = 'login.html';
    return;
  }

  // Populate profiles
  document.getElementById('dash-emp-company').innerText = user.company_name;
  document.getElementById('dash-emp-hr').innerText = user.hr_name;
  document.getElementById('dash-emp-email').innerText = user.email;
  document.getElementById('dash-emp-location').innerText = user.location;
  document.getElementById('dash-emp-industry').innerText = user.industry;

  setupDashboardSidebar();
  loadEmployerData(user.company_name);

  // Form handle for posting a job
  const jobForm = document.getElementById('post-job-form');
  if (jobForm) {
    jobForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const jobTitle = document.getElementById('post-job-title').value;
      const location = document.getElementById('post-job-loc').value;
      const jobType = document.getElementById('post-job-type').value;
      const exp = document.getElementById('post-job-exp').value;
      const salary = document.getElementById('post-job-salary').value;
      const lastDate = document.getElementById('post-job-date').value;

      const body = {
        job_title: jobTitle,
        company_name: user.company_name,
        location,
        job_type: jobType,
        experience_required: Number(exp),
        salary: Number(salary),
        last_date: lastDate
      };

      try {
        const res = await fetch(`${API_BASE}/jobs/add/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (res.ok) {
          showAlert('Job posted successfully!');
          jobForm.reset();
          loadEmployerData(user.company_name);
        } else {
          showAlert('Failed to post job.', 'error');
        }
      } catch (err) {
        showAlert('API request failed.', 'error');
      }
    });
  }

  // Form handle for scheduling interview
  const ivForm = document.getElementById('schedule-interview-form');
  if (ivForm) {
    ivForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const candName = document.getElementById('iv-cand-name').value;
      const date = document.getElementById('iv-date').value;
      const time = document.getElementById('iv-time').value;
      const mode = document.getElementById('iv-mode').value;

      const body = {
        candidate_name: candName,
        company_name: user.company_name,
        interview_date: date,
        interview_time: time,
        interview_mode: mode,
        interview_status: 'Scheduled'
      };

      try {
        const res = await fetch(`${API_BASE}/interviews/add/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (res.ok) {
          showAlert('Interview scheduled successfully!');
          ivForm.reset();
          loadEmployerData(user.company_name);
        } else {
          showAlert('Failed to schedule interview.', 'error');
        }
      } catch (err) {
        showAlert('API request failed.', 'error');
      }
    });
  }
}

async function loadEmployerData(companyName) {
  try {
    // 1. Posted Jobs
    const jobsRes = await fetch(`${API_BASE}/jobs/`);
    const jobs = await jobsRes.json();
    const myJobs = jobs.filter(j => j.company_name === companyName);
    
    document.getElementById('stat-emp-jobs').innerText = myJobs.length;
    const jobsList = document.getElementById('emp-posted-jobs-list');
    jobsList.innerHTML = myJobs.map(job => `
      <div class="card" style="margin-bottom:12px; padding:16px; border-left:4px solid var(--accent-indigo);">
        <h4 style="margin:0;">${job.job_title}</h4>
        <p style="margin:4px 0 0 0; font-size:0.85rem; color:#9ca3af;">📍 ${job.location} • Type: ${job.job_type} • Salary: ₹${Number(job.salary).toLocaleString()}</p>
      </div>
    `).join('');

    // 2. Applications Received
    const appsRes = await fetch(`${API_BASE}/applications/`);
    const apps = await appsRes.json();
    const myApps = apps.filter(a => a.company_name === companyName);

    document.getElementById('stat-emp-applications').innerText = myApps.length;
    const appsTable = document.getElementById('emp-applications-table');
    
    if (myApps.length === 0) {
      appsTable.innerHTML = '<tr><td colspan="5" class="no-data">No applications received yet.</td></tr>';
    } else {
      appsTable.innerHTML = myApps.map(app => `
        <tr>
          <td><strong>${app.candidate_name}</strong></td>
          <td>${app.job_title}</td>
          <td>${app.applied_date}</td>
          <td>
            <select onchange="updateApplicationStatus(${app.application_id}, this.value)" class="form-input" style="width:160px; padding:6px;">
              <option value="Applied" ${app.application_status === 'Applied' ? 'selected' : ''}>Applied</option>
              <option value="Shortlisted" ${app.application_status === 'Shortlisted' ? 'selected' : ''}>Shortlisted</option>
              <option value="Interview Scheduled" ${app.application_status === 'Interview Scheduled' ? 'selected' : ''}>Interview Scheduled</option>
              <option value="Selected" ${app.application_status === 'Selected' ? 'selected' : ''}>Selected</option>
              <option value="Rejected" ${app.application_status === 'Rejected' ? 'selected' : ''}>Rejected</option>
            </select>
          </td>
          <td>
            <a href="#" onclick="alert('Downloading resume: ${app.resume}')" style="color:var(--accent-cyan); font-weight:600;">Download</a>
          </td>
        </tr>
      `).join('');
    }

    // 3. Interviews Scheduled
    const ivsRes = await fetch(`${API_BASE}/interviews/`);
    const ivs = await ivsRes.json();
    const myIvs = ivs.filter(i => i.company_name === companyName);

    document.getElementById('stat-emp-interviews').innerText = myIvs.length;
    const ivsTable = document.getElementById('emp-interviews-table');
    
    if (myIvs.length === 0) {
      ivsTable.innerHTML = '<tr><td colspan="5" class="no-data">No interviews scheduled.</td></tr>';
    } else {
      ivsTable.innerHTML = myIvs.map(iv => `
        <tr>
          <td><strong>${iv.candidate_name}</strong></td>
          <td>${iv.interview_date}</td>
          <td>${iv.interview_time}</td>
          <td><span class="badge ${iv.interview_mode === 'Online' ? 'badge-cyan' : 'badge-orange'}">${iv.interview_mode}</span></td>
          <td>
            <select onchange="updateInterviewStatus(${iv.interview_id}, this.value)" class="form-input" style="width:140px; padding:6px;">
              <option value="Scheduled" ${iv.interview_status === 'Scheduled' ? 'selected' : ''}>Scheduled</option>
              <option value="Completed" ${iv.interview_status === 'Completed' ? 'selected' : ''}>Completed</option>
              <option value="Selected" ${iv.interview_status === 'Selected' ? 'selected' : ''}>Selected</option>
              <option value="Rejected" ${iv.interview_status === 'Rejected' ? 'selected' : ''}>Rejected</option>
            </select>
          </td>
        </tr>
      `).join('');
    }

  } catch (err) {
    console.error("Error loading employer metrics:", err);
  }
}

// Update Action endpoints
async function updateApplicationStatus(id, newStatus) {
  try {
    const res = await fetch(`${API_BASE}/applications/update/${id}/`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ application_status: newStatus })
    });
    if (res.ok) {
      showAlert('Application status updated!');
    } else {
      showAlert('Failed to update status.', 'error');
    }
  } catch (err) {
    showAlert('Network error.', 'error');
  }
}

async function updateInterviewStatus(id, newStatus) {
  try {
    const res = await fetch(`${API_BASE}/interviews/update/${id}/`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interview_status: newStatus })
    });
    if (res.ok) {
      showAlert('Interview status updated!');
    } else {
      showAlert('Failed to update status.', 'error');
    }
  } catch (err) {
    showAlert('Network error.', 'error');
  }
}

// 9. Admin Dashboard Console
async function initAdminDashboard() {
  const userType = getLoggedInUserType();
  if (userType !== 'admin') {
    window.location.href = 'login.html';
    return;
  }

  setupDashboardSidebar();
  loadAdminModules();
}

async function loadAdminModules() {
  try {
    // 1. Candidates CRUD table
    const candRes = await fetch(`${API_BASE}/candidates/`);
    const candidates = await candRes.json();
    document.getElementById('stat-admin-candidates').innerText = candidates.length;
    document.getElementById('admin-candidates-table').innerHTML = candidates.map(c => `
      <tr>
        <td><strong>${c.candidate_id}</strong></td>
        <td>${c.full_name}</td>
        <td>${c.email}</td>
        <td>${c.phone}</td>
        <td>${c.qualification}</td>
        <td>${c.experience} years</td>
        <td>
          <div class="action-links">
            <span onclick="deleteCandidate(${c.candidate_id})" class="action-link delete">Delete</span>
          </div>
        </td>
      </tr>
    `).join('');

    // 2. Employers CRUD table
    const empRes = await fetch(`${API_BASE}/employers/`);
    const employers = await empRes.json();
    document.getElementById('stat-admin-employers').innerText = employers.length;
    document.getElementById('admin-employers-table').innerHTML = employers.map(e => `
      <tr>
        <td><strong>${e.employer_id}</strong></td>
        <td>${e.company_name}</td>
        <td>${e.hr_name}</td>
        <td>${e.email}</td>
        <td>${e.phone}</td>
        <td>${e.location}</td>
        <td>
          <div class="action-links">
            <span onclick="deleteEmployer(${e.employer_id})" class="action-link delete">Delete</span>
          </div>
        </td>
      </tr>
    `).join('');

    // 3. Jobs CRUD table
    const jobsRes = await fetch(`${API_BASE}/jobs/`);
    const jobs = await jobsRes.json();
    document.getElementById('stat-admin-jobs').innerText = jobs.length;
    document.getElementById('admin-jobs-table').innerHTML = jobs.map(j => `
      <tr>
        <td><strong>${j.job_id}</strong></td>
        <td>${j.job_title}</td>
        <td>${j.company_name}</td>
        <td>${j.location}</td>
        <td><span class="badge badge-indigo">${j.job_type}</span></td>
        <td>₹${Number(j.salary).toLocaleString()}</td>
        <td>
          <div class="action-links">
            <span onclick="deleteJob(${j.job_id})" class="action-link delete">Delete</span>
          </div>
        </td>
      </tr>
    `).join('');

    // 4. Applications CRUD table
    const appsRes = await fetch(`${API_BASE}/applications/`);
    const apps = await appsRes.json();
    document.getElementById('stat-admin-applications').innerText = apps.length;
    document.getElementById('admin-applications-table').innerHTML = apps.map(app => `
      <tr>
        <td><strong>${app.application_id}</strong></td>
        <td>${app.candidate_name}</td>
        <td>${app.company_name}</td>
        <td>${app.job_title}</td>
        <td><span class="badge badge-cyan">${app.application_status}</span></td>
        <td>
          <div class="action-links">
            <span onclick="deleteApplication(${app.application_id})" class="action-link delete">Delete</span>
          </div>
        </td>
      </tr>
    `).join('');

    // 5. Interviews CRUD table
    const ivsRes = await fetch(`${API_BASE}/interviews/`);
    const ivs = await ivsRes.json();
    document.getElementById('stat-admin-interviews').innerText = ivs.length;
    document.getElementById('admin-interviews-table').innerHTML = ivs.map(iv => `
      <tr>
        <td><strong>${iv.interview_id}</strong></td>
        <td>${iv.candidate_name}</td>
        <td>${iv.company_name}</td>
        <td>${iv.interview_date}</td>
        <td><span class="badge badge-cyan">${iv.interview_mode}</span></td>
        <td><span class="badge badge-green">${iv.interview_status}</span></td>
        <td>
          <div class="action-links">
            <span onclick="deleteInterview(${iv.interview_id})" class="action-link delete">Delete</span>
          </div>
        </td>
      </tr>
    `).join('');

  } catch (err) {
    console.error("Error loading admin modules:", err);
  }
}

// Delete CRUD APIs triggered by Admin
async function deleteCandidate(id) {
  if (!confirm(`Are you sure you want to delete Candidate #${id}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/candidates/delete/${id}/`, { method: 'DELETE' });
    if (res.ok) { showAlert('Candidate deleted!'); loadAdminModules(); }
    else { showAlert('Delete action failed.', 'error'); }
  } catch (err) { showAlert('Network error.', 'error'); }
}

async function deleteEmployer(id) {
  if (!confirm(`Are you sure you want to delete Employer #${id}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/employers/delete/${id}/`, { method: 'DELETE' });
    if (res.ok) { showAlert('Employer profile deleted!'); loadAdminModules(); }
    else { showAlert('Delete action failed.', 'error'); }
  } catch (err) { showAlert('Network error.', 'error'); }
}

async function deleteJob(id) {
  if (!confirm(`Are you sure you want to delete Job #${id}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/jobs/delete/${id}/`, { method: 'DELETE' });
    if (res.ok) { showAlert('Job opening deleted!'); loadAdminModules(); }
    else { showAlert('Delete action failed.', 'error'); }
  } catch (err) { showAlert('Network error.', 'error'); }
}

async function deleteApplication(id) {
  if (!confirm(`Are you sure you want to delete Application #${id}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/applications/delete/${id}/`, { method: 'DELETE' });
    if (res.ok) { showAlert('Job application record deleted!'); loadAdminModules(); }
    else { showAlert('Delete action failed.', 'error'); }
  } catch (err) { showAlert('Network error.', 'error'); }
}

async function deleteInterview(id) {
  if (!confirm(`Are you sure you want to delete Interview #${id}?`)) return;
  try {
    const res = await fetch(`${API_BASE}/interviews/delete/${id}/`, { method: 'DELETE' });
    if (res.ok) { showAlert('Interview schedule deleted!'); loadAdminModules(); }
    else { showAlert('Delete action failed.', 'error'); }
  } catch (err) { showAlert('Network error.', 'error'); }
}

// Side-deck navigation switch for all Dashboards
function setupDashboardSidebar() {
  const menuButtons = document.querySelectorAll('.sidebar-btn');
  const panels = document.querySelectorAll('.console-panel');

  menuButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const panelId = btn.getAttribute('data-target');
      
      menuButtons.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      document.getElementById(panelId).classList.add('active');
    });
  });
}

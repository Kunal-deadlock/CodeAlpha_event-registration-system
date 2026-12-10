const API_BASE = '/api';

// --- Auth helpers ---

function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

function getUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

function setUser(user) {
  localStorage.setItem('user', JSON.stringify(user));
}

function isAuthenticated() {
  return !!getToken();
}

function showError(elementId, message) {
  const el = document.getElementById(elementId);
  if (el) {
    el.textContent = message;
    el.style.display = 'block';
  }
}

function hideError(elementId) {
  const el = document.getElementById(elementId);
  if (el) el.style.display = 'none';
}

function showMessage(elementId, message, type = 'success') {
  const el = document.getElementById(elementId);
  if (el) {
    el.textContent = message;
    el.className = type === 'success' ? 'success-message' : 'error-message';
    el.style.display = 'block';
  }
}

// --- API wrapper ---

async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data;
  try {
    data = await res.json();
  } catch (_) {
    data = {};
  }

  if (res.status === 401) {
    clearAuth();
    if (window.location.pathname !== '/login.html') {
      window.location.href = '/login.html';
    }
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

// --- Page: index.html (event listing) ---

async function loadEvents() {
  const container = document.getElementById('eventsContainer');
  const authLinks = document.getElementById('authLinks');
  const userLinks = document.getElementById('userLinks');

  if (!container) return;

  container.innerHTML = '<div class="loading">Loading events...</div>';

  try {
    const events = await apiFetch('/events');
    renderEvents(events, container);
  } catch (err) {
    container.innerHTML = '<div class="error-message">Failed to load events.</div>';
  }

  if (authLinks && userLinks) {
    if (isAuthenticated()) {
      authLinks.style.display = 'none';
      userLinks.style.display = 'block';
    } else {
      authLinks.style.display = 'block';
      userLinks.style.display = 'none';
    }
  }
}

function renderEvents(events, container) {
  if (!events || events.length === 0) {
    container.innerHTML = '<div class="empty-state">No events available.</div>';
    return;
  }

  container.innerHTML = events.map((event) => `
    <div class="event-card">
      <h3>${escapeHtml(event.title)}</h3>
      <p>${escapeHtml(event.description)}</p>
      <div class="event-meta">
        <span>📅 ${new Date(event.date).toLocaleDateString()}</span>
        <span>📍 ${escapeHtml(event.location)}</span>
        <span>💰 $${event.price || 0}</span>
      </div>
      <div class="event-actions">
        <a href="/event.html?id=${event._id}" class="btn">View Details</a>
      </div>
    </div>
  `).join('');
}

// --- Page: login.html ---

function setupLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('loginError');

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(data.token);
      setUser(data.user);
      window.location.href = '/index.html';
    } catch (err) {
      showError('loginError', err.data && err.data.error ? err.data.error : 'Login failed');
    }
  });
}

// --- Page: register.html ---

function setupRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('registerError');

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;

    try {
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      setToken(data.token);
      setUser(data.user);
      window.location.href = '/index.html';
    } catch (err) {
      showError('registerError', err.data && err.data.error ? err.data.error : 'Registration failed');
    }
  });
}

// --- Page: event.html (event details) ---

async function loadEventDetails() {
  const container = document.getElementById('eventDetails');
  const registerBtn = document.getElementById('registerEventBtn');
  const loginPrompt = document.getElementById('loginPrompt');

  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const eventId = params.get('id');

  if (!eventId) {
    container.innerHTML = '<div class="error-message">Event ID not provided.</div>';
    return;
  }

  container.innerHTML = '<div class="loading">Loading event...</div>';

  try {
    const event = await apiFetch(`/events/${eventId}`);
    container.innerHTML = `
      <div class="card">
        <h2>${escapeHtml(event.title)}</h2>
        <p>${escapeHtml(event.description)}</p>
        <div class="event-meta">
          <span>📅 ${new Date(event.date).toLocaleDateString()}</span>
          <span>📍 ${escapeHtml(event.location)}</span>
          <span>💰 $${event.price || 0}</span>
          <span>👥 Capacity: ${event.capacity}</span>
        </div>
      </div>
    `;

    if (registerBtn && loginPrompt) {
      if (isAuthenticated()) {
        loginPrompt.style.display = 'none';
        registerBtn.style.display = 'inline-block';
        registerBtn.onclick = async () => {
          try {
            await apiFetch('/registrations', {
              method: 'POST',
              body: JSON.stringify({ eventId }),
            });
            showMessage('registerSuccess', 'Registered for event!');
            registerBtn.disabled = true;
            registerBtn.textContent = 'Registered';
          } catch (err) {
            showError('registerError', err.data && err.data.error ? err.data.error : 'Registration failed');
          }
        };
      } else {
        registerBtn.style.display = 'none';
        loginPrompt.style.display = 'block';
      }
    }
  } catch (err) {
    container.innerHTML = '<div class="error-message">Failed to load event.</div>';
  }
}

// --- Page: create-event.html ---

function setupCreateEventForm() {
  const form = document.getElementById('createEventForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideError('createEventError');

    const eventData = {
      title: document.getElementById('eventTitle').value,
      description: document.getElementById('eventDescription').value,
      date: document.getElementById('eventDate').value,
      location: document.getElementById('eventLocation').value,
      capacity: document.getElementById('eventCapacity').value,
      price: document.getElementById('eventPrice').value || 0,
    };

    try {
      await apiFetch('/events', {
        method: 'POST',
        body: JSON.stringify(eventData),
      });
      showMessage('createEventSuccess', 'Event created successfully!');
      setTimeout(() => { window.location.href = '/index.html'; }, 1000);
    } catch (err) {
      showError('createEventError', err.data && err.data.error ? err.data.error : 'Failed to create event');
    }
  });
}

// --- Page: dashboard.html ---

async function loadDashboard() {
  const container = document.getElementById('registrationsTable');
  const tbody = document.getElementById('registrationsTbody');
  const emptyState = document.getElementById('emptyRegistrations');

  if (!tbody) return;

  try {
    const registrations = await apiFetch('/registrations/me');

    if (!registrations || registrations.length === 0) {
      if (container) container.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (container) container.style.display = 'table';
    if (emptyState) emptyState.style.display = 'none';

    tbody.innerHTML = registrations.map((reg) => {
      const event = reg.event || {};
      return `
        <tr>
          <td>${escapeHtml(event.title || 'Unknown Event')}</td>
          <td>${event.date ? new Date(event.date).toLocaleDateString() : 'N/A'}</td>
          <td>${escapeHtml(event.location || 'N/A')}</td>
          <td>${reg.status}</td>
          <td>
            <button class="btn btn-danger btn-sm" onclick="cancelRegistration('${reg._id}')">Cancel</button>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    tbody.innerHTML = '<tr><td colspan="5" class="error-message">Failed to load registrations.</td></tr>';
  }
}

window.cancelRegistration = async function (registrationId) {
  if (!confirm('Are you sure you want to cancel this registration?')) return;

  try {
    await apiFetch(`/registrations/${registrationId}`, { method: 'DELETE' });
    loadDashboard();
  } catch (err) {
    alert(err.data && err.data.error ? err.data.error : 'Failed to cancel registration');
  }
};

// --- Logout ---

function setupLogout() {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      clearAuth();
      window.location.href = '/index.html';
    });
  }
}

// --- Utilities ---

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// --- Router ---

const path = window.location.pathname;

if (path === '/' || path === '/index.html') {
  loadEvents();
} else if (path === '/login.html') {
  setupLoginForm();
} else if (path === '/register.html') {
  setupRegisterForm();
} else if (path === '/event.html') {
  loadEventDetails();
} else if (path === '/create-event.html') {
  setupCreateEventForm();
} else if (path === '/dashboard.html') {
  loadDashboard();
}

setupLogout();

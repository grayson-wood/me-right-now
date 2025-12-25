// ============================================
// Personal Snapshot Generator - Frontend Logic
// ============================================

// ============================================
// Theme Management
// ============================================

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);

  const themeToggle = document.getElementById('theme-toggle');
  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });
}

// ============================================
// Tab Management
// ============================================

function initTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetTab = button.getAttribute('data-tab');

      // Update active states
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));

      button.classList.add('active');
      document.getElementById(`${targetTab}-tab`).classList.add('active');

      // Load snapshots when history tab is opened
      if (targetTab === 'history') {
        loadSnapshots();
      }
    });
  });
}

// ============================================
// Date/Time Management
// ============================================

function initDateTime() {
  const dateField = document.getElementById('date');

  function updateDateTime() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');

    dateField.value = `${month}-${day}-${year} ${hours}:${minutes}`;
  }

  updateDateTime();
  // Update time every minute
  setInterval(updateDateTime, 60000);
}

// ============================================
// Slider Management
// ============================================

function initSliders() {
  const sliders = document.querySelectorAll('input[type="range"]');

  sliders.forEach(slider => {
    const valueDisplay = slider.parentElement.querySelector('.slider-value');

    // Set initial value
    valueDisplay.textContent = slider.value;

    // Update on change
    slider.addEventListener('input', () => {
      valueDisplay.textContent = slider.value;
    });
  });
}

// ============================================
// Character Counter Management
// ============================================

function initCharCounters() {
  const textareas = document.querySelectorAll('textarea[maxlength]');

  textareas.forEach(textarea => {
    const counter = textarea.parentElement.querySelector('.char-count');
    if (!counter) return;

    const maxLength = textarea.getAttribute('maxlength');

    function updateCounter() {
      const currentLength = textarea.value.length;
      counter.textContent = `${currentLength} / ${maxLength}`;
    }

    textarea.addEventListener('input', updateCounter);
    updateCounter();
  });
}

// ============================================
// Form Submission
// ============================================

function initForm() {
  const form = document.getElementById('snapshot-form');
  const submitButton = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Disable submit button
    submitButton.disabled = true;
    submitButton.textContent = 'Creating...';

    try {
      // Gather form data
      const formData = {
        context: {
          date: document.getElementById('date').value,
          age: document.getElementById('age').value,
          location: document.getElementById('location').value,
          relationshipStatus: document.getElementById('relationship-status').value,
          work: document.getElementById('work').value,
          workDuration: document.getElementById('work-duration').value,
          livingSituation: document.getElementById('living-situation').value
        },
        vitals: {
          energy: parseInt(document.getElementById('energy').value),
          stress: parseInt(document.getElementById('stress').value),
          optimism: parseInt(document.getElementById('optimism').value),
          loneliness: parseInt(document.getElementById('loneliness').value),
          discipline: parseInt(document.getElementById('discipline').value),
          satisfaction: parseInt(document.getElementById('satisfaction').value)
        },
        observations: {
          attention: document.getElementById('obs-attention').value,
          unfinished: document.getElementById('obs-unfinished').value,
          growth: document.getElementById('obs-growth').value,
          puttingOff: document.getElementById('obs-putting-off').value,
          misunderstand: document.getElementById('obs-misunderstand').value
        },
        links: []
      };

      // Parse links
      const linksText = document.getElementById('links').value;
      if (linksText.trim()) {
        formData.links = linksText.split('\n')
          .map(link => link.trim())
          .filter(link => link.length > 0);
      }

      // Submit to API
      const response = await fetch('/api/snapshots', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create snapshot');
      }

      const result = await response.json();

      // Show success message
      showSuccessMessage(`Snapshot created: ${result.filename}`);

      // Reset form but keep date current
      form.reset();
      initDateTime();

      // Reset sliders to default value (5)
      document.querySelectorAll('input[type="range"]').forEach(slider => {
        slider.value = 5;
        slider.parentElement.querySelector('.slider-value').textContent = '5';
      });

      // Reset character counters
      document.querySelectorAll('textarea[maxlength]').forEach(textarea => {
        const counter = textarea.parentElement.querySelector('.char-count');
        if (counter) {
          const maxLength = textarea.getAttribute('maxlength');
          counter.textContent = `0 / ${maxLength}`;
        }
      });

    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      // Re-enable submit button
      submitButton.disabled = false;
      submitButton.textContent = 'Create Snapshot';
    }
  });
}

// ============================================
// Success Message
// ============================================

function showSuccessMessage(message) {
  // Remove any existing success message
  const existing = document.querySelector('.success-message');
  if (existing) {
    existing.remove();
  }

  // Create new success message
  const successDiv = document.createElement('div');
  successDiv.className = 'success-message';
  successDiv.textContent = message;

  // Insert at top of create tab
  const createTab = document.getElementById('create-tab');
  createTab.insertBefore(successDiv, createTab.firstChild);

  // Remove after 5 seconds
  setTimeout(() => {
    successDiv.remove();
  }, 5000);
}

// ============================================
// Snapshot History
// ============================================

async function loadSnapshots() {
  const listContainer = document.getElementById('snapshot-list');
  listContainer.innerHTML = '<p class="loading">Loading snapshots...</p>';

  try {
    const response = await fetch('/api/snapshots');
    if (!response.ok) {
      throw new Error('Failed to load snapshots');
    }

    const snapshots = await response.json();

    if (snapshots.length === 0) {
      listContainer.innerHTML = '<p class="empty-state">No snapshots yet. Create your first snapshot to get started.</p>';
      return;
    }

    // Create list items
    listContainer.innerHTML = '';
    snapshots.forEach(snapshot => {
      const item = document.createElement('div');
      item.className = 'snapshot-item';
      item.innerHTML = `
        <div class="snapshot-filename">${snapshot.filename}</div>
        <div class="snapshot-date">${formatDate(snapshot.created)}</div>
      `;

      item.addEventListener('click', () => {
        viewSnapshot(snapshot.filename);
      });

      listContainer.appendChild(item);
    });

  } catch (error) {
    listContainer.innerHTML = `<p class="empty-state">Error loading snapshots: ${error.message}</p>`;
  }
}

// ============================================
// Parse Markdown Snapshot
// ============================================

function parseSnapshot(markdown) {
  const data = {
    context: {},
    vitals: {},
    observations: {}
  };

  // Parse Context section
  const contextMatch = markdown.match(/## Context\n\n([\s\S]*?)(?=\n## )/);
  if (contextMatch) {
    const contextText = contextMatch[1];
    data.context.date = contextText.match(/\*\*Date:\*\* (.+)/)?.[1] || '';
    data.context.age = contextText.match(/\*\*Age:\*\* (.+)/)?.[1] || '';
    data.context.location = contextText.match(/\*\*Location:\*\* (.+)/)?.[1] || '';
    data.context.relationshipStatus = contextText.match(/\*\*Relationship Status:\*\* (.+)/)?.[1] || '';
    const workMatch = contextText.match(/\*\*Work\/Role:\*\* (.+?)(?:\n|$)/);
    if (workMatch) {
      const workText = workMatch[1];
      const durationMatch = workText.match(/^(.+?) \((.+?)\)$/);
      if (durationMatch) {
        data.context.work = durationMatch[1];
        data.context.workDuration = durationMatch[2];
      } else {
        data.context.work = workText;
        data.context.workDuration = '';
      }
    }
    data.context.livingSituation = contextText.match(/\*\*Living Situation:\*\* (.+)/)?.[1] || '';
  }

  // Parse Vitals section
  const vitalsMatch = markdown.match(/## Vitals\n\n[\s\S]*?\| Energy \| (\d+) \|[\s\S]*?\| Stress \| (\d+) \|[\s\S]*?\| Optimism \| (\d+) \|[\s\S]*?\| Loneliness \| (\d+) \|[\s\S]*?\| Discipline \| (\d+) \|[\s\S]*?\| Satisfaction with Life \| (\d+) \|/);
  if (vitalsMatch) {
    data.vitals.energy = vitalsMatch[1];
    data.vitals.stress = vitalsMatch[2];
    data.vitals.optimism = vitalsMatch[3];
    data.vitals.loneliness = vitalsMatch[4];
    data.vitals.discipline = vitalsMatch[5];
    data.vitals.satisfaction = vitalsMatch[6];
  }

  // Parse Observations section
  const observationsMatch = markdown.match(/## Observations\n\n([\s\S]*?)(?=\n## |$)/);
  if (observationsMatch) {
    const obsText = observationsMatch[1];
    data.observations.attention = obsText.match(/### What has been occupying most of my attention recently\?\n\n([\s\S]*?)\n\n###/)?.[1]?.trim() || '';
    data.observations.unfinished = obsText.match(/### What feels unfinished or in motion in my life right now\?\n\n([\s\S]*?)\n\n###/)?.[1]?.trim() || '';
    data.observations.growth = obsText.match(/### How have I demonstrated growth since my last entry\?\n\n([\s\S]*?)\n\n###/)?.[1]?.trim() || '';
    data.observations.puttingOff = obsText.match(/### What have I been putting off, intentionally or not\?\n\n([\s\S]*?)\n\n###/)?.[1]?.trim() || '';
    data.observations.misunderstand = obsText.match(/### If someone only read this snapshot, what would they misunderstand about me right now\?\n\n([\s\S]*?)(?=\n\n|$)/)?.[1]?.trim() || '';
  }

  // Parse Links section (optional)
  const linksMatch = markdown.match(/## Links\n\n([\s\S]*?)$/);
  if (linksMatch) {
    data.links = linksMatch[1].split('\n')
      .filter(line => line.trim().startsWith('- '))
      .map(line => line.replace(/^- /, '').trim());
  } else {
    data.links = [];
  }

  return data;
}

// ============================================
// Render Snapshot in Form Style
// ============================================

function renderSnapshot(data) {
  let html = '';

  // Context Section
  html += `
    <section class="form-section">
      <h2>Context</h2>
      <div class="form-group">
        <label>Date</label>
        <div class="snapshot-value">${escapeHtml(data.context.date)}</div>
      </div>
      <div class="form-group">
        <label>Age (Years, Months)</label>
        <div class="snapshot-value">${escapeHtml(data.context.age)}</div>
      </div>
      ${data.context.location ? `
        <div class="form-group">
          <label>Location</label>
          <div class="snapshot-value">${escapeHtml(data.context.location)}</div>
        </div>
      ` : ''}
      <div class="form-group">
        <label>Relationship Status</label>
        <div class="snapshot-value">${escapeHtml(data.context.relationshipStatus)}</div>
      </div>
      <div class="form-group">
        <label>Work / Role</label>
        <div class="snapshot-value">${escapeHtml(data.context.work)}</div>
      </div>
      ${data.context.workDuration ? `
        <div class="form-group">
          <label>Duration of Role</label>
          <div class="snapshot-value">${escapeHtml(data.context.workDuration)}</div>
        </div>
      ` : ''}
      <div class="form-group">
        <label>Living Situation</label>
        <div class="snapshot-value">${escapeHtml(data.context.livingSituation)}</div>
      </div>
    </section>
  `;

  // Vitals Section
  html += `
    <section class="form-section">
      <h2>Vitals</h2>
      <p class="section-description">Rated on a scale of 1–10</p>
      <div class="form-group">
        <label>Energy</label>
        <div class="snapshot-value">${data.vitals.energy}/10</div>
      </div>
      <div class="form-group">
        <label>Stress</label>
        <div class="snapshot-value">${data.vitals.stress}/10</div>
      </div>
      <div class="form-group">
        <label>Optimism</label>
        <div class="snapshot-value">${data.vitals.optimism}/10</div>
      </div>
      <div class="form-group">
        <label>Loneliness</label>
        <div class="snapshot-value">${data.vitals.loneliness}/10</div>
      </div>
      <div class="form-group">
        <label>Discipline</label>
        <div class="snapshot-value">${data.vitals.discipline}/10</div>
      </div>
      <div class="form-group">
        <label>Satisfaction with Life</label>
        <div class="snapshot-value">${data.vitals.satisfaction}/10</div>
      </div>
    </section>
  `;

  // Observations Section
  html += `
    <section class="form-section">
      <h2>Observations</h2>
      <div class="form-group">
        <label>What has been occupying most of my attention recently?</label>
        <div class="snapshot-value">${escapeHtml(data.observations.attention)}</div>
      </div>
      <div class="form-group">
        <label>What feels unfinished or in motion in my life right now?</label>
        <div class="snapshot-value">${escapeHtml(data.observations.unfinished)}</div>
      </div>
      <div class="form-group">
        <label>How have I demonstrated growth since my last entry?</label>
        <div class="snapshot-value">${escapeHtml(data.observations.growth)}</div>
      </div>
      <div class="form-group">
        <label>What have I been putting off, intentionally or not?</label>
        <div class="snapshot-value">${escapeHtml(data.observations.puttingOff)}</div>
      </div>
      <div class="form-group">
        <label>If someone only read this snapshot, what would they misunderstand about me right now?</label>
        <div class="snapshot-value">${escapeHtml(data.observations.misunderstand)}</div>
      </div>
    </section>
  `;

  // Links Section (optional)
  if (data.links && data.links.length > 0) {
    html += `
      <section class="form-section">
        <h2>Links</h2>
        <div class="form-group">
          <ul class="snapshot-links">
            ${data.links.map(link => `<li><a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link)}</a></li>`).join('')}
          </ul>
        </div>
      </section>
    `;
  }

  return html;
}

// ============================================
// View Snapshot
// ============================================

async function viewSnapshot(filename) {
  try {
    const response = await fetch(`/api/snapshots/${filename}`);
    if (!response.ok) {
      throw new Error('Failed to load snapshot');
    }

    const content = await response.text();

    // Parse and render snapshot with form styling
    const data = parseSnapshot(content);
    const html = renderSnapshot(data);

    // Show in modal
    openModal(filename, html, true);

  } catch (error) {
    alert(`Error: ${error.message}`);
  }
}

// ============================================
// Modal Management
// ============================================

function initModal() {
  const modal = document.getElementById('modal');
  const closeBtn = modal.querySelector('.modal-close');

  // Close on button click
  closeBtn.addEventListener('click', () => {
    closeModal();
  });

  // Close on overlay click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}

function openModal(title, content, isHtml = false) {
  const modal = document.getElementById('modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');

  modalTitle.textContent = title;
  if (isHtml) {
    modalBody.innerHTML = content;
  } else {
    modalBody.innerHTML = `<pre>${escapeHtml(content)}</pre>`;
  }

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const modal = document.getElementById('modal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

// ============================================
// Utility Functions
// ============================================

function formatDate(isoString) {
  const date = new Date(isoString);
  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return date.toLocaleDateString('en-US', options);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ============================================
// Initialize Application
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initTabs();
  initDateTime();
  initSliders();
  initCharCounters();
  initForm();
  initModal();
});

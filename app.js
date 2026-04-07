/* ============================================
   ZIA AGENT FLOATING CHAT UI — PROTOTYPE
   Interactive Chat Logic
   ============================================ */

// ── Sample Data ──
const CONTACTS = [
  { id: 1, name: 'James Cole', phone: '(98234)-1241', email: 'samtinesp@gmail.com', title: 'QA Manager', account: 'Kelly-Norman', source: 'event', color: '#7C3AED' },
  { id: 2, name: 'Wayne Pennington', phone: '+1-731-258-9016x49281', email: 'wayne.pennington@walters-finley.com', title: 'Supply Chain Manager', account: 'Kelly-Norman', source: 'paid', color: '#2563EB' },
  { id: 3, name: 'Bryan Morgan', phone: '824.938.8430x21781', email: 'bryan.morgan@gonzales.org', title: 'CIO', account: 'Kennedy, Johnson and Lucas', source: 'Partner', color: '#059669' },
  { id: 4, name: 'Anthony Robbins', phone: '+1-835-449-0145x99670', email: 'anthony.robbins@nichols.com', title: 'CIO', account: 'Kennedy, Johnson and Lucas', source: 'organic', color: '#D97706' },
  { id: 5, name: 'David Moore', phone: '617.408.6494x269', email: 'david.moore@morris.com', title: 'CFO', account: 'Kennedy, Johnson and Lucas', source: 'outbound', color: '#DC2626' },
  { id: 6, name: 'Amy Morales', phone: '001-416-929-0739x92891', email: 'amy.morales@ramos.com', title: 'Software Engineer', account: 'Robertson-Hays', source: 'event', color: '#7C3AED' },
  { id: 7, name: 'Kevin Li', phone: '(805)350-4922x1704', email: 'kevin.li@robertson.info', title: 'VP Sales', account: 'Robertson-Hays', source: 'webinar', color: '#2563EB' },
  { id: 8, name: 'Sarah Chen', phone: '(415)555-0198', email: 'sarah.chen@techcorp.io', title: 'CTO', account: 'TechCorp Inc', source: 'referral', color: '#059669' },
];

// ── DOM Elements ──
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const crmShell = $('#crmShell');
const ziaPanel = $('#ziaPanel');
const ziaOverlay = $('#ziaOverlay');
const ziaToggleBtn = $('#ziaToggleBtn');
const ziaClose = $('#ziaClose');
const ziaMinimize = $('#ziaMinimize');
const ziaNewChat = $('#ziaNewChat');
const ziaBubble = $('#ziaBubble');
const ziaMessages = $('#ziaMessages');
const ziaWelcome = $('#ziaWelcome');
const ziaInput = $('#ziaInput');
const sendBtn = $('#sendBtn');
const quickActions = $('#quickActions');
const ziaSuggestions = $('#ziaSuggestions');
const contextText = $('#contextText');
const ziaStatus = $('#ziaStatus');
const contactsList = $('#contactsList');
const backToContacts = $('#backToContacts');

let isPanelOpen = false;
let isMinimized = false;
let currentPage = 'home';
let selectedContact = null;
let conversationHistory = [];
let isStreaming = false;

// ── Init ──
function init() {
  renderContacts();
  setupEventListeners();
  updateQuickActions();
}

// ── Event Listeners ──
function setupEventListeners() {
  // Panel toggle
  ziaToggleBtn.addEventListener('click', togglePanel);
  ziaClose.addEventListener('click', closePanel);
  ziaOverlay.addEventListener('click', closePanel);
  ziaMinimize.addEventListener('click', minimizePanel);
  ziaBubble.addEventListener('click', restorePanel);
  ziaNewChat.addEventListener('click', startNewChat);

  // Input
  ziaInput.addEventListener('input', handleInputChange);
  ziaInput.addEventListener('keydown', handleInputKeydown);
  sendBtn.addEventListener('click', sendMessage);

  // Sidebar navigation
  $$('.sidebar-item').forEach((item) => {
    item.addEventListener('click', () => navigateTo(item.dataset.page));
  });

  // Back button
  backToContacts.addEventListener('click', () => navigateTo('contacts'));

  // Keyboard shortcut
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === '/') {
      e.preventDefault();
      togglePanel();
    }
    if (e.key === 'Escape' && isPanelOpen) {
      closePanel();
    }
  });
}

// ── Panel Controls ──
function togglePanel() {
  if (isMinimized) {
    restorePanel();
    return;
  }
  isPanelOpen ? closePanel() : openPanel();
}

function openPanel() {
  isPanelOpen = true;
  isMinimized = false;
  ziaPanel.classList.add('open');
  ziaOverlay.classList.add('visible');
  crmShell.classList.add('panel-open');
  ziaToggleBtn.classList.add('active');
  ziaBubble.classList.remove('visible');
  setTimeout(() => ziaInput.focus(), 350);
}

function closePanel() {
  isPanelOpen = false;
  isMinimized = false;
  ziaPanel.classList.remove('open');
  ziaOverlay.classList.remove('visible');
  crmShell.classList.remove('panel-open');
  ziaToggleBtn.classList.remove('active');
  ziaBubble.classList.remove('visible');
}

function minimizePanel() {
  isPanelOpen = false;
  isMinimized = true;
  ziaPanel.classList.remove('open');
  ziaOverlay.classList.remove('visible');
  crmShell.classList.remove('panel-open');
  ziaToggleBtn.classList.remove('active');
  ziaBubble.classList.add('visible');
}

function restorePanel() {
  openPanel();
}

function startNewChat() {
  conversationHistory = [];
  ziaMessages.innerHTML = '';
  ziaMessages.appendChild(ziaWelcome);
  ziaWelcome.classList.remove('hidden');
  updateQuickActions();
  hideSuggestions();
  ziaInput.value = '';
  handleInputChange();
}

// ── Navigation ──
function navigateTo(page) {
  $$('.page-content').forEach((p) => p.classList.remove('active'));
  $$('.sidebar-item').forEach((s) => s.classList.remove('active'));

  const target = $(`#page-${page}`);
  if (target) {
    target.classList.add('active');
    currentPage = page;
  }

  const sidebarItem = $(`.sidebar-item[data-page="${page}"]`);
  if (sidebarItem) sidebarItem.classList.add('active');

  updateContext();
  updateQuickActions();
}

function openContactDetail(contact) {
  selectedContact = contact;
  $('#detailName').textContent = contact.name;
  $('#detailAccount').textContent = contact.account;
  $('#detailAvatar').textContent = contact.name.charAt(0);

  const grid = $('#detailGrid');
  grid.innerHTML = `
    <div class="detail-field"><span class="field-label">Contact Owner</span><span class="field-value">samtest</span></div>
    <div class="detail-field"><span class="field-label">Lead Source</span><span class="field-value">${contact.source}</span></div>
    <div class="detail-field"><span class="field-label">Account Name</span><span class="field-value"><a href="#">${contact.account}</a></span></div>
    <div class="detail-field"><span class="field-label">Contact Name</span><span class="field-value">${contact.name}</span></div>
    <div class="detail-field"><span class="field-label">Email</span><span class="field-value"><a href="#">${contact.email}</a></span></div>
    <div class="detail-field"><span class="field-label">Vendor Name</span><span class="field-value">—</span></div>
    <div class="detail-field"><span class="field-label">Phone</span><span class="field-value">${contact.phone}</span></div>
    <div class="detail-field"><span class="field-label">Title</span><span class="field-value">${contact.title}</span></div>
    <div class="detail-field"><span class="field-label">Department</span><span class="field-value">—</span></div>
    <div class="detail-field"><span class="field-label">Mobile</span><span class="field-value">—</span></div>
  `;

  $$('.page-content').forEach((p) => p.classList.remove('active'));
  $('#page-contact-detail').classList.add('active');
  currentPage = 'contact-detail';
  updateContext();
  updateQuickActions();
}

// ── Context ──
function updateContext() {
  const contextMap = {
    'home': 'Home',
    'leads': 'Leads Module',
    'contacts': 'Contacts · 1,241 records',
    'accounts': 'Accounts Module',
    'deals': 'Deals Module',
    'tasks': 'Tasks Module',
    'meetings': 'Meetings Module',
    'reports': 'Reports',
    'analytics': 'Analytics',
    'contact-detail': selectedContact ? `Contact · ${selectedContact.name}` : 'Contact Detail',
  };
  contextText.textContent = contextMap[currentPage] || 'CRM';
}

// ── Quick Actions (context-aware) ──
function updateQuickActions() {
  const actions = getContextActions();
  quickActions.innerHTML = actions
    .map(
      (a) => `
    <button class="quick-action" data-prompt="${a.prompt}">
      <div class="quick-action-icon ${a.color}">
        <span class="material-icons-outlined">${a.icon}</span>
      </div>
      <div class="quick-action-text">
        ${a.text}
        <small>${a.sub}</small>
      </div>
    </button>
  `
    )
    .join('');

  quickActions.querySelectorAll('.quick-action').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prompt = btn.dataset.prompt;
      ziaInput.value = prompt;
      handleInputChange();
      sendMessage();
    });
  });
}

function getContextActions() {
  if (currentPage === 'contact-detail' && selectedContact) {
    return [
      { icon: 'summarize', text: `Summarize ${selectedContact.name}`, sub: 'Activity history & engagement', color: 'purple', prompt: `Give me a summary of ${selectedContact.name}'s engagement history` },
      { icon: 'email', text: 'Draft follow-up email', sub: 'Personalized outreach', color: 'blue', prompt: `Draft a follow-up email to ${selectedContact.name} at ${selectedContact.email}` },
      { icon: 'event', text: 'Schedule a meeting', sub: 'Find best time to connect', color: 'green', prompt: `Schedule a meeting with ${selectedContact.name}` },
      { icon: 'analytics', text: 'Deal insights', sub: 'Revenue potential analysis', color: 'amber', prompt: `What deals are associated with ${selectedContact.name}?` },
    ];
  }
  if (currentPage === 'contacts') {
    return [
      { icon: 'person_search', text: 'Find contacts by criteria', sub: 'Search with natural language', color: 'purple', prompt: 'Find all contacts who are CIOs at companies with active deals' },
      { icon: 'auto_fix_high', text: 'Enrich contact data', sub: 'Fill missing fields automatically', color: 'blue', prompt: 'Which contacts have incomplete profiles that need enrichment?' },
      { icon: 'group', text: 'Segment contacts', sub: 'Create smart groups', color: 'green', prompt: 'Segment my contacts by engagement level and lead source' },
      { icon: 'trending_up', text: 'Contact analytics', sub: 'Engagement trends', color: 'amber', prompt: 'Show me contact engagement analytics for the last 30 days' },
    ];
  }
  // Default — home
  return [
    { icon: 'task_alt', text: 'What should I focus on today?', sub: 'Prioritized task recommendations', color: 'purple', prompt: 'What should I focus on today? Show me my priorities.' },
    { icon: 'trending_up', text: 'Pipeline summary', sub: 'Deal stages & revenue forecast', color: 'blue', prompt: 'Give me a summary of my current pipeline and forecast' },
    { icon: 'notifications_active', text: 'Pending follow-ups', sub: 'Overdue & upcoming actions', color: 'amber', prompt: 'Show me all pending follow-ups and overdue tasks' },
    { icon: 'auto_awesome', text: 'AI recommendations', sub: 'Smart suggestions to close deals', color: 'green', prompt: 'What AI-powered recommendations do you have to help me close more deals?' },
  ];
}

// ── Render Contacts ──
function renderContacts() {
  contactsList.innerHTML = CONTACTS.map(
    (c) => `
    <div class="contact-card" data-id="${c.id}">
      <div class="contact-avatar" style="background:${c.color}">${c.name.charAt(0)}</div>
      <div class="contact-info">
        <div class="contact-name">${c.name}</div>
        <div class="contact-meta">
          <span><span class="material-icons-outlined">phone</span>${c.phone}</span>
          <span><span class="material-icons-outlined">mail</span>${c.email}</span>
        </div>
      </div>
      <div class="contact-account">${c.account}<br><small>${c.title}</small></div>
    </div>
  `
  ).join('');

  contactsList.querySelectorAll('.contact-card').forEach((card) => {
    card.addEventListener('click', () => {
      const contact = CONTACTS.find((c) => c.id === parseInt(card.dataset.id));
      if (contact) openContactDetail(contact);
    });
  });
}

// ── Input Handling ──
function handleInputChange() {
  const val = ziaInput.value.trim();
  sendBtn.disabled = val.length === 0;

  // Auto-resize
  ziaInput.style.height = 'auto';
  ziaInput.style.height = Math.min(ziaInput.scrollHeight, 120) + 'px';
}

function handleInputKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (ziaInput.value.trim()) sendMessage();
  }
}

// ── Send & Receive Messages ──
function sendMessage() {
  const text = ziaInput.value.trim();
  if (!text || isStreaming) return;

  // Hide welcome
  ziaWelcome.classList.add('hidden');

  // Add user message
  addMessage('user', text);
  conversationHistory.push({ role: 'user', content: text });

  // Clear input
  ziaInput.value = '';
  handleInputChange();
  hideSuggestions();

  // Show typing, then respond
  showTyping();
  const response = generateResponse(text);
  setTimeout(() => {
    removeTyping();
    streamResponse(response);
  }, 800 + Math.random() * 1000);
}

function addMessage(role, content, options = {}) {
  const div = document.createElement('div');
  div.className = `message ${role}`;

  const avatarContent = role === 'user' ? 'PG' : '✦';
  let feedbackHtml = '';
  if (role === 'assistant') {
    feedbackHtml = `
      <div class="msg-feedback">
        <button class="feedback-btn" title="Copy"><span class="material-icons-outlined">content_copy</span></button>
        <button class="feedback-btn" title="Helpful"><span class="material-icons-outlined">thumb_up</span></button>
        <button class="feedback-btn" title="Not helpful"><span class="material-icons-outlined">thumb_down</span></button>
      </div>`;
  }

  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const extraHtml = options.cardHtml || '';

  div.innerHTML = `
    <div class="msg-avatar">${avatarContent}</div>
    <div class="msg-content">
      <div class="msg-bubble">${content}</div>
      ${extraHtml}
      ${feedbackHtml}
      <span class="msg-time">${time}</span>
    </div>
  `;

  ziaMessages.appendChild(div);
  scrollToBottom();
  return div;
}

function showTyping() {
  isStreaming = true;
  updateStatus('thinking');
  const div = document.createElement('div');
  div.className = 'message assistant';
  div.id = 'typingMessage';
  div.innerHTML = `
    <div class="msg-avatar">✦</div>
    <div class="msg-content">
      <div class="msg-bubble">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    </div>
  `;
  ziaMessages.appendChild(div);
  scrollToBottom();
}

function removeTyping() {
  const typing = $('#typingMessage');
  if (typing) typing.remove();
}

function updateStatus(state) {
  const dot = ziaStatus.querySelector('.status-dot');
  const text = ziaStatus;

  if (state === 'thinking') {
    dot.className = 'status-dot thinking';
    text.innerHTML = `<span class="status-dot thinking"></span> Thinking...`;
  } else {
    dot.className = 'status-dot online';
    text.innerHTML = `<span class="status-dot online"></span> Ready`;
  }
}

function streamResponse(response) {
  const { text, cardHtml, suggestions } = response;
  const div = addMessage('assistant', '', { cardHtml });
  const bubble = div.querySelector('.msg-bubble');

  let index = 0;
  bubble.classList.add('streaming-cursor');

  const interval = setInterval(() => {
    if (index < text.length) {
      // Reveal chunks of text for natural feel
      const chunkSize = Math.floor(Math.random() * 3) + 1;
      const chunk = text.slice(index, index + chunkSize);
      bubble.innerHTML = text.slice(0, index + chunkSize);
      index += chunkSize;
      scrollToBottom();
    } else {
      bubble.innerHTML = text;
      bubble.classList.remove('streaming-cursor');
      isStreaming = false;
      updateStatus('ready');
      conversationHistory.push({ role: 'assistant', content: text });
      if (suggestions && suggestions.length) showSuggestions(suggestions);
      clearInterval(interval);
    }
  }, 20);
}

// ── Suggestions ──
function showSuggestions(items) {
  ziaSuggestions.innerHTML = items
    .map((s) => `<button class="suggestion-chip">${s}</button>`)
    .join('');
  ziaSuggestions.classList.add('visible');

  ziaSuggestions.querySelectorAll('.suggestion-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      ziaInput.value = chip.textContent;
      handleInputChange();
      sendMessage();
    });
  });
}

function hideSuggestions() {
  ziaSuggestions.classList.remove('visible');
  ziaSuggestions.innerHTML = '';
}

function scrollToBottom() {
  ziaMessages.scrollTop = ziaMessages.scrollHeight;
}

// ── Response Generator (Simulated AI) ──
function generateResponse(input) {
  const lower = input.toLowerCase();

  // Contact-detail context responses
  if (currentPage === 'contact-detail' && selectedContact) {
    if (lower.includes('summary') || lower.includes('summarize') || lower.includes('engagement')) {
      return {
        text: `Here's a summary for <span class="record-ref"><span class="material-icons-outlined">person</span>${selectedContact.name}</span>:\n\n<strong>Role:</strong> ${selectedContact.title} at ${selectedContact.account}\n<strong>Lead Source:</strong> ${selectedContact.source}\n<strong>Last Activity:</strong> Email opened 3 days ago\n<strong>Engagement Score:</strong> 72/100 (High)\n\n${selectedContact.name} has been actively engaging with recent emails and attended the last webinar. There are <strong>2 open deals</strong> worth a combined <strong>$45,000</strong> in the pipeline.\n\nI'd recommend a personal follow-up call this week to push the Proposal stage deal forward.`,
        suggestions: ['Draft follow-up email', 'Show deal details', 'Schedule a call', 'View timeline'],
      };
    }
    if (lower.includes('email') || lower.includes('draft')) {
      return {
        text: `I've drafted a follow-up email for ${selectedContact.name}:`,
        cardHtml: `
          <div class="msg-action-card">
            <div class="action-card-header">
              <span class="material-icons-outlined">email</span>
              <span>Draft Email</span>
            </div>
            <div class="action-card-body">
              <div class="action-card-row"><span class="label">To</span><span class="value">${selectedContact.email}</span></div>
              <div class="action-card-row"><span class="label">Subject</span><span class="value">Following up on our conversation</span></div>
              <div style="margin-top:8px;font-size:12px;color:#4B5563;line-height:1.6">
                Hi ${selectedContact.name.split(' ')[0]},<br><br>
                I hope you're doing well. I wanted to follow up on our recent discussion about the upcoming project at ${selectedContact.account}. I believe we have some great solutions that align perfectly with your needs.<br><br>
                Would you be available for a quick 15-minute call this week to explore this further?<br><br>
                Best regards,<br>Peter Griffin
              </div>
            </div>
            <div class="action-card-footer">
              <button class="action-btn primary" onclick="alert('Email sent! (prototype)')">Send Email</button>
              <button class="action-btn secondary">Edit in Composer</button>
            </div>
          </div>`,
        suggestions: ['Make it more formal', 'Add a meeting link', 'Send later at optimal time'],
      };
    }
    if (lower.includes('schedule') || lower.includes('meeting')) {
      return {
        text: `I can schedule a meeting with ${selectedContact.name}. Based on past interactions, the best time to connect is typically <strong>Tuesday or Wednesday, 10-11 AM</strong>.`,
        cardHtml: `
          <div class="msg-action-card">
            <div class="action-card-header">
              <span class="material-icons-outlined">event</span>
              <span>Schedule Meeting</span>
            </div>
            <div class="action-card-body">
              <div class="action-card-row"><span class="label">With</span><span class="value">${selectedContact.name}</span></div>
              <div class="action-card-row"><span class="label">Suggested</span><span class="value">Tue, Apr 8 · 10:00 AM</span></div>
              <div class="action-card-row"><span class="label">Duration</span><span class="value">30 minutes</span></div>
              <div class="action-card-row"><span class="label">Type</span><span class="value">Video Call (Zoho Meeting)</span></div>
            </div>
            <div class="action-card-footer">
              <button class="action-btn primary" onclick="alert('Meeting scheduled! (prototype)')">Confirm & Send Invite</button>
              <button class="action-btn secondary">Change Time</button>
            </div>
          </div>`,
        suggestions: ['Add agenda items', 'Invite more attendees', 'Set reminder'],
      };
    }
    if (lower.includes('deal')) {
      return {
        text: `Here are the deals associated with <span class="record-ref"><span class="material-icons-outlined">person</span>${selectedContact.name}</span>:`,
        cardHtml: `
          <div class="msg-action-card">
            <div class="action-card-header">
              <span class="material-icons-outlined">handshake</span>
              <span>Associated Deals</span>
            </div>
            <div class="action-card-body">
              <div class="action-card-row"><span class="label">${selectedContact.account} — Enterprise</span><span class="value" style="color:#059669">$30,000 · Proposal</span></div>
              <div class="action-card-row"><span class="label">${selectedContact.account} — Addon</span><span class="value" style="color:#D97706">$15,000 · Negotiation</span></div>
            </div>
            <div class="action-card-footer">
              <button class="action-btn primary">View Deal Pipeline</button>
            </div>
          </div>`,
        suggestions: ['How do I move these forward?', 'Show deal timeline', 'Competitor analysis'],
      };
    }
  }

  // Contacts list context
  if (currentPage === 'contacts') {
    if (lower.includes('cio') || lower.includes('find') || lower.includes('search')) {
      const cios = CONTACTS.filter((c) => c.title === 'CIO');
      return {
        text: `I found <strong>${cios.length} CIO contacts</strong> in your database:\n\n${cios.map((c) => `• <span class="record-ref"><span class="material-icons-outlined">person</span>${c.name}</span> — ${c.account}`).join('\n')}\n\nBoth are at <strong>Kennedy, Johnson and Lucas</strong>. This account has high engagement — would you like me to draft a coordinated outreach plan?`,
        suggestions: ['Draft outreach plan', 'Show account details', 'Find more C-level contacts'],
      };
    }
    if (lower.includes('incomplete') || lower.includes('enrich') || lower.includes('missing')) {
      return {
        text: `I've analyzed your contact database and found:\n\n• <strong>342 contacts</strong> missing mobile numbers\n• <strong>156 contacts</strong> missing department info\n• <strong>89 contacts</strong> with no lead source\n• <strong>23 contacts</strong> with bounced emails\n\nI can auto-enrich contact profiles using publicly available data. Want me to proceed with enrichment for the top priority gaps?`,
        suggestions: ['Enrich all contacts', 'Show bounced emails', 'Export missing data report'],
      };
    }
    if (lower.includes('segment') || lower.includes('group')) {
      return {
        text: `I've segmented your contacts into engagement tiers:\n\n🔥 <strong>High Engagement (187)</strong> — Opened 3+ emails, attended events\n⚡ <strong>Medium Engagement (534)</strong> — Some email activity\n❄️ <strong>Low Engagement (389)</strong> — No activity in 60+ days\n🆕 <strong>New Contacts (131)</strong> — Added in last 30 days\n\nThe high-engagement segment has a <strong>3.2x higher conversion rate</strong>. Would you like me to create a targeted campaign for re-engaging the low-engagement group?`,
        suggestions: ['Create re-engagement campaign', 'Export segments', 'Show high-value contacts'],
      };
    }
  }

  // General / Home context
  if (lower.includes('focus') || lower.includes('today') || lower.includes('priorities')) {
    return {
      text: `Here's your priority list for today:\n\n<strong>1. 🔴 Follow up with Jon Snow C</strong>\n   Due: Apr 11, 2025 · High Priority · Overdue\n\n<strong>2. 🟡 Review proposal for Kennedy, Johnson and Lucas</strong>\n   $30,000 deal in Proposal stage — 5 days since last activity\n\n<strong>3. 🟢 Send welcome email to 3 new contacts</strong>\n   Added yesterday from webinar registration\n\nI'd recommend starting with the Jon Snow follow-up since it's overdue and high priority. Want me to draft that follow-up?`,
      suggestions: ['Draft follow-up for Jon Snow', 'Open the deal', 'Show new contacts'],
    };
  }
  if (lower.includes('pipeline') || lower.includes('forecast') || lower.includes('revenue')) {
    return {
      text: `Here's your current pipeline overview:\n\n<strong>Total Pipeline Value:</strong> $285,000\n<strong>Deals in Pipeline:</strong> 12\n<strong>Expected Close This Month:</strong> $45,000\n<strong>Win Rate (last 90 days):</strong> 34%\n\n<strong>By Stage:</strong>\n• Qualification: 4 deals ($80K)\n• Proposal: 3 deals ($95K)\n• Negotiation: 3 deals ($65K)\n• Closed Won (MTD): 2 deals ($45K)\n\nThe Proposal stage has the most value. Two deals there haven't had activity in 7+ days — want me to flag them?`,
      suggestions: ['Show stale deals', 'Compare to last month', 'Forecast next quarter'],
    };
  }
  if (lower.includes('follow-up') || lower.includes('overdue') || lower.includes('pending')) {
    return {
      text: `You have <strong>5 pending follow-ups</strong>:\n\n<strong>Overdue (2):</strong>\n• Jon Snow C — Task due Apr 11 (High Priority)\n• Bryan Morgan — Email reply pending 4 days\n\n<strong>Due Today (1):</strong>\n• Wayne Pennington — Scheduled call at 2:00 PM\n\n<strong>Due This Week (2):</strong>\n• Amy Morales — Send proposal by Friday\n• David Moore — Contract review by Thursday\n\nWant me to help you tackle any of these?`,
      suggestions: ['Draft email to Bryan', 'Prep for Wayne call', 'Show Amy proposal'],
    };
  }
  if (lower.includes('recommend') || lower.includes('suggestion') || lower.includes('close more')) {
    return {
      text: `Based on your CRM data, here are my top AI recommendations:\n\n<strong>1. Re-engage Bryan Morgan</strong>\nHe's a CIO with high influence — hasn't been contacted in 2 weeks. Similar profiles convert 40% better with consistent touchpoints.\n\n<strong>2. Bundle the Kennedy, Johnson deals</strong>\nYou have 2 deals with this account. Contacts there (Anthony & David) are both C-suite. A bundled proposal could increase deal size by 25%.\n\n<strong>3. Follow up webinar leads within 48hrs</strong>\nData shows leads contacted within 48hrs of a webinar have 2.5x higher conversion. You have 3 that need outreach.\n\nWant me to act on any of these?`,
      suggestions: ['Contact Bryan now', 'Create bundled proposal', 'Draft webinar follow-ups'],
    };
  }

  // Catch-all response
  return {
    text: `I understand you're asking about: "<strong>${input}</strong>"\n\nI can help you with:\n• <strong>Search & filter</strong> — Find records using natural language\n• <strong>Take actions</strong> — Create tasks, send emails, schedule meetings\n• <strong>Get insights</strong> — Pipeline analysis, engagement metrics, forecasts\n• <strong>Draft content</strong> — Emails, proposals, meeting agendas\n\nWhat would you like me to do?`,
    suggestions: ['Show my pipeline', 'Find top contacts', 'Draft an email', 'Create a task'],
  };
}

// ── Helpers ──
function scrollToBottom() {
  requestAnimationFrame(() => {
    ziaMessages.scrollTop = ziaMessages.scrollHeight;
  });
}

// ── Boot ──
init();

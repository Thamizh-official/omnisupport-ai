// OmniSupport AI - Upgraded Application Orchestrator
document.addEventListener("DOMContentLoaded", () => {
  // --- STATE SYSTEM ---
  let currentState = {
    activeIndustry: "ecommerce",
    activeView: "customer", // 'customer' | 'admin'
    activeAdminTab: "tab-dashboard",
    theme: "dark",
    tone: "professional",
    soundEnabled: true,
    geminiApiKey: "",
    
    chatHistories: {},
    handoffSessions: {},
    activeTakeoverSession: null
  };

  let charts = {};
  let queryCount = 142;

  // --- SERVER SYNCHRONIZATION ---
  const API_BASE = "";

  async function fetchStateFromServer() {
    try {
      const response = await fetch(`${API_BASE}/api/state`);
      if (!response.ok) throw new Error("Failed to load backend state");
      
      const db = await response.json();
      
      if (db.settings) {
        currentState.tone = db.settings.tone || "professional";
        currentState.soundEnabled = db.settings.soundEnabled !== false;
        currentState.geminiApiKey = db.settings.geminiApiKey || "";
      }
      
      if (db.metrics) {
        queryCount = db.metrics.queryCount || 142;
      }
      
      currentState.chatHistories = db.chatHistories || {};
      currentState.handoffSessions = db.handoffSessions || {};
      
      Object.keys(window.OmniKnowledgeBase).forEach(key => {
        if (!currentState.chatHistories[key]) currentState.chatHistories[key] = [];
        if (!currentState.handoffSessions[key]) {
          currentState.handoffSessions[key] = { status: 'none', lastUpdated: new Date() };
        }
      });
      
      if (db.customFaqs) {
        Object.keys(db.customFaqs).forEach(indKey => {
          if (window.OmniKnowledgeBase[indKey]) {
            window.OmniKnowledgeBase[indKey].faqs = window.OmniKnowledgeBase[indKey].faqs.filter(f => !f.isCustom);
            db.customFaqs[indKey].forEach((faq, index) => {
              faq.isCustom = true;
              faq.index = index;
              window.OmniKnowledgeBase[indKey].faqs.push(faq);
            });
          }
        });
      }
    } catch (err) {
      console.error("Backend offline, falling back to local defaults:", err);
      initializeChatHistories();
      initializeHandoffState();
    }
  }

  async function syncStateToServer() {
    try {
      const payload = {
        settings: {
          tone: currentState.tone,
          soundEnabled: currentState.soundEnabled,
          geminiApiKey: currentState.geminiApiKey
        },
        metrics: {
          queryCount: queryCount
        },
        chatHistories: currentState.chatHistories,
        handoffSessions: currentState.handoffSessions
      };
      
      await fetch(`${API_BASE}/api/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.error("Failed to sync state to server:", err);
    }
  }

  // --- INITIALIZATION ---
  initApp();

  async function initApp() {
    await fetchStateFromServer();
    
    // Sync setup controls
    document.getElementById("settings-ai-tone").value = currentState.tone;
    document.getElementById("settings-sound-effects").value = currentState.soundEnabled ? "enabled" : "disabled";
    document.getElementById("settings-gemini-key").value = currentState.geminiApiKey;
    
    bindEvents();
    lucide.createIcons();
    
    // Initial Render
    switchIndustry(currentState.activeIndustry);
    renderActiveView();
    updateThemeUI();
    initCharts();
    
    triggerGreetingIfEmpty(currentState.activeIndustry);
    showToast("System initialized: E-Commerce client desk active", "success");
  }

  // --- LOCAL PERSISTENCE ---
  function loadSettings() {
    const savedTone = localStorage.getItem("omni_settings_tone");
    if (savedTone) currentState.tone = savedTone;

    const savedSound = localStorage.getItem("omni_settings_sound");
    if (savedSound) currentState.soundEnabled = savedSound === "enabled";

    const savedKey = localStorage.getItem("omni_settings_gemini_key");
    if (savedKey) currentState.geminiApiKey = savedKey;

    const savedTheme = localStorage.getItem("omni_theme");
    if (savedTheme) currentState.theme = savedTheme;

    const savedCustomFaqs = localStorage.getItem("omni_custom_faqs");
    if (savedCustomFaqs) {
      try {
        const customFaqs = JSON.parse(savedCustomFaqs);
        Object.keys(customFaqs).forEach(indKey => {
          if (window.OmniKnowledgeBase[indKey]) {
            window.OmniKnowledgeBase[indKey].faqs = [
              ...window.OmniKnowledgeBase[indKey].faqs,
              ...customFaqs[indKey]
            ];
          }
        });
      } catch (e) {
        console.error(e);
      }
    }
  }

  function saveSettings() {
    localStorage.setItem("omni_settings_tone", currentState.tone);
    localStorage.setItem("omni_settings_sound", currentState.soundEnabled ? "enabled" : "disabled");
    localStorage.setItem("omni_settings_gemini_key", currentState.geminiApiKey);
    
    syncStateToServer();
    
    const statusNotice = document.getElementById("api-status-notice");
    if (currentState.geminiApiKey) {
      statusNotice.innerHTML = `<span style="color: #10b981;">● Gemini 2.5 Active Autopilot mode</span>`;
    } else {
      statusNotice.innerHTML = `<span style="color: var(--text-muted);">● Local rule-based NLP active</span>`;
    }
  }

  function initializeChatHistories() {
    Object.keys(window.OmniKnowledgeBase).forEach(key => {
      currentState.chatHistories[key] = [];
    });
  }

  function initializeHandoffState() {
    Object.keys(window.OmniKnowledgeBase).forEach(key => {
      currentState.handoffSessions[key] = {
        status: 'none',
        lastUpdated: new Date()
      };
    });
  }

  // --- AUDIO SYNTHESIZER ---
  function playAlertSound(type) {
    if (!currentState.soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const now = ctx.currentTime;
      
      if (type === "incoming") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.setValueAtTime(698.46, now + 0.08); // F5
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.04);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
        
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === "notification") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(329.63, now); // E4
        osc.frequency.setValueAtTime(440.00, now + 0.12); // A4
        osc.frequency.setValueAtTime(554.37, now + 0.24); // C#5
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
        
        osc.start(now);
        osc.stop(now + 0.65);
      } else if (type === "success") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.06);
        osc.frequency.setValueAtTime(783.99, now + 0.12);
        osc.frequency.setValueAtTime(1046.50, now + 0.18);
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.1, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
        
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch (err) {
      console.warn(err);
    }
  }

  // --- TOAST SYSTEMS ---
  function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast`;
    
    let iconName = "info";
    if (type === "success") {
      iconName = "check-circle";
      toast.style.borderLeftColor = "#10b981";
    } else if (type === "warning") {
      iconName = "alert-triangle";
      toast.style.borderLeftColor = "#f59e0b";
    } else if (type === "error") {
      iconName = "x-circle";
      toast.style.borderLeftColor = "#ef4444";
    }
    
    toast.innerHTML = `<i data-lucide="${iconName}" style="width: 14px; height: 14px;"></i> <span>${message}</span>`;
    container.appendChild(toast);
    lucide.createIcons();
    
    setTimeout(() => {
      toast.classList.add("hide");
      setTimeout(() => {
        toast.remove();
      }, 200);
    }, 3000);
  }

  // --- THEME ---
  function updateThemeUI() {
    document.documentElement.setAttribute("data-theme", currentState.theme);
    const themeBtn = document.getElementById("btn-theme-toggle");
    if (currentState.theme === "light") {
      themeBtn.innerHTML = `<i data-lucide="moon" class="moon-icon"></i>`;
    } else {
      themeBtn.innerHTML = `<i data-lucide="sun" class="sun-icon"></i>`;
    }
    lucide.createIcons();
  }

  // --- BIND EVENT LISTENERS ---
  function bindEvents() {
    // 1. Supreme UX Industry Sidebar Switcher buttons
    const industrySidebarButtons = document.querySelectorAll(".industry-nav-btn");
    industrySidebarButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        industrySidebarButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        
        const industryKey = btn.getAttribute("data-industry");
        switchIndustry(industryKey);
      });
    });

    // 2. View Mode Toggles (Client Experience vs Admin Dashboard)
    document.getElementById("btn-toggle-customer").addEventListener("click", () => {
      currentState.activeView = "customer";
      renderActiveView();
    });

    document.getElementById("btn-toggle-admin").addEventListener("click", () => {
      currentState.activeView = "admin";
      renderActiveView();
      updateChartsData();
      renderFaqList();
    });

    // 3. Theme switch
    document.getElementById("btn-theme-toggle").addEventListener("click", () => {
      currentState.theme = currentState.theme === "light" ? "dark" : "light";
      localStorage.setItem("omni_theme", currentState.theme);
      updateThemeUI();
    });

    // 4. Admin tab toggle items
    const sidebarItems = document.querySelectorAll(".sidebar-item");
    sidebarItems.forEach(item => {
      item.addEventListener("click", () => {
        sidebarItems.forEach(btn => btn.classList.remove("active"));
        const targetTabId = item.getAttribute("data-tab");
        item.classList.add("active");
        
        const tabContents = document.querySelectorAll(".admin-tab-content");
        tabContents.forEach(tab => tab.classList.remove("active"));
        
        document.getElementById(targetTabId).classList.add("active");
        currentState.activeAdminTab = targetTabId;

        if (targetTabId === "tab-faq-manager") {
          renderFaqList();
        } else if (targetTabId === "tab-live-chats") {
          renderAgentTakeoverSessionList();
        }
      });
    });

    // 5. Customer chat interfaces
    const chatInput = document.getElementById("chat-input-field");
    chatInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") handleCustomerSendMessage();
    });
    
    document.getElementById("btn-chat-send").addEventListener("click", () => {
      handleCustomerSendMessage();
    });

    // 5b. Toggle Quick Actions Popup (Supreme UX)
    const popupMenu = document.getElementById("quick-actions-popup");
    const toggleActionsBtn = document.getElementById("btn-toggle-quick-actions");
    
    toggleActionsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isVisible = popupMenu.style.display === "flex";
      popupMenu.style.display = isVisible ? "none" : "flex";
    });

    // Close popup if clicking anywhere else
    window.addEventListener("click", () => {
      popupMenu.style.display = "none";
    });

    document.getElementById("btn-chat-reset").addEventListener("click", () => {
      if (confirm("Reset conversation logs for this industry?")) {
        const indKey = currentState.activeIndustry;
        currentState.chatHistories[indKey] = [];
        currentState.handoffSessions[indKey] = { status: 'none', lastUpdated: new Date() };
        
        chatInput.disabled = false;
        chatInput.placeholder = "Ask anything about your account/portal...";
        
        renderChatMessages(indKey);
        triggerGreetingIfEmpty(indKey);
        renderAgentTakeoverSessionList();
        syncStateToServer();
        showToast("Conversation cleared", "warning");
      }
    });

    // Event delegation on Chat messages for "Did you mean?" suggestion buttons
    document.getElementById("chat-messages").addEventListener("click", (e) => {
      if (e.target && e.target.classList.contains("did-you-mean-btn")) {
        const queryText = e.target.getAttribute("data-query");
        if (queryText) {
          chatInput.value = queryText;
          handleCustomerSendMessage();
        }
      }
    });

    // 6. Settings Panel
    document.getElementById("btn-save-settings").addEventListener("click", () => {
      currentState.tone = document.getElementById("settings-ai-tone").value;
      currentState.soundEnabled = document.getElementById("settings-sound-effects").value === "enabled";
      currentState.geminiApiKey = document.getElementById("settings-gemini-key").value.trim();
      
      saveSettings();
      playAlertSound("success");
      showToast("System settings updated", "success");
    });

    // 7. FAQ Editors
    document.getElementById("faq-industry-filter").addEventListener("change", () => {
      renderFaqList();
    });

    document.getElementById("btn-submit-faq").addEventListener("click", () => {
      handleCreateFaq();
    });

    // 8. Admin Handoff console
    const takeoverInput = document.getElementById("takeover-input-field");
    takeoverInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") handleAgentSendMessage();
    });
    
    document.getElementById("btn-takeover-send").addEventListener("click", () => {
      handleAgentSendMessage();
    });

    document.getElementById("btn-takeover-toggle").addEventListener("click", () => {
      handleAgentTakeoverToggle();
    });
  }

  // --- SWITCH INDUSTRY OR BRAND ---
  function switchIndustry(industryKey) {
    if (!window.OmniKnowledgeBase[industryKey]) return;
    
    currentState.activeIndustry = industryKey;
    
    // Sync active class on industry sidebar
    const industrySidebarButtons = document.querySelectorAll(".industry-nav-btn");
    industrySidebarButtons.forEach(btn => {
      if (btn.getAttribute("data-industry") === industryKey) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Update body theme accents
    document.body.className = "";
    document.body.classList.add(window.OmniKnowledgeBase[industryKey].themeClass);
    
    // Update center workspace
    renderPortalWorkspace(industryKey);
    
    // Update chatbot profiles
    const brand = window.OmniKnowledgeBase[industryKey];
    const avatarBadge = document.getElementById("bot-avatar-badge");
    avatarBadge.innerText = brand.botName.substring(0, 2).toUpperCase();
    avatarBadge.style.backgroundColor = brand.avatarBg;
    avatarBadge.style.color = brand.avatarFg;
    
    document.getElementById("bot-display-name").innerText = brand.botName;
    
    // Render Quick Actions grid inside the chat widget (Supreme UX Update)
    renderQuickActionsGrid(industryKey);
    
    updateChatStatusUI(industryKey);
    renderChatMessages(industryKey);
    triggerGreetingIfEmpty(industryKey);

    showToast(`Switched to ${brand.name}`, "success");
  }

  function updateChatStatusUI(industryKey) {
    const session = currentState.handoffSessions[industryKey];
    const statusDot = document.getElementById("bot-status-dot");
    const statusSubtext = document.getElementById("bot-status-subtext");
    const chatInput = document.getElementById("chat-input-field");

    if (session.status === "active") {
      statusDot.className = "status-dot";
      statusDot.style.backgroundColor = "#f59e0b"; 
      statusSubtext.innerHTML = `<i data-lucide="user" style="width: 12px; height: 12px;"></i> Live Operator Active`;
      chatInput.placeholder = "Operator connected. Ask your question...";
    } else if (session.status === "requested") {
      statusDot.className = "status-dot";
      statusDot.style.backgroundColor = "#ef4444"; 
      statusSubtext.innerHTML = `<i data-lucide="clock" style="width: 12px; height: 12px;"></i> Connecting to Agent...`;
      chatInput.placeholder = "Awaiting live response...";
    } else {
      statusDot.className = "status-dot";
      statusDot.style.backgroundColor = "#10b981"; 
      statusSubtext.innerHTML = `<i data-lucide="zap" style="width: 12px; height: 12px;"></i> AI Online`;
      chatInput.placeholder = "Ask anything about your account/portal...";
    }
    lucide.createIcons();
  }

  function triggerGreetingIfEmpty(industryKey) {
    if (currentState.chatHistories[industryKey].length === 0) {
      const brand = window.OmniKnowledgeBase[industryKey];
      currentState.chatHistories[industryKey].push({
        sender: 'bot',
        text: brand.greeting,
        timestamp: new Date()
      });
      renderChatMessages(industryKey);
    }
  }

  // --- RENDER DYNAMIC MOCK PORTALS ---
  function renderPortalWorkspace(industryKey) {
    const workspace = document.getElementById("portal-workspace");
    const brand = window.OmniKnowledgeBase[industryKey];
    const data = brand.portalData;
    let html = "";
    
    switch(industryKey) {
      case "ecommerce":
        html = `
          <div class="portal-hero">
            <h2>${data.title}</h2>
            <p>${data.subtitle}</p>
          </div>
          
          <div class="portal-grid-3">
            ${data.products.map(p => `
              <div class="omni-card product-card">
                <div class="product-image">
                  <i data-lucide="${p.icon}" style="width: 48px; height: 48px;"></i>
                </div>
                <h3>${p.name}</h3>
                <p style="color: var(--text-secondary); font-size: 12px; flex-grow: 1;">${p.desc}</p>
                <div class="product-price">${p.price}</div>
                <button class="ask-bot-btn" data-query="Explain specifications of ${p.name}">
                  <i data-lucide="message-square"></i> Ask AI Specs
                </button>
              </div>
            `).join("")}
          </div>

          <div class="omni-card">
            <h3><i data-lucide="truck"></i> Live Shipping Log</h3>
            <table class="clean-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Item Description</th>
                  <th>Price Paid</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${data.orders.map(o => `
                  <tr>
                    <td><code>${o.id}</code></td>
                    <td>${o.date}</td>
                    <td>${o.item}</td>
                    <td>${o.total}</td>
                    <td><span class="badge ${o.status === 'Delivered' ? 'badge-success' : 'badge-pending'}">${o.status}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `;
        break;

      case "banking":
        html = `
          <div class="portal-hero">
            <h2>${data.title}</h2>
            <p>Secure online banking desk. Handle active locks, checking accounts and loan rates.</p>
          </div>

          <div class="portal-grid-2">
            <div class="omni-card">
              <span class="bank-balance-title">Checking Account Balance (${data.accountNo})</span>
              <div class="bank-balance-amount">${data.balance}</div>
              <div style="display: flex; gap: 8px;">
                <button id="btn-lock-banking-card" class="btn-lock-card">
                  <i data-lucide="lock"></i> Lock Card
                </button>
                <button class="btn-lock-card ask-bot-btn" style="background-color: var(--bg-tertiary); color: var(--text-primary); border: 1px solid var(--border-color);" data-query="How do I increase transaction limits?">
                  Limits
                </button>
              </div>
            </div>

            <div class="omni-card">
              <span class="bank-balance-title">Linked Savings Account</span>
              <div class="bank-balance-amount" style="color: #10b981;">${data.savings}</div>
              <p style="color: var(--text-muted); font-size: 11px;"><i data-lucide="trending-up"></i> Interest Accrued: +$142.10 this cycle</p>
            </div>
          </div>

          <div class="omni-card">
            <h3><i data-lucide="receipt"></i> Transaction History</h3>
            <table class="clean-table">
              <thead>
                <tr>
                  <th>Detail</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${data.transactions.map(t => `
                  <tr>
                    <td><b>${t.desc}</b></td>
                    <td>${t.date}</td>
                    <td style="font-weight:700; color: ${t.amount.startsWith('+') ? '#10b981' : 'var(--text-primary)'};">${t.amount}</td>
                    <td><span class="badge ${t.status === 'Completed' ? 'badge-success' : 'badge-pending'}">${t.status}</span></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        `;
        break;

      case "telecom":
        html = `
          <div class="portal-hero">
            <h2>${data.title}</h2>
            <p>Subscriber line: <b>${data.number}</b> | Current Tier: <b>${data.planName}</b></p>
          </div>

          <div class="portal-grid-2">
            <div class="omni-card">
              <h3><i data-lucide="wifi"></i> 5G Data Allocation</h3>
              <div style="margin-bottom: 12px; display:flex; justify-content:space-between; font-size:12px;">
                <span>Used: <b>${data.dataUsed}</b></span>
                <span>Limit: <b>${data.dataCap}</b></span>
              </div>
              <div style="width: 100%; height: 10px; background-color: var(--bg-tertiary); border-radius: 9999px; overflow: hidden; margin-bottom: 12px;">
                <div style="width: 91%; height: 100%; background: linear-gradient(90deg, var(--accent) 0%, #ef4444 100%);"></div>
              </div>
              <p style="color: #ef4444; font-size: 11px; font-weight:600;"><i data-lucide="alert-triangle"></i> System Warning: Speed throttling begins in ${data.daysLeft}</p>
            </div>

            <div class="omni-card">
              <h3><i data-lucide="wallet"></i> Bill Due Surcharges</h3>
              <div style="font-size: 26px; font-weight:700; margin-bottom:6px;">${data.dueAmount}</div>
              <p style="color: var(--text-secondary); font-size: 12px; margin-bottom: 14px;">Pay Date: <b>${data.dueDate}</b></p>
              <button class="btn-primary ask-bot-btn" style="width:100%" data-query="Explain my bill details of $65">
                <i data-lucide="receipt"></i> Request Bill Explanation
              </button>
            </div>
          </div>
        `;
        break;

      case "hospitals":
        html = `
          <div class="portal-hero">
            <h2>${data.title}</h2>
            <p>Patient Name: <b>${data.patientName}</b> | MRN: <b>${data.mrn}</b></p>
          </div>

          <div class="portal-grid-2">
            <div class="omni-card">
              <h3><i data-lucide="calendar"></i> Physician Schedules</h3>
              <div class="hospital-slots">
                <div class="slot-item">
                  <div>
                    <div style="font-weight:600; font-size: 13px;">Dr. Sarah Jenkins</div>
                    <div style="color: var(--text-muted); font-size: 11px;">Primary Practitioner</div>
                  </div>
                  <button class="btn-book-slot ask-bot-btn" data-query="Schedule consultation tomorrow at 10 AM with Dr. Jenkins">
                    Book 10:00 AM
                  </button>
                </div>
                <div class="slot-item">
                  <div>
                    <div style="font-weight:600; font-size: 13px;">Dr. Aris Vance</div>
                    <div style="color: var(--text-muted); font-size: 11px;">Cardiologist</div>
                  </div>
                  <button class="btn-book-slot ask-bot-btn" style="background-color: var(--bg-tertiary); color: var(--text-primary); border: 1px solid var(--border-color);" data-query="Are there cardiologist slots open this Friday?">
                    Check Slots
                  </button>
                </div>
              </div>
            </div>

            <div class="omni-card">
              <h3><i data-lucide="microscope"></i> Diagnostic Blood Panel</h3>
              <div style="padding: 10px; background-color: var(--bg-tertiary); border-radius: var(--border-radius-sm); border:1px solid var(--border-color); margin-bottom: 12px;">
                <div style="font-weight:600; font-size:13px; margin-bottom:4px;">${data.recentReport}</div>
                <div style="color: var(--text-secondary); font-size: 11px;">Status: <span style="color: #f59e0b;">${data.reportStatus}</span></div>
              </div>
              <button class="ask-bot-btn" data-query="Explain Routine Blood Panel reports">
                <i data-lucide="file-text"></i> Translate Report with AI
              </button>
            </div>
          </div>
        `;
        break;

      case "travel":
        html = `
          <div class="portal-hero">
            <h2>${data.title}</h2>
            <p>Passenger name: <b>${data.passenger}</b> | Booking Reference: <b>${data.bookingRef}</b></p>
          </div>

          <div class="portal-grid-2">
            <div class="omni-card" style="grid-column: 1 / -1;">
              <h3><i data-lucide="plane"></i> Upcoming Flight Manifest</h3>
              <table class="clean-table">
                <thead>
                  <tr>
                    <th>Flight No</th>
                    <th>Route Map</th>
                    <th>Date</th>
                    <th>Boarding Clock</th>
                    <th>Gate Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${data.flights.map(f => `
                    <tr>
                      <td><b>${f.flightNo}</b></td>
                      <td>${f.route}</td>
                      <td>${f.date}</td>
                      <td>${f.boarding}</td>
                      <td><span class="badge badge-success">${f.status}</span></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>

            <div class="omni-card">
              <h3><i data-lucide="luggage"></i> Baggage Allowance</h3>
              <p style="color: var(--text-secondary); font-size:12px; margin-bottom: 12px;">1 cabin bag free (8kg). Pre-book checked suitcases for discounts.</p>
              <button class="ask-bot-btn" data-query="How much does checking a bag cost?">
                <i data-lucide="help-circle"></i> Check Checked Baggage Prices
              </button>
            </div>

            <div class="omni-card">
              <h3><i data-lucide="award"></i> Cabin Seat Upgrade</h3>
              <p style="color: var(--text-secondary); font-size:12px; margin-bottom: 12px;">Unlock premium Business Class upgrade with priority boarding.</p>
              <button class="btn-primary ask-bot-btn" style="width: 100%" data-query="Can I upgrade cabin seats to business class on AP-302?">
                Request Upgrade
              </button>
            </div>
          </div>
        `;
        break;

      case "education":
        html = `
          <div class="portal-hero">
            <h2>${data.title}</h2>
            <p>Student Name: <b>${data.student}</b> | Roll No: <b>${data.rollNo}</b></p>
          </div>

          <div class="portal-grid-2">
            <div class="omni-card">
              <h3><i data-lucide="graduation-cap"></i> Enrolled Courses (${data.semester})</h3>
              <ul style="list-style: none; display:flex; flex-direction:column; gap: 8px;">
                ${data.courses.map(c => `
                  <li style="padding: 8px 10px; background-color:var(--bg-tertiary); border-radius:6px; border: 1px solid var(--border-color); font-size:12px; font-weight:600;">
                    ${c}
                  </li>
                `).join("")}
              </ul>
            </div>

            <div class="omni-card" style="display:flex; flex-direction:column; justify-content:space-between;">
              <div>
                <h3><i data-lucide="award"></i> Semester standing</h3>
                <div style="font-size: 28px; font-weight:700; color:var(--accent); font-family: var(--font-heading); margin-bottom:6px;">${data.gpa}</div>
                <p style="color: var(--text-secondary); font-size: 12px;">Top percentile ranking of Computer Science department</p>
              </div>
              <button class="ask-bot-btn" data-query="How do I get an academic transcript?">
                <i data-lucide="file-text"></i> Ask Transcript Process
              </button>
            </div>
          </div>
        `;
        break;

      case "software":
        html = `
          <div class="portal-hero">
            <h2>${data.title}</h2>
            <p>Developer Node Account: <b>${data.developer}</b></p>
          </div>

          <div class="portal-grid-2">
            <div class="omni-card">
              <h3><i data-lucide="key"></i> API Token Manager</h3>
              <div style="padding:10px; background-color: var(--bg-primary); border-radius: 6px; font-family: monospace; font-size:12px; border:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                <span>${data.apiKey}</span>
                <i data-lucide="lock" style="width:14px; height:14px; color: var(--text-muted);"></i>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--text-secondary); margin-bottom:6px;">
                <span>Month Consumption Volume</span>
                <span>${data.usage}</span>
              </div>
              <div style="width: 100%; height: 6px; background-color: var(--bg-tertiary); border-radius: 9999px; overflow: hidden;">
                <div style="width: 45.2%; height: 100%; background-color: var(--accent);"></div>
              </div>
            </div>

            <div class="omni-card">
              <h3><i data-lucide="server"></i> Dev Infrastructure Status</h3>
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:14px;">
                <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background-color:#10b981; animation: pulse 2s infinite;"></span>
                <span style="font-weight:600; font-size:13px;">${data.serverStatus}</span>
              </div>
              <button class="btn-primary ask-bot-btn" style="width: 100%" data-query="Why did I see an HTTP 500 error code?">
                <i data-lucide="terminal"></i> Troubleshoot HTTP 500 Codes
              </button>
            </div>
          </div>
        `;
        break;
    }

    workspace.innerHTML = html;
    lucide.createIcons();
    
    // Bind click events on interactive portal items
    const askBtns = workspace.querySelectorAll(".ask-bot-btn");
    askBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        const queryText = btn.getAttribute("data-query");
        if (queryText) {
          document.getElementById("chat-input-field").value = queryText;
          handleCustomerSendMessage();
        }
      });
    });

    if (industryKey === "banking") {
      const lockCardBtn = document.getElementById("btn-lock-banking-card");
      if (lockCardBtn) {
        let isLocked = false;
        lockCardBtn.addEventListener("click", () => {
          isLocked = !isLocked;
          if (isLocked) {
            lockCardBtn.className = "btn-lock-card locked";
            lockCardBtn.innerHTML = `<i data-lucide="unlock"></i> Unlock Card`;
            showToast("Credit card temporarily locked", "warning");
            appendSystemMessage("banking", "System Action: Card Lock successfully activated for ending **** 8829.");
          } else {
            lockCardBtn.className = "btn-lock-card";
            lockCardBtn.innerHTML = `<i data-lucide="lock"></i> Lock Card`;
            showToast("Credit card unlocked", "success");
            appendSystemMessage("banking", "System Action: Card Lock disabled.");
          }
          lucide.createIcons();
        });
      }
    }
  }

  function appendSystemMessage(industryKey, text) {
    currentState.chatHistories[industryKey].push({
      sender: 'system',
      text: text,
      timestamp: new Date()
    });
    if (currentState.activeIndustry === industryKey) {
      renderChatMessages(industryKey);
    }
    if (currentState.activeTakeoverSession === industryKey) {
      renderTakeoverChatLogs(industryKey);
    }
  }

  // --- RENDER DYNAMIC QUICK ACTIONS GRID (Supreme UX) ---
  function renderQuickActionsGrid(industryKey) {
    const gridContainer = document.getElementById("chat-quick-actions-panel");
    gridContainer.innerHTML = "";
    
    // Custom quick actions mapping
    const quickActionsByIndustry = {
      ecommerce: [
        { label: "Track Package #AC-9921", query: "Track order #AC-9921", icon: "truck" },
        { label: "DHL Return Policy", query: "What is your return policy?", icon: "rotate-ccw" },
        { label: "Jacket Thermal Specs", query: "Apex Hyper-Jacket v2 specs", icon: "shield" },
        { label: "Speak to Agent", query: "transfer to human agent", icon: "user-cog" }
      ],
      banking: [
        { label: "Freeze Credit Card", query: "I lost my credit card please block it", icon: "lock" },
        { label: "Show Account Balances", query: "Show my checking and savings balance", icon: "wallet" },
        { label: "Check Personal Loan rates", query: "What are the interest rates for a personal loan?", icon: "percent" },
        { label: "Raise Transfer Limits", query: "How do I raise transfer limits?", icon: "arrow-up-circle" }
      ],
      telecom: [
        { label: "Review Data Allowance", query: "Show high speed data usage status", icon: "wifi" },
        { label: "Breakdown Last Invoice", query: "Explain my bill details of $65", icon: "file-text" },
        { label: "Activate Roaming Pass", query: "How does roaming work?", icon: "globe" },
        { label: "Report 5G Signal Drop", query: "Why is my 5G network down?", icon: "alert-octagon" }
      ],
      hospitals: [
        { label: "Schedule GP Jenkins", query: "Schedule consultation tomorrow at 10 AM with Dr Jenkins", icon: "calendar" },
        { label: "Translate Blood Panels", query: "Explain my Routine Blood Panel reports", icon: "clipboard" },
        { label: "Clinic Outpatient Hours", query: "What are visitation hours?", icon: "clock" },
        { label: "ER Ambulance Desk", query: "What is the emergency helpline?", icon: "phone-call" }
      ],
      travel: [
        { label: "Flight AP-302 status", query: "status of flight AP-302", icon: "plane" },
        { label: "Checked Luggage pricing", query: "How much does checking a bag cost?", icon: "luggage" },
        { label: "Ticket Refund Fees", query: "Can I cancel my ticket refund fee?", icon: "credit-card" },
        { label: "Upgrade Business Seat", query: "Can I upgrade my cabin seats to business class on AP-302?", icon: "award" }
      ],
      education: [
        { label: "Tuition Deadline Date", query: "When is the tuition fee payment deadline?", icon: "calendar-days" },
        { label: "Midterm Timetables", query: "When is the Fall exam calendar schedule?", icon: "book-open" },
        { label: "Check GPA & Credits", query: "What is my grade GPA status?", icon: "graduation-cap" },
        { label: "Book Neptune Dorm", query: "How do I apply for Neptune Hall hostel dorm?", icon: "home" }
      ],
      software: [
        { label: "Test API Latency ping", query: "Check API latency gateway status", icon: "activity" },
        { label: "Fix HTTP 500 Compute", query: "Why did I see an HTTP 500 error code?", icon: "terminal" },
        { label: "Check Enterprise pricing", query: "How do I upgrade subscription plan tiers?", icon: "sliders" },
        { label: "View RPM Rate limit", query: "What are the rate limit rules?", icon: "shield-alert" }
      ]
    };

    const actions = quickActionsByIndustry[industryKey] || [];
    actions.forEach(act => {
      const btn = document.createElement("button");
      btn.className = "quick-action-card-btn";
      btn.innerHTML = `<i data-lucide="${act.icon}"></i> <span>${act.label}</span>`;
      btn.addEventListener("click", () => {
        document.getElementById("chat-input-field").value = act.query;
        handleCustomerSendMessage();
        document.getElementById("quick-actions-popup").style.display = "none";
      });
      gridContainer.appendChild(btn);
    });
    lucide.createIcons();
  }

  // --- RENDER CUSTOMER CHAT BUBBLES ---
  function renderChatMessages(industryKey) {
    const chatContainer = document.getElementById("chat-messages");
    chatContainer.innerHTML = "";
    
    const history = currentState.chatHistories[industryKey] || [];
    
    history.forEach(msg => {
      const bubble = document.createElement("div");
      bubble.className = `message ${msg.sender}`;
      bubble.innerHTML = formatMessageMarkdown(msg.text);
      chatContainer.appendChild(bubble);
    });
    
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  function formatMessageMarkdown(text) {
    let formatted = text
      .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
      .replace(/\*(.*?)\*/g, '<i>$1</i>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
      .replace(/\n/g, '<br>');
    return formatted;
  }

  // --- CUSTOMER QUERY RESPONSE CORE (NLP FUZZY ENTRANCE) ---
  async function handleCustomerSendMessage() {
    const inputField = document.getElementById("chat-input-field");
    const query = inputField.value.trim();
    if (!query) return;

    const indKey = currentState.activeIndustry;
    const sessionState = currentState.handoffSessions[indKey];

    inputField.value = "";

    // 1. Append User Message
    currentState.chatHistories[indKey].push({
      sender: "user",
      text: query,
      timestamp: new Date()
    });
    renderChatMessages(indKey);
    playAlertSound("incoming");

    // Sync user message to server database
    syncStateToServer();

    // Track query count metrics
    incrementMetricCount();

    // 2. Check takeover status
    if (sessionState.status === "active") {
      renderAgentTakeoverSessionList();
      if (currentState.activeTakeoverSession === indKey) {
        renderTakeoverChatLogs(indKey);
      }
      return;
    }

    // 3. Render typing indicator
    showTypingIndicator();

    let responseObj = null;
    
    try {
      if (currentState.geminiApiKey) {
        // Generative AI Autopilot Mode
        const geminiText = await window.OmniAIEngine.generateResponseGemini(
          currentState.geminiApiKey,
          indKey,
          query,
          currentState.tone,
          currentState.chatHistories[indKey]
        );
        responseObj = { text: geminiText };
      } else {
        // Fuzzy local matching mode
        await new Promise(res => setTimeout(res, 600 + Math.random() * 400));
        responseObj = window.OmniAIEngine.generateResponseLocal(
          indKey,
          query,
          currentState.tone
        );
      }
    } catch (err) {
      console.error(err);
      responseObj = { text: `System Error: Failed to contact AI nodes. Falling back. Detail: ${err.message}` };
    }

    removeTypingIndicator();

    // 4. Append Bot Response
    currentState.chatHistories[indKey].push({
      sender: "bot",
      text: responseObj.text,
      timestamp: new Date()
    });
    
    renderChatMessages(indKey);
    playAlertSound("incoming");

    // Sync bot response to server database
    syncStateToServer();

    // 5. Trigger handoff alert if keywords requested human representation
    if (responseObj.text.includes("transferring your channel to our live support desk") || query.toLowerCase().includes("transfer to human")) {
      requestHumanAgentHandoff(indKey);
    }
  }

  function showTypingIndicator() {
    const chatContainer = document.getElementById("chat-messages");
    const typingBubble = document.createElement("div");
    typingBubble.id = "bot-typing-indicator";
    typingBubble.className = "message bot typing-bubble";
    typingBubble.innerHTML = `
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    `;
    chatContainer.appendChild(typingBubble);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById("bot-typing-indicator");
    if (indicator) indicator.remove();
  }

  // --- HANDOFF FLOW LOGIC ---
  function requestHumanAgentHandoff(industryKey) {
    const session = currentState.handoffSessions[industryKey];
    if (session.status !== "none") return;

    session.status = "requested";
    session.lastUpdated = new Date();
    
    syncStateToServer();
    
    playAlertSound("notification");
    updateChatStatusUI(industryKey);
    showToast(`Live help requested from: ${window.OmniKnowledgeBase[industryKey].name}!`, "warning");
    
    document.getElementById("metric-active-handoffs").innerText = getActiveHandoffsCount();
    
    if (currentState.activeView === "admin" && currentState.activeAdminTab === "tab-live-chats") {
      renderAgentTakeoverSessionList();
    }
  }

  function getActiveHandoffsCount() {
    return Object.values(currentState.handoffSessions)
      .filter(s => s.status === 'requested' || s.status === 'active')
      .length;
  }

  // --- AGENT CONSOLE TAKEOVER HANDLERS ---
  function renderAgentTakeoverSessionList() {
    const container = document.getElementById("live-sessions-list");
    const emptyNotice = document.getElementById("empty-sessions-notice");
    
    const cards = container.querySelectorAll(".session-card");
    cards.forEach(c => c.remove());

    const activeSessions = Object.keys(currentState.handoffSessions).filter(key => {
      return currentState.handoffSessions[key].status !== "none";
    });

    if (activeSessions.length === 0) {
      emptyNotice.style.display = "block";
      document.getElementById("takeover-workspace").style.display = "none";
      currentState.activeTakeoverSession = null;
      return;
    }

    emptyNotice.style.display = "none";

    activeSessions.forEach(key => {
      const session = currentState.handoffSessions[key];
      const brand = window.OmniKnowledgeBase[key];
      
      const card = document.createElement("div");
      card.className = `session-card ${currentState.activeTakeoverSession === key ? 'active' : ''}`;
      
      const history = currentState.chatHistories[key];
      const lastMsg = history.length > 0 ? history[history.length - 1].text : "No messages yet";
      
      card.innerHTML = `
        <div class="session-user-info">
          <span class="session-name">${brand.name} Chat</span>
          <span class="session-industry">${key.toUpperCase()}</span>
        </div>
        <div class="session-preview">${lastMsg}</div>
      `;

      card.addEventListener("click", () => {
        selectTakeoverSession(key);
      });

      container.appendChild(card);
    });

    if (!currentState.activeTakeoverSession && activeSessions.length > 0) {
      selectTakeoverSession(activeSessions[0]);
    }
  }

  function selectTakeoverSession(industryKey) {
    currentState.activeTakeoverSession = industryKey;
    
    const cards = document.querySelectorAll(".session-card");
    const activeSessions = Object.keys(currentState.handoffSessions).filter(key => {
      return currentState.handoffSessions[key].status !== "none";
    });
    const activeIndex = activeSessions.indexOf(industryKey);
    
    cards.forEach((c, idx) => {
      if (idx === activeIndex) c.classList.add("active");
      else c.classList.remove("active");
    });

    const workspace = document.getElementById("takeover-workspace");
    workspace.style.display = "flex";

    const brand = window.OmniKnowledgeBase[industryKey];
    const session = currentState.handoffSessions[industryKey];
    
    document.getElementById("takeover-user-title").innerText = `${brand.name} Client Session`;
    
    const statusText = document.getElementById("takeover-status-text");
    const takeoverBtn = document.getElementById("btn-takeover-toggle");
    const tkInput = document.getElementById("takeover-input-field");
    const tkSendBtn = document.getElementById("btn-takeover-send");
    
    if (session.status === "active") {
      statusText.innerText = "Operator Taken Over";
      statusText.style.color = "#10b981";
      takeoverBtn.innerText = "Release Autopilot";
      takeoverBtn.className = "takeover-btn takeover-active";
      
      tkInput.disabled = false;
      tkSendBtn.disabled = false;
      tkInput.placeholder = "Type message to send to the client...";
    } else {
      statusText.innerText = "Awaiting Takeover";
      statusText.style.color = "#ef4444";
      takeoverBtn.innerText = "Takeover Chat";
      takeoverBtn.className = "takeover-btn";
      
      tkInput.disabled = true;
      tkSendBtn.disabled = true;
      tkInput.placeholder = "Click 'Takeover Chat' to respond...";
    }

    renderTakeoverChatLogs(industryKey);
    lucide.createIcons();
  }

  function renderTakeoverChatLogs(industryKey) {
    const msgContainer = document.getElementById("takeover-chat-messages");
    msgContainer.innerHTML = "";
    
    const history = currentState.chatHistories[industryKey] || [];
    history.forEach(msg => {
      const bubble = document.createElement("div");
      bubble.className = `message ${msg.sender === 'user' ? 'bot' : (msg.sender === 'bot' ? 'user' : 'system')}`;
      if (msg.sender === 'system') {
        bubble.className = "message system";
      }
      bubble.innerHTML = `<strong>${msg.sender.toUpperCase()}:</strong><br>${formatMessageMarkdown(msg.text)}`;
      msgContainer.appendChild(bubble);
    });

    msgContainer.scrollTop = msgContainer.scrollHeight;
  }

  function handleAgentTakeoverToggle() {
    const key = currentState.activeTakeoverSession;
    if (!key) return;

    const session = currentState.handoffSessions[key];
    
    if (session.status === "requested") {
      session.status = "active";
      currentState.chatHistories[key].push({
        sender: 'system',
        text: 'Live Agent Tamil Selvan has joined the chat session.',
        timestamp: new Date()
      });
      showToast("Chat session takeover complete", "success");
      playAlertSound("success");
    } else if (session.status === "active") {
      session.status = "none";
      currentState.chatHistories[key].push({
        sender: 'system',
        text: 'Live Agent has left. Autopilot AI re-enabled.',
        timestamp: new Date()
      });
      showToast("Released chat to AI autopilot", "info");
    }

    updateChatStatusUI(key);
    selectTakeoverSession(key);
    renderAgentTakeoverSessionList();
    
    if (currentState.activeIndustry === key) {
      renderChatMessages(key);
    }

    syncStateToServer();
  }

  function handleAgentSendMessage() {
    const inputField = document.getElementById("takeover-input-field");
    const text = inputField.value.trim();
    if (!text) return;

    const key = currentState.activeTakeoverSession;
    if (!key) return;

    inputField.value = "";

    currentState.chatHistories[key].push({
      sender: "bot",
      text: text,
      timestamp: new Date()
    });

    renderTakeoverChatLogs(key);
    if (currentState.activeIndustry === key) {
      renderChatMessages(key);
      playAlertSound("incoming");
    }
    renderAgentTakeoverSessionList();

    syncStateToServer();
  }

  // --- VIEW RENDERER ---
  function renderActiveView() {
    const cView = document.getElementById("view-customer");
    const aView = document.getElementById("view-admin");
    const clientBtn = document.getElementById("btn-toggle-customer");
    const adminBtn = document.getElementById("btn-toggle-admin");

    if (currentState.activeView === "customer") {
      aView.classList.remove("active");
      cView.classList.add("active");
      clientBtn.classList.add("active");
      adminBtn.classList.remove("active");
    } else {
      cView.classList.remove("active");
      aView.classList.add("active");
      adminBtn.classList.add("active");
      clientBtn.classList.remove("active");
      document.getElementById("metric-active-handoffs").innerText = getActiveHandoffsCount();
    }
  }

  // --- FAQ EDITOR MANAGERS ---
  function renderFaqList() {
    const listContainer = document.getElementById("faq-manager-list");
    listContainer.innerHTML = "";
    
    const selectedInd = document.getElementById("faq-industry-filter").value;
    const faqs = window.OmniKnowledgeBase[selectedInd]?.faqs || [];

    if (faqs.length === 0) {
      listContainer.innerHTML = `<div style="padding: 12px; color: var(--text-muted); text-align:center;">No custom FAQs configured.</div>`;
      return;
    }

    faqs.forEach((faq, index) => {
      const card = document.createElement("div");
      card.className = "faq-manager-card";
      card.innerHTML = `
        <div class="faq-manager-content">
          <div>
            ${faq.keywords.map(kw => `<span class="faq-kw-badge">${kw}</span>`).join("")}
          </div>
          <p style="font-size:12px; color: var(--text-primary); margin-top:6px; line-height:1.4;">${faq.answer}</p>
        </div>
        <button class="btn-danger-icon" title="Delete entry" data-index="${index}">
          <i data-lucide="trash-2" style="width: 12px; height: 12px;"></i>
        </button>
      `;

      card.querySelector(".btn-danger-icon").addEventListener("click", () => {
        handleDeleteFaq(selectedInd, index);
      });

      listContainer.appendChild(card);
    });
    lucide.createIcons();
  }

  function handleCreateFaq() {
    const filterSelect = document.getElementById("faq-industry-filter");
    const activeInd = filterSelect.value;
    
    const kwInput = document.getElementById("new-faq-keywords");
    const ansInput = document.getElementById("new-faq-answer");
    
    const kwText = kwInput.value.trim();
    const ansText = ansInput.value.trim();

    if (!kwText || !ansText) {
      showToast("Please fill all required inputs", "error");
      return;
    }

    const keywords = kwText.split(",").map(k => k.trim().toLowerCase()).filter(k => k.length > 0);
    if (keywords.length === 0) {
      showToast("Enter at least one keyword", "error");
      return;
    }

    const newFaq = { keywords, answer: ansText, title: keywords[0].toUpperCase() };
    window.OmniKnowledgeBase[activeInd].faqs.push(newFaq);
    saveCustomFaqsToStorage(activeInd, newFaq);

    kwInput.value = "";
    ansInput.value = "";

    renderFaqList();
    showToast("New FAQ entry added successfully!", "success");
    playAlertSound("success");
  }

  function handleDeleteFaq(industryKey, index) {
    if (confirm("Delete this FAQ entry from the chatbot's knowledge base?")) {
      window.OmniKnowledgeBase[industryKey].faqs.splice(index, 1);
      updateCustomFaqsInStorage(industryKey);
      renderFaqList();
      showToast("FAQ entry deleted", "warning");
    }
  }

  function saveCustomFaqsToStorage(industryKey, newFaq) {
    let customFaqs = {};
    const saved = localStorage.getItem("omni_custom_faqs");
    if (saved) {
      try { customFaqs = JSON.parse(saved); } catch (e) {}
    }
    if (!customFaqs[industryKey]) customFaqs[industryKey] = [];
    customFaqs[industryKey].push(newFaq);
    localStorage.setItem("omni_custom_faqs", JSON.stringify(customFaqs));
  }

  function updateCustomFaqsInStorage(industryKey) {
    let customFaqs = {};
    const saved = localStorage.getItem("omni_custom_faqs");
    if (saved) {
      try { customFaqs = JSON.parse(saved); } catch (e) {}
    }
    // Default config has 6 initial FAQs
    customFaqs[industryKey] = window.OmniKnowledgeBase[industryKey].faqs.slice(6);
    localStorage.setItem("omni_custom_faqs", JSON.stringify(customFaqs));
  }

  function incrementMetricCount() {
    queryCount++;
    document.getElementById("metric-total-queries").innerText = queryCount;
    updateChartsData();
  }

  // --- GRAPHICAL ANALYTICS SETUP ---
  function initCharts() {
    const ctxBar = document.getElementById("chart-queries-distribution").getContext("2d");
    const ctxLine = document.getElementById("chart-uptime").getContext("2d");
    if (!ctxBar || !ctxLine) return;

    charts.queries = new Chart(ctxBar, {
      type: 'bar',
      data: {
        labels: ['E-Commerce', 'Banking', 'Telecom', 'Hospital', 'Travel', 'University', 'Developer'],
        datasets: [{
          label: 'Inquiries Handled',
          data: [32, 28, 18, 12, 22, 11, 19],
          backgroundColor: ['#f43f5e', '#0ea5e9', '#a855f7', '#10b981', '#f59e0b', '#ec4899', '#14b8a6'],
          borderWidth: 0,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#6b7280', font: { size: 10 } } },
          x: { grid: { display: false }, ticks: { color: '#6b7280', font: { size: 10 } } }
        }
      }
    });

    charts.uptime = new Chart(ctxLine, {
      type: 'line',
      data: {
        labels: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'],
        datasets: [{
          label: 'Requests/min',
          data: [15, 24, 35, 12, 18, 29, 39],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.05)',
          fill: true,
          tension: 0.4,
          borderWidth: 1.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#6b7280', font: { size: 10 } } },
          x: { grid: { display: false }, ticks: { color: '#6b7280', font: { size: 10 } } }
        }
      }
    });
  }

  function updateChartsData() {
    if (!charts.queries || !charts.uptime) return;
    const dataIdx = { ecommerce: 0, banking: 1, telecom: 2, hospitals: 3, travel: 4, education: 5, software: 6 };
    const targetIdx = dataIdx[currentState.activeIndustry];
    if (targetIdx !== undefined) {
      charts.queries.data.datasets[0].data[targetIdx] += 1;
      charts.queries.update();
    }
    const len = charts.uptime.data.datasets[0].data.length;
    charts.uptime.data.datasets[0].data[len - 1] += 1;
    charts.uptime.update();
  }
});

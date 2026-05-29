/**
 * NovaFlow Interactive Emulator Logic
 */

// Force unregister any active service worker (like previous Flutter/PWA caching worker) on this port
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(function(registrations) {
    for (let registration of registrations) {
      registration.unregister();
      console.log('Unregistered active service worker:', registration);
    }
  });
}


// Fallback embedded Markdown content in case of file:// CORS fetch restrictions
const SPECS = {
  architecture: `# NovaFlow Android App Architecture (Flutter)

NovaFlow is engineered as an offline-first, highly responsive Android application using **Flutter**. The system is built on **Clean Architecture** principles and the **MVVM (Model-View-ViewModel)** design pattern.

---

## 1. Clean Architecture Blueprint

Dependencies flow strictly inwards. The UI has no knowledge of network queries, and repositories hide persistence details.

*   **Presentation Layer:** Views (Widgets) and ViewModels (Riverpod StateNotifiers). Handles layout rendering and optimistic UI updates.
*   **Domain Layer:** Core Entities and Use Cases. The functional core of the platform.
*   **Data Layer:** Repositories, SQLite/Isar local caches, GraphQL remote API clients, and the background synchronization worker.

---

## 2. Directory Layout

\`\`\`text
lib/
├── core/                  # Cross-cutting concerns (Sync manager, themes, DB adapters)
├── domain/                # Use Cases & Entities
├── data/                  # Repositories & Data Sources (Isar database mapping)
└── presentation/          # Feature UI modules (dashboard, calendar, goals, habits)
\`\`\`

---

## 3. Synchronization Rules

1. Write locally to **Isar DB** immediately for 0ms latency interface responses.
2. Log transaction in the local \`SyncQueue\`.
3. Flush queue to GraphQL mutations when online.
4. Resolve conflicts via timestamp validation.`,

  database: `# NovaFlow Database Schema & API Specifications

NovaFlow uses a relational database model in **PostgreSQL** alongside a performance-tuned GraphQL synchronization endpoint.

---

## 1. PostgreSQL Schema (DDL)

\`\`\`sql
-- Goals Table
CREATE TABLE goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    progress INT DEFAULT 0,
    is_completed BOOLEAN DEFAULT FALSE,
    ai_action_plan JSONB
);

-- Appointments Table
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    is_ai_optimized BOOLEAN DEFAULT FALSE
);
\`\`\`

---

## 2. GraphQL Schema Definitions

\`\`\`graphql
type Goal {
  id: ID!
  title: String!
  progress: Int!
  isCompleted: Boolean!
  milestones: [Milestone!]!
}

type Mutation {
  optimizeSchedule(date: String!): [Appointment!]!
  completeHabit(habitId: ID!, date: String!): HabitLog!
}
\`\`\``,

  ai: `# NovaFlow AI Strategy & Integration Spec

NovaFlow translates user intent into organized timelines using LLM-driven parsers and calendar optimization agents.

---

## 1. NLP Extraction Prompts

When a user speaks or writes, the text is sent to the parser node:

\`\`\`text
[User Prompt] ──► [Whisper API (Audio)] ──► [OpenAI JSON Extractor] ──► [Structured Task]
\`\`\`

System Prompt:
> Parse user scheduling requests. Convert dates to absolute ISO-8601 strings relative to UTC. Return JSON only.

---

## 2. Rescheduling Heuristics

*   **Deep Work Protection:** Shifts low-priority habits if they overlap with 90-minute morning energy windows.
*   **Burnout Nudge:** Triggered when habit fatigue patterns indicate exhaustion. Inserts 15-minute relaxation intervals.`,

  product: `# NovaFlow Product Suite & Monetization Specs

NovaFlow targets high-performance developers, managers, and creatives seeking an integrated cognitive planner.

---

## 1. Monetization Matrix

*   **Free Tier ($0):** Offline calendar, 3 active habits, manual checklist updates.
*   **Pro AI Tier ($12/mo):** Multi-calendar bi-directional synchronization, AI schedule optimization, natural language coaching, and voice transcript tasks.
*   **Team Collab ($20/user/mo):** Shared calendars, team peak energy alignment, performance boards.

---

## 2. Core User Flows

\`\`\`text
[Cinematic Onboarding] ──► [Style Selection] ──► [Calendar Sync] ──► [Today Dashboard]
\`\`\``
};

// Simple Markdown to HTML Parser
function parseMarkdown(md) {
  let html = md;
  
  // Headers
  html = html.replace(/^# (.*?)$/gm, '<h1>$1</h1>');
  html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
  html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>');
  
  // Blockquotes
  html = html.replace(/^> (.*?)$/gm, '<blockquote><p>$1</p></blockquote>');
  
  // Code Blocks
  html = html.replace(/```([\s\S]*?)```/g, '<pre>$1</pre>');
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // Lists
  html = html.replace(/^\* (.*?)$/gm, '<li>$1</li>');
  html = html.replace(/^- (.*?)$/gm, '<li>$1</li>');
  // Group adjacent <li> elements under a <ul>
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  
  // Linebreaks
  html = html.replace(/\n/g, '<br>');
  
  return html;
}

document.addEventListener('DOMContentLoaded', () => {
  const phoneContainer = document.getElementById('phone-screen');
  const chatInput = document.getElementById('chat-input');
  const chatMessages = document.getElementById('chat-messages');
  const onboardingOverlay = document.getElementById('onboarding-overlay');
  const authScreen = document.getElementById('auth-screen');
  const appShell = document.querySelector('.app-shell');

  // Password Visibility Toggles
  document.querySelectorAll('.toggle-password-visibility').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (input.type === 'password') {
        input.type = 'text';
        btn.innerText = 'visibility_off';
      } else {
        input.type = 'password';
        btn.innerText = 'visibility';
      }
    });
  });
  
  const screenPaths = {
    home: '../home_dashboard/code.html',
    goals: '../goals_management/code.html',
    calendar: '../smart_calendar/code.html',
    habits: '../habits_analytics/code.html',
    profile: '../profile/code.html'
  };


  let userData = {
    name: 'Alex',
    occupation: '',
    motivation: 'productivity',
    style: 'deep_work'
  };
  
  const preSignupInput = document.getElementById('pre-signup-input');
  if (preSignupInput) {
    preSignupInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitPreSignupPrompt();
      }
    });
  }
  
  // -- Auth Logic --
  const isAuthenticated = localStorage.getItem('novaflow_auth');
  const hasOnboarded = localStorage.getItem('novaflow_onboarded');
  
  if (isAuthenticated && hasOnboarded) {
    authScreen.style.display = 'none';
    appShell.style.display = 'flex';
    
    // Load stored user data
    const storedData = localStorage.getItem('novaflow_user_data');
    if (storedData) {
      userData = JSON.parse(storedData);
    }
    
    // Load home screen first
    switchScreen('home');
    setTimeout(() => {
        if(window.fetchNotifications) window.fetchNotifications();
    }, 1000);
  } else {
    authScreen.style.display = 'flex';
    setTimeout(() => {
      toggleSignup();
    }, 100);
  }

  window.handleLogin = function(e) {
    e.preventDefault();
    localStorage.setItem('novaflow_auth', 'true');
    localStorage.setItem('novaflow_onboarded', 'true');
    
    // For old users logging in, initialize default progress stats if none exist
    if (!localStorage.getItem('novaflow_user_data')) {
      const mockUserData = {
        name: 'Alex',
        occupation: 'Productivity Architect',
        motivation: 'productivity',
        style: 'deep_work',
        level: 5,
        xp: 2450,
        focusScore: 92
      };
      localStorage.setItem('novaflow_user_data', JSON.stringify(mockUserData));
    }

    authScreen.style.opacity = '0';
    setTimeout(() => {
      authScreen.style.display = 'none';
      appShell.style.display = 'flex';
      switchScreen('home');
    }, 300);
  };

  let preSignupStep = 0;
  
  window.toggleSignup = function(e) {
    if (e) e.preventDefault();
    document.getElementById('auth-form').style.display = 'none';
    document.getElementById('auth-footer-links').style.display = 'none';
    document.getElementById('pre-signup-chat').style.display = 'flex';
    
    // Hide signup extra fields and errors initially during chatbot setup
    document.getElementById('signup-extra-fields').style.display = 'none';
    document.getElementById('auth-confirm-password').removeAttribute('required');
    document.getElementById('signup-error-msg').style.display = 'none';
    const revs = document.getElementById('auth-reviews-section');
    if (revs) revs.style.display = 'none';
    
    const titleEl = document.getElementById('auth-title');
    const subtitleEl = document.getElementById('auth-subtitle');
    if (titleEl) titleEl.innerText = "NovaFlow Setup";
    if (subtitleEl) subtitleEl.innerText = "Architect your workspace with AI";
    
    preSignupStep = 0;
    document.getElementById('pre-signup-messages').innerHTML = '';
    addPreSignupMessage("Hello! I am Nova, your AI Time Architect. Before we create your account, what should I call you?", 'ai');
  };

  window.toggleLogin = function(e) {
    if (e) e.preventDefault();
    document.getElementById('pre-signup-chat').style.display = 'none';
    document.getElementById('auth-form').style.display = 'flex';
    
    // Hide extra signup options for regular login
    document.getElementById('signup-extra-fields').style.display = 'none';
    document.getElementById('auth-confirm-password').removeAttribute('required');
    document.getElementById('signup-error-msg').style.display = 'none';
    const revs = document.getElementById('auth-reviews-section');
    if (revs) revs.style.display = 'none';
    
    const titleEl = document.getElementById('auth-title');
    const subtitleEl = document.getElementById('auth-subtitle');
    if (titleEl) titleEl.innerText = "Welcome Back";
    if (subtitleEl) subtitleEl.innerText = "Log in to your workspace";
    
    const btn = document.querySelector('.auth-panel button[type="submit"]');
    if (btn) btn.innerText = 'Secure Login';
    
    document.getElementById('auth-form').onsubmit = handleLogin;
    
    const footer = document.getElementById('auth-footer-links');
    if (footer) {
      footer.style.display = 'block';
      footer.innerHTML = `<p style="text-align: center; font-size: 13px;">New to NovaFlow? <a href="#" onclick="toggleSignup(event)" class="hover-link">Chat with AI to start</a></p>`;
    }
  };

  function addPreSignupMessage(text, sender) {
    const msg = document.createElement('div');
    msg.className = `message ${sender}`;
    msg.style.padding = '8px 12px';
    msg.style.borderRadius = '8px';
    msg.style.maxWidth = '85%';
    msg.style.fontSize = '14px';
    msg.style.marginBottom = '8px';
    msg.style.color = '#fff';
    msg.style.fontFamily = 'Inter, sans-serif';
    if (sender === 'user') {
      msg.style.background = '#494bd6';
      msg.style.alignSelf = 'flex-end';
      msg.style.marginLeft = 'auto';
    } else {
      msg.style.background = 'rgba(128, 131, 255, 0.15)';
      msg.style.alignSelf = 'flex-start';
    }
    msg.innerText = text;
    const container = document.getElementById('pre-signup-messages');
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
  }

  window.submitPreSignupPrompt = function() {
    const inputEl = document.getElementById('pre-signup-input');
    const text = inputEl.value.trim();
    if (!text) return;
    
    addPreSignupMessage(text, 'user');
    inputEl.value = '';
    
    setTimeout(() => {
      if (preSignupStep === 0) {
        const lower = text.toLowerCase().trim();
        const isJustGreeting = /^(hi|hello|hey|yo|greetings|sup)[!.]*$/i.test(lower);
        
        if (isJustGreeting) {
          addPreSignupMessage(`Hello there! To get started, what should I call you?`, 'ai');
          return; // Wait for next input
        }

        let name = text;
        const nameMatch = text.match(/(?:my name is|i am|i'm|call me|this is)\s+([a-zA-Z\s]+)/i);
        if (nameMatch && nameMatch[1]) {
           name = nameMatch[1].trim();
        } else {
           // Strip any leading greeting (e.g. "Hi, Alex" -> "Alex")
           name = text.replace(/^(hi|hello|hey|yo|greetings)[,\s]+/i, '').trim();
        }
        
        if (name.length < 2) {
           addPreSignupMessage(`Please provide a valid name so I can personalize your workspace.`, 'ai');
           return;
        }
        
        // Capitalize first letter
        name = name.charAt(0).toUpperCase() + name.slice(1);
        userData.name = name;
        addPreSignupMessage(`Nice to meet you, ${userData.name}. What is your primary occupation?`, 'ai');
        preSignupStep++;
      } else if (preSignupStep === 1) {
        const lower = text.toLowerCase().trim();
        if (lower.length < 2 || /^(i don't know|not sure|nothing)$/i.test(lower)) {
          addPreSignupMessage("That's okay! We can just call you a 'Workspace Architect' for now. Why do you need NovaFlow? (e.g. Boost Productivity, Manage Focus/ADHD, Work-Life Balance)", 'ai');
          userData.occupation = 'Workspace Architect';
          preSignupStep++;
          return;
        }

        let occ = text;
        const occMatch = text.match(/(?:i am an|i am a|i'm an|i'm a|i work as an|i work as a)\s+([a-zA-Z\s]+)/i);
        if (occMatch && occMatch[1]) {
           occ = occMatch[1].trim();
        }
        
        userData.occupation = occ.charAt(0).toUpperCase() + occ.slice(1);
        addPreSignupMessage("Got it. Why do you need NovaFlow? (e.g. Boost Productivity, Manage Focus/ADHD, Work-Life Balance)", 'ai');
        preSignupStep++;
      } else if (preSignupStep === 2) {
        if (text.toLowerCase() === 'nothing') {
          userData.motivation = 'productivity';
          addPreSignupMessage("Thank you for downloading the app! We appreciate you giving us a try. I highly encourage you to see reviews from our community below to see what our users say about NovaFlow.", 'ai');
          
          const revs = document.getElementById('auth-reviews-section');
          if (revs) revs.style.display = 'block';
          
          preSignupStep++;
          setTimeout(() => {
            addPreSignupMessage("Now, how should I structure your days? (e.g. Deep Work Focus, Calm Routine Flow, Milestone Crusher)", 'ai');
          }, 3500);
        } else {
          userData.motivation = text.toLowerCase().includes('balance') ? 'balance' : (text.toLowerCase().includes('focus') ? 'adhd' : 'productivity');
          addPreSignupMessage("Perfect. How should I structure your days? (e.g. Deep Work Focus, Calm Routine Flow, Milestone Crusher)", 'ai');
          preSignupStep++;
        }
      } else if (preSignupStep === 3) {
        userData.style = text.toLowerCase().includes('routine') ? 'routine' : (text.toLowerCase().includes('milestone') ? 'milestone' : 'deep_work');
        addPreSignupMessage("All set! I have customized your architecture. Please create your account credentials to launch your workspace.", 'ai');
        
        setTimeout(() => {
          document.getElementById('pre-signup-chat').style.display = 'none';
          document.getElementById('auth-form').style.display = 'flex';
          
          // Display signup-only fields
          document.getElementById('signup-extra-fields').style.display = 'flex';
          document.getElementById('auth-confirm-password').setAttribute('required', 'required');
          
          const titleEl = document.getElementById('auth-title');
          const subtitleEl = document.getElementById('auth-subtitle');
          if (titleEl) titleEl.innerText = "Create Account";
          if (subtitleEl) subtitleEl.innerText = "Enter credentials to complete setup";

          const btn = document.querySelector('.auth-panel button');
          if (btn) btn.innerText = 'Create Account';
          
          document.getElementById('auth-form').onsubmit = function(e) {
            e.preventDefault();
            
            const password = document.getElementById('auth-password').value;
            const confirmPassword = document.getElementById('auth-confirm-password').value;
            const gender = document.getElementById('auth-gender').value;
            const errorMsgEl = document.getElementById('signup-error-msg');
            
            if (password !== confirmPassword) {
              errorMsgEl.innerText = "Verification failed: Passwords do not match.";
              errorMsgEl.style.display = 'block';
              
              // Automatically reveal passwords for user preview / correction
              document.querySelectorAll('.password-field-container input').forEach(inp => {
                inp.type = 'text';
                const eye = inp.nextElementSibling;
                if (eye) eye.innerText = 'visibility_off';
              });
              return;
            }
            
            if (!gender) {
              errorMsgEl.innerText = "Please select your gender.";
              errorMsgEl.style.display = 'block';
              return;
            }
            
            errorMsgEl.style.display = 'none';
            userData.gender = gender;
            
            localStorage.setItem('novaflow_auth', 'true');
            localStorage.setItem('novaflow_onboarded', 'true');
            localStorage.setItem('novaflow_user_data', JSON.stringify(userData));
            
            authScreen.style.opacity = '0';
            setTimeout(() => {
              authScreen.style.display = 'none';
              appShell.style.display = 'flex';
              switchScreen('home');
            }, 300);
          };
        }, 3000);
      }
    }, 800);
  };
  
  

  // 1. Onboarding Choice Setup
  window.nextStep = function(stepNum) {
    document.querySelectorAll('.onboarding-container').forEach(el => {
      el.classList.add('hidden');
    });
    const nextEl = document.getElementById(`onboarding-step-${stepNum}`);
    if (nextEl) {
      nextEl.classList.remove('hidden');
    }
  };

  window.selectMotivation = function(motivation, element) {
    userData.motivation = motivation;
    const parent = element.closest('.style-cards');
    parent.querySelectorAll('.style-card').forEach(card => card.classList.remove('selected'));
    element.classList.add('selected');
  };

  window.selectOnboardingStyle = function(style, element) {
    userData.style = style;
    const parent = element.closest('.style-cards');
    parent.querySelectorAll('.style-card').forEach(card => card.classList.remove('selected'));
    element.classList.add('selected');
  };

  window.completeOnboarding = async function() {
    const nameInput = document.getElementById('user-name').value.trim();
    const occInput = document.getElementById('user-occupation').value.trim();
    if (nameInput) userData.name = nameInput;
    if (occInput) userData.occupation = occInput;

    try {
        await fetch('https://novaflow-app-1r4f.onrender.com/api/onboarding', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        
        // Save state locally as fallback
        localStorage.setItem('novaflow_onboarded', 'true');
        localStorage.setItem('novaflow_user_data', JSON.stringify(userData));
    } catch (e) {
        console.error("Failed to sync onboarding to backend:", e);
        // Fallback to local storage if backend is not running yet
        localStorage.setItem('novaflow_onboarded', 'true');
        localStorage.setItem('novaflow_user_data', JSON.stringify(userData));
    }

    // Update AI Greeting
    const aiMessage = document.querySelector('.message.ai');
    if (aiMessage) {
      aiMessage.innerHTML = `Hello ${userData.name}. I've configured NovaFlow matching your Onboarding preferences. Try testing these commands:<br><br>• <i>"Schedule meeting tomorrow at 9 AM"</i><br>• <i>"Log my reading habit"</i><br>• <i>"Optimize focus schedule"</i>`;
    }

    onboardingOverlay.style.opacity = 0;
    setTimeout(() => {
      onboardingOverlay.style.display = 'none';
      appShell.style.display = 'grid';
      // Load home screen first
      switchScreen('home', document.querySelector('[data-screen="home"]'));
    }, 500);
  };

  // Spec viewer removed per user request

  

  async function switchScreen(screenName, element) {
    if (element) {
      document.querySelectorAll('.chip-btn').forEach(btn => btn.classList.remove('active'));
      element.classList.add('active');
    }
    
    try {
      const response = await fetch(screenPaths[screenName]);
      if (!response.ok) throw new Error('Failed to load screen');
      let html = await response.text();
      
      const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
      if (bodyMatch) {
        html = bodyMatch[1];
      }
      
      phoneContainer.innerHTML = html;
      phoneContainer.scrollTop = 0; // Reset scroll position on tab change
      
      // Execute inline scripts
      phoneContainer.querySelectorAll('script').forEach(oldScript => {
        const newScript = document.createElement('script');
        Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
        newScript.appendChild(document.createTextNode(oldScript.innerHTML));
        oldScript.parentNode.replaceChild(newScript, oldScript);
      });

      // Bind toggleAdminConsole to the psychology button in header
      const psyBtn = phoneContainer.querySelector('header button, header span.material-symbols-outlined');
      console.log('toggleAdminConsole binding check:', { psyBtn });
      if (psyBtn) {
        const btn = psyBtn.tagName === 'BUTTON' ? psyBtn : psyBtn.closest('button');
        console.log('toggleAdminConsole button check:', { btn });
        if (btn) {
          btn.addEventListener('click', (e) => {
            console.log('Brain button clicked!');
            e.preventDefault();
            e.stopPropagation();
            window.toggleAdminConsole();
          });
        }
      }
      
      // Bind profile modal toggler to the avatar image in header
      const avatar = phoneContainer.querySelector('header img');
      if (avatar) {
        avatar.style.cursor = 'pointer';
        avatar.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleProfileModal(avatar);
        });
      }
      
      attachInnerNavigation();
      updateBottomNavActiveState(screenName);
      applyOnboardingPreferences(phoneContainer);
      
      if (screenName === 'home') {
        populateDashboardStats();
      }
    } catch (err) {
      console.warn('Routing error, falling back to empty state. Please run via local http server.', err);
      phoneContainer.innerHTML = `<div style="padding: 20px; color: white; text-align: center; font-family: sans-serif;"><h3>Cannot Load Route</h3><p style="color: #ff6b6b; font-size: 13px; font-weight: bold; margin-bottom: 10px;">${err.name}: ${err.message}</p><pre style="text-align: left; font-size: 11px; color: #a0aec0; background: rgba(0,0,0,0.3); padding: 10px; border-radius: 8px; overflow: auto; max-height: 200px; white-space: pre-wrap;">${err.stack || ''}</pre><p style="font-size: 12px; margin-top: 10px; color: #908fa0;">Ensure you are running the app through a local server (e.g. npx http-server) to avoid CORS issues.</p></div>`;
    }
  }

  window.switchScreen = switchScreen;

  window.handleLogout = function() {
    localStorage.removeItem('novaflow_auth');
    localStorage.removeItem('novaflow_onboarded');
    location.reload();
  };

  function toggleProfileModal(avatarEl) {
    let modal = phoneContainer.querySelector('#profile-modal');
    if (modal) {
      modal.remove();
      return;
    }
    
    const avatarSrc = avatarEl.getAttribute('src');
    modal = document.createElement('div');
    modal.id = 'profile-modal';
    modal.style.position = 'absolute';
    modal.style.top = '70px';
    modal.style.left = '16px';
    modal.style.right = '16px';
    modal.style.background = 'rgba(15, 23, 42, 0.95)';
    modal.style.backdropFilter = 'blur(20px)';
    modal.style.border = '1px solid rgba(255,255,255,0.1)';
    modal.style.borderRadius = '20px';
    modal.style.padding = '20px';
    modal.style.zIndex = '100';
    modal.style.boxShadow = '0 10px 30px rgba(0,0,0,0.6), 0 0 15px rgba(128,131,255,0.1)';
    modal.style.color = 'white';
    modal.style.fontFamily = 'Inter, sans-serif';
    modal.style.display = 'flex';
    modal.style.flexDirection = 'column';
    modal.style.gap = '14px';
    modal.style.transition = 'all 0.3s ease';
    
    modal.innerHTML = `
      <div style="display: flex; align-items: center; gap: 16px;">
        <img src="${avatarSrc}" style="width: 52px; height: 52px; border: 2px solid #8083ff; border-radius: 50%; object-fit: cover;">
        <div>
          <h4 style="margin: 0; font-size: 17px; font-weight: 700; background: linear-gradient(135deg, #fff, #c0c1ff); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">${userData.name}</h4>
          <p style="margin: 0; font-size: 13px; color: #908fa0; font-weight: 500;">${userData.occupation || 'Workspace Architect'}</p>
        </div>
      </div>
      <div style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 14px; display: flex; flex-direction: column; gap: 8px;">
        <div style="font-size: 13px; color: #908fa0; display: flex; justify-content: space-between;">
          <span>Motivation:</span>
          <span style="color: #fff; font-weight: 600; text-transform: capitalize;">${userData.motivation}</span>
        </div>
        <div style="font-size: 13px; color: #908fa0; display: flex; justify-content: space-between;">
          <span>Work Style:</span>
          <span style="color: #fff; font-weight: 600; text-transform: capitalize;">${userData.style.replace('_', ' ')}</span>
        </div>
      </div>
      <button onclick="handleLogout()" style="margin-top: 8px; width: 100%; background: linear-gradient(135deg, rgba(239, 68, 68, 0.2), rgba(239, 68, 68, 0.1)); border: 1px solid rgba(239, 68, 68, 0.4); color: #ff6b6b; border-radius: 12px; padding: 10px; font-size: 14px; font-weight: 700; cursor: pointer; transition: all 0.2s ease;">
        Log Out
      </button>
    `;
    
    phoneContainer.appendChild(modal);
    
    // Close modal when clicking outside
    setTimeout(() => {
      document.addEventListener('click', function closeO(e) {
        if (!modal.contains(e.target) && e.target !== avatarEl) {
          modal.remove();
          document.removeEventListener('click', closeO);
        }
      });
    }, 10);
  }

  window.toggleAdminConsole = function() {
    const controlPanel = document.querySelector('.control-panel');
    if (!controlPanel) return;
    
    const isHidden = controlPanel.style.display === 'none' || controlPanel.style.display === '';
    if (isHidden) {
      controlPanel.style.display = 'block';
      appShell.style.display = 'grid';
      appShell.style.gridTemplateColumns = '360px 420px';
      appShell.style.gap = '24px';
    } else {
      controlPanel.style.display = 'none';
      appShell.style.display = 'flex';
      appShell.style.gridTemplateColumns = '';
      appShell.style.gap = '';
    }
  };

  function populateDashboardStats() {
    const focusVal = document.getElementById('focus-score-val');
    const goalsText = document.getElementById('daily-goals-text');
    const habitsText = document.getElementById('active-habits-text');
    
    if (focusVal) focusVal.innerText = userData.style === 'deep_work' ? '92' : '85';
    if (goalsText) goalsText.innerText = userData.motivation === 'productivity' ? '88%' : '75%';
    if (habitsText) habitsText.innerText = userData.style === 'routine' ? '60%' : '32%';
  }

  function updateBottomNavActiveState(screenName) {
    const navLinks = phoneContainer.querySelectorAll('nav a');
    navLinks.forEach(link => {
      const text = link.innerText.trim().toLowerCase();
      
      // Reset to inactive state
      link.className = "flex flex-col items-center justify-center text-on-surface-variant opacity-70 hover:text-primary transition-all";
      const icon = link.querySelector('.material-symbols-outlined');
      if (icon) icon.classList.remove('active-icon');

      // Check if it matches the current screen
      let isMatch = false;
      if (screenName === 'home' && text.includes('home')) isMatch = true;
      if (screenName === 'goals' && text.includes('goal')) isMatch = true;
      if (screenName === 'calendar' && text.includes('calendar')) isMatch = true;
      if (screenName === 'habits' && (text.includes('habit') || text.includes('analytic'))) isMatch = true;
      if (screenName === 'profile' && text.includes('profile')) isMatch = true;

      if (isMatch) {
        link.className = "flex flex-col items-center justify-center bg-primary-container/80 text-on-primary-container rounded-full px-4 py-1 active:scale-90 transition-all duration-300 ease-out";
        if (icon) {
           icon.classList.add('active-icon');
           icon.style.fontVariationSettings = "'FILL' 1";
        }
      } else {
        if (icon) icon.style.fontVariationSettings = "'FILL' 0";
      }
    });
  }

  function attachInnerNavigation() {
    phoneContainer.querySelectorAll('nav a, nav button').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        const text = link.innerText.trim().toLowerCase();
        let targetScreen;
        if (text.includes('home')) targetScreen = 'home';
        else if (text.includes('goal')) targetScreen = 'goals';
        else if (text.includes('calendar')) targetScreen = 'calendar';
        else if (text.includes('habit')) targetScreen = 'habits';
        else if (text.includes('analytic')) targetScreen = 'habits';
        else if (text.includes('profile')) targetScreen = 'profile';
        
        if (targetScreen) {
          const outerBtn = document.querySelector(`[data-screen="${targetScreen}"]`);
          switchScreen(targetScreen, outerBtn);
        }
      });
    });
  }

  function applyOnboardingPreferences(container) {
    // Only target the Home Dashboard greeting
    const greetingText = container.querySelector('h2.font-display-lg');
    
    // Dynamic Date Injection
    const dateOptions = { weekday: 'long', month: 'short', day: 'numeric' };
    const todayStr = new Date().toLocaleDateString('en-US', dateOptions);
    
    // In Dashboard
    const dateElement = container.querySelector('p.text-on-surface-variant.font-body-sm');
    if (dateElement && dateElement.innerText.includes('Tuesday')) {
       dateElement.innerText = todayStr;
    }
    
    if (greetingText) {
        if (userData.style === 'routine') {
          greetingText.innerText = `Good Morning, ${userData.name}. Ready for your flow?`;
          const widget = container.querySelector('.ai-glow');
          if (widget) {
            widget.style.borderLeft = '4px solid hsl(142, 69%, 58%)'; // Soft Emerald Accent
          }
        } else if (userData.style === 'milestone') {
          greetingText.innerText = `Focus on Milestones, ${userData.name}`;
        } else {
          greetingText.innerText = `Welcome back, ${userData.name}. Deep Work mode active.`;
        }
    }
  }

  // 5. Simulated AI Chat engine
  window.submitPrompt = function() {
    const text = chatInput.value.trim();
    if (!text) return;
    
    // User message
    addMessage(text, 'user');
    chatInput.value = '';
    
    // Parse simulated response
    setTimeout(() => {
      processAiCommand(text.toLowerCase());
    }, 1000);
  };

  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') submitPrompt();
  });

  function addMessage(text, sender) {
    const msg = document.createElement('div');
    msg.className = `message ${sender}`;
    msg.innerText = text;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  async function processAiCommand(input) {
    // Show thinking state
    const thinkingId = 'msg-' + Date.now();
    addMessage('<div class="flex gap-1 items-center"><div class="w-2 h-2 rounded-full bg-primary animate-pulse"></div><div class="w-2 h-2 rounded-full bg-primary animate-pulse" style="animation-delay: 150ms"></div><div class="w-2 h-2 rounded-full bg-primary animate-pulse" style="animation-delay: 300ms"></div></div>', 'ai', thinkingId);
    
    try {
        const res = await fetch('https://novaflow-app-1r4f.onrender.com/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: input })
        });
        const data = await res.json();
        
        // Remove thinking message
        const thinkingEl = document.getElementById(thinkingId);
        if (thinkingEl) thinkingEl.remove();
        
        if (data.success) {
            addMessage(data.reply, 'ai');
            
            if (data.action) {
                const btn = document.querySelector(`[data-screen="${data.action}"]`);
                if (btn) switchScreen(data.action, btn);
                
                setTimeout(() => {
                    if (data.action === 'calendar') pulsateCalendarOptimization();
                    else if (data.action === 'goals') highlightRustGoal();
                    else if (data.action === 'habits') incrementXP();
                }, 500);
                
                // Refresh notifications globally
                if (typeof window.fetchNotifications === 'function') {
                    window.fetchNotifications();
                }
            }
        }
    } catch (err) {
        console.error('Chat API failed:', err);
        const thinkingEl = document.getElementById(thinkingId);
        if (thinkingEl) thinkingEl.remove();
        addMessage('Sorry, my intelligence core is offline. Please try again later.', 'ai');
    }
  }

  // Action helpers to modify DOM state dynamically
  function injectCalendarEvent() {
    try {
      const timeline = phoneContainer.querySelector('section.mt-8');
      if (!timeline) return;

      // Add temporary card for the added event
      const eventCard = document.createElement('div');
      eventCard.className = 'absolute top-[3px] left-[74px] right-[20px] h-16 glass-panel rounded-lg p-3 border-l-4 border-l-tertiary flex flex-col justify-center ai-glow';
      eventCard.style.backgroundColor = 'rgba(76, 215, 246, 0.15)';
      eventCard.innerHTML = `
        <h4 class="font-title-md text-body-sm font-bold text-on-surface">Strategic Collaboration (AI Added)</h4>
        <span class="font-label-mono text-[10px] text-on-surface-variant">08:00 - 08:45 • Engineering Sync</span>
      `;
      timeline.appendChild(eventCard);
    } catch(e) {
      console.error(e);
    }
  }

  function highlightRustGoal() {
    try {
      const rustCard = phoneContainer.querySelectorAll('.glass-card')[3];
      if (rustCard) {
        rustCard.style.boxShadow = '0 0 25px rgba(192, 193, 255, 0.4)';
        rustCard.style.borderColor = '#c0c1ff';
        rustCard.scrollIntoView({ behavior: 'smooth' });
      }
    } catch(e) {
      console.error(e);
    }
  }

  function incrementXP() {
    try {
      const xpBar = phoneContainer.querySelector('.bg-gradient-to-r');
      const xpText = phoneContainer.querySelector('.font-label-mono');
      if (xpBar) xpBar.style.width = '82%';
      if (xpText) xpText.innerText = '2,465 / 3,000 XP (+15 XP)';
    } catch(e) {
      console.error(e);
    }
  }

  function pulsateCalendarOptimization() {
    try {
      const alertBanner = phoneContainer.querySelector('.ai-glow');
      if (alertBanner) {
        alertBanner.scrollIntoView({ behavior: 'smooth' });
        alertBanner.style.animation = 'pulse-glow 1s 5 alternate ease-in-out';
      }
    } catch(e) {
      console.error(e);
    }
  }
});

// GLOBAL NOTIFICATION FUNCTIONS
window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    const colorClass = type === 'success' ? 'border-primary text-primary' : 'border-error text-error';
    const bgClass = 'bg-surface-container-high/90 backdrop-blur-md';
    const icon = type === 'success' ? 'check_circle' : 'info';
    
    toast.className = `p-3 rounded-xl border-l-4 ${colorClass} ${bgClass} shadow-lg flex items-center gap-3 transform transition-all duration-300 translate-y-[-100%] opacity-0`;
    toast.innerHTML = `
        <span class="material-symbols-outlined">${icon}</span>
        <p class="font-title-md text-sm text-on-surface flex-1">${message}</p>
    `;
    
    container.appendChild(toast);
    
    // Pop in
    requestAnimationFrame(() => {
        toast.classList.remove('translate-y-[-100%]', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');
    });
    
    // Pop out after 3 seconds
    setTimeout(() => {
        toast.classList.remove('translate-y-0', 'opacity-100');
        toast.classList.add('translate-y-[-100%]', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};

window.openNotifications = function() {
    const panel = document.getElementById('notification-panel');
    if (panel) {
        panel.style.right = '0';
        window.fetchNotifications();
    }
};

window.closeNotifications = function() {
    const panel = document.getElementById('notification-panel');
    if (panel) {
        panel.style.right = '-100%';
    }
};

window.fetchNotifications = async function() {
    try {
        const res = await fetch('https://novaflow-app-1r4f.onrender.com/api/notifications');
        const data = await res.json();
        const list = document.getElementById('notification-list');
        if (list && data.success) {
            list.innerHTML = '';
            if (data.notifications.length === 0) {
                list.innerHTML = '<p style="color: #908fa0; text-align: center; font-size: 13px; margin-top: 20px;">No new notifications</p>';
                return;
            }
            
            data.notifications.forEach(n => {
                const isUnread = n.is_read === 0;
                const dot = isUnread ? '<div style="width: 8px; height: 8px; background: #c0c1ff; border-radius: 50%; flex-shrink: 0;"></div>' : '';
                const item = document.createElement('div');
                item.style.cssText = 'padding: 12px; background: rgba(255,255,255,0.03); border-radius: 8px; display: flex; align-items: start; gap: 12px; border-left: 2px solid ' + (isUnread ? '#c0c1ff' : 'transparent');
                item.innerHTML = `
                    <div style="flex: 1;">
                        <p style="color: #fff; font-size: 13px; font-weight: 500;">${n.message}</p>
                        <span style="color: #908fa0; font-size: 10px; font-family: 'JetBrains Mono', monospace;">${new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • ${n.type}</span>
                    </div>
                    ${dot}
                `;
                list.appendChild(item);
            });
            
            // Update bell icon dot if any unread
            const hasUnread = data.notifications.some(n => n.is_read === 0);
            updateBellDot(hasUnread);
        }
    } catch (e) {
        console.error('Failed to fetch notifications', e);
    }
};

window.markAllNotificationsRead = async function() {
    try {
        await fetch('https://novaflow-app-1r4f.onrender.com/api/notifications/read', { method: 'POST' });
        window.fetchNotifications();
        updateBellDot(false);
    } catch (e) {
        console.error('Failed to mark read', e);
    }
};

window.updateBellDot = function(hasUnread) {
    const dots = document.querySelectorAll('.notification-dot');
    dots.forEach(dot => {
        dot.style.display = hasUnread ? 'block' : 'none';
    });
};

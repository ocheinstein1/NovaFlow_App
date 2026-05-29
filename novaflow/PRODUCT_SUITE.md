# NovaFlow Product Suite & Monetization Specs

NovaFlow is positioned as the **"AI Operating System for Modern Productivity."** It merges tasks, goals, habits, and calendars into a single intelligence vector, moving users from passive checklists to active, AI-guided execution.

---

## 1. Brand & Core Value Proposition

NovaFlow targets high-performance knowledge workers, developers, creatives, and fast-paced teams who are suffering from "tool fatigue" (bouncing between Todoist, Google Calendar, Notion, and habit apps). 

### Competitor Landscape & Positioning

| Feature / App | Notion | Todoist | Motion | **NovaFlow** |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Focus** | Document storage | Task checklists | AI scheduling | **AI Daily Operating System** |
| **Calendar Sync** | Manual/Suboptimal | Simple | Direct | **Bi-directional AI Optimized** |
| **Habit Tracking** | Static templates | None | None | **Gamified streaks + Heatmaps** |
| **Coaching Insights**| None | Basic karma | Simple time stats | **Energy peak coaching + Burnout alarm** |
| **Offline-first** | Poor | Good | Poor | **Outstanding (Local database focus)** |

---

## 2. Monetization Matrix

NovaFlow utilizes a freemium model with clear tier values focused on computing costs (LLM APIs) and advanced team sync configurations.

```mermaid
graph TD
    Free[Free Tier: Base Planner] --> Pro[Pro AI Tier: $12/month]
    Pro --> Team[Team Collab: $20/user/month]
    
    style Free fill:#111c2d,stroke:#908fa0
    style Pro fill:#152031,stroke:#8083ff,stroke-width:2px
    style Team fill:#040e1f,stroke:#4cd7f6,stroke-width:2px
```

### Feature Breakdown

### 1. Free Tier (The Core OS)
*   **Price:** $0/mo
*   **Features:**
    *   Offline task list & basic calendar logging.
    *   3 habits tracking with streaks.
    *   Manual goal setting (no action plans).
    *   Local device storage with manual synchronization.

### 2. Pro AI Tier (Individual Performance)
*   **Price:** $12/mo (billed monthly) or $96/yr (billed annually)
*   **Features:**
    *   **Everything in Free**, plus:
    *   Full Google Calendar & Outlook bi-directional synchronization.
    *   Unlimited habits with consistency heatmaps.
    *   AI-generated SMART Goal milestone roadmaps.
    *   Natural language task creation and Whisper voice transcripts.
    *   Smart rescheduling engine (resolves timeline conflicts).
    *   Weekly focus analysis & Energy-peak coach insights.
    *   Escalating notifications (FCM -> Voice/SMS alerts for high-priority tasks).

### 3. Team Collaboration Suite (Collective Flow)
*   **Price:** $20/user/mo (billed monthly)
*   **Features:**
    *   **Everything in Pro**, plus:
    *   Shared team calendar boards with AI scheduler matching.
    *   Automatic team meeting booking based on overlapping energy peaks.
    *   Project milestone tracking linked to individual goals.
    *   Team focus score analytics (anonymized burnout metrics).
    *   Custom API endpoints and Slack/Linear integrations.

---

## 3. Core User Journeys

### A. Cinematic Onboarding Flow
1.  **Welcome Animation:** A fluid gradient intro showing the NovaFlow icon with ambient floating blurs.
2.  **Productivity Style Selection:** Interactive selection:
    *   *Deep Work Crusher:* Long focus blocks, few meetings.
    *   *Calm Operator:* Fluid routine scheduling, regular breaks.
    *   *Milestone Master:* Focus on long-term goals and checklists.
3.  **AI Assistant Calibration:** Quick prompt input (e.g. "Tell me your biggest struggle with focus"). The AI assistant responds with a personalized greeting.
4.  **Calendar Integration:** Connects Google Calendar or Microsoft accounts.
5.  **Home Dashboard Reveal:** The dashboard loads, dynamically applying styling constraints matching the user's selected style.

### B. Daily Active Flow
1.  **Morning Check-in:** User opens the app.
    *   Shows Focus Score + AI Daily Highlight.
    *   Provides today's calendar, preloaded with optimized slots.
2.  **Execution & Logging:**
    *   Toggles habits (gaining XP and leveling up).
    *   Adds tasks via natural language typing.
    *   Completes milestones (updating the goal progress ring).
3.  **Evening Recap:**
    *   Summarizes XP earned today.
    *   Offers a micro-insight from the coach.
    *   Prep-fills tomorrow's scheduling parameters.

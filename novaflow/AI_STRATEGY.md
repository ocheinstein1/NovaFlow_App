# NovaFlow AI Strategy & Integration Spec

NovaFlow functions as a cognitive productivity assistant. Instead of simple inputs, it relies on Large Language Models (LLMs) like OpenAI GPT-4o or Claude 3.5 Sonnet to parse natural language, design goal roadmaps, and dynamically adjust schedules.

---

## 1. Natural Language Task Processing (NLP Pipeline)

When a user typed a prompt or speaks (transcribed via Whisper API), the request is passed through our semantic extractor:

```text
User Input: "Add team sync tomorrow at 10 AM, label it as engineering and block 45 minutes."
     │
     ▼
[Whisper API / Voice] (Optional audio preprocessing)
     │
     ▼
[OpenAI API Client] (System instructions & JSON format parsing)
     │
     ▼
Structured JSON:
{
  "action": "CREATE_APPOINTMENT",
  "entities": {
    "title": "Team Sync",
    "startTime": "2026-05-26T10:00:00Z",
    "endTime": "2026-05-26T10:45:00Z",
    "category": "engineering",
    "isAiOptimized": true
  }
}
     │
     ▼
[Isar Local Database] (Offline write + Sync Queue trigger)
```

### LLM Prompt for Entity Extraction

Below is the production system prompt used to parse user requests:

```text
You are NovaFlow's core scheduling parser. Convert natural language statements into strict JSON structures.
Current date/time context: {{current_time}} (timezone: UTC{{timezone}})
Available categories: ['deep_work', 'routine', 'meeting', 'fitness', 'personal']

Task: Analyze the user input, compute relative dates (e.g. "tomorrow", "next Wednesday"), and map them to ISO-8601 strings. Output ONLY a valid JSON object.

User Input: "{{user_input}}"

Expected Output JSON Schema:
{
  "action": "CREATE_APPOINTMENT" | "CREATE_GOAL" | "CREATE_REMINDER" | "QUERY_ANALYTICS" | "UNKNOWN",
  "data": {
    "title": "String (required)",
    "description": "String (optional)",
    "startTime": "ISO-8601 string (optional)",
    "endTime": "ISO-8601 string (optional)",
    "category": "String matching available categories (optional)",
    "priority": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" (optional),
    "milestones": ["String", "String"] (only if action is CREATE_GOAL)
  }
}
```

---

## 2. Dynamic Schedule Optimization & Time-Blocking

NovaFlow schedules tasks around the user's biological energy peaks. The optimization algorithm is triggered:
1.  When a scheduling conflict is detected (two events overlap).
2.  When the user's Focus Score drops below 40 (triggering a burnout recovery shift).
3.  When the user taps "Optimize Schedule" on the dashboard.

### Rescheduling Rules (Heuristics)
1.  **Protect Deep Work:** Deep Work blocks require 90-120 continuous minutes. They cannot be fragmented. If a meeting is scheduled inside a deep work window, the deep work block is shifted to the user's next peak energy hour (typically morning or early afternoon, matching their selected style).
2.  **Buffer Allocation:** Insert a mandatory 10-15 minute gap between meetings.
3.  **Conflict Resolution Weighting:**
    *   *Fixed Meetings (e.g., Client sync)*: Weight = 1.0 (Never move)
    *   *Ad-hoc tasks*: Weight = 0.5 (Can be shifted up to 3 hours)
    *   *Habits / Routines*: Weight = 0.2 (Can be shifted to any open slot in the day, or deferred)

---

## 3. Personalized AI Productivity Coaching

NovaFlow runs weekly batch analytics on the user's habit completions, focus scores, and sleep data (if integrated) to generate personalized coaching tips.

### System Prompt for Insight Generator
```text
System Context:
You are NovaFlow Coach, an elite performance psychologist and time architect. You analyze productivity streams to provide single, actionable recommendations. Be concise, direct, and encouraging. Avoid generic advice like "work harder." Focus on habits, energy cycles, and alignment.

Input Data:
- Weekly Completed Habits: 14/21 (66% completion rate)
- Focus Peaks: 9:00 AM - 11:30 AM
- Missed Habits: "Meditation" (missed 4 times, scheduled at 9:00 PM)
- Active Goals: "Master UI Design" (68% complete, deadline in 14 days)

Generate:
1. One Focus Insight based on energy peaks.
2. One Habit Adjustment to improve consistency.
3. One Goal Prediction.
```

*Example Output Generated:*
> **Focus Insight:** Your focus peak is in the morning, yet you have no deep work blocks scheduled before noon. Let's move "Master UI Design" work to 9:30 AM.
> **Habit Nudge:** You missed "Meditation" at 9:00 PM because of fatigue. Let's stack it immediately after your morning coffee at 8:00 AM.
> **Goal Prediction:** At your current rate, you will complete "Master UI Design" in 9 days, beating your deadline by 5 days. Keep pushing!

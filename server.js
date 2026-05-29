require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { getDb, initDb } = require('./db');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
// Root route → serve the main app (MUST be before static middleware)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'novaflow', 'index.html'));
});

// Serve novaflow folder as static (for index.css, index.js, screens)
app.use(express.static(path.join(__dirname, 'novaflow')));

// Serve root folder as static (for screen subfolders like home_dashboard, etc.)
app.use(express.static(path.join(__dirname)));

// POST /api/onboarding
app.post('/api/onboarding', async (req, res) => {
    try {
        const { name, occupation, motivation_strategy, workflow_style } = req.body;
        const db = await getDb();
        
        const user = await db.get('SELECT id FROM users WHERE id = 1');
        
        if (user) {
            await db.run(
                `UPDATE users SET name = ?, occupation = ?, motivation_strategy = ?, workflow_style = ? WHERE id = 1`,
                [name, occupation, motivation_strategy, workflow_style]
            );
        } else {
            await db.run(
                `INSERT INTO users (id, name, occupation, motivation_strategy, workflow_style, theme) VALUES (1, ?, ?, ?, ?, 'dark')`,
                [name, occupation, motivation_strategy, workflow_style]
            );
        }
        
        res.json({ success: true, message: 'Onboarding completed' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/user
app.get('/api/user', async (req, res) => {
    try {
        const db = await getDb();
        const user = await db.get('SELECT * FROM users WHERE id = 1');
        if (!user) {
            return res.json(null);
        }
        res.json(user);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// PUT /api/user/settings
app.put('/api/user/settings', async (req, res) => {
    try {
        const { theme } = req.body;
        const db = await getDb();
        await db.run('UPDATE users SET theme = ? WHERE id = 1', [theme]);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/pomodoro
app.post('/api/pomodoro', async (req, res) => {
    try {
        const { duration_minutes } = req.body;
        const db = await getDb();
        
        await db.run(
            `INSERT INTO pomodoro_sessions (user_id, duration_minutes, completed_at) VALUES (1, ?, NOW())`,
            [duration_minutes]
        );
        
        const points = Math.floor(duration_minutes / 25) * 5;
        if (points > 0) {
            await db.run(`UPDATE users SET focus_score = focus_score + ? WHERE id = 1`, [points]);
            await db.run(`INSERT INTO notifications (user_id, message, type) VALUES (1, ?, 'pomodoro')`, [`Deep work session completed! +${points} XP`]);
        }
        
        const user = await db.get('SELECT focus_score FROM users WHERE id = 1');
        res.json({ success: true, new_focus_score: user ? user.focus_score : 0 });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/pomodoro/stats
app.get('/api/pomodoro/stats', async (req, res) => {
    try {
        const db = await getDb();
        const stats = await db.get('SELECT SUM(duration_minutes) as total_minutes, COUNT(id) as total_sessions FROM pomodoro_sessions WHERE user_id = 1');
        res.json({ success: true, stats: stats || { total_minutes: 0, total_sessions: 0 } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/calendar
app.get('/api/calendar', async (req, res) => {
    try {
        const schedule = [
            { id: 1, title: "Daily Standup", time_range: "09:00 - 09:45", type: "meeting", description: "Engineering Team", start_hour: 9, duration_mins: 45 },
            { id: 2, title: "Deep Work: Project Architecture", time_range: "10:00 - 12:00", type: "deep_work", description: "Focus Session", start_hour: 10, duration_mins: 120 },
            { id: 3, title: "Code Review & PRs", time_range: "13:00 - 14:00", type: "quick_win", description: "Routine Task", start_hour: 13, duration_mins: 60 },
            { id: 4, title: "Client Sync", time_range: "14:30 - 15:30", type: "meeting", description: "External Sync", start_hour: 14.5, duration_mins: 60 }
        ];
        res.json({ success: true, schedule });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/habits
app.get('/api/habits', async (req, res) => {
    try {
        const db = await getDb();
        const habits = await db.all('SELECT * FROM habits WHERE user_id = 1');
        res.json({ success: true, habits: habits || [] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/habits/:id/check
app.post('/api/habits/:id/check', async (req, res) => {
    try {
        const db = await getDb();
        const habitId = req.params.id;
        
        await db.run('UPDATE habits SET streak = streak + 1, last_completed = NOW() WHERE id = ? AND user_id = 1', [habitId]);
        await db.run('UPDATE users SET focus_score = focus_score + 20 WHERE id = 1');
        await db.run(`INSERT INTO notifications (user_id, message, type) VALUES (1, 'Habit checked off! +20 XP', 'habit')`);
        
        const habit = await db.get('SELECT * FROM habits WHERE id = ?', [habitId]);
        const user = await db.get('SELECT focus_score FROM users WHERE id = 1');
        
        res.json({ success: true, habit, new_focus_score: user.focus_score });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/notifications
app.get('/api/notifications', async (req, res) => {
    try {
        const db = await getDb();
        const notifications = await db.all('SELECT * FROM notifications WHERE user_id = 1 ORDER BY created_at DESC LIMIT 20');
        res.json({ success: true, notifications: notifications || [] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/notifications/read
app.post('/api/notifications/read', async (req, res) => {
    try {
        const db = await getDb();
        await db.run('UPDATE notifications SET is_read = 1 WHERE user_id = 1');
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/chat
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        const db = await getDb();
        const lowerMsg = message.toLowerCase();
        
        let reply = "";
        let action = null;
        
        if (lowerMsg.includes('goal') || lowerMsg.includes('rust')) {
            reply = "Initialised 'Learn Rust Language' as a SMART goal. I've designed a 3-stage milestone path: 1. syntax basics, 2. ownership rules, 3. build a REST API. Shifting to Goals view...";
            action = 'goals';
        } else if (lowerMsg.includes('habit') || lowerMsg.includes('read') || lowerMsg.includes('log')) {
            await db.run('UPDATE users SET focus_score = focus_score + 15 WHERE id = 1');
            await db.run(`INSERT INTO notifications (user_id, message, type) VALUES (1, 'Reading habit logged via AI! +15 XP', 'habit')`);
            const user = await db.get('SELECT focus_score FROM users WHERE id = 1');
            
            reply = `Excellent! Logged 'Reading' habit. Focus score updated (+15 XP). Total XP: ${user.focus_score}. Shifting to Habits & Analytics...`;
            action = 'habits';
        } else if (lowerMsg.includes('optimize') || lowerMsg.includes('reschedule')) {
            await db.run(`INSERT INTO notifications (user_id, message, type) VALUES (1, 'AI shifted your schedule to protect focus time.', 'system')`);
            reply = "Analyzing schedule load... Shifting Afternoon blocks by 30 mins to shield your 'UI Architecture' Focus session. Shifting to Calendar...";
            action = 'calendar';
        } else {
            reply = "I am NovaFlow's scheduling intelligence. Try asking me:\n• 'Schedule a meeting tomorrow at 9 AM'\n• 'Log my reading habit'\n• 'Optimize my focus schedule'";
        }
        
        // Simulate thinking delay
        setTimeout(() => {
            res.json({ success: true, reply, action });
        }, 1500);
        
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
    try {
        await initDb();
        console.log(`✅ NovaFlow Backend running on http://localhost:${PORT}`);
    } catch (err) {
        console.error('❌ Failed to initialize database:', err.message);
    }
});

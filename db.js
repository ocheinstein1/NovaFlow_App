require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function getDb() {
    return {
        // Run a query that returns nothing (INSERT, UPDATE, DELETE)
        run: async (sql, params = []) => {
            // Convert SQLite ? placeholders to PostgreSQL $1, $2...
            let i = 0;
            const pgSql = sql.replace(/\?/g, () => `$${++i}`);
            await pool.query(pgSql, params);
        },
        // Run a query that returns a single row
        get: async (sql, params = []) => {
            let i = 0;
            const pgSql = sql.replace(/\?/g, () => `$${++i}`);
            const result = await pool.query(pgSql, params);
            return result.rows[0] || null;
        },
        // Run a query that returns multiple rows
        all: async (sql, params = []) => {
            let i = 0;
            const pgSql = sql.replace(/\?/g, () => `$${++i}`);
            const result = await pool.query(pgSql, params);
            return result.rows;
        },
        // Run raw SQL (for table creation)
        exec: async (sql) => {
            await pool.query(sql);
        }
    };
}

async function initDb() {
    const client = await pool.connect();
    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name TEXT,
                occupation TEXT,
                motivation_strategy TEXT,
                workflow_style TEXT,
                theme TEXT DEFAULT 'dark',
                focus_score INTEGER DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS habits (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                title TEXT,
                icon TEXT,
                streak INTEGER DEFAULT 0,
                last_completed TEXT
            );

            CREATE TABLE IF NOT EXISTS tasks (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                title TEXT,
                duration_minutes INTEGER,
                priority TEXT,
                status TEXT DEFAULT 'pending'
            );

            CREATE TABLE IF NOT EXISTS pomodoro_sessions (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                duration_minutes INTEGER,
                completed_at TEXT
            );

            CREATE TABLE IF NOT EXISTS notifications (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id),
                message TEXT,
                type TEXT,
                is_read INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

        // Seed default user if not exists
        const userCheck = await client.query('SELECT id FROM users WHERE id = 1');
        if (userCheck.rows.length === 0) {
            await client.query(`
                INSERT INTO users (id, name, occupation, motivation_strategy, workflow_style, theme, focus_score)
                VALUES (1, 'Alex', 'Productivity Architect', 'productivity', 'deep_work', 'dark', 92)
            `);
        }

        // Seed notifications if none
        const notifCheck = await client.query('SELECT COUNT(*) as count FROM notifications WHERE user_id = 1');
        if (parseInt(notifCheck.rows[0].count) === 0) {
            await client.query(`
                INSERT INTO notifications (user_id, message, type)
                VALUES (1, 'Welcome to NovaFlow! Your productivity journey begins now.', 'system')
            `);
        }

        // Seed habits if none
        const habitCheck = await client.query('SELECT COUNT(*) as count FROM habits WHERE user_id = 1');
        if (parseInt(habitCheck.rows[0].count) === 0) {
            await client.query(`
                INSERT INTO habits (user_id, title, icon, streak) VALUES
                (1, 'Read 20 pages', 'menu_book', 12),
                (1, 'Deep Work 2hrs', 'bolt', 5),
                (1, 'Exercise 30m', 'exercise', 28)
            `);
        }

        console.log('✅ Database initialized and seeded successfully.');
    } finally {
        client.release();
    }
}

module.exports = { getDb, initDb, pool };

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const port = 5000;

// Connect to PostgreSQL using DATABASE_URL from env
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Middlewares
app.use(cors());
app.use(bodyParser.json());

// Create users table if not exists (run once at startup)
async function createUsersTableWithRetry(retries = 10, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          username VARCHAR(100) UNIQUE NOT NULL,
          password VARCHAR(100) NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL
        )
      `);
      console.log('Users table is ready!');
      return;
    } catch (err) {
      console.error(`DB not ready yet, retrying in ${delay/1000} sec...`, err.message);
      await new Promise(res => setTimeout(res, delay));
    }
  }
  console.error('Failed to connect to DB after multiple attempts. Exiting...');
  process.exit(1);
}

// Call the function at startup
createUsersTableWithRetry();

// Fetch all users
app.get('/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, username, email FROM users');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Fetch a single user by ID
app.get('/users/:id', async (req, res) => {
  const userId = req.params.id;

  try {
    const result = await pool.query(
      'SELECT id, username, email FROM users WHERE id = $1',
      [userId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Registration endpoint
app.post('/users/register', async (req, res) => {
  const { username, password, email } = req.body;

  if (!(username && password && email)) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO users (username, password, email) VALUES ($1, $2, $3) RETURNING id',
      [username, password, email]
    );
    res.json({ message: 'User registered', userId: result.rows[0].id });
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'User already exists' });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// Update a user's info by ID
app.put('/users/:id', async (req, res) => {
  const userId = req.params.id;
  const { username, password, email } = req.body;

  // Only update fields that are provided
  const fields = [];
  const values = [];
  let idx = 1;

  if (username !== undefined) {
    fields.push(`username = $${idx++}`);
    values.push(username);
  }
  if (password !== undefined) {
    fields.push(`password = $${idx++}`);
    values.push(password);
  }
  if (email !== undefined) {
    fields.push(`email = $${idx++}`);
    values.push(email);
  }
  if (fields.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  values.push(userId);

  const query = `UPDATE users SET ${fields.join(', ')} WHERE id = $${idx} RETURNING id, username, email`;
  try {
    const result = await pool.query(query, values);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User updated', user: result.rows[0] });
  } catch (err) {
    console.error(err);
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Username or email already exists' });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete endpoint
app.delete('/users/:id/', async(req, res) => {
  const userId = req.params.id;

   try {
    const result = await pool.query('DELETE FROM users WHERE id = $1', [userId]);
    if (result.rowsCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({message: "User Deleted"});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
})

app.listen(port, () => {
  console.log(`Backend running on port ${port}`);
});


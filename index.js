const express = require('express');
const app = express();
const pool = require('./db');
const logger = require('./middleware/logger');

app.use(express.json());
app.use(logger);

app.get('/tasks', async (req, res) => {
  const result = await pool.query('SELECT * FROM tasks');
  res.json(result.rows);
});

app.get('/tasks/:id', async (req, res) => {
  const { id } = req.params;

  const result = await pool.query('SELECT * FROM tasks WHERE id=$1', [id]);

  if (result.rows.length === 0) {
    return res.status(404).json({ message: 'Task tidak ditemukan' });
  }

  res.json(result.rows[0]);
});

app.post('/tasks', async (req, res) => {
  const { title, description } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ message: 'Title tidak boleh kosong' });
  }

  const result = await pool.query(
    'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *',
    [title, description]
  );

  res.status(201).json(result.rows[0]);
});

app.put('/tasks/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description, is_completed } = req.body;

  const check = await pool.query('SELECT * FROM tasks WHERE id=$1', [id]);

  if (check.rows.length === 0) {
    return res.status(404).json({ message: 'Task tidak ditemukan' });
  }

  const result = await pool.query(
    `UPDATE tasks 
     SET title=$1, description=$2, is_completed=$3 
     WHERE id=$4 RETURNING *`,
    [title, description, is_completed, id]
  );

  res.json(result.rows[0]);
});

app.delete('/tasks/:id', async (req, res) => {
  const { id } = req.params;

  const check = await pool.query('SELECT * FROM tasks WHERE id=$1', [id]);

  if (check.rows.length === 0) {
    return res.status(404).json({ message: 'Task tidak ditemukan' });
  }

  await pool.query('DELETE FROM tasks WHERE id=$1', [id]);

  res.json({ message: 'Task berhasil dihapus' });
});

const createTasksTable = async () => {
  await pool.query(
    `CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      is_completed BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
  );
};

const PORT = 3000;

createTasksTable()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Gagal membuat tabel tasks:', err);
    process.exit(1);
  });
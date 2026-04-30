const express = require('express');
const db = require('./db');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Task Manager API (UTS)',
      version: '1.0.0',
      description: 'Dokumentasi API untuk sistem manajemen tugas UTS Web',
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
      },
    ],
  },
  apis: ['./index.js'],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

app.use(express.json());

app.use((req, res, next) => {
  const time = new Date().toISOString();
  console.log(`[${time}] - Method: ${req.method} - URL: ${req.url}`);
  next();
});

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: Mengambil semua daftar tugas
 *     responses:
 *       200:
 *         description: Daftar tugas berhasil diambil
 */
app.get('/tasks', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM tasks ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Mengambil satu tugas berdasarkan ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detail tugas berhasil diambil
 *       404:
 *         description: Tugas tidak ditemukan
 */
app.get('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM tasks WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Menambah tugas baru
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Tugas berhasil dibuat
 *       400:
 *         description: Validasi gagal (field kosong)
 */
app.post('/tasks', async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Field "title" tidak boleh kosong atau hanya berisi spasi' });
    }

    if (!description || description.trim() === '') {
      return res.status(400).json({ message: 'Field "description" tidak boleh kosong atau hanya berisi spasi' });
    }

    const result = await db.query(
      'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *',
      [title, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Mengupdate data tugas
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               is_completed:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Tugas berhasil diperbarui
 *       400:
 *         description: Validasi gagal
 *       404:
 *         description: Tugas tidak ditemukan
 */
app.put('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, is_completed } = req.body;

    const checkTask = await db.query('SELECT * FROM tasks WHERE id = $1', [id]);
    if (checkTask.rows.length === 0) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan untuk diupdate' });
    }

    if (title !== undefined && title.trim() === '') {
      return res.status(400).json({ message: 'Field "title" tidak boleh kosong' });
    }
    if (description !== undefined && description.trim() === '') {
      return res.status(400).json({ message: 'Field "description" tidak boleh kosong' });
    }
    if (is_completed !== undefined && typeof is_completed !== 'boolean') {
      return res.status(400).json({ message: 'Field "is_completed" harus bernilai true atau false' });
    }

    const result = await db.query(
      'UPDATE tasks SET title = $1, description = $2, is_completed = $3 WHERE id = $4 RETURNING *',
      [
        title !== undefined ? title : checkTask.rows[0].title, 
        description !== undefined ? description : checkTask.rows[0].description, 
        is_completed !== undefined ? is_completed : checkTask.rows[0].is_completed, 
        id
      ]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Menghapus tugas
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Tugas berhasil dihapus
 *       404:
 *         description: Tugas tidak ditemukan
 */
app.delete('/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query('DELETE FROM tasks WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan untuk dihapus' });
    }
    
    res.json({ message: 'Tugas berhasil dihapus', deletedTask: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

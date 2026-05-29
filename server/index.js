require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mysql = require('mysql2/promise')

const app = express()
app.use(cors())
app.use(express.json())

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_ROOT_PASSWORD || 'root',
  database: process.env.MYSQL_DATABASE || 'todolist'
})

// 获取列表
app.get('/api/todos', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM todos ORDER BY id DESC')
  res.json({ code: 200, data: rows })
})

// 新增
app.post('/api/todos', async (req, res) => {
  const { title } = req.body
  if (!title) return res.json({ code: 400, msg: '标题不能为空' })
  const [result] = await pool.query('INSERT INTO todos (title) VALUES (?)', [title])
  const [[row]] = await pool.query('SELECT * FROM todos WHERE id = ?', [result.insertId])
  res.json({ code: 200, data: row })
})

// 更新
app.put('/api/todos/:id', async (req, res) => {
  const { id } = req.params
  const { title, completed } = req.body
  const sets = []
  const vals = []
  if (title !== undefined) { sets.push('title = ?'); vals.push(title) }
  if (completed !== undefined) { sets.push('completed = ?'); vals.push(completed) }
  if (sets.length === 0) return res.json({ code: 400, msg: '无更新内容' })
  vals.push(id)
  await pool.query(`UPDATE todos SET ${sets.join(',')} WHERE id = ?`, vals)
  const [[row]] = await pool.query('SELECT * FROM todos WHERE id = ?', [id])
  res.json({ code: 200, data: row })
})

// 删除
app.delete('/api/todos/:id', async (req, res) => {
  await pool.query('DELETE FROM todos WHERE id = ?', [req.params.id])
  res.json({ code: 200, msg: '删除成功' })
})

app.listen(3001, () => console.log('Server running on http://localhost:3001'))

const express = require('express')
const cors = require('cors')
const mysql = require('mysql2/promise')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const app = express()
const PORT = 3000

// JWT密钥，生产环境不要硬编码
const JWT_SECRET = 'my_secret_key_123456'

// 中间件
app.use(cors())
app.use(express.json())

// MySQL连接池 数据库shop_db，表`user`
const pool = mysql.createPool({
  host: '127.0.0.1',
  port: 3306,
  user: 'root',
  password: '123456', // 修改为你自己的mysql密码
  database: 'shop_db',
  waitForConnections: true,
  connectionLimit: 10
})

// 注册接口 POST /api/register
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password) {
      return res.status(400).json({ code: 400, msg: '用户名和密码不能为空' })
    }

    const [rows] = await pool.query('SELECT * FROM `user` WHERE username = ?', [username])
    if (rows.length > 0) {
      return res.status(400).json({ code: 400, msg: '用户名已存在' })
    }

    const salt = await bcrypt.genSalt(10)
    const hashPwd = await bcrypt.hash(password, salt)

    await pool.query('INSERT INTO `user`(username,password) VALUES(?,?)', [username, hashPwd])

    res.json({ code: 200, msg: '注册成功' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: 500, msg: '服务器错误' })
  }
})

// 登录接口 POST /api/login
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body
    if (!username || !password) {
      return res.status(400).json({ code: 400, msg: '账号密码不能为空' })
    }

    const [rows] = await pool.query('SELECT * FROM `user` WHERE username = ?', [username])
    if (rows.length === 0) {
      return res.status(400).json({ code: 400, msg: '账号不存在' })
    }
    const user = rows[0]

    const isOk = await bcrypt.compare(password, user.password)
    if (!isOk) {
      return res.status(400).json({ code: 400, msg: '密码错误' })
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '2h' })

    res.json({
      code: 200,
      msg: '登录成功',
      data: {
        token,
        username: user.username,
        userId: user.id
      }
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ code: 500, msg: '服务器错误' })
  }
})

// JWT鉴权中间件
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, msg: '未登录，请携带token' })
  }
  const token = authHeader.split(' ')[1]
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = payload
    next()
  } catch (err) {
    return res.status(401).json({ code: 401, msg: 'token失效或非法，请重新登录' })
  }
}

// 需要登录的接口 GET /api/userinfo
app.get('/api/userinfo', authMiddleware, (req, res) => {
  res.json({
    code: 200,
    msg: '获取用户信息成功',
    data: {
      userId: req.user.id,
      username: req.user.username
    }
  })
})


app.listen(PORT, () => {
  console.log(`服务启动成功,http://127.0.0.1:${PORT}`)
})

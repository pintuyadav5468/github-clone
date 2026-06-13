const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../database');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

router.post('/register', (req, res) => {
  const { username, email, password, name } = req.body;
  if (!username || !email || !password) return res.status(400).json({ error: 'All fields required' });
  if (username.length < 3) return res.status(400).json({ error: 'Username must be at least 3 characters' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const existing = db.prepare('SELECT id FROM users WHERE username = ? OR email = ?').get(username, email);
  if (existing) return res.status(409).json({ error: 'Username or email already taken' });

  const password_hash = bcrypt.hashSync(password, 10);
  const avatar_url = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;

  const result = db.prepare(
    'INSERT INTO users (username, email, password_hash, name, avatar_url) VALUES (?, ?, ?, ?, ?)'
  ).run(username, email, password_hash, name || username, avatar_url);

  const user = db.prepare('SELECT id, username, email, name, avatar_url, bio, location, website, followers_count, following_count, repos_count, created_at FROM users WHERE id = ?').get(result.lastInsertRowid);
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });

  res.status(201).json({ user, token });
});

router.post('/login', (req, res) => {
  const { login, password } = req.body;
  if (!login || !password) return res.status(400).json({ error: 'Login and password required' });

  const user = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?').get(login, login);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const { password_hash, ...safeUser } = user;
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ user: safeUser, token });
});

router.get('/me', authenticate, (req, res) => {
  const { password_hash, ...safe } = req.user;
  res.json(safe);
});

module.exports = router;

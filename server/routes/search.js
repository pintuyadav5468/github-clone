const router = require('express').Router();
const { db } = require('../database');

router.get('/repos', (req, res) => {
  const q = `%${req.query.q || ''}%`;
  const lang = req.query.language;
  let query = `SELECT r.*, u.username as owner_name, u.avatar_url as owner_avatar FROM repositories r JOIN users u ON r.owner_id=u.id WHERE r.is_private=0 AND (r.name LIKE ? OR r.description LIKE ?)`;
  const params = [q, q];
  if (lang) { query += ' AND r.language=?'; params.push(lang); }
  query += ' ORDER BY r.stars_count DESC LIMIT 30';
  res.json(db.prepare(query).all(...params));
});

router.get('/users', (req, res) => {
  const q = `%${req.query.q || ''}%`;
  const users = db.prepare(`SELECT id, username, name, avatar_url, bio, followers_count, repos_count FROM users WHERE username LIKE ? OR name LIKE ? ORDER BY followers_count DESC LIMIT 20`).all(q, q);
  res.json(users);
});

router.get('/code', (req, res) => {
  const q = `%${req.query.q || ''}%`;
  const files = db.prepare(`
    SELECT f.path, f.name, SUBSTR(f.content, 1, 200) as snippet, r.name as repo_name, u.username as owner_name
    FROM repo_files f JOIN repositories r ON f.repo_id=r.id JOIN users u ON r.owner_id=u.id
    WHERE r.is_private=0 AND f.content LIKE ? LIMIT 20
  `).all(q);
  res.json(files);
});

module.exports = router;

const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { db } = require('../database');
const { authenticate, optionalAuth } = require('../middleware/auth');

const safeUser = (u) => { if (!u) return null; const { password_hash, ...s } = u; return s; };

router.get('/:username', optionalAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const isFollowing = req.user
    ? !!db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(req.user.id, user.id)
    : false;
  res.json({ ...safeUser(user), isFollowing });
});

router.get('/:username/repos', optionalAuth, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username);
  if (!owner) return res.status(404).json({ error: 'User not found' });

  const isOwner = req.user && req.user.id === owner.id;
  const repos = db.prepare(`
    SELECT r.*, u.username as owner_name, u.avatar_url as owner_avatar
    FROM repositories r JOIN users u ON r.owner_id = u.id
    WHERE r.owner_id = ? ${isOwner ? '' : 'AND r.is_private = 0'}
    ORDER BY r.updated_at DESC
  `).all(owner.id);
  res.json(repos);
});

router.get('/:username/starred', optionalAuth, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username);
  if (!owner) return res.status(404).json({ error: 'User not found' });
  const repos = db.prepare(`
    SELECT r.*, u.username as owner_name, u.avatar_url as owner_avatar
    FROM stars s
    JOIN repositories r ON s.repo_id = r.id
    JOIN users u ON r.owner_id = u.id
    WHERE s.user_id = ? AND r.is_private = 0
    ORDER BY s.created_at DESC
  `).all(owner.id);
  res.json(repos);
});

router.get('/:username/followers', (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const followers = db.prepare(`
    SELECT u.id, u.username, u.name, u.avatar_url, u.bio
    FROM follows f JOIN users u ON f.follower_id = u.id
    WHERE f.following_id = ? ORDER BY f.created_at DESC
  `).all(user.id);
  res.json(followers);
});

router.get('/:username/following', (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const following = db.prepare(`
    SELECT u.id, u.username, u.name, u.avatar_url, u.bio
    FROM follows f JOIN users u ON f.following_id = u.id
    WHERE f.follower_id = ? ORDER BY f.created_at DESC
  `).all(user.id);
  res.json(following);
});

router.put('/settings/profile', authenticate, (req, res) => {
  const { name, bio, location, website } = req.body;
  db.prepare('UPDATE users SET name=?, bio=?, location=?, website=? WHERE id=?')
    .run(name, bio, location, website, req.user.id);
  const updated = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.id);
  res.json(safeUser(updated));
});

router.put('/settings/password', authenticate, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!bcrypt.compareSync(currentPassword, req.user.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  if (newPassword.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hash, req.user.id);
  res.json({ message: 'Password updated' });
});

router.post('/:username/follow', authenticate, (req, res) => {
  const target = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.username);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (target.id === req.user.id) return res.status(400).json({ error: 'Cannot follow yourself' });

  const existing = db.prepare('SELECT 1 FROM follows WHERE follower_id=? AND following_id=?').get(req.user.id, target.id);
  if (existing) return res.status(409).json({ error: 'Already following' });

  db.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?,?)').run(req.user.id, target.id);
  db.prepare('UPDATE users SET followers_count = followers_count+1 WHERE id=?').run(target.id);
  db.prepare('UPDATE users SET following_count = following_count+1 WHERE id=?').run(req.user.id);
  res.json({ following: true });
});

router.delete('/:username/follow', authenticate, (req, res) => {
  const target = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.username);
  if (!target) return res.status(404).json({ error: 'User not found' });
  const result = db.prepare('DELETE FROM follows WHERE follower_id=? AND following_id=?').run(req.user.id, target.id);
  if (result.changes > 0) {
    db.prepare('UPDATE users SET followers_count = MAX(0, followers_count-1) WHERE id=?').run(target.id);
    db.prepare('UPDATE users SET following_count = MAX(0, following_count-1) WHERE id=?').run(req.user.id);
  }
  res.json({ following: false });
});

module.exports = router;

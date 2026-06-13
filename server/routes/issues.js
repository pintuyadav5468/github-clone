const router = require('express').Router();
const { db } = require('../database');
const { authenticate, optionalAuth } = require('../middleware/auth');

router.get('/:owner/:repo/issues', optionalAuth, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });

  const state = req.query.state || 'open';
  const label = req.query.label;
  let query = `SELECT i.*, u.username as author_name, u.avatar_url as author_avatar
    FROM issues i JOIN users u ON i.author_id=u.id WHERE i.repo_id=? AND i.state=?`;
  const params = [repo.id, state];
  if (label) { query += ' AND i.label=?'; params.push(label); }
  query += ' ORDER BY i.created_at DESC';
  res.json(db.prepare(query).all(...params));
});

router.post('/:owner/:repo/issues', authenticate, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  const { title, body, label } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });

  const count = db.prepare('SELECT COUNT(*) as c FROM issues WHERE repo_id=?').get(repo.id);
  const number = count.c + 1;

  const result = db.prepare(
    'INSERT INTO issues (repo_id, author_id, number, title, body, label) VALUES (?,?,?,?,?,?)'
  ).run(repo.id, req.user.id, number, title, body || '', label || '');

  db.prepare('UPDATE repositories SET open_issues_count = open_issues_count+1 WHERE id=?').run(repo.id);

  const issue = db.prepare(`SELECT i.*, u.username as author_name, u.avatar_url as author_avatar FROM issues i JOIN users u ON i.author_id=u.id WHERE i.id=?`).get(result.lastInsertRowid);
  res.status(201).json(issue);
});

router.get('/:owner/:repo/issues/:number', optionalAuth, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  const issue = db.prepare(`SELECT i.*, u.username as author_name, u.avatar_url as author_avatar FROM issues i JOIN users u ON i.author_id=u.id WHERE i.repo_id=? AND i.number=?`).get(repo.id, req.params.number);
  if (!issue) return res.status(404).json({ error: 'Issue not found' });
  const comments = db.prepare(`SELECT c.*, u.username as author_name, u.avatar_url as author_avatar FROM issue_comments c JOIN users u ON c.author_id=u.id WHERE c.issue_id=? ORDER BY c.created_at ASC`).all(issue.id);
  res.json({ ...issue, comments });
});

router.patch('/:owner/:repo/issues/:number', authenticate, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  const issue = db.prepare('SELECT * FROM issues WHERE repo_id=? AND number=?').get(repo.id, req.params.number);
  if (!issue) return res.status(404).json({ error: 'Not found' });
  const { state, title, body, label } = req.body;
  const newState = state || issue.state;
  db.prepare('UPDATE issues SET state=?, title=?, body=?, label=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
    .run(newState, title || issue.title, body || issue.body, label !== undefined ? label : issue.label, issue.id);
  if (state && state !== issue.state) {
    const delta = state === 'closed' ? -1 : 1;
    db.prepare('UPDATE repositories SET open_issues_count = MAX(0, open_issues_count+?) WHERE id=?').run(delta, repo.id);
  }
  const updated = db.prepare('SELECT * FROM issues WHERE id=?').get(issue.id);
  res.json(updated);
});

router.post('/:owner/:repo/issues/:number/comments', authenticate, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  const issue = db.prepare('SELECT id FROM issues WHERE repo_id=? AND number=?').get(repo.id, req.params.number);
  if (!issue) return res.status(404).json({ error: 'Not found' });
  const { body } = req.body;
  if (!body) return res.status(400).json({ error: 'Comment body required' });
  const result = db.prepare('INSERT INTO issue_comments (issue_id, author_id, body) VALUES (?,?,?)').run(issue.id, req.user.id, body);
  db.prepare('UPDATE issues SET comments_count = comments_count+1, updated_at=CURRENT_TIMESTAMP WHERE id=?').run(issue.id);
  const comment = db.prepare(`SELECT c.*, u.username as author_name, u.avatar_url as author_avatar FROM issue_comments c JOIN users u ON c.author_id=u.id WHERE c.id=?`).get(result.lastInsertRowid);
  res.status(201).json(comment);
});

module.exports = router;

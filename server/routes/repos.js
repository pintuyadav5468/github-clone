const router = require('express').Router();
const { db } = require('../database');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const repoWithOwner = `
  SELECT r.*, u.username as owner_name, u.avatar_url as owner_avatar, u.name as owner_fullname
  FROM repositories r JOIN users u ON r.owner_id = u.id
`;

router.post('/', authenticate, (req, res) => {
  const { name, description, is_private, language, readme } = req.body;
  if (!name) return res.status(400).json({ error: 'Repository name required' });
  if (!/^[a-zA-Z0-9_.-]+$/.test(name)) return res.status(400).json({ error: 'Invalid repo name' });

  const exists = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(req.user.id, name);
  if (exists) return res.status(409).json({ error: 'Repository name already exists' });

  const defaultReadme = readme || `# ${name}\n\nWelcome to **${name}**!\n\n${description || ''}\n\n## Getting Started\n\nClone this repository:\n\`\`\`bash\ngit clone https://github.com/${req.user.username}/${name}.git\n\`\`\`\n`;

  const result = db.prepare(
    'INSERT INTO repositories (owner_id, name, description, is_private, language, readme) VALUES (?,?,?,?,?,?)'
  ).run(req.user.id, name, description || '', is_private ? 1 : 0, language || '', defaultReadme);

  db.prepare('UPDATE users SET repos_count = repos_count+1 WHERE id=?').run(req.user.id);

  const sha = uuidv4().replace(/-/g, '').substring(0, 40);
  db.prepare('INSERT INTO commits (repo_id, author_id, message, sha) VALUES (?,?,?,?)').run(
    result.lastInsertRowid, req.user.id, 'Initial commit', sha
  );

  db.prepare('INSERT INTO repo_files (repo_id, path, name, type, content, commit_msg) VALUES (?,?,?,?,?,?)')
    .run(result.lastInsertRowid, 'README.md', 'README.md', 'file', defaultReadme, 'Initial commit');

  const repo = db.prepare(`${repoWithOwner} WHERE r.id=?`).get(result.lastInsertRowid);
  res.status(201).json(repo);
});

router.get('/explore', optionalAuth, (req, res) => {
  const repos = db.prepare(`${repoWithOwner} WHERE r.is_private=0 ORDER BY r.stars_count DESC, r.created_at DESC LIMIT 20`).all();
  res.json(repos);
});

router.get('/:owner/:repo', optionalAuth, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'User not found' });
  const repo = db.prepare(`${repoWithOwner} WHERE r.owner_id=? AND r.name=?`).get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });
  if (repo.is_private && (!req.user || req.user.id !== owner.id)) {
    return res.status(403).json({ error: 'This repository is private' });
  }
  const isStarred = req.user
    ? !!db.prepare('SELECT 1 FROM stars WHERE user_id=? AND repo_id=?').get(req.user.id, repo.id)
    : false;
  res.json({ ...repo, isStarred });
});

router.put('/:owner/:repo', authenticate, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner || owner.id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });

  const { description, is_private, language } = req.body;
  db.prepare('UPDATE repositories SET description=?, is_private=?, language=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
    .run(description, is_private ? 1 : 0, language, repo.id);
  const updated = db.prepare(`${repoWithOwner} WHERE r.id=?`).get(repo.id);
  res.json(updated);
});

router.delete('/:owner/:repo', authenticate, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner || owner.id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  db.prepare('DELETE FROM repositories WHERE id=?').run(repo.id);
  db.prepare('UPDATE users SET repos_count = MAX(0, repos_count-1) WHERE id=?').run(req.user.id);
  res.json({ message: 'Repository deleted' });
});

// Files
router.get('/:owner/:repo/contents', optionalAuth, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT * FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  if (repo.is_private && (!req.user || req.user.id !== owner.id)) return res.status(403).json({ error: 'Private' });

  const dirPath = req.query.path || '';
  let files;
  if (!dirPath) {
    files = db.prepare(`SELECT id, name, path, type, size, commit_msg, updated_at FROM repo_files WHERE repo_id=? AND path NOT LIKE '%/%' ORDER BY type DESC, name ASC`).all(repo.id);
  } else {
    files = db.prepare(`SELECT id, name, path, type, size, commit_msg, updated_at FROM repo_files WHERE repo_id=? AND path LIKE ? AND path NOT LIKE ? ORDER BY type DESC, name ASC`)
      .all(repo.id, `${dirPath}/%`, `${dirPath}/%/%`);
  }
  res.json(files);
});

router.get('/:owner/:repo/contents/*', optionalAuth, (req, res) => {
  const filePath = req.params[0];
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT * FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  if (repo.is_private && (!req.user || req.user.id !== owner.id)) return res.status(403).json({ error: 'Private' });
  const file = db.prepare('SELECT * FROM repo_files WHERE repo_id=? AND path=?').get(repo.id, filePath);
  if (!file) return res.status(404).json({ error: 'File not found' });
  res.json(file);
});

router.put('/:owner/:repo/contents/*', authenticate, (req, res) => {
  const filePath = req.params[0];
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner || owner.id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });

  const { content, commit_msg } = req.body;
  const name = filePath.split('/').pop();
  const size = Buffer.byteLength(content || '', 'utf8');

  const existing = db.prepare('SELECT id FROM repo_files WHERE repo_id=? AND path=?').get(repo.id, filePath);
  if (existing) {
    db.prepare('UPDATE repo_files SET content=?, commit_msg=?, size=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
      .run(content, commit_msg || 'Update file', size, existing.id);
  } else {
    db.prepare('INSERT INTO repo_files (repo_id, path, name, type, content, commit_msg, size) VALUES (?,?,?,?,?,?,?)')
      .run(repo.id, filePath, name, 'file', content, commit_msg || 'Add file', size);
  }

  const sha = uuidv4().replace(/-/g, '').substring(0, 40);
  db.prepare('INSERT INTO commits (repo_id, author_id, message, sha) VALUES (?,?,?,?)').run(repo.id, req.user.id, commit_msg || 'Update file', sha);
  db.prepare('UPDATE repositories SET updated_at=CURRENT_TIMESTAMP WHERE id=?').run(repo.id);

  res.json({ message: 'File saved', path: filePath });
});

router.delete('/:owner/:repo/contents/*', authenticate, (req, res) => {
  const filePath = req.params[0];
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner || owner.id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  db.prepare('DELETE FROM repo_files WHERE repo_id=? AND path=?').run(repo.id, filePath);
  res.json({ message: 'File deleted' });
});

// Stars
router.post('/:owner/:repo/star', authenticate, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  try {
    db.prepare('INSERT INTO stars (user_id, repo_id) VALUES (?,?)').run(req.user.id, repo.id);
    db.prepare('UPDATE repositories SET stars_count = stars_count+1 WHERE id=?').run(repo.id);
    res.json({ starred: true });
  } catch { res.status(409).json({ error: 'Already starred' }); }
});

router.delete('/:owner/:repo/star', authenticate, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  const r = db.prepare('DELETE FROM stars WHERE user_id=? AND repo_id=?').run(req.user.id, repo.id);
  if (r.changes > 0) db.prepare('UPDATE repositories SET stars_count = MAX(0, stars_count-1) WHERE id=?').run(repo.id);
  res.json({ starred: false });
});

// Commits
router.get('/:owner/:repo/commits', optionalAuth, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id, is_private FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  if (repo.is_private && (!req.user || req.user.id !== owner.id)) return res.status(403).json({ error: 'Private' });
  const commits = db.prepare(`
    SELECT c.*, u.username, u.avatar_url FROM commits c JOIN users u ON c.author_id = u.id
    WHERE c.repo_id=? ORDER BY c.created_at DESC LIMIT 30
  `).all(repo.id);
  res.json(commits);
});

// Fork
router.post('/:owner/:repo/fork', authenticate, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT * FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  if (repo.owner_id === req.user.id) return res.status(400).json({ error: 'Cannot fork your own repo' });

  const forkName = `${repo.name}-fork-${Date.now()}`;
  const result = db.prepare(
    'INSERT INTO repositories (owner_id, name, description, language, readme) VALUES (?,?,?,?,?)'
  ).run(req.user.id, forkName, `Forked from ${req.params.owner}/${repo.name}. ${repo.description || ''}`, repo.language, repo.readme);

  db.prepare('INSERT INTO forks (repo_id, forked_repo_id, forked_by_id) VALUES (?,?,?)').run(repo.id, result.lastInsertRowid, req.user.id);
  db.prepare('UPDATE repositories SET forks_count = forks_count+1 WHERE id=?').run(repo.id);
  db.prepare('UPDATE users SET repos_count = repos_count+1 WHERE id=?').run(req.user.id);

  const files = db.prepare('SELECT * FROM repo_files WHERE repo_id=?').all(repo.id);
  const insertFile = db.prepare('INSERT INTO repo_files (repo_id, path, name, type, content, size, commit_msg) VALUES (?,?,?,?,?,?,?)');
  files.forEach(f => insertFile.run(result.lastInsertRowid, f.path, f.name, f.type, f.content, f.size, f.commit_msg));

  const forked = db.prepare(`${repoWithOwner} WHERE r.id=?`).get(result.lastInsertRowid);
  res.status(201).json(forked);
});

// Pull Requests
router.get('/:owner/:repo/pulls', optionalAuth, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  const state = req.query.state || 'open';
  const prs = db.prepare(`
    SELECT pr.*, u.username as author_name, u.avatar_url as author_avatar
    FROM pull_requests pr JOIN users u ON pr.author_id = u.id
    WHERE pr.repo_id=? AND pr.state=? ORDER BY pr.created_at DESC
  `).all(repo.id, state);
  res.json(prs);
});

router.post('/:owner/:repo/pulls', authenticate, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });

  const { title, body, head_branch, base_branch } = req.body;
  if (!title || !head_branch) return res.status(400).json({ error: 'Title and head branch required' });

  const count = db.prepare('SELECT COUNT(*) as c FROM pull_requests WHERE repo_id=?').get(repo.id);
  const number = count.c + 1;

  const result = db.prepare(
    'INSERT INTO pull_requests (repo_id, author_id, number, title, body, head_branch, base_branch) VALUES (?,?,?,?,?,?,?)'
  ).run(repo.id, req.user.id, number, title, body || '', head_branch, base_branch || 'main');

  const pr = db.prepare(`SELECT pr.*, u.username as author_name, u.avatar_url as author_avatar FROM pull_requests pr JOIN users u ON pr.author_id=u.id WHERE pr.id=?`).get(result.lastInsertRowid);
  res.status(201).json(pr);
});

router.patch('/:owner/:repo/pulls/:number', authenticate, (req, res) => {
  const owner = db.prepare('SELECT id FROM users WHERE username=?').get(req.params.owner);
  if (!owner) return res.status(404).json({ error: 'Not found' });
  const repo = db.prepare('SELECT id FROM repositories WHERE owner_id=? AND name=?').get(owner.id, req.params.repo);
  if (!repo) return res.status(404).json({ error: 'Not found' });
  const { state } = req.body;
  db.prepare('UPDATE pull_requests SET state=? WHERE repo_id=? AND number=?').run(state, repo.id, req.params.number);
  const pr = db.prepare('SELECT * FROM pull_requests WHERE repo_id=? AND number=?').get(repo.id, req.params.number);
  res.json(pr);
});

module.exports = router;

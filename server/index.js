const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./database');

const app = express();
const PORT = process.env.PORT || 3001;

async function main() {
  await initDB();

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:3001'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/repos', require('./routes/repos'));
app.use('/api/repos', require('./routes/issues'));
app.use('/api/search', require('./routes/search'));

  app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal server error' });
  });

  app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
}

main().catch(err => { console.error('Startup error:', err); process.exit(1); });

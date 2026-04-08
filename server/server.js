const express = require('express');
const cors = require('cors');
const path = require('path');
const proxy = require('./proxy');

const app = express();
const PORT = 3000;

app.use(cors());

app.use(express.static(path.join(__dirname, '..')));

app.get('/health', (req, res) => {
  res.json({ status: 'online', timestamp: new Date().toISOString() });
});

app.get('/proxy', async (req, res) => {
  try {
    const url = req.query.url;
    
    if (!url) {
      return res.status(400).json({ error: 'URL é obrigatória' });
    }

    try {
      new URL(url);
    } catch (e) {
      return res.status(400).json({ error: 'URL inválida' });
    }

    console.log(`[Proxy] Buscando: ${url}`);

    const html = await proxy.fetchAndRewrite(url);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.removeHeader('X-Frame-Options');
    res.removeHeader('Content-Security-Policy');
    
    res.send(html);
  } catch (error) {
    console.error('[Proxy] Erro:', error.message);
    res.status(500).json({ 
      error: 'Erro ao buscar página', 
      details: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║        WebOS Proxy Server             ║
║        ═══════════════════════════    ║
║   Porta: ${PORT}                        ║
║   Status: Online                       ║
║                                       ║
║   Acesse: http://localhost:${PORT}       ║
╚═══════════════════════════════════════╝
  `);
});

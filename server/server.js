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
    let url = req.query.url;
    
    if (!url) {
      return res.status(400).json({ error: 'URL é obrigatória' });
    }

    const query = { ...req.query };
    delete query.url;
    
    if (Object.keys(query).length > 0) {
      const urlObj = new URL(url);
      Object.keys(query).forEach(key => {
        const values = Array.isArray(query[key]) ? query[key] : [query[key]];
        values.forEach(value => {
          urlObj.searchParams.append(key, value);
        });
      });
      url = urlObj.toString();
    }

    console.log(`[Proxy] Buscando: ${url}`);

    const backendUrl = `${req.protocol}://${req.get('host')}`;
    const result = await proxy.fetchAndRewrite(url, backendUrl);

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', result.contentType);
    res.removeHeader('X-Frame-Options');
    res.removeHeader('Content-Security-Policy');
    res.removeHeader('X-Content-Type-Options');

    res.send(result.content);
  } catch (error) {
    console.error('[Proxy] Erro:', error.message);
    
    const urlStr = req.query.url || '';
    const isAsset = urlStr.match(/\.(ico|png|jpg|jpeg|gif|svg|woff2?|ttf|eot)$/i);
    
    if (isAsset) {
      res.status(404).send('Asset not available');
      return;
    }
    
    if (error.message.includes('429') || error.message.includes('Too Many Requests')) {
      res.status(429).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { 
              font-family: Arial, sans-serif; 
              background: #1a1a2e; 
              color: #fff; 
              display: flex; 
              align-items: center; 
              justify-content: center; 
              height: 100vh; 
              margin: 0;
              text-align: center;
            }
            .container { max-width: 600px; padding: 40px; }
            h1 { color: #e94560; }
            p { color: #a0a0a0; margin: 15px 0; }
            a { color: #3498db; text-decoration: none; }
            a:hover { text-decoration: underline; }
            .search-link {
              display: inline-block;
              margin-top: 20px;
              padding: 15px 30px;
              background: #e94560;
              color: white;
              border-radius: 5px;
              text-decoration: none;
            }
            .search-link:hover { background: #ff6b6b; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>⚠️ Limite de Requisições</h1>
            <p>O Google bloqueou temporariamente esta requisição.</p>
            <p>Isso acontece quando muitas buscas são feitas rapidamente.</p>
            <p><strong>Sugestão:</strong> Use DuckDuckGo que não tem essa limitação:</p>
            <a class="search-link" href="${backendUrl}/proxy?url=https://duckduckgo.com/?q=${encodeURIComponent(req.query.q || '')}">
              🔍 Buscar no DuckDuckGo
            </a>
          </div>
        </body>
        </html>
      `);
    } else {
      res.status(500).json({
        error: 'Erro ao buscar página',
        details: error.message
      });
    }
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

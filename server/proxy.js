const fetch = require('node-fetch');
const cheerio = require('cheerio');

async function fetchAndRewrite(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1'
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  let html = await response.text();

  const $ = cheerio.load(html);

  const urlObj = new URL(url);
  
  if ($('base').length === 0) {
    $('head').prepend(`<base href="${urlObj.origin}">`);
  }

  return $.html();
}

module.exports = { fetchAndRewrite };

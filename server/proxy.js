const fetch = require('node-fetch');
const cheerio = require('cheerio');

function resolveUrl(relativeUrl, baseUrl) {
  try {
    return new URL(relativeUrl, baseUrl).href;
  } catch (e) {
    return relativeUrl;
  }
}

function rewriteUrls(html, baseUrl, backendUrl) {
  const $ = cheerio.load(html);
  const baseObj = new URL(baseUrl);
  const proxyPrefix = `${backendUrl}/proxy?url=`;

  $('script').each((i, el) => {
    const src = $(el).attr('src') || '';
    const content = $(el).html() || '';
    
    if (src.includes('google') || 
        src.includes('analytics') || 
        src.includes('tracking') || 
        src.includes('ads') ||
        src.includes('doubleclick') ||
        content.includes('document.write') ||
        content.includes('eval(')) {
      $(el).remove();
    } else if (src && !src.startsWith('http')) {
      const absoluteUrl = resolveUrl(src, baseUrl);
      $(el).attr('src', proxyPrefix + encodeURIComponent(absoluteUrl));
    }
  });
  
  $('noscript').each((i, el) => {
    const content = $(el).html();
    if (content) {
      $(el).replaceWith(content);
    }
  });

  $('a[href]').each((i, el) => {
    const href = $(el).attr('href');
    if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
      let absoluteUrl = resolveUrl(href, baseUrl);
      
      if (absoluteUrl.includes('duckduckgo.com/l/?')) {
        try {
          const urlObj = new URL(absoluteUrl);
          const uddg = urlObj.searchParams.get('uddg');
          if (uddg) {
            absoluteUrl = decodeURIComponent(uddg);
          }
        } catch (e) {}
      }
      
      $(el).attr('href', proxyPrefix + encodeURIComponent(absoluteUrl));
      $(el).removeAttr('target');
      $(el).attr('rel', 'noopener noreferrer');
    }
  });

  $('form').each((i, el) => {
    const action = $(el).attr('action') || '';
    const absoluteUrl = resolveUrl(action, baseUrl);
    
    $(el).attr('action', `${backendUrl}/proxy`);
    $(el).attr('method', 'GET');
    $(el).prepend(`<input type="hidden" name="url" value="${absoluteUrl}">`);
  });

  $('img').each((i, el) => {
    const src = $(el).attr('src');
    if (src && !src.startsWith('data:')) {
      const absoluteUrl = resolveUrl(src, baseUrl);
      $(el).attr('src', proxyPrefix + encodeURIComponent(absoluteUrl));
    }
    
    const srcset = $(el).attr('srcset');
    if (srcset) {
      const newSrcset = srcset.split(',').map(s => {
        const parts = s.trim().split(/\s+/);
        if (parts[0] && !parts[0].startsWith('data:')) {
          const absoluteUrl = resolveUrl(parts[0], baseUrl);
          parts[0] = proxyPrefix + encodeURIComponent(absoluteUrl);
        }
        return parts.join(' ');
      }).join(', ');
      $(el).attr('srcset', newSrcset);
    }
  });

  $('link[rel="stylesheet"]').each((i, el) => {
    const href = $(el).attr('href');
    if (href) {
      const absoluteUrl = resolveUrl(href, baseUrl);
      $(el).attr('href', proxyPrefix + encodeURIComponent(absoluteUrl));
    }
  });

  $('style').each((i, el) => {
    const style = $(el).html();
    if (style) {
      const newStyle = style.replace(/url\(['"]?([^'")\s]+)['"]?\)/g, (match, url) => {
        const absoluteUrl = resolveUrl(url, baseUrl);
        return `url(${proxyPrefix}${encodeURIComponent(absoluteUrl)})`;
      });
      $(el).html(newStyle);
    }
  });

  $('[style*="url("]').each((i, el) => {
    const style = $(el).attr('style');
    if (style) {
      const newStyle = style.replace(/url\(['"]?([^'")\s]+)['"]?\)/g, (match, url) => {
        const absoluteUrl = resolveUrl(url, baseUrl);
        return `url(${proxyPrefix}${encodeURIComponent(absoluteUrl)})`;
      });
      $(el).attr('style', newStyle);
    }
  });

  if ($('base').length === 0) {
    $('head').prepend(`<base href="${baseObj.origin}">`);
  }

  return $.html();
}

async function fetchAndRewrite(url, backendUrl = 'http://localhost:3000', redirectCount = 0) {
  if (redirectCount > 10) {
    throw new Error('Too many redirects');
  }

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1'
    },
    redirect: 'manual'
  });

  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get('location');
    if (location) {
      const redirectUrl = resolveUrl(location, url);
      console.log(`[Proxy] Redirect ${response.status} -> ${redirectUrl}`);
      return fetchAndRewrite(redirectUrl, backendUrl, redirectCount + 1);
    }
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('text/html')) {
    let html = await response.text();
    html = rewriteUrls(html, url, backendUrl);
    return { content: html, contentType: 'text/html' };
  }

  const buffer = await response.buffer();
  return { content: buffer, contentType };
}

module.exports = { fetchAndRewrite };

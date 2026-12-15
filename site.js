// Static pixel stars in the open spaces around the portfolio.
(() => {
  'use strict';
  const sky = document.createElement('canvas');
  sky.className = 'starfield';
  sky.setAttribute('aria-hidden', 'true');
  const ctx = sky.getContext('2d');
  if (!ctx) return;
  document.body.prepend(sky);

  function paintStars() {
    const body = document.body.getBoundingClientRect();
    sky.width = Math.ceil(body.width);
    sky.height = Math.ceil(body.height);
    const small = sky.width < 741;
    const keepClear = [];

    // Use line boxes rather than the full column width for short headings.
    const range = document.createRange();
    for (const el of document.querySelectorAll('h1,h2,h3,p,.eyebrow,.meta,dt,dd,figcaption')) {
      range.selectNodeContents(el);
      keepClear.push(...range.getClientRects());
    }
    for (const el of document.querySelectorAll('.brand,.cv,.top nav,.actions,.end span,.end div,.more a,aside,figure,.art,#media')) {
      keepClear.push(el.getBoundingClientRect());
    }
    // The illustration has its own stars. Keep the two layers clear of each other.
    const scene = document.querySelector('.panorama')?.getBoundingClientRect();
    if (scene) keepClear.push({
      left: scene.left + (small ? 0 : scene.width * .48),
      right: scene.right, top: scene.top, bottom: scene.bottom
    });
    // Repeat the same sky on each page. No animation or scroll listener.
    let seed = 7411;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const spacing = small ? 41 : 55;
    const colours = ['#ffcc88','#ffedc0','#fff6df','#aec7ec','#fdf4e8'];
    for (let top = 0; top < sky.height; top += spacing) {
      for (let left = 0; left < sky.width; left += spacing) {
        const x = left + Math.floor(5 + random() * (spacing - 10));
        const y = top + Math.floor(5 + random() * (spacing - 10));
        const shape = random();
        const opacity = random();
        const colour = colours[Math.floor(random() * colours.length)];
        const bright = shape > .89;
        const pad = (small ? 9 : 14) + (bright ? 7 : 0);
        const cx = body.left + x, cy = body.top + y;
        if (x > sky.width - 6 || y > sky.height - 6 || keepClear.some(r =>
          cx > r.left - pad && cx < r.right + pad && cy > r.top - pad && cy < r.bottom + pad)) continue;

        ctx.fillStyle = bright ? '#ffce8b' : colour;
        ctx.globalAlpha = bright ? .66 + .32 * opacity : .46 + .46 * opacity;
        if (bright) {
          const size = shape > .95 ? 2 : 1;
          ctx.fillRect(x - size * 2, y, size * 5, size);
          ctx.fillRect(x, y - size * 2, size, size * 5);
          if (shape > .98) ctx.fillRect(x - size, y - size, size * 3, size * 3);
          ctx.fillStyle = '#fff4d2';
          ctx.fillRect(x, y, size, size);
        } else {
          const size = shape < .46 ? 1 : 2;
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  }
  new ResizeObserver(paintStars).observe(document.body);
  document.fonts.ready.then(paintStars);
})();

(() => {
  'use strict';
  const page = document.querySelector('[data-project]');
  if (!page) return;
  const entry = projectMedia[page.dataset.project];
  if (!entry) return;
  const title = document.querySelector('h1').textContent;
  const media = document.querySelector('#media');
  const cover = document.querySelector('#cover');

  function safeURL(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' ? url : null;
    } catch { return null; }
  }

  function videoId(value) {
    const url = safeURL(value);
    let id = value;
    if (url) {
      const host = url.hostname.replace(/^(www|m)\./, '');
      const parts = url.pathname.split('/');
      if (host === 'youtu.be') id = parts[1];
      if (['youtube.com', 'youtube-nocookie.com'].includes(host)) {
        id = url.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(parts[1]) && parts[2]);
      }
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(id || '') ? id : null;
  }

  if (entry.screenshot) {
    const shot = new Image();
    shot.alt = entry.alt || title + ' screenshot';
    shot.className = 'shot';
    shot.onload = () => {
      cover.querySelector('img').replaceWith(shot);
      cover.querySelector('figcaption').textContent = entry.caption || shot.alt;
    };
    shot.src = entry.screenshot;
  }

  const id = videoId(entry.youtube.trim());
  if (id) {
    const label = document.createElement('h2');
    label.textContent = 'Project walkthrough';
    const frame = document.createElement('iframe');
    frame.title = title + ' walkthrough';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id;
    frame.loading = 'lazy';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
    media.append(label, frame);
    const direct = document.createElement('a');
    direct.className = 'under';
    direct.href = 'https://www.youtube.com/watch?v=' + id;
    direct.textContent = 'Watch on YouTube';
    media.append(direct);
  }
  const repo = safeURL(entry.repository.trim());
  if (repo) {
    const block = document.createElement('div');
    const link = document.createElement('a');
    link.href = repo.href;
    link.className = 'btn';
    link.textContent = 'View ' + title + ' source code';
    block.append(link);
    media.append(block);
  }
})();

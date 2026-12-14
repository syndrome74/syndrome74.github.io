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

// ===== State =====
let followersData = null;
let followingData = null;
let nonFollowers  = [];
let mutualFollows = [];
let fans          = [];
let currentFilter = 'non-followers';
let searchQuery   = '';
let currentPage   = 1;
const PAGE_SIZE   = 50;

// ===== File Parsing =====

async function parseInstagramFile(file) {
  const text = await readFileAsText(file);
  const name = file.name.toLowerCase();
  return (name.endsWith('.html') || name.endsWith('.htm'))
    ? parseInstagramHTML(text)
    : parseInstagramJSON(text, file.name);
}

function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload  = e => resolve(e.target.result);
    r.onerror = () => reject(new Error('Could not read ' + file.name));
    r.readAsText(file);
  });
}

/**
 * Instagram HTML export — two URL formats:
 *   followers:  /instagram.com/username
 *   following:  /instagram.com/_u/username
 */
function parseInstagramHTML(html) {
  const re   = /href="https?:\/\/(?:www\.)?instagram\.com\/(?:_u\/)?([^/"?#\s]+)"/gi;
  const skip = new Set(['explore','accounts','p','reel','stories','direct','tv',
                        'ar','about','legal','help','privacy','safety','press',
                        'api','blog','jobs','developers','_u','']);
  const users = [];
  const seen  = new Set();
  let m;
  while ((m = re.exec(html)) !== null) {
    const username = m[1];
    const key = username.toLowerCase();
    if (!skip.has(key) && !seen.has(key)) {
      seen.add(key);
      users.push({ username, href: `https://www.instagram.com/${username}/`, timestamp: 0 });
    }
  }
  return users;
}

function parseInstagramJSON(text, filename) {
  let json;
  try { json = JSON.parse(text); }
  catch { throw new Error('Invalid JSON in ' + filename); }

  if (json.relationships_followers) json = json.relationships_followers;
  else if (json.relationships_following) json = json.relationships_following;

  if (!Array.isArray(json)) return [];

  return json.map(item => {
    const sld = item.string_list_data && item.string_list_data[0];
    return {
      username:  sld ? sld.value     : (item.username || ''),
      href:      sld ? sld.href      : '',
      timestamp: sld ? sld.timestamp : 0,
    };
  }).filter(u => u.username);
}

// ===== Upload Zones =====

function setupDropZone(zoneId, inputId, statusId, onFiles) {
  const zone   = document.getElementById(zoneId);
  const input  = document.getElementById(inputId);
  const status = document.getElementById(statusId);

  zone.addEventListener('click', () => input.click());
  input.addEventListener('change', () => {
    if (input.files.length) onFiles(Array.from(input.files), status, zone);
  });
  zone.addEventListener('dragover',  e => { e.preventDefault(); zone.classList.add('dragover'); });
  zone.addEventListener('dragleave', ()  => zone.classList.remove('dragover'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files).filter(f =>
      /\.(json|html|htm)$/i.test(f.name));
    if (files.length) onFiles(files, status, zone);
    else setStatus(status, 'Drop .html or .json files', 'err');
  });
}

async function handleFollowers(files, statusEl, zoneEl) {
  setStatus(statusEl, 'Loading…', '');
  const listEl = document.getElementById('followersFileList');
  listEl.innerHTML = '';
  try {
    const results = await Promise.all(files.map(parseInstagramFile));
    let merged = results.flat();
    const seen = new Set();
    merged = merged.filter(u => {
      const k = u.username.toLowerCase();
      return seen.has(k) ? false : (seen.add(k), true);
    });
    followersData = merged;
    files.forEach(f => {
      const b = document.createElement('span');
      b.className = 'file-badge';
      b.textContent = f.name;
      listEl.appendChild(b);
    });
    setStatus(statusEl,
      `✓ ${merged.length.toLocaleString()} followers (${files.length} file${files.length > 1 ? 's' : ''})`,
      'ok');
    zoneEl.classList.add('loaded');
    checkReady();
  } catch (e) {
    setStatus(statusEl, '✗ ' + e.message, 'err');
  }
}

async function handleFollowing(files, statusEl, zoneEl) {
  try {
    const data = await parseInstagramFile(files[0]);
    if (!data.length) { setStatus(statusEl, '✗ No accounts found', 'err'); return; }
    followingData = data;
    setStatus(statusEl, `✓ ${data.length.toLocaleString()} accounts`, 'ok');
    zoneEl.classList.add('loaded');
    checkReady();
  } catch (e) {
    setStatus(statusEl, '✗ ' + e.message, 'err');
  }
}

setupDropZone('followersZone', 'followersFile', 'followersStatus', handleFollowers);
setupDropZone('followingZone', 'followingFile', 'followingStatus', handleFollowing);

function setStatus(el, msg, type) {
  el.textContent = msg;
  el.className = 'drop-status ' + type;
}

function checkReady() {
  document.getElementById('analyzeBtn').disabled =
    !(followersData && followingData);
}

// ===== Analyze =====

document.getElementById('analyzeBtn').addEventListener('click', () => {
  const followerSet = new Set(followersData.map(u => u.username.toLowerCase()));
  const followingSet = new Set(followingData.map(u => u.username.toLowerCase()));

  nonFollowers  = followingData.filter(u => !followerSet.has(u.username.toLowerCase()));
  mutualFollows = followingData.filter(u =>  followerSet.has(u.username.toLowerCase()));
  fans          = followersData.filter(u => !followingSet.has(u.username.toLowerCase()));

  document.getElementById('statFollowing').textContent    = followingData.length.toLocaleString();
  document.getElementById('statFollowers').textContent    = followersData.length.toLocaleString();
  document.getElementById('statNonFollowers').textContent = nonFollowers.length.toLocaleString();
  document.getElementById('statMutual').textContent       = mutualFollows.length.toLocaleString();

  document.getElementById('tabCountNF').textContent     = nonFollowers.length;
  document.getElementById('tabCountMutual').textContent = mutualFollows.length;
  document.getElementById('tabCountFans').textContent   = fans.length;

  document.getElementById('results-section').classList.remove('hidden');
  document.getElementById('results-section').scrollIntoView({ behavior: 'smooth' });
  renderList();
});

// ===== Tabs =====

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.filter;
    currentPage = 1;
    renderList();
  });
});

// ===== Search =====

document.getElementById('searchInput').addEventListener('input', e => {
  searchQuery = e.target.value.toLowerCase().trim();
  currentPage = 1;
  renderList();
});

// ===== Render =====

function renderList() {
  const listEl  = document.getElementById('userList');
  const emptyEl = document.getElementById('emptyState');

  let data = currentFilter === 'non-followers' ? nonFollowers
           : currentFilter === 'mutual'         ? mutualFollows
           : fans;

  if (searchQuery) data = data.filter(u => u.username.toLowerCase().includes(searchQuery));

  listEl.innerHTML = '';
  removePager();

  if (!data.length) {
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  const totalPages = Math.ceil(data.length / PAGE_SIZE);
  currentPage = Math.min(Math.max(1, currentPage), totalPages);

  const start = (currentPage - 1) * PAGE_SIZE;
  const slice = data.slice(start, start + PAGE_SIZE);

  slice.forEach(user => listEl.appendChild(makeRow(user)));

  if (totalPages > 1) renderPager(data.length, totalPages);
}

function renderPager(total, totalPages) {
  const pager = document.createElement('div');
  pager.id = 'pager';
  pager.className = 'pager';

  const info = document.createElement('span');
  info.className = 'pager-info';
  const start = (currentPage - 1) * PAGE_SIZE + 1;
  const end   = Math.min(currentPage * PAGE_SIZE, total);
  info.textContent = `${start}–${end} of ${total}`;

  const prev = document.createElement('button');
  prev.className = 'pager-btn';
  prev.textContent = '← Prev';
  prev.disabled = currentPage === 1;
  prev.addEventListener('click', () => {
    currentPage--;
    renderList();
    document.getElementById('results-section').scrollIntoView({ behavior: 'smooth' });
  });

  const next = document.createElement('button');
  next.className = 'pager-btn';
  next.textContent = 'Next →';
  next.disabled = currentPage === totalPages;
  next.addEventListener('click', () => {
    currentPage++;
    renderList();
    document.getElementById('results-section').scrollIntoView({ behavior: 'smooth' });
  });

  pager.append(prev, info, next);
  document.getElementById('userList').after(pager);
}

function removePager() {
  const old = document.getElementById('pager');
  if (old) old.remove();
}

function makeRow(user) {
  const row = document.createElement('div');
  row.className = 'user-row';

  const av = document.createElement('div');
  av.className = 'user-av';
  av.style.background = avatarColor(user.username);
  av.textContent = user.username[0].toUpperCase();

  const name = document.createElement('div');
  name.className = 'user-name';
  name.textContent = '@' + user.username;

  const link = document.createElement('a');
  link.className = 'user-link';
  link.href = user.href || `https://www.instagram.com/${user.username}/`;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Open ↗';

  row.append(av, name, link);
  return row;
}

// ===== Export =====

document.getElementById('exportBtn').addEventListener('click', () => {
  const data = currentFilter === 'non-followers' ? nonFollowers
             : currentFilter === 'mutual'         ? mutualFollows
             : fans;
  const name = currentFilter.replace('-', '_') + '.csv';
  const csv  = 'Username,Profile URL\n' +
    data.map(u => `"${u.username}","${u.href || 'https://www.instagram.com/' + u.username + '/'}"`).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById('exportHtmlBtn').addEventListener('click', () => {
  const data = currentFilter === 'non-followers' ? nonFollowers
             : currentFilter === 'mutual'         ? mutualFollows
             : fans;
  const label = currentFilter === 'non-followers' ? 'Not Following Back'
              : currentFilter === 'mutual'         ? 'Mutual Follows'
              : 'Your Fans';
  const filename = currentFilter.replace('-', '_') + '.html';
  const date = new Date().toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });

  const rows = data.map((u, i) => {
    const url = u.href || `https://www.instagram.com/${u.username}/`;
    return `<tr>
      <td>${i + 1}</td>
      <td><a href="${url}" target="_blank" rel="noopener noreferrer">@${u.username}</a></td>
      <td><a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a></td>
    </tr>`;
  }).join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${label} – InstaClean Export</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; color: #111; }
  h1 { font-size: 1.3rem; margin-bottom: 4px; }
  .meta { font-size: 0.82rem; color: #666; margin-bottom: 24px; }
  table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
  th { text-align: left; padding: 8px 12px; background: #f4f4f4; border-bottom: 2px solid #ddd; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: #555; }
  td { padding: 8px 12px; border-bottom: 1px solid #eee; }
  tr:hover td { background: #fafafa; }
  a { color: #0070f3; text-decoration: none; }
  a:hover { text-decoration: underline; }
  td:first-child { color: #999; font-size: 0.78rem; width: 40px; }
  footer { margin-top: 32px; font-size: 0.75rem; color: #aaa; }
</style>
</head>
<body>
<h1>${label}</h1>
<p class="meta">Exported on ${date} &nbsp;·&nbsp; ${data.length} account${data.length !== 1 ? 's' : ''} &nbsp;·&nbsp; Generated by InstaClean</p>
<table>
  <thead><tr><th>#</th><th>Username</th><th>Profile URL</th></tr></thead>
  <tbody>
${rows}
  </tbody>
</table>
<footer>InstaClean · Not affiliated with Instagram or Meta</footer>
</body>
</html>`;

  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
});

// ===== Util =====

function avatarColor(str) {
  const colors = ['#e74c3c','#e67e22','#2ecc71','#3498db','#9b59b6','#1abc9c','#e91e63','#607d8b'];
  let h = 0;
  for (let i = 0; i < str.length; i++) h = str.charCodeAt(i) + ((h << 5) - h);
  return colors[Math.abs(h) % colors.length];
}

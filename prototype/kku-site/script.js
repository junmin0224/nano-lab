// Tabs
const tabs = document.querySelectorAll('[role="tab"]');
const panels = document.querySelectorAll('[role="tabpanel"]');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.setAttribute('aria-selected', 'false'));
    tab.setAttribute('aria-selected', 'true');
    panels.forEach(p => p.hidden = true);
    const id = tab.getAttribute('aria-controls');
    const panel = document.getElementById(id);
    if (panel) panel.hidden = false;
  });
});

function renderHeroAside(highlight, stats) {
  const aside = document.getElementById('hero-aside');
  aside.innerHTML = '';
  if (highlight) {
    const box = document.createElement('div');
    box.className = 'highlight';
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = '공지';
    const a = document.createElement('a'); a.href = highlight.url || '#'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = highlight.title || '';
    const tm = document.createElement('time'); if (highlight.date) tm.setAttribute('datetime', highlight.date); tm.textContent = highlight.date_kr || highlight.date || '';
    box.append(tag, a, tm);
    aside.appendChild(box);
  }
  if (stats && stats.length) {
    const ul = document.createElement('ul'); ul.className = 'stats'; ul.setAttribute('aria-label','주요 지표');
    stats.forEach(s => {
      const li = document.createElement('li');
      const strong = document.createElement('strong'); strong.textContent = s.value || '';
      const span = document.createElement('span'); span.textContent = s.label || '';
      li.append(strong, span); ul.appendChild(li);
    });
    aside.appendChild(ul);
  }
}

function renderFaculty(grid, items) {
  grid.innerHTML = '';
  if (!items.length) { grid.innerHTML = '<li class="card"><p>교수진 정보가 없습니다.</p></li>'; return; }
  const frag = document.createDocumentFragment();
  items.slice(0, 8).forEach(f => {
    const li = document.createElement('li');
    const img = document.createElement('img'); img.src = f.photo || ''; img.alt = f.name || '교수 사진';
    const meta = document.createElement('div'); meta.className = 'meta';
    const strong = document.createElement('strong'); strong.textContent = f.name || '';
    const span = document.createElement('span'); span.textContent = f.enName || '';
    const actions = document.createElement('div'); actions.className = 'actions';
    if (f.profileUrl) { const a = document.createElement('a'); a.href = f.profileUrl; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '프로필'; actions.appendChild(a); }
    if (f.email) { const a = document.createElement('a'); a.href = `mailto:${f.email}`; a.textContent = '이메일'; actions.appendChild(a); }
    meta.append(strong, span, actions); li.append(img, meta); frag.appendChild(li);
  });
  grid.appendChild(frag);
}

async function getJSON(path) {
  try {
    const res = await fetch(path, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (e) {
    const key = (path.split('/').pop() || '').replace('.json','');
    const fallback = (window.__KKU__ && window.__KKU__[key]) || [];
    if (!Array.isArray(fallback) && typeof fallback === 'object') return fallback; // about/stats may be object/array
    return fallback;
  }
}

function renderBoard(listEl, items) {
  listEl.innerHTML = '';
  if (!items.length) {
    listEl.innerHTML = '<li class="card"><p>항목이 없습니다.</p></li>';
    return;
  }
  const frag = document.createDocumentFragment();
  items.forEach(item => {
    const li = document.createElement('li');
    li.className = 'card';
    const a = document.createElement('a');
    a.href = item.url || '#';
    a.target = item.url ? '_blank' : '_self';
    a.rel = 'noopener';
    const h3 = document.createElement('h3');
    h3.textContent = item.title || '';
    a.appendChild(h3);
    const time = document.createElement('time');
    if (item.date) time.setAttribute('datetime', item.date);
    time.textContent = item.date_kr || item.date || '';
    li.append(a, time);
    frag.appendChild(li);
  });
  listEl.appendChild(frag);
}

function renderHeroAside(highlight, stats) {
  const aside = document.getElementById('hero-aside');
  aside.innerHTML = '';
  if (highlight) {
    const box = document.createElement('div');
    box.className = 'highlight';
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = '공지';
    const a = document.createElement('a'); a.href = highlight.url || '#'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = highlight.title || '';
    const tm = document.createElement('time'); if (highlight.date) tm.setAttribute('datetime', highlight.date); tm.textContent = highlight.date_kr || highlight.date || '';
    box.append(tag, a, tm);
    aside.appendChild(box);
  }
  if (stats && stats.length) {
    const ul = document.createElement('ul'); ul.className = 'stats'; ul.setAttribute('aria-label','주요 지표');
    stats.forEach(s => {
      const li = document.createElement('li');
      const strong = document.createElement('strong'); strong.textContent = s.value || '';
      const span = document.createElement('span'); span.textContent = s.label || '';
      li.append(strong, span); ul.appendChild(li);
    });
    aside.appendChild(ul);
  }
}

function renderFaculty(grid, items) {
  grid.innerHTML = '';
  if (!items.length) { grid.innerHTML = '<li class="card"><p>교수진 정보가 없습니다.</p></li>'; return; }
  const frag = document.createDocumentFragment();
  items.slice(0, 8).forEach(f => {
    const li = document.createElement('li');
    const img = document.createElement('img'); img.src = f.photo || ''; img.alt = f.name || '교수 사진';
    const meta = document.createElement('div'); meta.className = 'meta';
    const strong = document.createElement('strong'); strong.textContent = f.name || '';
    const span = document.createElement('span'); span.textContent = f.enName || '';
    const actions = document.createElement('div'); actions.className = 'actions';
    if (f.profileUrl) { const a = document.createElement('a'); a.href = f.profileUrl; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '프로필'; actions.appendChild(a); }
    if (f.email) { const a = document.createElement('a'); a.href = `mailto:${f.email}`; a.textContent = '이메일'; actions.appendChild(a); }
    meta.append(strong, span, actions); li.append(img, meta); frag.appendChild(li);
  });
  grid.appendChild(frag);
}

async function boot() {
  const [about, notices, student, free, faculty, stats] = await Promise.all([
    getJSON('data/about.json'),
    getJSON('data/notices.json'),
    getJSON('data/student.json'),
    getJSON('data/free.json'),
    getJSON('data/faculty.json'),
    getJSON('data/stats.json'),
  ]);

  // About
  const t = document.getElementById('about-title');
  const l = document.getElementById('about-snippet');
  if (about) { t.textContent = about.title || ''; l.textContent = about.snippet || ''; }

  // Boards
  renderBoard(document.getElementById('list-notice'), notices || []);
  renderBoard(document.getElementById('list-student'), student || []);
  renderBoard(document.getElementById('list-free'), free || []);

  // Hero aside
  renderHeroAside(notices && notices[0], stats || []);

  // Faculty
  renderFaculty(document.getElementById('grid-faculty'), faculty || []);
}

boot();
// Brand image: toggle has-img only when image loads
(() => {
  const brand = document.querySelector('.brand');
  const img = document.querySelector('.brand__img');
  if (!brand || !img) return;
  function setHasImg(ok) {
    if (ok) brand.classList.add('has-img');
    else brand.classList.remove('has-img');
  }
  if (img.complete) setHasImg(img.naturalWidth > 0);
  img.addEventListener('load', () => setHasImg(true));
  img.addEventListener('error', () => setHasImg(false));
})();

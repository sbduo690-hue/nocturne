{
const $ = s => document.querySelector(s), all = s => document.querySelectorAll(s), D = window.NOCTURNE;
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// Download facts come from the real file
for (const a of all('[data-download]')) { a.href = D.downloadUrl; a.removeAttribute('download'); }
for (const e of all('[data-facts]')) e.textContent = `Version ${D.version}, ${D.size} MB. Minecraft ${D.versions.at(-1)} to ${D.versions[0]}, with Fabric.`;
for (const e of all('[data-count]')) e.textContent = D.modules.length;
for (const e of all('[data-hash]')) e.textContent = D.sha256;
$('#versions').append(...D.versions.map(v => make('span', { textContent: v })));

const solid = () => $('header').classList.toggle('solid', scrollY > innerHeight * .6); addEventListener('scroll', solid, { passive: true }); solid();

// Skies
const skies = [['Galaxy', '#b9a2ff'], ['Black hole', '#ffb765'], ['Ringed planet', '#e2c3a4'], ['Aurora', '#6fe3b4'], ['Anime day', '#8fd0ff'], ['Sunset', '#ff9d78'], ['Nebula', '#ff9bd2'], ['Blood moon', '#ff7a6b'], ['Astral storm', '#a9b4ff'], ['Ring world', '#c9b6a6'], ['Neon sunset', '#ff6fd0'], ['Star ocean', '#63dccf'], ['Liquid chrome', '#e4e8f0'], ['Liquid colour', '#d9a6ff'], ['Eclipse', '#ffb48a'], ['Cotton candy', '#ffc2e2']];
const shown = new Map([[1, $('#skies img')]]);
let wanted = 1;
function sky(i) {
  wanted = i;
  document.documentElement.style.setProperty('--accent', skies[i][1]);
  [...$('#picker').children].forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  if (!shown.has(i)) { const im = make('img', { src: `img/sky-${i}.webp`, alt: '' }); shown.set(i, im); $('#skies').append(im); }
  const im = shown.get(i);
  im.decode().catch(() => {}).then(() => { if (wanted === i) for (const [n, o] of shown) o.classList.toggle('on', n === i); });
}
$('#picker').append(...skies.map(([name], i) => { const b = make('button', { type: 'button', onclick: () => sky(i) }, make('img', { src: `img/sky-${i}-s.webp`, alt: '', width: 220, height: 138 }), name); b.setAttribute('aria-pressed', i === 1); return b; }));

// Previews
const tabs = D.previews.map((p, i) => { const b = make('button', { type: 'button', textContent: p.name, id: 'tab' + i, onclick: () => show(i) }); b.setAttribute('role', 'tab'); return b; });
function show(i) {
  tabs.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; });
  const p = D.previews[i], v = $('#view');
  v.setAttribute('aria-labelledby', 'tab' + i);
  Object.assign(v.querySelector('img'), { src: `img/${p.img}.webp`, alt: p.name + ' in the game' });
  v.querySelector('figcaption').textContent = p.text;
}
$('#tabs').append(...tabs);
$('#tabs').addEventListener('keydown', e => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step) return;
  e.preventDefault(); const n = (tabs.indexOf(document.activeElement) + step + tabs.length) % tabs.length; show(n); tabs[n].focus();
});
show(0);

// Characters and blades
const pic = ([name, img]) => make('figure', {}, make('img', { src: `img/${img}.webp`, alt: name, loading: 'lazy' }), make('figcaption', { textContent: name }));
$('#figures').append(...D.figures.map(pic));
$('#blades').append(...D.blades.map(pic));

// Texture packs
const pack = name => {
  for (const b of $('#packs').children) b.setAttribute('aria-pressed', b.textContent === name);
  $('#packB').src = `img/pack-${name}.webp`; $('#packB').alt = `The same garden with the ${name} pack`; $('#packName').textContent = name;
};
$('#packs').append(...D.packs.slice(1).map(n => make('button', { type: 'button', textContent: n, onclick: () => pack(n) })));
$('#packA').src = `img/pack-${D.packs[0]}.webp`; pack('Neon');
$('#compare input').addEventListener('input', e => $('#compare').style.setProperty('--at', e.target.value + '%'));

// Modules
const cats = [...new Set(D.modules.map(m => m[0]))]; let cat = 'All';
function list() {
  const q = $('#search').value.trim().toLowerCase();
  const hits = D.modules.filter(m => (cat === 'All' || m[0] === cat) && (!q || (m[1] + ' ' + m[2]).toLowerCase().includes(q)));
  for (const b of $('#cats').children) b.setAttribute('aria-pressed', b.dataset.cat === cat);
  $('#list').replaceChildren(...cats.filter(c => hits.some(m => m[0] === c)).flatMap(c => [make('h3', { textContent: c }), make('dl', {}, ...hits.filter(m => m[0] === c).map(m => make('div', {}, make('dt', { textContent: m[1] }), make('dd', { textContent: m[2] }))))]));
  if (!hits.length) $('#list').append(make('p', { className: 'none', textContent: 'No module matches that. Try a shorter word, or pick All.' }));
}
$('#cats').append(...['All', ...cats].map(c => { const b = make('button', { type: 'button', textContent: c, onclick: () => { cat = c; list(); } }); b.dataset.cat = c; return b; }));
$('#search').addEventListener('input', list);
list();
}

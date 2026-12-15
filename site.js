/* Serenity Aveda Day Spa: wiring shared by every page. Facts come from serenityavdayspa.com (see NOTES.md). */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Menu */
  const btn = $('.menu-btn'), nav = $('#nav');
  if (btn) {
    const set = open => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu'; };
    btn.onclick = () => set(!nav.classList.contains('open'));
    nav.addEventListener('click', e => e.target.closest('a') && set(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); } });
  }

  /* Open now, in Fort Lauderdale time. Hours are [open, close] on a 24-hour clock; null = closed. */
  const WEEK = [[10,17],[10,17],[9,19],[9,19],[9,19],[9,19],[9,19]];           // Sunday first
  const HOLIDAYS = { '2026-12-24':[9,15], '2026-12-25':null, '2026-12-26':[10,19], '2026-12-31':[9,15], '2027-01-01':null, '2027-01-02':[10,19] };
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
  const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const hours = d => key(d) in HOLIDAYS ? HOLIDAYS[key(d)] : WEEK[d.getDay()];
  const fmt = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
  const status = () => {
    const h = now.getHours() + now.getMinutes() / 60, t = hours(now);
    if (t && h >= t[0] && h < t[1]) return [true, `Open now until ${fmt(t[1])}`];
    if (t && h < t[0]) return [false, `Opens today at ${fmt(t[0])}`];
    for (let i = 1; i < 8; i++) {
      const d = new Date(now); d.setDate(d.getDate() + i);
      if (hours(d)) return [false, `Opens ${i === 1 ? 'tomorrow' : d.toLocaleDateString('en-US', { weekday: 'long' })} at ${fmt(hours(d)[0])}`];
    }
  };
  $$('[data-open]').forEach(e => { const [on, text] = status(); e.textContent = text; e.classList.toggle('is-open', on); });
  $$('[data-holiday]').forEach(e => { e.hidden = key(now) > '2027-01-02'; });
  $$('[data-day]').forEach(e => e.classList.toggle('today', e.dataset.day.split(',').includes(String(now.getDay()))));
  $$('[data-year]').forEach(e => { e.textContent = now.getFullYear(); });

  /* Photo viewer */
  const dlg = $('#viewer');
  if (dlg) {
    const img = $('img', dlg), cap = $('.cap', dlg); let list = [], at = 0;
    const show = i => { at = (i + list.length) % list.length; const s = $('img', list[at]); img.src = s.getAttribute('src'); img.alt = s.alt; cap.textContent = `${s.alt} (${at + 1} of ${list.length})`; };
    $$('.shot').forEach(b => b.onclick = () => { list = $$('.shot').filter(x => !x.hidden); show(list.indexOf(b)); dlg.showModal(); });
    $('.prev', dlg).onclick = () => show(at - 1);
    $('.next', dlg).onclick = () => show(at + 1);
    $('.close', dlg).onclick = () => dlg.close();
    dlg.addEventListener('click', e => e.target === dlg && dlg.close());
    dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  }
  $$('[data-filter]').forEach(b => b.onclick = () => {
    $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.shot').forEach(s => { s.hidden = b.dataset.filter !== 'all' && s.dataset.kind !== b.dataset.filter; });
  });

  /* Request form: not connected in this demo */
  const form = $('#request');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const s = $('.status', form);
    s.hidden = false;
    s.textContent = 'Demo only: your request was not sent. To book now, call 954-525-7774 or use online booking.';
    s.focus();
  });

  /* Service menu page */
  const menu = $('#menu');
  if (menu) {
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const price = ([label, cost, member]) => `<li><span>${esc(label)}</span><b>${esc(cost)}</b>${member ? `<em>Member ${member}</em>` : ''}</li>`;
    const item = s => `<article class="item" id="${s.id}" tabindex="-1"><div><h3>${esc(s.n)}${s.tag ? ` <span class="tag">${s.tag}</span>` : ''}</h3>${s.d ? `<p>${esc(s.d)}</p>` : ''}${s.couples ? '<p class="couples">Available as a couples massage</p>' : ''}</div><ul class="prices">${s.p.map(price).join('')}</ul></article>`;
    menu.innerHTML = MENU.map(c => `<section class="cat" id="${c.id}"><div class="cat-head"><img src="img/${c.img}.webp" alt="${esc(c.alt)}" loading="lazy"><h2>${esc(c.name)}</h2><p>${esc(c.intro)}</p><a class="btn" href="https://www.vagaro.com/serenityavedadayspa" target="_blank" rel="noopener">Book online</a></div><div class="items">${c.items.map(item).join('')}</div></section>`).join('');
    const cats = $('#cats');
    cats.innerHTML = MENU.map(c => `<a href="#${c.id}">${esc(c.name)}</a>`).join('');
    const links = $$('a', cats);
    const seen = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => { const on = a.hash === '#' + e.target.id; on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on) cats.scrollTo({ left: a.offsetLeft - cats.offsetLeft - 16, behavior: 'smooth' }); });
    }), { rootMargin: '-30% 0px -65% 0px' });
    $$('.cat').forEach(c => seen.observe(c));
    const q = $('#find'), none = $('#none'), count = $('#count');
    q.addEventListener('input', () => {
      const t = q.value.trim().toLowerCase(); let n = 0;
      $$('.cat').forEach(c => {
        const whole = t && $('h2', c).textContent.toLowerCase().includes(t); let any = 0;
        $$('.item', c).forEach(i => { const hit = !t || whole || i.textContent.toLowerCase().includes(t); i.hidden = !hit; any += hit; });
        c.hidden = !any; n += any;
      });
      none.hidden = n > 0; count.textContent = t ? `${n} ${n === 1 ? 'service' : 'services'} found` : '';
    });
    const jump = () => { const t = location.hash && document.getElementById(location.hash.slice(1)); if (!t) return; $$('.item.hit').forEach(i => i.classList.remove('hit')); if (t.matches('.item')) t.classList.add('hit'); t.scrollIntoView({ behavior: 'instant' }); };
    addEventListener('hashchange', jump);
    jump(); addEventListener('load', jump);
  }
})();

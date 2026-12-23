(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ----- split the name into letters ----- */
  let n = 0;
  $$('.word').forEach(w => {
    w.innerHTML = [...w.textContent].map(c => `<span class="ch" style="--i:${n++}">${c}</span>`).join('');
  });

  /* ----- fill the calendar and cinema seats ----- */
  $('#cal').innerHTML = Array.from({length: 21}, (_, i) =>
    [2, 9, 11, 17, 19].includes(i) ? `<i class="ev" style="animation-delay:${(i % 7) * .3}s"></i>` : '<i></i>').join('');
  $('#seats').innerHTML = Array.from({length: 27}, (_, i) => {
    const order = [12, 13, 14, 4, 22, 23].indexOf(i);
    return order > -1 ? `<i class="pick" style="animation-delay:${order * .35}s"></i>` : '<i></i>';
  }).join('');

  /* ----- copy the skill bands so they loop without a gap ----- */
  $$('.track').forEach(t => { t.innerHTML = t.innerHTML.repeat(4); });

  /* ----- loader ----- */
  const loader = $('#loader');
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    loader.classList.add('done');
    document.body.classList.add('ready');
  };
  if (calm) finish();
  else {
    const start = performance.now();
    const step = now => {
      const p = Math.min((now - start) / 1100, 1);
      $('#loaderFill').style.transform = `scaleX(${p})`;
      $('#loaderNum').textContent = Math.round(p * 100) + '%';
      p < 1 ? requestAnimationFrame(step) : finish();
    };
    requestAnimationFrame(step);
    setTimeout(finish, 2000);
  }

  /* ----- typing effect ----- */
  const roles = ['web developer', 'TCET student', 'Node.js builder', 'Python learner'];
  const typed = $('#typed');
  let role = 0, len = roles[0].length, deleting = true;
  function type() {
    len += deleting ? -1 : 1;
    typed.textContent = roles[role].slice(0, len);
    let wait = deleting ? 40 : 85;
    if (!deleting && len === roles[role].length) { deleting = true; wait = 1600; }
    else if (deleting && len === 0) { deleting = false; role = (role + 1) % roles.length; wait = 300; }
    setTimeout(type, wait);
  }
  if (!calm) setTimeout(type, 3200);

  /* ----- particle network behind the hero ----- */
  const canvas = $('#net'), ctx = canvas.getContext('2d'), hero = $('#home');
  let W = 0, H = 0, dots = [], pointer = {x: -999, y: -999}, visible = true, frame = 0;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = hero.offsetWidth; H = hero.offsetHeight;
    canvas.width = W * d; canvas.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    dots = Array.from({length: Math.min(90, Math.round(W * H / 13000))}, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5
    }));
    if (calm) draw();
  }
  function line(a, b, max) {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > max) return;
    ctx.strokeStyle = `rgba(184,255,44,${(1 - d / max) * .35})`;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(184,255,44,.75)';
    dots.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.hypot(dx, dy);
      if (d < 110 && d > 0) { p.x += dx / d * 1.4; p.y += dy / d * 1.4; }
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fill();
      for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 115);
      line(p, pointer, 180);
    });
  }
  function loop() {
    frame = 0;
    if (!visible) return;
    draw();
    frame = requestAnimationFrame(loop);
  }
  size();
  document.fonts.ready.then(size);
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; size(); } });
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    pointer = {x: e.clientX - r.left, y: e.clientY - r.top};
  });
  hero.addEventListener('pointerleave', () => pointer = {x: -999, y: -999});
  if (!calm) new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !frame) loop();
  }).observe(hero);

  /* ----- animate things in as they scroll into view ----- */
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in'); seen.unobserve(e.target);
      if (!calm && e.target.classList.contains('title')) scramble(e.target);
    }
  }));
  $$('[data-reveal]').forEach(el => seen.observe(el));

  function scramble(el) {
    const text = el.textContent, glyphs = '<>{}[]/#*+=01';
    el.setAttribute('aria-label', text);
    let f = 0;
    const t = setInterval(() => {
      f++;
      el.textContent = [...text].map((c, i) => c === ' ' || i < f / 18 * text.length ? c : glyphs[Math.random() * glyphs.length | 0]).join('');
      if (f >= 18) clearInterval(t);
    }, 40);
  }

  /* ----- about text lights up word by word ----- */
  const about = $('#aboutText');
  about.innerHTML = about.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', about);

  /* ----- everything that follows the scroll position ----- */
  const nav = $('#nav'), progress = $('#progress');
  const links = $$('#menu a');
  const nameLines = $$('.word'), codebox = $('.codebox');
  function onScroll() {
    if (!calm) {
      const k = innerWidth > 900 ? Math.min(scrollY, 900) : 0;
      nameLines[0].style.translate = `${-k * .18}px 0`;
      nameLines[1].style.translate = `${k * .18}px 0`;
      codebox.style.translate = `0 ${k * .2}px`;
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    nav.classList.toggle('stuck', scrollY > 20);
    if (!calm) {
      const r = about.getBoundingClientRect();
      const p = (innerHeight * .9 - r.top) / (r.height + innerHeight * .25);
      words.forEach((w, i) => w.classList.toggle('off', i >= p * words.length));
    }
    let current = '';
    links.forEach(a => {
      if ($(a.hash).getBoundingClientRect().top < innerHeight * .4) current = a.hash;
    });
    links.forEach(a => a.classList.toggle('active', a.hash === current));
  }
  addEventListener('scroll', onScroll, {passive: true});
  onScroll();

  /* ----- mobile menu ----- */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  }
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ----- page transition when you click a link ----- */
  const wipe = $('#wipe');
  let busy = false;
  function jump(target) {
    const top = target.id === 'home' ? 0 : target.getBoundingClientRect().top + scrollY - 40;
    scrollTo({top, behavior: 'instant'});
    target.setAttribute('tabindex', '-1');
    target.focus({preventScroll: true});
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const target = $(a.getAttribute('href'));
    setMenu(false);
    if (calm) return jump(target);
    if (busy) return;
    busy = true;
    wipe.classList.add('in');
    setTimeout(() => {
      jump(target);
      wipe.classList.replace('in', 'out');
      setTimeout(() => { wipe.classList.remove('out'); busy = false; }, 600);
    }, 580);
  }));

  /* ----- project filter with smooth rearranging ----- */
  const cards = $$('.card');
  $$('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === btn));
    const before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
    cards.forEach(c => { c.hidden = f !== 'all' && !c.dataset.tags.split(' ').includes(f); });
    const shown = cards.filter(c => !c.hidden);
    cards.forEach(c => c.classList.remove('wide'));
    if (shown.length % 2) shown[0].classList.add('wide');
    if (calm) return;
    shown.forEach((c, i) => {
      const old = before.get(c), now = c.getBoundingClientRect();
      c.animate(old
        ? [{transform: `translate(${old.left - now.left}px, ${old.top - now.top}px)`}, {transform: 'none'}]
        : [{opacity: 0, transform: 'scale(.8) translateY(40px)'}, {opacity: 1, transform: 'none'}],
        {duration: 550, delay: old ? 0 : i * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards'});
    });
  }));

  /* ----- project pop-up that grows out of the card ----- */
  const detail = $('#detail'), dBody = $('#dBody');
  let origin, returnTo, closing = false;
  function shrunk() {
    const a = origin.getBoundingClientRect(), b = detail.getBoundingClientRect();
    if (!a.width) return 'scale(.8)';
    return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width}, ${a.height / b.height})`;
  }
  function openProject(card, from = card) {
    if (detail.open) return;
    origin = from;
    returnTo = from === card ? $('.details', card) : from;
    const scene = $('.scene', card).cloneNode(true), text = $('.text', card).cloneNode(true);
    $$('[id]', scene).forEach(el => el.removeAttribute('id'));
    $('.details', text).remove();
    $('h3', text).id = 'dTitle';
    $$('.features li', text).forEach((li, i) => li.style.setProperty('--i', i));
    dBody.replaceChildren(scene, text);
    detail.showModal();
    detail.scrollTop = 0;
    document.documentElement.classList.add('locked');
    if (!calm) detail.animate([{transform: shrunk(), opacity: .2}, {transform: 'none', opacity: 1}],
      {duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)'});
  }
  function closeProject() {
    if (!detail.open || closing) return;
    const done = () => { closing = false; detail.close(); returnTo.focus({preventScroll: true}); };
    if (calm) return done();
    closing = true;
    const a = detail.animate([{transform: 'none', opacity: 1}, {transform: shrunk(), opacity: 0}],
      {duration: 340, easing: 'ease-in', fill: 'forwards'});
    a.onfinish = () => { done(); a.cancel(); };
  }
  cards.forEach(c => c.addEventListener('click', e => { if (!e.target.closest('a')) openProject(c); }));
  $('#close').addEventListener('click', closeProject);
  detail.addEventListener('click', e => { if (e.target === detail) closeProject(); });
  detail.addEventListener('cancel', e => { e.preventDefault(); closeProject(); });
  detail.addEventListener('close', () => document.documentElement.classList.remove('locked'));

  /* ----- terminal (add your own commands to this list) ----- */
  const out = $('#termOut'), cmd = $('#cmd');
  const titles = cards.map(c => $('h3', c).textContent);
  const email = $('#mail').textContent;
  const commands = {
    help: ['Commands: about, skills, projects, contact, clear', 'Open a project with: open 1 (up to open 5)'],
    about: ['Hitesh Singh. Web developer and student at TCET.', 'Currently learning Python.'],
    skills: ['Front end: HTML, CSS, JavaScript', 'Back end: Node.js, Express, PHP', 'Database: MongoDB', 'Learning: Python'],
    projects: [...titles.map((t, i) => `${i + 1}. ${t}`), 'Type open 1 to see one.'],
    contact: [`Email: ${email}`, 'GitHub: github.com/Hitesh-singh1', 'LinkedIn and Instagram are in the Contact section.'],
    'sudo hire hitesh': ['Permission granted ✓', `Send the offer to ${email}`]
  };
  function print(text, cls, delay = 0) {
    const p = document.createElement('p');
    p.textContent = text;
    if (cls) p.className = cls;
    p.style.animationDelay = delay + 'ms';
    out.append(p);
  }
  function run(raw) {
    const c = raw.trim().toLowerCase();
    if (!c) return;
    if (c === 'clear') return out.replaceChildren();
    print('$ ' + c, 'me');
    const m = c.match(/^open\s+([1-5])$/);
    if (m) { print(`Opening ${titles[m[1] - 1]}...`); openProject(cards[m[1] - 1], cmd); }
    else (Object.hasOwn(commands, c) ? commands[c] : [`Command not found: ${c}. Try help.`]).forEach((t, i) => print(t, '', i * 90));
    out.scrollTop = out.scrollHeight;
  }
  $('#termForm').addEventListener('submit', e => { e.preventDefault(); run(cmd.value); cmd.value = ''; });
  $$('#chips button').forEach(b => b.addEventListener('click', () => run(b.textContent)));

  /* ----- sparks wherever you click ----- */
  addEventListener('click', e => {
    if (calm || !e.detail) return;
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('i'), a = i / 8 * Math.PI * 2;
      s.className = 'spark';
      s.style.left = e.clientX + 'px';
      s.style.top = e.clientY + 'px';
      document.body.append(s);
      s.animate([{transform: 'translate(-50%,-50%)', opacity: 1}, {transform: `translate(${Math.cos(a) * 42}px, ${Math.sin(a) * 42}px) scale(0)`, opacity: 0}],
        {duration: 500, easing: 'ease-out'}).onfinish = () => s.remove();
    }
  });

  /* ----- copy email ----- */
  const copy = $('#copy');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#mail').textContent);
      copy.textContent = 'Copied ✓';
    } catch {
      getSelection().selectAllChildren($('#mail'));
      copy.textContent = 'Selected, now copy it';
    }
    setTimeout(() => copy.textContent = 'Copy email', 2000);
  });

  /* ----- mouse effects: 3D tilt, spotlight, magnetic buttons, cursor ----- */
  if (!mouse || calm) return;
  $$('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const k = el.closest('.wide') ? 5 : 10;
      el.style.setProperty('--mx', x * 100 + '%');
      el.style.setProperty('--my', y * 100 + '%');
      el.style.transform = `perspective(900px) rotateX(${(.5 - y) * k}deg) rotateY(${(x - .5) * k}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * .22}px ${(e.clientY - r.top - r.height / 2) * .35}px`;
    });
    el.addEventListener('pointerleave', () => el.style.translate = '');
  });
  const cursor = $('#cursor');
  let tx = 0, ty = 0, cx = 0, cy = 0, moving = false;
  function follow() {
    cx += (tx - cx) * .18; cy += (ty - cy) * .18;
    cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    moving = Math.abs(tx - cx) + Math.abs(ty - cy) > .3;
    if (moving) requestAnimationFrame(follow);
  }
  addEventListener('pointermove', e => {
    tx = e.clientX; ty = e.clientY;
    if (!cursor.classList.contains('on')) { cx = tx; cy = ty; }
    cursor.classList.add('on');
    cursor.classList.toggle('big', !!e.target.closest('a, button'));
    if (!moving) { moving = true; requestAnimationFrame(follow); }
  });
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('on'));
})();

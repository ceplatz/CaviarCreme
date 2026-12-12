(() => {
  const d = document, body = d.body;
  d.documentElement.classList.add('js');
  d.getElementById('yr').textContent = new Date().getFullYear();

  // scroll reveals
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 }) : null;
  d.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  // carousels
  d.querySelectorAll('.car-wrap').forEach(w => {
    const car = w.querySelector('.carousel');
    w.querySelectorAll('.car-btn').forEach(b => b.addEventListener('click', () => {
      const step = car.querySelector('figure').getBoundingClientRect().width + 18;
      car.scrollBy({ left: (b.classList.contains('next') ? 1 : -1) * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
  });

  // enquiry form -> Formspree (paste your form's endpoint below)
  const FORM_ENDPOINT = 'https://formspree.io/f/REPLACE_WITH_FORM_ID';
  const FALLBACK_EMAIL = 'hello@caviarcreme.example';
  const form = d.getElementById('form'), msg = d.getElementById('formMsg');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type=submit]'), v = n => form.elements[n].value.trim();
    if (FORM_ENDPOINT.includes('REPLACE_WITH')) {          // not connected yet: open the mail app instead
      location.href = 'mailto:' + FALLBACK_EMAIL + '?subject=' + encodeURIComponent('Enquiry — Caviar Crème') +
        '&body=' + encodeURIComponent(`Name: ${v('name')}\nEmail: ${v('email')}\n\n${v('message')}`);
      return;
    }
    btn.disabled = true; const label = btn.textContent; btn.textContent = 'Sending…'; msg.textContent = '';
    try {
      const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.status);
      form.reset(); form.classList.add('sent');
      msg.textContent = 'Thank you. Your enquiry has reached us, and we will be in touch.';
      btn.hidden = true;
    } catch (_) {
      msg.textContent = 'Something went wrong. Please try again, or write to us directly.';
      btn.disabled = false; btn.textContent = label;
    }
  });

  // ---------- spotlight reveal ----------
  const intro = d.getElementById('intro'), stage = d.getElementById('stage'),
        pool = d.getElementById('pool'), skipBtn = d.getElementById('skip');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width:700px)').matches;
  const sfx = small ? '-sm' : '';

  // mood shots, building rhythm: [file, aspect ratio, hold ms, dark gap ms]
  const shots = [
    ['07-mood-lips-over-tub',     1,           1150, 520],   // the tease
    ['05-mood-lips-tongue-emblem',1672/941,     950, 400],   // anticipation
    ['06-mood-couple-spoon',      1312/1199,    800, 300],   // the offering
    ['04-mood-lips-gold-spoon',   1672/551,     650, 220],   // the taste, gold on the lip
  ];

  let cancelled = false;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function finish() {
    if (intro.classList.contains('done')) return;
    intro.classList.add('done');
    body.classList.remove('locked');
    setTimeout(() => intro.remove(), 1800);
  }
  skipBtn.addEventListener('click', () => { cancelled = true; finish(); });

  const load = src => new Promise(res => {
    const im = new Image(); im.src = src;
    (im.decode ? im.decode() : Promise.reject()).then(() => res(im), () => { im.onload = () => res(im); im.onerror = () => res(im); });
  });

  async function run() {
    const imgs = Promise.all(shots.map(s => load(`img/${s[0]}${sfx}.webp`)));
    const ready = await Promise.race([imgs, sleep(3500).then(() => null)]);
    if (!ready) return finish();               // slow connection: skip straight to the page
    const logo = d.getElementById('introLogo');

    if (reduce) {                              // gentle: logo fades up, then the page
      pool.animate([{opacity:0},{opacity:1}], {duration:1400, fill:'forwards', easing:'ease'});
      await sleep(2600); return finish();
    }

    await sleep(700);                          // true black, a beat of nothing
    for (let i = 0; i < shots.length && !cancelled; i++) {
      const [, ar, hold, gap] = shots[i];
      const el = d.createElement('div');
      el.className = 'shot'; el.style.setProperty('--ar', ar);
      el.appendChild(ready[i]); stage.appendChild(el);
      // snap down: flashbulb overexposure, then settle; slow drift while held
      el.animate([
        {opacity:0, filter:'brightness(3.2) contrast(1.3)', transform:'scale(1.045)'},
        {opacity:1, filter:'brightness(2.0) contrast(1.2)', transform:'scale(1.045)', offset:.08},
        {opacity:1, filter:'brightness(1.05) contrast(1.08)', transform:'scale(1.05)', offset:.22},
        {opacity:1, filter:'brightness(1) contrast(1.05)', transform:'scale(1.075)'}
      ], {duration: hold, fill:'forwards', easing:'linear'});
      await sleep(hold);
      el.remove();                             // hard cut to black
      await sleep(gap);
    }
    if (cancelled) return;

    // final flash resolves to the logo in a soft pool of light
    pool.animate([{opacity:0},{opacity:1,offset:.06},{opacity:1}], {duration:2400, fill:'forwards', easing:'linear'});
    logo.animate([
      {opacity:0, filter:'brightness(3) blur(2px)', letterSpacing:'0'},
      {opacity:1, filter:'brightness(1.6) blur(0)', offset:.1},
      {opacity:1, filter:'brightness(1)'}
    ], {duration:2400, fill:'forwards', easing:'ease-out'});
    await sleep(2500);
    if (!cancelled) finish();                  // overlay fades over the hero beneath
  }
  run();
})();

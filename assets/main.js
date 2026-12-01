{
  /* ===== Configuración ===== */
  const WA_NUMBER = '5491121609786';
  // Motor de reservas actual del hotel (SimpleBooking). Verificar con el proveedor
  // el formato exacto de los parámetros de fechas y huéspedes antes de publicar.
  const BOOKING_BASE = 'https://www.simplebooking.it/ibe2/hotel/10992';

  const wa = (msg) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const MONTHS = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const nice = (s) => { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); return `${d} ${MONTHS[m - 1]}`; };

  /* Si una foto no carga, se oculta y queda el fondo del recuadro */
  document.querySelectorAll('.ph img').forEach((im) => {
    const hide = () => { im.style.display = 'none'; };
    if (im.complete && !im.naturalWidth) hide(); else im.addEventListener('error', hide);
  });

  /* ===== Links de WhatsApp con mensaje según el botón ===== */
  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = wa(a.dataset.wa || 'Hola, quería hacer una consulta sobre Ñikén Hotel & Spa.');
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* ===== Header: transparente sobre el hero, sólido al bajar ===== */
  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('solid', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ===== Menú móvil ===== */
  const drawer = document.querySelector('.drawer');
  document.querySelectorAll('[data-menu]').forEach((b) => b.addEventListener('click', () => {
    const open = !drawer.classList.contains('open');
    drawer.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }));

  /* ===== Barras de reserva ===== */
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 864e5);
  const forms = [...document.querySelectorAll('.book')];

  const state = { in: iso(today), out: iso(tomorrow), adults: 2, kids: 0, rooms: 1, promo: '' };

  const guestsText = () => {
    const p = state.adults + state.kids;
    return `${p} ${p === 1 ? 'huésped' : 'huéspedes'} · ${state.rooms} ${state.rooms === 1 ? 'hab.' : 'habs.'}`;
  };

  const sync = () => {
    forms.forEach((f) => {
      const i = f.querySelector('[data-in]'), o = f.querySelector('[data-out]');
      if (i) { i.value = state.in; i.min = iso(today); }
      if (o) { o.value = state.out; o.min = state.in; }
      f.querySelectorAll('[data-guests-text]').forEach((el) => (el.textContent = guestsText()));
      f.querySelectorAll('output[data-k]').forEach((el) => (el.textContent = state[el.dataset.k]));
    });
    document.querySelectorAll('[data-mobile-summary]').forEach((el) => (el.textContent = `${nice(state.in)} – ${nice(state.out)} · ${guestsText()}`));
  };

  const limits = { adults: [1, 8], kids: [0, 6], rooms: [1, 5] };

  forms.forEach((f) => {
    const i = f.querySelector('[data-in]'), o = f.querySelector('[data-out]');
    i && i.addEventListener('change', () => {
      state.in = i.value || iso(today);
      if (state.out <= state.in) { const d = new Date(state.in + 'T12:00'); d.setDate(d.getDate() + 1); state.out = iso(d); }
      sync();
    });
    o && o.addEventListener('change', () => { state.out = o.value; if (state.out <= state.in) { const d = new Date(state.in + 'T12:00'); d.setDate(d.getDate() + 1); state.out = iso(d); } sync(); });

    const toggle = f.querySelector('.guests-toggle'), pop = f.querySelector('.pop');
    toggle && toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const show = !pop.classList.contains('show');
      pop.classList.toggle('show', show);
      toggle.setAttribute('aria-expanded', show);
    });
    pop && pop.addEventListener('click', (e) => e.stopPropagation());
    f.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.step, d = Number(b.dataset.d), [mn, mx] = limits[k];
      state[k] = Math.min(mx, Math.max(mn, state[k] + d));
      sync();
    }));

    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const promoInput = f.parentElement.querySelector('[data-promo]');
      state.promo = promoInput ? promoInput.value.trim() : '';
      const guests = Array(state.adults).fill('A').concat(Array(state.kids).fill('C')).join(',');
      const p = new URLSearchParams({ hid: '10992', lang: 'ES', cur: 'ARS', in: state.in, out: state.out, guests, rooms: state.rooms });
      if (state.promo) p.set('coupon', state.promo);
      window.open(`${BOOKING_BASE}/?${p}`, '_blank', 'noopener') || (location.href = `${BOOKING_BASE}/?${p}`);
    });
  });

  document.addEventListener('click', () => document.querySelectorAll('.pop.show').forEach((p) => p.classList.remove('show')));

  document.querySelectorAll('[data-promo-toggle]').forEach((b) => b.addEventListener('click', () => {
    const box = b.closest('.book-zone').querySelector('.promo-field');
    box.classList.toggle('show');
    if (box.classList.contains('show')) box.querySelector('input').focus();
  }));

  /* ===== Diálogo de reserva (header, celular) ===== */
  const dlg = document.querySelector('.book-dialog');
  document.querySelectorAll('[data-book]').forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault();
    if (drawer && drawer.classList.contains('open')) { drawer.classList.remove('open'); document.body.style.overflow = ''; }
    dlg && dlg.showModal();
  }));
  dlg && dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));

  sync();

  /* ===== Tabs ===== */
  document.querySelectorAll('[role=tablist]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role=tab]')];
    const select = (t) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', on);
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach((t, idx) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        n.focus(); select(n);
      });
    });
  });

  /* ===== Carrusel ===== */
  document.querySelectorAll('[data-rail]').forEach((wrap) => {
    const rail = wrap.querySelector('.rail');
    const go = (dir) => {
      const card = rail.firstElementChild; if (!card) return;
      rail.scrollBy({ left: dir * (card.getBoundingClientRect().width + 24), behavior: 'smooth' });
    };
    wrap.querySelector('[data-prev]').addEventListener('click', () => go(-1));
    wrap.querySelector('[data-next]').addEventListener('click', () => go(1));
    rail.tabIndex = 0;
    rail.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  });

  /* ===== Aparición al hacer scroll ===== */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  document.querySelectorAll('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));


  /* ===== Cifras tipo tragamonedas ===== */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const factNums = [...document.querySelectorAll('.fact b')];
  if (factNums.length && !reduce) {
    factNums.forEach((b) => {
      const unit = b.querySelector('i');
      const digits = (b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent : '').trim();
      if (!/^\d+$/.test(digits)) return;
      b.setAttribute('aria-label', digits + (unit ? ' ' + unit.textContent : ''));
      b.firstChild.remove();
      const frag = document.createDocumentFragment();
      [...digits].forEach((d, i) => {
        const reel = document.createElement('span'); reel.className = 'reel'; reel.setAttribute('aria-hidden', 'true');
        const sizer = document.createElement('span'); sizer.className = 'sizer'; sizer.textContent = d;
        const strip = document.createElement('span'); strip.className = 'strip';
        const seq = []; for (let c = 0; c < 2; c++) for (let n = 0; n < 10; n++) seq.push(n);
        for (let n = 0; n <= Number(d); n++) seq.push(n);
        strip.innerHTML = seq.map((n) => `<span>${n}</span>`).join('');
        strip.dataset.steps = seq.length - 1;
        strip.dataset.delay = i * 90;
        reel.append(sizer, strip); frag.append(reel);
      });
      b.insertBefore(frag, unit || null);
    });
    const spin = (fact) => fact.querySelectorAll('.strip').forEach((st) => {
      st.style.transition = `transform 1s cubic-bezier(.18,.84,.22,1.02) ${st.dataset.delay}ms`;
      requestAnimationFrame(() => { st.style.transform = `translate(-50%, -${st.dataset.steps}em)`; });
    });
    const factsBox = document.querySelector('.facts');
    if ('IntersectionObserver' in window) {
      const fio = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        [...factsBox.querySelectorAll('.fact')].forEach((f, k) => setTimeout(() => spin(f), k * 160));
        fio.disconnect();
      }), { threshold: 0.4 });
      fio.observe(factsBox);
    } else factNums.forEach((b) => spin(b.parentElement));
  }

  /* ===== Galería ===== */
  const gallery = document.querySelector('.gallery');
  if (gallery) {
    const items = [...gallery.querySelectorAll('button')];
    document.querySelectorAll('.chip').forEach((c) => c.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', x === c));
      items.forEach((it) => (it.hidden = !(c.dataset.f === 'todo' || it.dataset.cat === c.dataset.f)));
    }));
    const lb = document.querySelector('.lightbox');
    const stage = lb.querySelector('.lb-stage'), cap = lb.querySelector('.lb-cap');
    let cur = 0;
    const visible = () => items.filter((x) => !x.hidden);
    const show = (i) => {
      const v = visible(); cur = (i + v.length) % v.length;
      const ph = v[cur].querySelector('.ph');
      stage.innerHTML = '';
      const big = ph.cloneNode(true); big.style.aspectRatio = '';
      const im = big.querySelector('img'); if (im) { im.loading = 'eager'; im.src = im.src.replace(/w_\d+,h_\d+/, 'w_1800,h_1200'); } stage.appendChild(big);
      cap.textContent = ph.dataset.label;
    };
    items.forEach((it) => it.addEventListener('click', () => { show(visible().indexOf(it)); lb.showModal(); }));
    lb.querySelector('[data-lb-prev]').addEventListener('click', () => show(cur - 1));
    lb.querySelector('[data-lb-next]').addEventListener('click', () => show(cur + 1));
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  }

  /* ===== Formulario de contacto → WhatsApp ===== */
  const cf = document.querySelector('[data-contact-form]');
  if (cf) cf.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(cf);
    const name = (d.get('nombre') || '').toString().trim();
    const msg = (d.get('mensaje') || '').toString().trim();
    if (!name || !msg) { cf.querySelector('.form-msg').textContent = 'Completá tu nombre y tu consulta.'; return; }
    const fechas = d.get('llegada') ? `\nFechas: ${d.get('llegada')} al ${d.get('salida') || '—'}` : '';
    const text = `Hola, soy ${name}.${fechas}\n${msg}`;
    const link = wa(text);
    cf.querySelector('.form-msg').innerHTML = '';
    const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; a.className = 'link';
    a.textContent = 'Abrir WhatsApp con tu consulta lista para enviar →';
    cf.querySelector('.form-msg').appendChild(a);
    window.open(link, '_blank', 'noopener');
  });

  /* ===== Newsletter (demo) ===== */
  document.querySelectorAll('[data-news]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const out = f.parentElement.querySelector('[data-news-msg]');
    if (out) out.textContent = 'Demo: en la versión final esto se conecta con la lista de correo del hotel.';
  }));

  /* ===== Clima en Necochea (Open-Meteo, sin clave) ===== */
  const w = document.querySelector('[data-weather]');
  if (w) {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=-38.556&longitude=-58.739&current=temperature_2m&timezone=America%2FArgentina%2FBuenos_Aires')
      .then((r) => r.json())
      .then((j) => { const t = Math.round(j.current.temperature_2m); if (!Number.isNaN(t)) { w.querySelector('b').textContent = `${t}°`; w.hidden = false; } })
      .catch(() => {});
  }

  /* Año en el footer */
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
}

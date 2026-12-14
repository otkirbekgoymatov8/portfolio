(() => {
  // Yil
  document.getElementById('year').textContent = new Date().getFullYear();

  // Mobil menyu
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const setMenu = open => {
    menu.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Scroll animatsiyasi
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-visible');
      obs.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Menyuda faol bo'lim
  const links = [...menu.querySelectorAll('a')];
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['top', 'projects', 'experience', 'contact'].forEach(id => { const s = document.getElementById(id); if (s) spy.observe(s); });

  // Forma (Web3Forms orqali yuboradi)
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const show = (msg, isError) => { status.textContent = msg; status.classList.toggle('is-error', !!isError); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach(f => {
      const bad = !f.value.trim();
      f.classList.toggle('is-invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) return show('Iltimos, barcha maydonlarni to‘ldiring.', true);

    const key = form.dataset.accessKey;
    if (!key || key.startsWith('BU_YERGA')) return show('Forma hali sozlanmagan (Web3Forms kaliti kiritilmagan).', true);

    const data = new FormData(form);
    const payload = {
      access_key: key,
      subject: 'Portfolio saytidan yangi xabar',
      from_name: 'Portfolio sayti',
      name: data.get('name'),
      contact: data.get('contact'),
      message: data.get('message'),
      botcheck: data.get('botcheck') ? true : false
    };

    submitBtn.disabled = true;
    show('Yuborilmoqda...');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Xatolik');
      show('Rahmat! Xabaringiz yuborildi, tez orada javob beraman.');
      form.reset();
    } catch (err) {
      show('Yuborib bo‘lmadi. Birozdan so‘ng urinib ko‘ring.', true);
    } finally {
      submitBtn.disabled = false;
    }
  });
})();

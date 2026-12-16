// Gallery page: the art wall, the larger view, visitor drawings and the easel.
(function () {
  var top = document.getElementById('wall-top');
  var bottom = document.getElementById('wall-bottom');
  if (!top) return;

  var GUESTS_SHOWN = 4; // how many visitor drawings to show on each visit
  var art = [];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function frame(piece, index) {
    var f = el('figure', 'frame ' + (piece.shape || 'R'));
    f.style.margin = '0';
    var mat = el('div', 'mat');
    if (piece.src) {
      var img = el('img');
      img.src = piece.src;
      img.alt = piece.alt || piece.title || 'Artwork';
      img.loading = 'lazy';
      mat.appendChild(img);
      var b = el('button', 'open');
      b.type = 'button';
      b.setAttribute('aria-label', 'View ' + (piece.title || 'this piece') + ' larger');
      b.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
      b.addEventListener('click', function () { openPiece(index); });
      f.appendChild(mat);
      f.appendChild(b);
    } else {
      mat.appendChild(el('div', 'placeholder', 'Artwork coming soon'));
      f.appendChild(mat);
    }
    return f;
  }

  function guest(g, i) {
    var tilt = [-3, 2, 3, -2][i % 4];
    var wrap = el('figure', 'guest');
    wrap.style.margin = '0';
    var paper = el('div', 'card-paper');
    paper.style.transform = 'rotate(' + tilt + 'deg)';
    var tape = el('div', 'tape');
    tape.style.transform = 'rotate(' + (-tilt * 2) + 'deg)';
    tape.setAttribute('aria-hidden', 'true');
    var img = el('img');
    img.src = g.src;
    img.alt = 'Drawing by a visitor' + (g.name ? ', ' + g.name : '');
    img.loading = 'lazy';
    paper.appendChild(tape);
    paper.appendChild(img);
    paper.appendChild(el('figcaption', 'who', 'Guest · ' + (g.name || 'anonymous')));
    wrap.appendChild(paper);
    return wrap;
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function render(guests) {
    var half = Math.ceil(art.length / 2);
    var picks = shuffle(guests.slice()).slice(0, GUESTS_SHOWN);
    var halves = [[top, art.slice(0, half), 0], [bottom, art.slice(half), half]];
    halves.forEach(function (h, hi) {
      var wall = h[0], pieces = h[1], offset = h[2];
      var mine = pieces.map(function (p, i) { return frame(p, offset + i); });
      var gs = picks.slice(hi * 2, hi * 2 + 2);
      // Tuck visitor drawings in among the frames rather than at the end.
      [4, 8].forEach(function (pos, gi) {
        if (gs[gi]) mine.splice(Math.min(pos + gi, mine.length), 0, guest(gs[gi], hi * 2 + gi));
      });
      mine.forEach(function (n) { wall.appendChild(n); });
    });
  }

  // ---- Larger view ----
  var dialog = document.getElementById('lightbox');
  var shown = [];
  var current = 0;
  function openPiece(index) {
    shown = art.map(function (p, i) { return p.src ? i : -1; }).filter(function (i) { return i >= 0; });
    current = shown.indexOf(index);
    fill();
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
  }
  function fill() {
    var p = art[shown[current]];
    var box = document.getElementById('lb-art');
    box.innerHTML = '';
    var img = el('img');
    img.src = p.full || p.src;
    img.alt = p.alt || p.title || 'Artwork';
    box.appendChild(img);
    document.getElementById('lb-count').textContent = 'Piece ' + (current + 1) + ' of ' + shown.length;
    document.getElementById('lb-title').textContent = p.title || 'Untitled';
    document.getElementById('lb-meta').textContent = [p.year, p.medium].filter(Boolean).join(' · ');
    document.getElementById('lb-note').textContent = p.note || '';
    var multi = shown.length > 1;
    document.getElementById('lb-prev').hidden = !multi;
    document.getElementById('lb-next').hidden = !multi;
  }
  function go(d) { current = (current + d + shown.length) % shown.length; fill(); }
  document.getElementById('lb-close').addEventListener('click', function () { dialog.close(); });
  document.getElementById('lb-prev').addEventListener('click', function () { go(-1); });
  document.getElementById('lb-next').addEventListener('click', function () { go(1); });
  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });

  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
  }
  Promise.all([getJSON('data/art.json'), getJSON('data/guests.json')]).then(function (res) {
    art = Array.isArray(res[0]) ? res[0] : [];
    render(Array.isArray(res[1]) ? res[1] : []);
  });

  // ---- Easel ----
  var canvas = document.getElementById('sketch');
  var form = document.getElementById('easel-form');
  var status = document.getElementById('easel-status');
  var ctx = canvas.getContext('2d');
  var color = '#2F381C';
  var drawing = false, last = null, empty = true, sent = false;
  // Where finished drawings are sent. Leave empty until a submission service is set up.
  var ENDPOINT = form.dataset.endpoint || '';

  function paper() { ctx.fillStyle = '#FFFDF2'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  paper();
  function pt(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
  }
  function line(a, b) {
    ctx.strokeStyle = color; ctx.lineWidth = canvas.width / 45; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  canvas.addEventListener('pointerdown', function (e) {
    if (sent) return;
    drawing = true; canvas.setPointerCapture(e.pointerId);
    last = pt(e); line(last, last);
    if (empty) { empty = false; status.textContent = 'Looking good.'; }
  });
  canvas.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pt(e); line(last, p); last = p; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { canvas.addEventListener(t, function () { drawing = false; }); });

  form.querySelectorAll('[data-color]').forEach(function (b) {
    b.addEventListener('click', function () {
      color = b.dataset.color;
      form.querySelectorAll('[data-color]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
    });
  });
  document.getElementById('clear').addEventListener('click', function () {
    paper(); empty = true; sent = false;
    document.getElementById('send').disabled = false;
    document.getElementById('clear').textContent = 'Clear';
    status.textContent = 'Fresh page. Pick a colour and draw.';
  });

  function sentToday() {
    try {
      var d = JSON.parse(localStorage.getItem('easel-sent') || '{}');
      var today = new Date().toISOString().slice(0, 10);
      return d.day === today ? d.count : 0;
    } catch (e) { return 0; }
  }
  function markSent() {
    try {
      var today = new Date().toISOString().slice(0, 10);
      localStorage.setItem('easel-sent', JSON.stringify({ day: today, count: sentToday() + 1 }));
    } catch (e) {}
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (empty) { status.textContent = 'Draw something first.'; return; }
    if (!ENDPOINT) {
      status.textContent = 'Guest drawings open soon, so this one can’t be sent yet. Thanks for drawing!';
      return;
    }
    if (sentToday() >= 3) { status.textContent = 'Thanks for all the drawings! Come back tomorrow to send another.'; return; }
    var name = document.getElementById('guest-name').value.trim().slice(0, 24);
    var trap = document.getElementById('website').value;
    var send = document.getElementById('send');
    send.disabled = true;
    status.textContent = 'Sending…';
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name: name, website: trap, image: canvas.toDataURL('image/png') })
    }).then(function (r) {
      if (!r.ok) throw new Error('status ' + r.status);
      sent = true; markSent();
      status.textContent = 'Thanks' + (name ? ', ' + name : '') + '! Your drawing is in the review queue.';
      document.getElementById('clear').textContent = 'Draw another';
    }).catch(function () {
      send.disabled = false;
      status.textContent = 'That didn’t send. Please try again in a moment.';
    });
  });
})();

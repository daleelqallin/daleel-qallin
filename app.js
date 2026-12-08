(function () {
  var DATA = null;
  var view = document.getElementById('view');
  var input = document.getElementById('q');

  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/[\u064b-\u0652\u0640]/g, '')
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function favIds() {
    try { return JSON.parse(localStorage.getItem('daleel_fav') || '[]'); } catch (e) { return []; }
  }
  function setFavs(list) { try { localStorage.setItem('daleel_fav', JSON.stringify(list)); } catch (e) {} }
  function savedPos() {
    try { return JSON.parse(localStorage.getItem('daleel_pos') || 'null'); } catch (e) { return null; }
  }
  function mark(cat) { return esc((cat || 'ق').trim().charAt(0)); }
  function tel(p) { return 'tel:' + String(p || '').replace(/[^\d+]/g, ''); }

  function card(p, full) {
    var food = /^مطاعم/.test(p.cat) || p.cat === 'كافيهات' || p.cat === 'كافتيريا' || p.cat === 'أسماك ومأكولات بحرية';
    var h = '<article class="card">';
    if (p.img) h += '<div class="photo"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy"></div>';
    h += '<h3>' + esc(p.name) + '</h3>';
    h += '<span class="cat">' + esc(p.cat) + '</span>';
    h += '<button class="favbtn' + (favIds().indexOf(p.id) >= 0 ? ' on' : '') + '" data-fav="' + esc(p.id) + '" aria-label="ضيف للمفضلة">★</button>';
    if (p._d != null) h += '<p class="row muted"><b>يبعد عنك:</b> ' + p._d.toFixed(1) + ' كم</p>';
    h += '<p class="row"><b>' + (p.desc ? 'بيقدّم:' : 'النوع:') + '</b> ' + esc(p.desc || p.type || 'مش متاح') + '</p>';
    h += '<p class="row"><b>التليفون:</b> ' + esc(p.phone || 'مش متاح') + '</p>';
    var addrTxt = p.addr || (p.pc ? 'مش متاح — بلس كود: ' + p.pc : 'مش متاح');
    h += '<p class="row"><b>العنوان:</b> ' + esc(addrTxt) + '</p>';
    if (p.hours) h += '<p class="row muted">' + esc(p.hours) + '</p>';
    if (full && p.rating) h += '<p class="row muted"><b>تقييم جوجل:</b> ' + esc(p.rating) + '</p>';
    if (food) h += '<p class="row muted"><b>المنيو:</b> ' + esc(p.menu || 'مش متاح') + '</p>';
    h += '<div class="actions">';
    if (p.phone) h += '<a class="btn btn-primary" href="' + esc(tel(p.phone)) + '">اتصل</a>';
    h += '<a class="btn btn-ghost" href="' + esc(p.link) + '" target="_blank" rel="noreferrer">افتح على الخريطة</a>';
    if (full) h += '<button class="btn btn-ghost" data-share="' + esc(p.id) + '">شارك المكان</button>';
    h += '</div></article>';
    return h;
  }

  function home() {
    var counts = {};
    DATA.places.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    var h = '<button class="btn btn-primary near" id="near">📍 الأقرب ليّا</button>';
    h += '<div class="grid">';
    DATA.categories.forEach(function (c) {
      h += '<a class="tile" href="#/c/' + encodeURIComponent(c) + '">';
      h += '<span class="mark">' + mark(c) + '</span>';
      h += '<span><span class="t-name">' + esc(c) + '</span><br><span class="t-count">' + (counts[c] || 0) + ' مكان</span></span>';
      h += '</a>';
    });
    h += '</div>';
    view.innerHTML = h;
  }

  function list(places, title, note) {
    var h = '<a class="back" href="#/">→ كل التصنيفات</a>';
    if (title) h += '<h2 style="font-size:18px;margin:0 0 10px">' + esc(title) + '</h2>';
    h += '<p class="row muted" style="margin-bottom:10px">' + places.length + ' مكان' + (note ? ' — ' + esc(note) : '') + '</p>';
    if (!places.length) h += '<p class="loading">مفيش نتايج</p>';
    places.forEach(function (p) { h += card(p, false); });
    view.innerHTML = h;
  }

  function place(id) {
    var p = DATA.places.filter(function (x) { return x.id === id; })[0];
    if (!p) { view.innerHTML = '<p class="loading">المكان مش موجود</p>'; return; }
    view.innerHTML = '<a class="back" href="#/">→ كل التصنيفات</a>' + card(p, true);
  }

  function fmtDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
    if (!m) return String(s || '');
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return Number(m[3]) + ' ' + months[Number(m[2]) - 1] + ' ' + m[1];
  }
  function about() {
    view.innerHTML = '<div class="about"><h2 style="font-size:18px;margin:0 0 10px">عن الدليل</h2>' +
      '<p>دليل محلات وخدمات مركز قلين — كفر الشيخ. الأسماء والتليفونات والعناوين والتقييمات كلها متجمعة من خرائط جوجل، وكل مكان فيه لينك يفتحه على الخريطة. آخر تحديث: ' + esc(fmtDate(DATA.updated)) + '.</p>' +
      '<p>أوصاف «بيقدّم إيه» مأخوذة من تقييمات الزباين المكتوبة على جوجل، مش من كلام من عندنا.</p>' +
      '<p>أي خانة مش متأكدين منها مكتوب جنبها «مش متاح» — مفيش رقم أو عنوان أو صنف منيو مكتوب بالتخمين. الأرقام والعناوين محتاجة تأكيد بمكالمة قبل الاعتماد عليها.</p>' +
      '<p>التطبيق بيشتغل من غير نت بعد أول فتح.</p></div>';
  }

  function phvars(p) {
    var d = String(p.phone || '').replace(/\D/g, '');
    if (!d) return '';
    var no0 = d.replace(/^0+/, '');
    var last = d.slice(-10);
    return ' ' + d + ' ' + no0 + ' 20' + no0 + ' 0' + last;
  }
  function search(q) {
    var nq = norm(q);
    var words = nq.split(' ').filter(Boolean);
    var res = DATA.places.filter(function (p) {
      if (!words.length) return false;
      var hay = norm(p.name + ' ' + p.type + ' ' + p.addr + ' ' + p.cat + ' ' + (p.note || '') + phvars(p));
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
    var pos = savedPos();
    var note = '';
    if (pos) {
      res.forEach(function (p) { p._d = (p.lat && p.lon) ? distance(pos.lat, pos.lon, p.lat, p.lon) : null; });
      res.sort(function (a, b) {
        if (a._d == null && b._d == null) return 0;
        if (a._d == null) return 1;
        if (b._d == null) return -1;
        return a._d - b._d;
      });
      note = 'مرتب بالمسافة من آخر مكان حددته';
    }
    list(res, 'نتايج البحث', note);
  }

  function route() {
    var h = location.hash || '#/';
    document.querySelectorAll('.tabbar a').forEach(function (a) {
      a.classList.toggle('on', h.indexOf('#' + a.getAttribute('href').slice(1)) === 0);
    });
    if (!DATA) return;
    if (input.value.trim()) { search(input.value); return; }
    if (h.indexOf('#/c/') === 0) {
      var c = decodeURIComponent(h.slice(4));
      list(DATA.places.filter(function (p) { return p.cat === c; }), c);
    } else if (h.indexOf('#/p/') === 0) {
      place(h.slice(4));
    } else if (h === '#/fav') {
      var ids = favIds();
      var favs = DATA.places.filter(function (p) { return ids.indexOf(p.id) >= 0; });
      list(favs, 'المفضلة');
    } else if (h === '#/all') {
      list(DATA.places, 'كل الأماكن');
    } else if (h === '#/about') {
      about();
    } else {
      home();
    }
    window.scrollTo(0, 0);
  }

  function shareText(p) {
    var lines = [p.name];
    if (p.phone) lines.push('تليفون: ' + p.phone);
    if (p.addr) lines.push('العنوان: ' + p.addr);
    lines.push('من دليل قلين: ' + location.origin + location.pathname);
    return lines.join('\n');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-share]');
    if (!b || !DATA) return;
    var id = b.getAttribute('data-share');
    var p = DATA.places.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var txt = shareText(p);
    if (navigator.share) {
      navigator.share({ title: p.name, text: txt }).catch(function () {});
      return;
    }
    var ta = document.createElement('textarea');
    ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); b.textContent = 'تم النسخ'; } catch (err) { b.textContent = 'مش قادر أنسخ'; }
    document.body.removeChild(ta);
    setTimeout(function () { b.textContent = 'شارك المكان'; }, 1800);
  });

  function distTxt(d) {
    if (d < 0.1) return 'أقل من 100 متر';
    if (d < 1) return Math.round(d * 1000) + ' متر';
    return d.toFixed(1) + ' كم';
  }
  function distance(a, b, c, d) {
    var R = 6371, r = Math.PI / 180;
    var dLat = (c - a) * r, dLon = (d - b) * r;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }

  function nearest() {
    var btn = document.getElementById('near');
    if (!navigator.geolocation) { view.innerHTML = '<p class="loading">متصفحك مش بيدعم تحديد الموقع</p>'; return; }
    if (btn) btn.textContent = 'جاري تحديد موقعك…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      var la = pos.coords.latitude, lo = pos.coords.longitude;
      try { localStorage.setItem('daleel_pos', JSON.stringify({ lat: la, lon: lo })); } catch (e) {}
      var list2 = DATA.places.filter(function (p) { return p.lat && p.lon; }).map(function (p) {
        p._d = distance(la, lo, p.lat, p.lon);
        return p;
      }).sort(function (a, b) { return a._d - b._d; }).slice(0, 60);
      var h = '<a class="back" href="#/">→ كل التصنيفات</a>';
      h += '<h2 style="font-size:18px;margin:0 0 10px">الأقرب ليك</h2>';
      h += '<p class="row muted" style="margin-bottom:10px">' + list2.length + ' مكان — مرتب بالمسافة من مكانك</p>';
      list2.forEach(function (p) { h += card(p, false); });
      view.innerHTML = h;
      window.scrollTo(0, 0);
    }, function () {
      home();
      var msg = document.createElement('p');
      msg.className = 'loading';
      msg.textContent = 'مش قادر أحدد موقعك — اختار التصنيف اللي تحتاج';        view.insertBefore(msg, view.firstChild);
    }, { timeout: 10000, maximumAge: 60000 });
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('#near')) { nearest(); return; }
    var f = e.target.closest('[data-fav]');
    if (!f) return;
    var id = f.getAttribute('data-fav');
    var ids = favIds();
    var i = ids.indexOf(id);
    if (i >= 0) { ids.splice(i, 1); f.classList.remove('on'); } else { ids.push(id); f.classList.add('on'); }
    setFavs(ids);
  });

  var t = null;
  input.addEventListener('input', function () {
    clearTimeout(t);
    t = setTimeout(function () { route(); }, 120);
  });

  fetch('./data.json').then(function (r) { return r.json(); }).then(function (d) {
    DATA = d;
    route();
  }).catch(function () {
    view.innerHTML = '<p class="loading">مش قادر أحمّل البيانات. اتأكد من النت وجرب تاني.</p>';
  });

  window.addEventListener('hashchange', route);
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
})();

(function () {
  'use strict';

  var app = document.getElementById('app');
  var state = { site: null, drops: [], products: [], reviews: [] };

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) {
    if (n == null || n === '') return '';
    return state.site.currency + Number(n).toLocaleString('en-US');
  }
  function mailLink(subject, body) {
    return 'mailto:' + state.site.orderEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  function byDrop(id) {
    return state.products.filter(function (p) { return p.drop === id; });
  }
  function dropTitle(id) {
    var d = state.drops.filter(function (x) { return x.id === id; })[0];
    return d ? d.title : '';
  }

  // ---------- components ----------
  function card(p) {
    var imgs = p.images || [];
    var second = imgs[1] ? '<img src="' + esc(imgs[1]) + '" alt="" loading="lazy">' : '';
    return '<a class="card" href="#/product/' + esc(p.slug) + '">' +
      '<div class="media">' +
        (p.soldOut ? '<span class="badge">Sold out</span>' : '') +
        '<img src="' + esc(imgs[0]) + '" alt="' + esc(p.name + ' ' + p.subtitle) + '" loading="lazy">' + second +
      '</div>' +
      '<h3>' + esc(p.name) + '</h3>' +
      '<p class="sub-t">' + esc(p.subtitle) + '</p>' +
      (p.soldOut ? '' : '<p class="price">' + money(p.price) + '</p>') +
      '<p class="one">One of one</p>' +
    '</a>';
  }
  function grid(list) {
    if (!list.length) return '<p class="empty">Nothing here yet — new pieces are coming.</p>';
    return '<div class="grid">' + list.map(card).join('') + '</div>';
  }
  function tabs(items, active) {
    return '<div class="tabs">' + items.map(function (t) {
      return '<a href="' + t.href + '"' + (t.id === active ? ' class="active"' : '') + '>' + esc(t.label) + '</a>';
    }).join('') + '</div>';
  }
  function dropTabs(active) {
    var items = [{ id: 'all', label: 'All', href: '#/lessentiel/all' }];
    state.drops.forEach(function (d) { items.push({ id: d.id, label: d.title, href: '#/lessentiel/' + d.id }); });
    return tabs(items, active);
  }

  // ---------- views ----------
  function viewHome() {
    var latest = state.drops.filter(function (d) { return d.id === state.site.featuredDrop; })[0] ||
      state.drops[state.drops.length - 1];
    var feat = latest ? byDrop(latest.id) : state.products.slice(0, 3);
    var hero = state.site.hero || {};
    var href = '#/lessentiel' + (latest ? '/' + latest.id : '');
    var heroHtml;
    var heroBtn = '<a class="hero-btn" href="' + href + '">View ' + esc(latest ? latest.title : 'the drop') + '</a>';
    if (hero.video) {
      heroHtml = '<section class="hero-poster"><a href="' + href + '" aria-label="View ' + esc(latest ? latest.title : 'the drop') + '">' +
        '<video src="' + esc(hero.video) + '"' + (hero.poster ? ' poster="' + esc(hero.poster) + '"' : '') + ' autoplay muted loop playsinline></video></a>' + heroBtn + '</section>';
    } else if (hero.image) {
      heroHtml = '<section class="hero-poster"><a href="' + href + '" aria-label="View ' + esc(latest ? latest.title : 'the drop') + '">' +
        '<img src="' + esc(hero.image) + '" alt="Good taste, high standards. ND ATELIER"></a>' + heroBtn + '</section>';
    } else {
      var imgs = (hero.images || []).slice(0, 3);
      heroHtml = '<section class="hero"><div class="hero-imgs" style="grid-template-columns:repeat(' + imgs.length + ',1fr)">' +
        imgs.map(function (s) { return '<img src="' + esc(s) + '" alt="">'; }).join('') + '</div>' +
        '<div class="hero-text"><h1>' + esc(latest ? latest.title : 'New in') + '</h1><p>' + esc(hero.caption || state.site.tagline) + '</p>' +
        '<a class="btn-line" href="' + href + '">View the drop</a></div></section>';
    }
    var reviews = state.reviews.length
      ? '<section class="section" style="padding-top:0"><div class="section-head"><div><div class="eyebrow">Customers</div><h2>Customer reviews</h2></div></div>' +
        '<div class="reviews">' + state.reviews.map(function (r) {
          return '<figure class="review">' +
            (r.image ? '<img src="' + esc(r.image) + '" alt="Customer review" loading="lazy">' : '') +
            (r.text ? '<blockquote>' + esc(r.text) + '</blockquote>' : '') +
            (r.name ? '<figcaption>' + esc(r.name) + '</figcaption>' : '') +
          '</figure>';
        }).join('') + '</div></section>'
      : '';
    return '' +
      heroHtml +
      '<div class="strip">' + esc(state.site.shipping.text) + '</div>' +
      '<section class="section">' +
        '<div class="section-head"><div><div class="eyebrow">Latest</div><h2>' + esc(latest ? latest.title : 'New in') + '</h2></div>' +
        '<a class="link-u" href="#/shop">Shop all</a></div>' + grid(feat) +
      '</section>' +
      '<section class="section" style="padding-top:0">' +
        '<div class="tiles">' +
          tile('#/lessentiel', 'assets/img/mocha-open.jpg', 'L’essentiel', 'The everyday bag, in drops') +
          tile('#/custom', 'assets/img/croc-lifestyle-hand.jpg', 'Custom', 'Made to order, from ' + state.site.currency + state.site.custom.startingPrice) +
          tile('#/leather-goods', 'assets/img/croc-clutch.jpg', 'Leather goods', 'Small pieces') +
        '</div>' +
      '</section>' + reviews;
  }
  function tile(href, img, title, note) {
    return '<a class="tile" href="' + href + '"><img src="' + esc(img) + '" alt="" loading="lazy">' +
      '<div class="cap"><strong>' + esc(title) + '</strong><span>' + esc(note) + '</span></div></a>';
  }

  function viewLeatherGoods() {
    return '<div class="page"><div class="page-head"><div class="eyebrow">ND ATELIER</div><h1>Leather goods</h1>' +
      '<p>' + esc(state.site.oneOfOne) + '</p></div>' +
      grid(byDrop('leather-goods')) + '</div>';
  }

  function viewShop() {
    return '<div class="page"><div class="page-head"><div class="eyebrow">ND ATELIER</div><h1>Shop all</h1></div>' +
      grid(state.products) + '</div>';
  }

  function viewEssentiel(which) {
    var list, title;
    if (!which) {
      // landing: drop tiles
      return '<div class="page"><div class="page-head"><div class="eyebrow">Collection</div><h1>L’essentiel</h1>' +
        '<p class="sub-t" style="font-family:var(--serif);font-style:italic;font-size:17px;margin-top:4px">' + esc(state.site.lessentiel.subtitle) + '</p>' +
        '<p>' + esc(state.site.lessentiel.text) + '</p></div>' +
        '<div class="tiles">' + state.drops.map(function (d) {
          return tile('#/lessentiel/' + d.id, d.cover, d.title, d.note || '');
        }).join('') + '</div></div>';
    }
    if (which === 'all') {
      list = state.products.filter(function (p) { return p.drop !== 'leather-goods'; }); title = 'All';
    }
    else { list = byDrop(which); title = dropTitle(which) || 'L’essentiel'; }
    return '<div class="page"><div class="page-head"><div class="eyebrow">L’essentiel</div><h1>' + esc(title) + '</h1></div>' +
      dropTabs(which) + grid(list) + '</div>';
  }

  function viewProduct(slug) {
    var p = state.products.filter(function (x) { return x.slug === slug; })[0];
    if (!p) return viewNotFound();
    var imgs = p.images || [];
    var thumbs = imgs.length > 1 ? '<div class="thumbs">' + imgs.map(function (s, i) {
      return '<button type="button" data-i="' + i + '" class="' + (i === 0 ? 'on' : '') + '" aria-label="Image ' + (i + 1) + '"><img src="' + esc(s) + '" alt=""></button>';
    }).join('') + '</div>' : '';
    var full = p.name + ' ' + p.subtitle;
    var cta = p.soldOut
      ? '<a class="btn ghost" href="#/custom">Want something similar? Order custom</a>'
      : '<a class="btn" href="' + mailLink('Order: ' + full, 'Hi! I’d like to order: ' + full + ' (' + money(p.price) + ').\n\nName:\nPhone:\nShipping or pickup:') + '">Order by email</a>';
    return '<div class="product">' +
      '<div class="gallery">' + thumbs + '<div class="stage"><img id="stageImg" src="' + esc(imgs[0]) + '" alt="' + esc(full) + '"></div></div>' +
      '<div class="info">' +
        (p.drop === 'leather-goods'
          ? '<a class="back" href="#/leather-goods">← Leather goods</a>'
          : '<a class="back" href="#/lessentiel/' + esc(p.drop) + '">← ' + esc(dropTitle(p.drop) || 'Back') + '</a>') +
        '<h1>' + esc(p.name) + '</h1><p class="sub-t">' + esc(p.subtitle) + '</p>' +
        (p.soldOut ? '<p class="price sold">Sold out</p>' : '<p class="price">' + money(p.price) + '</p>') +
        '<p class="oneofone">' + esc(state.site.oneOfOne) + '</p>' +
        '<p>' + esc(p.description) + '</p>' +
        '<ul class="details">' + (p.details || []).map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
        cta +
        (p.soldOut ? '' : '<a class="btn-bit" href="' + esc(state.site.bitLink) + '" target="_blank" rel="noopener"><img src="assets/img/bit-logo.svg" alt="bit"><span>Pay ' + money(p.price) + ' with Bit</span></a>') +
        (p.soldOut ? '' : '<p class="note">' + esc(state.site.payment_note) + '</p><p class="note" style="margin-top:6px">' + esc(state.site.shipping.text) + '</p>') +
      '</div></div>';
  }

  function viewCustom() {
    var c = state.site.custom;
    return '<div class="custom">' +
      '<div class="photo"><img src="assets/img/croc-lifestyle-shoulder.jpg" alt="" style="object-position:55% 70%"></div>' +
      '<div><div class="eyebrow">Made to order</div><h1 style="font-family:var(--serif);font-weight:400;font-size:clamp(28px,3.4vw,42px);margin:6px 0 0">Custom</h1>' +
        '<p style="color:var(--muted);max-width:460px">' + esc(c.intro) + '</p>' +
        '<p class="oneofone">Starting from ' + esc(state.site.currency) + esc(c.startingPrice) + ' per bag.</p>' +
        '<form class="cform" id="cform">' +
          '<label>Full name<input id="c-name" type="text" autocomplete="name" required></label>' +
          '<label>Email<input id="c-email" type="email" autocomplete="email" required></label>' +
          '<label>Tell us exactly what you have in mind<textarea id="c-notes" rows="6" required placeholder="Shape, leather, colour, lining, size, strap length, inspiration\u2026 anything you\u2019d like."></textarea></label>' +
          '<button class="btn" type="submit">Send request</button>' +
          '<p class="note" id="cmsg" role="status" style="margin:0"></p>' +
        '</form>' +
        '<p class="note">' + esc(state.site.payment_note) + '</p>' +
        '<p class="note" style="margin-top:6px">' + esc(state.site.shipping.text) + '</p>' +
      '</div></div>';
  }

  function viewAbout() {
    var a = state.site.about;
    return '<div class="custom">' +
      '<div class="photo"><img src="assets/img/croc-lifestyle-hand.jpg" alt="" style="object-position:60% 60%"></div>' +
      '<div><div class="eyebrow">ND ATELIER</div><h1 style="font-family:var(--serif);font-weight:400;font-size:clamp(28px,3.4vw,42px);margin:6px 0 24px">' + esc(a.title) + '</h1>' +
        a.paragraphs.map(function (t) { return '<p style="max-width:480px;margin:0 0 16px">' + esc(t) + '</p>'; }).join('') +
        '<p style="margin-top:28px"><a class="link-u" href="#/lessentiel">Discover L’essentiel</a></p>' +
      '</div></div>';
  }

  function viewNotFound() {
    return '<div class="page"><div class="page-head"><h1>Page not found</h1><p><a class="link-u" href="#/">Back home</a></p></div></div>';
  }

  // ---------- router ----------
  function route() {
    var parts = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
    var top = parts[0] || '';
    var html;
    if (top === '') html = viewHome();
    else if (top === 'shop') html = viewShop();
    else if (top === 'lessentiel') html = viewEssentiel(parts[1]);
    else if (top === 'product') html = viewProduct(parts[1]);
    else if (top === 'custom') html = viewCustom();
    else if (top === 'leather-goods') html = viewLeatherGoods();
    else if (top === 'about') html = viewAbout();
    else html = viewNotFound();
    app.innerHTML = html;
    window.scrollTo(0, 0);
    var navTop = top;
    if (top === 'product') {
      var cur = state.products.filter(function (x) { return x.slug === parts[1]; })[0];
      navTop = cur && cur.drop === 'leather-goods' ? 'leather-goods' : 'lessentiel';
    }
    setActiveNav(navTop, parts[1]);
    bindView(top);
    closeMenu();
    document.title = 'ND ATELIER — Handcrafted leather bags';
  }

  function setActiveNav(top, sub) {
    var inShop = ['shop', 'lessentiel', 'leather-goods'].indexOf(top) > -1;
    document.querySelectorAll('.nav a[data-route]').forEach(function (a) {
      var r = a.dataset.route;
      a.classList.toggle('active', r === top || (r === 'shop' && inShop));
    });
    document.querySelectorAll('.nav li.has-sub').forEach(function (li) {
      li.classList.toggle('open', li.dataset.open.split(',').indexOf(top) > -1);
    });
    document.querySelectorAll('#subNav a').forEach(function (a) {
      a.classList.toggle('active', top === 'lessentiel' && a.dataset.sub === sub);
    });
  }

  function bindView(top) {
    if (top === 'product') {
      var stage = document.getElementById('stageImg');
      document.querySelectorAll('.thumbs button').forEach(function (b) {
        b.addEventListener('click', function () {
          var p = state.products.filter(function (x) { return x.slug === location.hash.split('/')[2]; })[0];
          stage.src = p.images[+b.dataset.i];
          document.querySelectorAll('.thumbs button').forEach(function (o) { o.classList.toggle('on', o === b); });
        });
      });
    }
    if (top === 'custom') {
      var form = document.getElementById('cform');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = function (id) { return document.getElementById(id).value.trim(); };
        var btn = form.querySelector('button');
        var msgEl = document.getElementById('cmsg');
        btn.disabled = true; btn.textContent = 'Sending\u2026'; msgEl.textContent = '';
        fetch('https://formsubmit.co/ajax/' + encodeURIComponent(state.site.orderEmail), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            _subject: 'New custom request \u2014 ' + v('c-name'),
            _template: 'table',
            _captcha: 'false',
            name: v('c-name'),
            email: v('c-email'),
            message: v('c-notes')
          })
        }).then(function (r) { return r.json(); }).then(function (res) {
          if (res.success === true || res.success === 'true') {
            form.innerHTML = '<p style="font-family:var(--serif);font-size:22px;margin:0 0 8px">Thank you.</p>' +
              '<p style="color:var(--muted);margin:0">We got your request and will get back to you by email soon.</p>';
          } else { throw new Error(res.message || 'failed'); }
        }).catch(function () {
          btn.disabled = false; btn.textContent = 'Send request';
          msgEl.innerHTML = 'Something went wrong. Please try again, or <a class="link-u" target="_blank" rel="noopener" href="' +
            mailLink('Custom request \u2014 ' + v('c-name'), v('c-notes') + '\n\nName: ' + v('c-name') + '\nEmail: ' + v('c-email')) +
            '">send it by email</a>.';
        });
      });
    }
  }

  // ---------- mobile menu ----------
  function closeMenu() { document.body.classList.remove('menu-open'); document.getElementById('menuBtn').setAttribute('aria-expanded', 'false'); }
  document.getElementById('menuBtn').addEventListener('click', function () {
    var open = document.body.classList.toggle('menu-open');
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.getElementById('scrim').addEventListener('click', closeMenu);

  // ---------- boot ----------
  Promise.all([
    fetch('data/site.json').then(function (r) { return r.json(); }),
    fetch('data/products.json').then(function (r) { return r.json(); }),
    fetch('data/reviews.json').then(function (r) { return r.json(); }).catch(function () { return { reviews: [] }; })
  ]).then(function (res) {
    state.site = res[0];
    state.drops = res[1].drops || [];
    state.reviews = res[2].reviews || [];
    // order products newest drop first (Drop 3, 2, 1), leather goods last
    var order = state.drops.map(function (x) { return x.id; }).reverse().concat(['leather-goods']);
    state.products = (res[1].products || []).map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) {
      var da = order.indexOf(a.p.drop), db = order.indexOf(b.p.drop);
      return (da - db) || (a.i - b.i);
    }).map(function (x) { return x.p; });

    document.getElementById('year').textContent = new Date().getFullYear();
    document.getElementById('igLink').href = state.site.instagram;
    document.getElementById('ttLink').href = state.site.tiktok;
    document.getElementById('waLink').href = 'mailto:' + state.site.orderEmail;
    document.getElementById('fIg').href = state.site.instagram;
    document.getElementById('fTt').href = state.site.tiktok;
    document.getElementById('fMail').href = 'mailto:' + state.site.email;
    document.getElementById('footInfo').innerHTML =
      '<div>' + esc(state.site.payment_note) + ' <a class="bit-inline" href="' + esc(state.site.bitLink) + '" target="_blank" rel="noopener"><img src="assets/img/bit-logo.svg" alt="bit"> Pay with Bit</a></div><div>' + esc(state.site.shipping.text) + '</div>';
    document.getElementById('subNav').innerHTML = state.drops.map(function (d) {
      return '<li><a href="#/lessentiel/' + esc(d.id) + '" data-sub="' + esc(d.id) + '">' + esc(d.title) + '</a></li>';
    }).join('');

    window.addEventListener('hashchange', route);
    route();
  }).catch(function (err) {
    app.innerHTML = '<div class="page"><p>Could not load the shop data. If you opened this file directly, run a local server (see README).</p></div>';
    console.error(err);
  });
})();

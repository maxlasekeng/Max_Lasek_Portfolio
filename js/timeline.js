/* Year timeline for the All projects page.
   Builds a list of years from each card's start date, places each year beside the first card from that year,
   highlights the year you're looking at, and jumps to a year when you click it.
   It runs only on the live site, not inside the site editor, so the editor never saves it into the page. */
(function () {
  if (location.protocol === 'about:') return;
  var grid = document.querySelector('.pcard-grid');
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('article.pcard:not([hidden])'));
  if (!cards.length) return;

  function yearOf(card) {
    var w = card.querySelector('.when');
    if (!w) return 'New';
    var t = Array.prototype.filter.call(w.childNodes, function (n) { return n.nodeType === 3; })
      .map(function (n) { return n.nodeValue; }).join(' ');
    var m = t.match(/\d{4}/);
    return m ? m[0] : 'New';
  }

  var groups = [], byYear = {};
  cards.forEach(function (card) {
    var y = yearOf(card);
    card.setAttribute('data-year', y);
    if (!byYear[y]) {
      byYear[y] = { year: y, first: card, count: 0 };
      card.id = card.id || 'year-' + y.toLowerCase();
      groups.push(byYear[y]);
    }
    byYear[y].count++;
  });

  var nav = document.createElement('nav');
  nav.className = 'year-rail';
  nav.setAttribute('aria-label', 'Jump to a year');
  var ol = document.createElement('ol');
  groups.forEach(function (g) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = '#' + g.first.id;
    a.textContent = g.year;
    var c = document.createElement('span');
    c.className = 'count';
    c.textContent = g.count === 1 ? '1 project' : g.count + ' projects';
    a.appendChild(c);
    li.appendChild(a);
    ol.appendChild(li);
    g.link = a;
  });
  nav.appendChild(ol);

  var layout = document.createElement('div');
  layout.className = 'ap-layout';
  grid.parentNode.insertBefore(layout, grid);
  layout.appendChild(nav);
  layout.appendChild(grid);

  /* Line each year up with the top of its first card. Card heights change as photos load and
     when the window is resized, so this runs again whenever the grid changes size. */
  var phone = window.matchMedia('(max-width: 54rem)');
  function place() {
    if (phone.matches) return;
    var base = layout.getBoundingClientRect().top;
    groups.forEach(function (g) {
      g.link.parentNode.style.top = Math.round(g.first.getBoundingClientRect().top - base) + 'px';
    });
  }
  if (window.ResizeObserver) new ResizeObserver(place).observe(grid);
  window.addEventListener('load', place);
  window.addEventListener('resize', place);
  place();

  var current = null;
  function update() {
    var line = window.innerHeight * 0.35, y = cards[0].getAttribute('data-year');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].getBoundingClientRect().top <= line) y = cards[i].getAttribute('data-year');
      else break;
    }
    if (y === current) return;
    current = y;
    groups.forEach(function (g) {
      if (g.year === y) {
        g.link.setAttribute('aria-current', 'true');
        if (phone.matches && ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: g.link.parentNode.offsetLeft - 16, behavior: 'smooth' });
      } else g.link.removeAttribute('aria-current');
    });
  }
  var queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; update(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();

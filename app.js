(function () {
  'use strict';

  // Coordenadas aproximadas de cada ponto. Ajuste se quiser o pino mais preciso.
  const POINTS = [
    { name: 'Usina de Itaipu', kind: 'Engenharia', area: 'Norte, no rio Paraná', lat: -25.4085, lng: -54.5890,
      text: 'Hidrelétrica binacional do Brasil e do Paraguai. A visita passa pela barragem e pode incluir o Refúgio Biológico e o Ecomuseu.' },
    { name: 'Templo Budista', kind: 'Cultura', area: 'Zona leste', lat: -25.4990, lng: -54.5865,
      text: 'Templo de tradição chinesa com jardins, dezenas de estátuas e uma grande imagem de Buda de frente para o Paraguai.' },
    { name: 'Ponte da Amizade', kind: 'Fronteira', area: 'Divisa com o Paraguai', lat: -25.5094, lng: -54.6006,
      text: 'Liga Foz do Iguaçu a Ciudad del Este sobre o rio Paraná. É o caminho para as compras do lado paraguaio.' },
    { name: 'Mesquita Omar Ibn Al-Khattab', kind: 'Cultura', area: 'Centro', lat: -25.5305, lng: -54.5835,
      text: 'Mesquita da comunidade árabe da cidade, aberta à visitação em horários definidos. Arquitetura marcada pela cúpula e pelos minaretes.' },
    { name: 'Marco das Três Fronteiras', kind: 'Mirante', area: 'Encontro dos rios', lat: -25.5925, lng: -54.5900,
      text: 'No encontro dos rios Paraná e Iguaçu, dá para ver o Paraguai e a Argentina ao mesmo tempo. À noite tem espetáculo de luzes.' },
    { name: 'Parque das Aves', kind: 'Natureza', area: 'Rodovia das Cataratas', lat: -25.6136, lng: -54.4824,
      text: 'Viveiros de imersão na Mata Atlântica com aves resgatadas, muitas ameaçadas. Fica em frente à entrada do Parque Nacional.' },
    { name: 'Cataratas do Iguaçu', kind: 'Natureza', area: 'Parque Nacional do Iguaçu', lat: -25.6953, lng: -54.4367,
      text: 'Conjunto de cerca de 275 quedas na divisa com a Argentina, Patrimônio Natural da Humanidade. A trilha termina na passarela da Garganta do Diabo.' }
  ];
  const TOTAL = POINTS.length;
  const ZOOM = 13;

  const $ = (id) => document.getElementById(id);
  const card = $('card');
  let index = 0;
  let map = null;
  let pins = [];

  // ---------- Cartão de texto ----------
  function renderCard(i) {
    const p = POINTS[i];
    $('badge').textContent = (i + 1) + ' DE ' + TOTAL;
    $('eyebrow').textContent = 'PONTO ' + (i + 1) + ' DE ' + TOTAL + ' · ' + p.kind.toUpperCase();
    $('name').textContent = p.name;
    $('area').textContent = p.area;
    $('desc').textContent = p.text;
  }

  function swapCard(i) {
    card.classList.add('swap');
    setTimeout(() => { renderCard(i); card.classList.remove('swap'); }, 200);
  }

  // ---------- Mapa ----------
  function updatePins(i) {
    pins.forEach((pin, k) => pin.setState(k === i ? 'active' : k < i ? 'past' : 'future'));
  }

  function go(delta) {
    const next = Math.max(0, Math.min(TOTAL - 1, index + delta));
    if (next === index) return;
    index = next;
    swapCard(index);
    if (map) {
      map.panTo([POINTS[index].lat, POINTS[index].lng], { animate: true, duration: 0.8 });
      updatePins(index);
    }
  }

  function pinIcon(n) {
    return L.divIcon({
      className: 'pin-wrap',
      iconSize: [0, 0],
      html: '<div class="pin future"><span class="ring"></span><span class="ring ring2"></span><span class="dot">' + n + '</span></div>'
    });
  }

  function initMap() {
    if (!window.L) {
      $('map').innerHTML = '<div class="map-msg">Não foi possível carregar o mapa. Verifique a conexão.</div>';
      return;
    }
    const p = POINTS[index];
    map = L.map($('map'), {
      center: [p.lat, p.lng],
      zoom: ZOOM,
      zoomControl: false,
      dragging: false,
      scrollWheelZoom: false,    // a rolagem troca de ponto, não dá zoom no mapa
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false
    });
    // Mapa gratuito do OpenStreetMap, sem chave de API (escurecido via CSS em styles.css).
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    pins = POINTS.map((pt, k) => {
      const m = L.marker([pt.lat, pt.lng], { icon: pinIcon(k + 1), keyboard: false, interactive: false }).addTo(map);
      return {
        setState(s) {
          const el = m.getElement() && m.getElement().querySelector('.pin');
          if (el) el.className = 'pin ' + s;
          m.setZIndexOffset(s === 'active' ? 1000 : 0);
        }
      };
    });
    updatePins(index);
  }

  // ---------- Rolagem / toque / teclado ----------
  const stage = $('stage');
  let lock = 0;
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const t = Date.now();
    if (Math.abs(e.deltaY) < 6 || t - lock < 900) return;
    lock = t;
    go(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  let ty0 = null;
  stage.addEventListener('touchstart', (e) => { ty0 = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (ty0 == null) return;
    const dy = ty0 - e.changedTouches[0].clientY;
    ty0 = null;
    if (Math.abs(dy) > 40) go(dy > 0 ? 1 : -1);
  });

  document.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(1); }
    else if (['ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(-1); }
  });

  renderCard(index);
  initMap();
})();

// Bản đồ Nghệ An — Leaflet + OpenStreetMap: chỉ ghim địa điểm, không chỉ đường.
// Ghim được đọc từ cùng API /api/destinations với danh sách điểm đến.
(function () {
  const VINH = [18.679, 105.681]; // TP. Vinh — mốc tham chiếu trên bản đồ
  let map, markers = {}, tileFailed = false;

  const isNarrow = () => window.innerWidth < 560;
  const iconFor = (d) => L.divIcon({
    className: '',
    html: '<div class="pin-label' + (isNarrow() ? ' short' : '') + '">' + d.icon + ' ' + d.name + '</div>',
    iconSize: null, iconAnchor: [30, 12],
  });

  function showOfflineNote(show) {
    const el = document.getElementById('map-offline');
    if (el) el.hidden = !show;
  }

  async function init() {
    const el = document.getElementById('map');
    if (!el) return;
    if (typeof L === 'undefined') {
      showOfflineNote(true);
      el.innerHTML = '<p style="padding:16px">Thư viện bản đồ chưa tải được (cần mạng để lấy Leaflet từ CDN). Phần chữ của trang vẫn đọc bình thường.</p>';
      return;
    }
    map = L.map('map', { scrollWheelZoom: false, tapTolerance: 24 }).setView([18.9, 105.2], 9);
    const layerDefs = {
      'Vệ tinh': L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Esri, Maxar, Earthstar Geographics' }),
      'Địa hình': L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 17, attribution: 'Map data: © OpenStreetMap contributors, SRTM | style: © OpenTopoMap (CC-BY-SA)' }),
      'Đơn giản (OSM)': L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' }),
    };
    const tiles = layerDefs['Đơn giản (OSM)'].addTo(map);
    Object.values(layerDefs).forEach(l => l.on('tileerror', () => {
      if (!tileFailed) { tileFailed = true; showOfflineNote(true); }
    }));
    map.on('baselayerchange', () => { tileFailed = false; showOfflineNote(false); });
    L.control.layers(layerDefs, null, { position: 'topleft', collapsed: true }).addTo(map);
    map.on('focus', () => map.scrollWheelZoom.enable());
    map.on('blur', () => map.scrollWheelZoom.disable());

    L.marker(VINH).addTo(map).bindPopup('<h3>TP. Vinh</h3><p>Cửa ngõ của chuyến đi — các ghim xanh là điểm đến trong sổ tay này.</p>');

    try {
      const res = await fetch((location.port === '3000' ? '' : 'http://localhost:3000') + '/api/destinations');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const j = await res.json();
      const banner = document.getElementById('backend-banner');
      if (banner) banner.hidden = true;
      (j.data || []).filter(d => typeof d.lat === 'number').forEach(d => {
        const price = d.priceFrom ? d.priceFrom.toLocaleString('vi-VN') + 'đ' : 'Miễn phí';
        const m = L.marker([d.lat, d.lng], { icon: iconFor(d) }).addTo(map)
          .bindPopup('<h3>' + d.icon + ' ' + d.name + '</h3>'
            + '<p><b>' + d.region + '</b> · ' + d.category + ' · ở lại ' + d.duration + '</p>'
            + '<p>' + d.description + '</p>'
            + '<p>Giá tham khảo: ' + price + (d.priceUpdatedAt ? ' (cập nhật ' + d.priceUpdatedAt + ')' : '') + '</p>');
        markers[d.id] = m;
      });
    } catch (e) {
      L.popup().setLatLng(VINH).setContent('<h3>Chưa nối được backend</h3><p>Hãy chạy <code>node backend/server.js</code> (cổng 3000) rồi tải lại trang — ghim điểm đến sẽ hiện ra.</p>').openOn(map);
    }
  }

  window.__focusOnMap = (id) => {
    const m = markers[id];
    const section = document.getElementById('ban-do');
    if (!map || !m) {
      if (section) section.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (section) section.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => { map.invalidateSize(); map.flyTo(m.getLatLng(), isNarrow() ? 10 : 11, { duration: 1.2 }); m.openPopup(); }, 450);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

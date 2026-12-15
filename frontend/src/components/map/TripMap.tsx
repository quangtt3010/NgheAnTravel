import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Destination } from '../../types';
import { formatPrice } from '../../utils/format';

const VINH: [number, number] = [18.679, 105.681];

interface TripMapProps {
  destinations: Destination[];
  focusId: string | null;
  onTileError?: () => void;
  onTileOk?: () => void;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c] ?? c));
}

const SHORT_PIN_NAMES: Record<string, string> = {
  'cua-lo': 'Cửa Lò',
  'lan-chau': 'Lan Châu',
  'kim-lien': 'Kim Liên',
  'pu-mat': 'Pù Mát',
  'con-cuong': 'Con Cuông',
  'quynh-luu': 'Quỳnh Lưu',
};

// Hướng nhãn theo từng điểm để tránh đè lên nhãn địa danh của bản đồ nền
// (đặc biệt là cụm Vinh — Cửa Lò — Kim Liên) và tránh chồng nhau giữa các ghim.
type PinDirection = 'right' | 'left' | 'top' | 'bottom';
const PIN_DIRECTIONS: Record<string, PinDirection> = {
  'cua-lo': 'right',
  'lan-chau': 'top',
  'kim-lien': 'left',
  'pu-mat': 'right',
  'con-cuong': 'bottom',
  'quynh-luu': 'top',
};

function pinIcon(d: Destination, narrow: boolean): L.DivIcon {
  const label = SHORT_PIN_NAMES[d.id] ?? d.name;
  const dir = PIN_DIRECTIONS[d.id] ?? 'top';
  void narrow;
  return L.divIcon({
    className: '',
    html: `<div class="map-pin dir-${dir}" title="${escapeHtml(d.name)}"><span class="map-pin-dot">${escapeHtml(d.icon)}</span><span class="map-pin-label">${escapeHtml(label)}</span></div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function TripMap({ destinations, focusId, onTileError, onTileOk }: TripMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const tileFailedRef = useRef(false);

  // Khởi tạo bản đồ một lần duy nhất.
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const narrow = window.innerWidth < 560;
    const map = L.map(el, { scrollWheelZoom: false, tapTolerance: 24 }).setView(narrow ? [18.95, 105.05] : [18.9, 105.2], narrow ? 8 : 9);

    const basic = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors',
    });
    const layerDefs: Record<string, L.Layer> = {
      'Vệ tinh': L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19, attribution: 'Esri, Maxar, Earthstar Geographics' },
      ),
      'Địa hình': L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        maxZoom: 17,
        attribution: 'Map data: © OpenStreetMap contributors, SRTM | style: © OpenTopoMap (CC-BY-SA)',
      }),
      'Đơn giản (OSM)': basic,
    };
    basic.addTo(map);
    const handleTileError = (): void => {
      if (!tileFailedRef.current) {
        tileFailedRef.current = true;
        onTileError?.();
      }
    };
    Object.values(layerDefs).forEach((layer) => {
      if (layer instanceof L.TileLayer) layer.on('tileerror', handleTileError);
    });
    map.on('baselayerchange', () => {
      tileFailedRef.current = false;
      onTileOk?.();
    });
    L.control.layers(layerDefs, undefined, { position: 'topleft', collapsed: true }).addTo(map);
    map.on('focus', () => map.scrollWheelZoom.enable());
    map.on('blur', () => map.scrollWheelZoom.disable());

    L.circleMarker(VINH, {
      radius: 6,
      color: '#1d1a16',
      weight: 2,
      fillColor: '#9a3b26',
      fillOpacity: 1,
    })
      .addTo(map)
      .bindPopup('<h3>TP. Vinh</h3><p>Mốc tham chiếu cho các quãng đường trong sổ tay. Các ghim còn lại là điểm đến.</p>')
      .bindTooltip('TP. Vinh', { permanent: false, direction: 'top', offset: [0, -10], opacity: 0.95 });

    mapRef.current = map;
    // Thu hẹp: chỉ tạo bản đồ một lần, destinations/focus xử lý ở effect dưới.
    void narrow;
    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Đồng bộ ghim theo danh sách điểm đến (API trả về).
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const narrow = window.innerWidth < 560;
    const seen = new Set<string>();

    destinations
      .filter((d) => typeof d.lat === 'number' && typeof d.lng === 'number')
      .forEach((d) => {
        seen.add(d.id);
        const existing = markersRef.current.get(d.id);
        const popup = `<h3>${escapeHtml(d.icon)} ${escapeHtml(d.name)}</h3>
          <p><b>${escapeHtml(d.region)}</b> · ${escapeHtml(d.category)} · ở lại ${escapeHtml(d.duration)}</p>
          <p>${escapeHtml(d.description)}</p>
          <p>Giá tham khảo: ${escapeHtml(formatPrice(d.priceFrom))}${d.priceUpdatedAt ? ` (cập nhật ${escapeHtml(d.priceUpdatedAt)})` : ''}</p>`;
        if (existing) {
          existing.setLatLng([d.lat, d.lng]);
          existing.setIcon(pinIcon(d, narrow));
          existing.bindPopup(popup);
        } else {
          const marker = L.marker([d.lat, d.lng], { icon: pinIcon(d, narrow) })
            .addTo(map)
            .bindPopup(popup);
          markersRef.current.set(d.id, marker);
        }
      });

    markersRef.current.forEach((marker, id) => {
      if (!seen.has(id)) {
        map.removeLayer(marker);
        markersRef.current.delete(id);
      }
    });
  }, [destinations]);

  // Bay tới điểm được chọn từ danh sách bên trên.
  useEffect(() => {
    if (!focusId) return;
    const map = mapRef.current;
    const marker = markersRef.current.get(focusId);
    const section = document.getElementById('ban-do');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
    if (!map || !marker) return;
    const timer = window.setTimeout(() => {
      map.invalidateSize();
      map.flyTo(marker.getLatLng(), window.innerWidth < 560 ? 10 : 11, { duration: 1.2 });
      marker.openPopup();
    }, 450);
    return () => window.clearTimeout(timer);
  }, [focusId]);

  return <div id="map" ref={containerRef} role="application" aria-label="Bản đồ du lịch Nghệ An. Dùng hai ngón tay hoặc nút cộng trừ để thu phóng; bấm vào ghim để xem chi tiết từng điểm." />;
}

import type { Destination } from '../../../types';
import { DESTINATION_IMAGES } from '../../../data/images';
import { formatDuration, formatPrice } from '../../../utils/format';

interface DestinationCardProps {
  destination: Destination;
  index: number;
  isSelected: boolean;
  onBook: (destinationId: string) => void;
  onShowMap: (destinationId: string) => void;
}

export default function DestinationCard({
  destination: d,
  index,
  isSelected,
  onBook,
  onShowMap,
}: DestinationCardProps) {
  const image = DESTINATION_IMAGES[d.id];
  return (
    <article className={`dest-item${isSelected ? ' is-selected' : ''}`} data-dest={d.id}>
      <figure className="dest-figure">
        {image ? (
          <>
            <img className="dest-thumb" src={image.src} alt={image.alt} loading="lazy" />
            <figcaption>{image.credit}</figcaption>
          </>
        ) : (
          <div className="dest-thumb dest-thumb-emoji" aria-hidden="true">
            {d.icon}
          </div>
        )}
      </figure>
      <div>
        <p className="dest-meta">
          {String(index + 1).padStart(2, '0')} · {d.region} · {d.category} · {d.duration}
        </p>
        <h3>{d.name}</h3>
        <p>{d.description}</p>
        {d.highlights.length > 0 && (
          <ul>
            {d.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        )}
        {d.routeFromVinh && (
          <p>
            <strong>Đường từ TP. Vinh:</strong> ~{d.routeFromVinh.km} km · lái khoảng{' '}
            {formatDuration(d.routeFromVinh.minutes)}{' '}
            <small>({d.routeBasis || 'OSRM/OpenStreetMap'})</small>
          </p>
        )}
        {d.bestTime && (
          <p>
            <strong>Đi lúc nào đẹp:</strong> {d.bestTime}
          </p>
        )}
        {d.caveat && (
          <p className="dest-caveat">
            <strong>Lưu ý trước khi đi:</strong> {d.caveat}
          </p>
        )}
        <p className="dest-price">
          <strong>Giá tham khảo:</strong> {formatPrice(d.priceFrom)}
          {d.priceUpdatedAt && (
            <small>
              cập nhật {d.priceUpdatedAt}
              {d.priceNote ? ` — ${d.priceNote}` : ''}
            </small>
          )}
        </p>
        <p>
          <strong>Điểm biên tập:</strong> {d.rating}/5{' '}
          <small>{d.ratingBasis || 'điểm biên tập của NgheAnTravel'}</small>
        </p>
        <button type="button" className="btn small" onClick={() => onBook(d.id)}>
          Góp ý về điểm này ↓
        </button>{' '}
        <button type="button" className="btn small ghost" onClick={() => onShowMap(d.id)}>
          Xem trên bản đồ
        </button>
      </div>
    </article>
  );
}

import { useCallback, useEffect, useState } from 'react';
import ChapterHead from '../../components/layout/ChapterHead';
import DestinationCard from './components/DestinationCard';
import TripMap from '../../components/map/TripMap';
import FeedbackForm from '../../components/forms/FeedbackForm';
import ContactForm from '../../components/forms/ContactForm';
import { fetchAllDestinations, fetchDestinations, fetchFoods, fetchItineraries, fetchRegions } from '../../api/client';
import { FALLBACK_DESTINATIONS, FALLBACK_FOODS, FALLBACK_ITINERARIES, FALLBACK_REGIONS } from '../../data/fallback';
import { COVER_IMAGE } from '../../data/images';
import type { Destination, Food, ItineraryDay } from '../../types';
import { useBackendStatus } from '../../hooks/useBackendStatus';
import { CHECKLIST, NAV_LINKS } from './content';

export default function HomePage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [allDestinations, setAllDestinations] = useState<Destination[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);
  const [itineraries, setItineraries] = useState<ItineraryDay[]>([]);
  const [loading, setLoading] = useState(true);
  const { backendDown, usingFallback, markDown, markUp, isConnectionError } = useBackendStatus();

  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('');
  const [selectedDestinationId, setSelectedDestinationId] = useState('');
  const [mapFocusId, setMapFocusId] = useState<string | null>(null);
  const [tileFailed, setTileFailed] = useState(false);

  const loadFiltered = useCallback(async (q: string, r: string) => {
    try {
      const res = await fetchDestinations(q, r);
      setDestinations(res.data);
      markUp();
    } catch (err) {
      if (isConnectionError(err)) {
        markDown(true);
        const filtered = FALLBACK_DESTINATIONS.filter((d) => {
          const matchesQ = !q.trim() || `${d.name} ${d.description} ${d.category}`.toLowerCase().includes(q.trim().toLowerCase());
          const matchesR = !r || d.region === r;
          return matchesQ && matchesR;
        });
        setDestinations(filtered);
      }
    }
  }, [isConnectionError, markDown, markUp]);

  // Nạp dữ liệu ban đầu: điểm đến (đã lọc), toàn bộ (cho form + bản đồ), vùng, món ăn, lịch trình.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const [destRes, all, regs, foodList, itinList] = await Promise.all([
          fetchDestinations(),
          fetchAllDestinations(),
          fetchRegions().catch(() => FALLBACK_REGIONS),
          fetchFoods().catch(() => FALLBACK_FOODS),
          fetchItineraries().catch(() => FALLBACK_ITINERARIES),
        ]);
        if (cancelled) return;
        setDestinations(destRes.data);
        setAllDestinations(all);
        setRegions(regs);
        setFoods(foodList);
        setItineraries(itinList);
        markUp();
      } catch (err) {
        if (cancelled) return;
        if (isConnectionError(err)) {
          markDown(true);
          setDestinations(FALLBACK_DESTINATIONS);
          setAllDestinations(FALLBACK_DESTINATIONS);
          setRegions(FALLBACK_REGIONS);
          setFoods(FALLBACK_FOODS);
          setItineraries(FALLBACK_ITINERARIES);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isConnectionError, markDown, markUp]);

  // Lọc theo ô tìm kiếm / khu vực (debounce nhẹ 250ms cho ô tìm).
  useEffect(() => {
    if (loading) return;
    const timer = window.setTimeout(() => {
      void loadFiltered(query, region);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [query, region, loading, loadFiltered]);

  const handleBook = useCallback((id: string) => {
    setSelectedDestinationId(id);
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => {
      document.querySelector<HTMLInputElement>('#feedbackForm input[name="name"]')?.focus();
    }, 450);
  }, []);

  const handleShowMap = useCallback((id: string) => {
    setMapFocusId(id);
  }, []);

  const scrollToTop = (e: React.MouseEvent<HTMLAnchorElement>): void => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header className="cover">
        <div className="cover-top">
          <span className="masthead">
            NgheAn
            <br />
            Travel
          </span>
          <nav className="cover-nav" aria-label="Mục lục trang">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
        </div>
        <figure className="cover-photo">
          <img src={COVER_IMAGE.src} alt={COVER_IMAGE.alt} loading="eager" />
          <figcaption>{COVER_IMAGE.credit}</figcaption>
        </figure>
        <div className="cover-title">
          <p className="kicker">Nghệ An, không phải để “check-in cho đủ”</p>
          <h1>
            Đi Nghệ An chậm
            <br />
            một chút.
          </h1>
          <p className="deck">
            Tỉnh lớn nhất nước, nhưng khách thường chỉ biết mỗi Cửa Lò. Sổ tay này gom những chỗ đáng đi — và cả những chỗ
            nên bỏ qua — theo đúng quãng đường thực tế mà người ta phải chạy.
          </p>
          <p className="byline">Ghi chép của người hay đi đường miền Trung · Cập nhật mùa biển 2026 · Đọc hết khoảng 6 phút</p>
        </div>
      </header>

      <div className="sticky-nav" aria-label="Điều hướng nhanh khi cuộn trang">
        <span className="sticky-brand">NgheAnTravel</span>
        <nav className="sticky-links">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
      </div>

      <main>
        {backendDown && (
          <div className="backend-banner" role="alert">
            <strong>Chưa kết nối được máy chủ dữ liệu.</strong>
            <span>
              Trang vẫn đọc được bằng dữ liệu dự phòng, nhưng danh sách điểm đến, bản đồ và form góp ý tạm chưa cập nhật được.
              Vui lòng thử lại sau ít phút, hoặc tải lại trang (Ctrl+F5).
            </span>
          </div>
        )}

        <section className="strip">
          <span>
            <b>Đi biển đẹp nhất</b> tháng 4–8
          </span>
          <span>
            <b>Đi rừng đẹp nhất</b> tháng 9–11
          </span>
          <span>
            <b>Cửa ngõ</b> TP. Vinh — Cửa Lò ~18 km lái xe
          </span>
          <span>
            <b>Nên dành</b> 3–5 ngày, đừng tour 1 ngày
          </span>
        </section>

        <section className="chapter" id="diem-den">
          <ChapterHead no="01" title="Sáu điểm đến, chia theo cụm đường đi">
            <p>
              Nghệ An rộng theo cả hai chiều Đông–Tây lẫn Nam–Bắc. Gom sai cụm là chạy xe hết ngày. Gõ tìm hoặc chọn khu
              vực để lọc — danh sách luôn lấy từ dữ liệu mới nhất ở máy chủ:
            </p>
          </ChapterHead>
          <div className="filters">
            <label className="sr-only" htmlFor="search">
              Tìm điểm đến
            </label>
            <input
              id="search"
              type="search"
              placeholder="Tìm: biển, rừng, thác, di tích…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <label className="sr-only" htmlFor="region">
              Lọc theo khu vực
            </label>
            <select id="region" value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="">Tất cả khu vực</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div id="dest-grid" className="dest-list">
            {loading ? (
              <p className="loading">Đang tải danh sách điểm đến…</p>
            ) : destinations.length === 0 ? (
              <p>Không có điểm đến nào khớp bộ lọc. Thử từ khóa khác nhé.</p>
            ) : (
              destinations.map((d, i) => (
                <DestinationCard
                  key={d.id}
                  destination={d}
                  index={i}
                  isSelected={d.id === selectedDestinationId}
                  onBook={handleBook}
                  onShowMap={handleShowMap}
                />
              ))
            )}
          </div>
          <p className="footnote-note">
            Danh sách trên luôn được tải từ dữ liệu mới nhất; khi nội dung điểm đến thay đổi, trang tự cập nhật theo.
            {usingFallback ? ' Hiện đang hiển thị dữ liệu dự phòng trong lúc chờ kết nối lại.' : ''}
          </p>
        </section>

        <section className="chapter" id="lich-trinh">
          <ChapterHead no="02" title="Lịch trình 3 ngày 2 đêm cho người đi lần đầu">
            <p>Nguyên tắc: mỗi ngày chỉ gom một cụm. Ngày nào cũng về Vinh ngủ thì đường miền Tây sẽ hành bạn.</p>
          </ChapterHead>
          <ol className="journal">
            {itineraries.map((it) => (
              <li key={it.day}>
                <time>
                  {it.day} — {it.title}
                </time>
                <p>{it.detail}</p>
                <p>
                  <small>{it.routeNote}</small>
                </p>
              </li>
            ))}
          </ol>
          <aside className="margin-note">
            <b>Ghi chú chạy xe:</b> đổ xăng đầy bình trước khi vào miền Tây, đi ban ngày, và đừng tin mỗi chỉ đường — hỏi
            người dân bản địa khi tới cầu treo, quán ăn.
          </aside>
        </section>

        <section className="chapter" id="am-thuc">
          <ChapterHead no="03" title="Ăn gì ở xứ Nghệ">
            <p>Xếp theo thứ tự nên thử, không theo thứ tự “ngon nhất trên mạng”.</p>
          </ChapterHead>
          <div className="menu-list">
            {foods.map((f, i) => (
              <article key={f.name}>
                <h3>
                  <span>{i + 1}.</span> {f.name}
                </h3>
                <p>{f.note}</p>
                <p>
                  <small>
                    {f.area} · {f.sourceNote}
                  </small>
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="chapter" id="kinh-nghiem">
          <ChapterHead no="04" title="Nhớ mang theo">
            <p>Những thứ nhỏ nhưng cứu cả chuyến đi.</p>
          </ChapterHead>
          <div className="checklist">
            {CHECKLIST.map((group) => (
              <div key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="chapter" id="ban-do">
          <ChapterHead no="05" title="Bản đồ chuyến đi">
            <p>
              Ba cụm đường đi của Nghệ An hiện rõ trên bản đồ: biển phía Đông, di tích quanh Vinh–Nam Đàn, và miền Tây sông
              Giăng–Pù Mát. Bấm vào một ghim để xem ghi chú của điểm đó.
            </p>
          </ChapterHead>
          <TripMap destinations={allDestinations} focusId={mapFocusId} onTileError={() => setTileFailed(true)} onTileOk={() => setTileFailed(false)} />
          {tileFailed && (
            <p className="map-offline">
              Bản đồ cần mạng để tải hình nền. Khi có mạng, tải lại trang là bản đồ hiện đầy đủ — phần chữ bên trên vẫn đọc
              bình thường.
            </p>
          )}
          <p className="map-note">
            Nền bản đồ: OpenStreetMap qua thư viện Leaflet (miễn phí, không cần khoá bản quyền). Mỗi ghim là một điểm đến trong sổ tay này — bấm vào ghim để xem ghi chú chi tiết của điểm đó.
          </p>
        </section>

        <section className="chapter" id="booking">
          <ChapterHead no="06" title="Chia sẻ trải nghiệm của bạn">
            <p>
              NgheAnTravel là sổ tay hướng dẫn đi Nghệ An — trang này chỉ chia sẻ kinh nghiệm đường đi, lịch trình và
              món ngon, không bán tour hay đứng ra đặt chỗ hộ. Nếu bạn đã từng đến một điểm trong danh sách, hãy để lại góp ý
              thật: điểm đến đó có đẹp như mô tả không, đường vào thế nào, giá cả ra sao, mùa nào hợp nhất. Góp ý của bạn
              sẽ được biên tập đối chiếu rồi bổ sung vào sổ tay cho người đi sau.
            </p>
          </ChapterHead>
          <FeedbackForm
            destinations={allDestinations}
            selectedDestinationId={selectedDestinationId}
            onSelectDestination={setSelectedDestinationId}
            onBackendError={() => markDown(false)}
          />
          <ContactForm onBackendError={() => markDown(false)} />
        </section>

        <section className="chapter" id="nguon">
          <ChapterHead no="07" title="Nguồn & giới hạn kiểm chứng">
            <p>
              Trang này không nhận đánh giá của khách và không tự nhận là cơ quan quản lý điểm đến. Phần nào đo được thì ghi
              nguồn đo; phần nào là ước lượng của biên tập thì ghi rõ là ước lượng.
            </p>
          </ChapterHead>
          <div className="checklist">
            <div>
              <h3>Đã đối chiếu được</h3>
              <ul>
                <li>
                  <b>Quãng đường &amp; thời gian lái từ TP. Vinh:</b> đo bằng OSRM trên dữ liệu OpenStreetMap (12/2026) tới
                  toạ độ của từng điểm — số km/phút hiển thị ở mỗi điểm đến là số đo tuyến đường, không phải cảm tính. Thời
                  gian thực tế thay đổi theo giao thông và đường đèo.
                </li>
                <li>
                  <b>Nguồn hành chính/du lịch tham chiếu:</b> Cổng thông tin điện tử tỉnh Nghệ An và Tổng cục Du lịch Quốc
                  gia Việt Nam (đường dẫn ở footer).
                </li>
              </ul>
            </div>
            <div>
              <h3>Chỉ là ước lượng biên tập</h3>
              <ul>
                <li>
                  <b>Điểm số /5</b> là điểm biên tập NgheAnTravel tự chấm để xếp thứ tự ưu tiên, chưa khảo sát khách — không
                  phải rating của Google/TripAdvisor.
                </li>
                <li>
                  <b>Giá tour mẫu</b> (Pù Mát, Con Cuông) là mức tối thiểu ước lượng cho dịch vụ có hướng dẫn/thuyền, chưa đối
                  chiếu bảng giá niêm yết; đơn vị tổ chức sẽ xác nhận lại trước khi đặt.
                </li>
                <li>
                  <b>Giờ mở cửa, lệ phí vào cửa, lịch thuyền</b> có thể thay đổi theo mùa và thông báo của Ban quản lý từng
                  điểm — trang chỉ nêu nguyên tắc, hãy xác nhận tại cổng/quầy trước khi khởi hành.
                </li>
              </ul>
            </div>
            <div>
              <h3>Chưa kiểm chứng được</h3>
              <ul>
                <li>Ảnh bìa là ảnh bãi biển Cửa Lò ban ngày (ảnh: Wikimedia Commons, CC BY-SA). Ảnh từng điểm đến ghi rõ nguồn ngay dưới ảnh; hai điểm là Lan Châu và Quỳnh Lưu hiện dùng ảnh biển minh hoạ từ Unsplash vì chưa có ảnh chụp tại chỗ đủ rõ trong kho ảnh mở, và chú thích dưới ảnh có nói rõ điều đó.</li>
                <li>Chưa có đánh giá thật của khách đã đi, chưa có số liệu khảo sát độc lập.</li>
                <li>
                  Thông tin thời tiết, mực nước sông, tình trạng đường miền Tây biến động theo ngày — xem dự báo thời tiết và
                  thông tin giao thông trước khi đi.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="chapter faq">
          <ChapterHead no="08" title="Hỏi nhanh" />
          <details open>
            <summary>Đi Nghệ An mấy ngày là đủ?</summary>
            <p>
              3 ngày cho Vinh – Kim Liên – Cửa Lò – Con Cuông. Muốn thêm Pù Mát, Kỳ Sơn và phía bắc tỉnh thì cộng thêm 2 ngày
              nữa, đừng rút ngắn bằng cách chạy đêm.
            </p>
          </details>
          <details>
            <summary>Pù Mát có cần hướng dẫn viên không?</summary>
            <p>
              Đi khu đón tiếp và thác gần thì không bắt buộc. Vào sâu trong rừng hay ở bản nhiều ngày nên có người bản địa
              dẫn — vừa an toàn vừa đỡ lạc đường.
            </p>
          </details>
          <details>
            <summary>Nên ngủ ở đâu để tiện nhất?</summary>
            <p>Lấy TP. Vinh làm căn cứ đi các cụm trong ngày. Riêng miền Tây nên ngủ lại Con Cuông một đêm.</p>
          </details>
        </section>
      </main>

      <footer className="colophon">
        <p className="colophon-brand">
          <b>NgheAnTravel</b> — sổ tay đi Nghệ An chậm rãi, đi cho đáng.
        </p>
        <p>
          Trang này chỉ chia sẻ kinh nghiệm đường đi, lịch trình và món ngon — không quảng cáo, không bán tour, không thu
          tiền qua web. Bạn có thể gửi góp ý về từng điểm đến hoặc hỏi thêm một câu ở mục 06 phía trên.
        </p>
        <p>
          Nguồn tham chiếu:{' '}
          <a href="https://www.nghean.gov.vn/" target="_blank" rel="noopener noreferrer">
            Cổng thông tin điện tử tỉnh Nghệ An
          </a>{' '}
          ·{' '}
          <a href="https://vietnamtourism.gov.vn/" target="_blank" rel="noopener noreferrer">
            Tổng cục Du lịch Quốc gia Việt Nam
          </a>{' '}
          · Bản đồ và quãng đường theo OpenStreetMap/OSRM.
        </p>
        <p className="colophon-links">
          <a href="#diem-den">Điểm đến</a> · <a href="#lich-trinh">Lịch trình</a> · <a href="#am-thuc">Ăn uống</a> ·{' '}
          <a href="#ban-do">Bản đồ</a> · <a href="#booking">Góp ý</a> ·{' '}
          <a href="#" onClick={scrollToTop}>
            ↑ Đọc lại từ đầu
          </a>
        </p>
        <p className="copyright">© 2026 NgheAnTravel. Mọi nội dung được biên tập để chia sẻ kinh nghiệm đi lại.</p>
      </footer>
    </>
  );
}

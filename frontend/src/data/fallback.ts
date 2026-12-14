import type { Destination, Food, ItineraryDay } from '../types';

// Dữ liệu dự phòng — chỉ dùng khi backend chưa chạy, để trang vẫn đọc được
// thay vì trắng trang. Khớp với dữ liệu seed trong backend/server.js.
// Khi backend có dữ liệu thật, trang luôn ưu tiên API.
export const FALLBACK_DESTINATIONS: Destination[] = [
  {
    id: 'cua-lo', name: 'Bãi biển Cửa Lò', region: 'Đông', category: 'Biển', icon: '🏖️',
    rating: 4.6, duration: '1 ngày', priceFrom: 0, lat: 18.806, lng: 105.725,
    description: 'Bãi tắm dài, cát mịn, sóng vừa phải, rất hợp gia đình. Bình minh đẹp và yên tĩnh hơn buổi trưa.',
    highlights: ['Ngắm bình minh 5–7h', 'Tắm biển chiều 16–18h', 'Hải sản ven biển giá hợp lý'],
    tips: ['Tránh tắm khi biển động', 'Đặt phòng trước mùa hè (tháng 6–8)'],
    routeFromVinh: { km: 18, minutes: 17 },
    bestTime: 'Mùa hè tháng 4–8 nắng đẹp; tắm biển khoảng 5–7h và 16–18h để tránh nắng gắt giữa trưa',
    caveat: 'Đọc bảng cảnh báo sóng/cờ cấm tắm tại bãi; mùa bão (tháng 9–10) biển động mạnh, không xuống nước khi có cảnh báo',
  },
  {
    id: 'lan-chau', name: 'Đảo Lan Châu', region: 'Đông', category: 'Biển', icon: '🏝️',
    rating: 4.5, duration: 'Nửa ngày', priceFrom: 0, lat: 18.817, lng: 105.744,
    description: 'Đảo nhỏ ngay sát bờ Cửa Lò, nước trong, tầm nhìn ra cầu Cửa Hội và đường ven biển mới rất thoáng.',
    highlights: ['Chụp ảnh đá & biển', 'Ngắm hoàng hôn', 'Kết hợp Cửa Lò trong nửa ngày'],
    tips: ['Kiểm tra thủy triều', 'Không leo lên đá trơn lúc sóng lớn'],
    routeFromVinh: { km: 17, minutes: 17 },
    bestTime: 'Sáng sớm hoặc hoàng hôn; đi bộ từ bờ Cửa Lò khi thuỷ triều xuống',
    caveat: 'Đá quanh đảo trơn, sóng đánh bất ngờ lúc thuỷ triều lên — không leo xa và không đi khi trời tối',
  },
  {
    id: 'kim-lien', name: 'Làng Sen – Kim Liên', region: 'Trung tâm', category: 'Di tích', icon: '🏡',
    rating: 4.8, duration: '2–3 giờ', priceFrom: 0, lat: 18.693, lng: 105.545,
    description: 'Quê nội và quê ngoại Chủ tịch Hồ Chí Minh tại Nam Đàn. Không gian làng quê yên bình, nhiều tư liệu quý.',
    highlights: ['Nhà thờ Bác Hồ ở làng Sen', 'Khu di tích Kim Liên', 'Không gian làng quê Bắc Bộ'],
    tips: ['Mặc lịch sự', 'Đi nhẹ nhàng, giữ trật tự trong khu di tích'],
    routeFromVinh: { km: 17, minutes: 14 },
    bestTime: 'Sáng sớm hoặc xế chiều để tránh nắng và đoàn khách đông',
    caveat: 'Đây là khu di tích tưởng niệm: ăn mặc lịch sự, nói chuyện nhỏ tiếng; giờ mở cửa và lệ phí (nếu có) thay đổi theo thông báo của Ban quản lý — xác nhận tại cổng trước khi đi',
  },
  {
    id: 'pu-mat', name: 'Vườn quốc gia Pù Mát', region: 'Miền Tây', category: 'Rừng', icon: '🌲',
    rating: 4.7, duration: '2 ngày', priceFrom: 350000, lat: 18.98, lng: 104.72,
    description: 'Rừng nguyên sinh lớn ở miền Tây Nghệ An, đa dạng sinh học, thác nước và bản làng dân tộc Thái, Khơ Mú.',
    highlights: ['Trekking nhẹ có hướng dẫn', 'Tắm thác', 'Homestay bản làng'],
    tips: ['Cần hướng dẫn viên bản địa khi đi sâu', 'Mang giày bám đường tốt'],
    routeFromVinh: { km: 152, minutes: 166 },
    bestTime: 'Mùa khô tháng 9–11 và đầu mùa xuân ít mưa; mùa mưa (tháng 6–9) thác nhiều nước nhưng đường trơn, dễ sạt',
    caveat: 'Vườn quốc gia: khách lẻ không tự vào sâu trong rừng — đi theo tour có kiểm lâm/hướng dẫn viên của vườn, đăng ký trước ít nhất 1 ngày',
  },
  {
    id: 'con-cuong', name: 'Con Cuông & sông Giăng', region: 'Miền Tây', category: 'Sông núi', icon: '🛶',
    rating: 4.6, duration: '1 ngày', priceFrom: 200000, lat: 19.03, lng: 104.85,
    description: 'Chèo thuyền trên sông Giăng, vào bản Nưa, cầu treo và không khí núi rừng mát rượi.',
    highlights: ['Thuyền nan sông Giăng', 'Cầu treo & bản Nưa', 'Cơm lam gà nướng'],
    tips: ['Chọn ngày nắng để nước trong', 'Mùa mưa nước lớn nên theo dõi dự báo'],
    routeFromVinh: { km: 119, minutes: 107 },
    bestTime: 'Ngày nắng, nước sông trong (thường sau mùa mưa 1–2 ngày trời nắng liên tiếp)',
    caveat: 'Mùa mưa lũ nước sông Giăng dâng nhanh: không xuống thuyền khi nước đục chảy xiết; thuê thuyền nhớ hỏi áo phao và giá trọn gói trước khi lên',
  },
  {
    id: 'quynh-luu', name: 'Quỳnh Lưu – Hoàng Mai', region: 'Bắc', category: 'Biển & di tích', icon: '🛕',
    rating: 4.4, duration: '1 ngày', priceFrom: 0, lat: 19.18, lng: 105.58,
    description: 'Đền Cờn, biển Quỳnh Bảng, làng nghề và ẩm thực ven biển phía Bắc tỉnh hướng về Thanh Hóa.',
    highlights: ['Đền Cờn linh thiêng', 'Biển Quỳnh Bảng hoang sơ', 'Hải sản tươi ngon'],
    tips: ['Xa trung tâm — nên đi 1 ngày riêng', 'Kết hợp chạy dọc đường ven biển'],
    routeFromVinh: { km: 66, minutes: 54 },
    bestTime: 'Đền Cờn đi sáng sớm; biển Quỳnh Bảng hợp tắm lúc nắng nhẹ, tránh trưa hè',
    caveat: 'Đoạn ven biển phía bắc tỉnh ít dịch vụ hơn Cửa Lò — đổ xăng đầy bình ở thị trấn trước khi chạy dọc bờ biển',
  },
];

export const FALLBACK_REGIONS: string[] = [...new Set(FALLBACK_DESTINATIONS.map((d) => d.region))];

export const FALLBACK_FOODS: Food[] = [
  { name: 'Cháo lươn Vinh', area: 'TP. Vinh', note: 'Món mở đầu ngày đi đường ở Vinh: lươn gỡ xương, nước dùng vàng nghệ, ăn kèm bánh mướt hoặc bánh mì giòn. Quán khách địa phương buổi sáng thường đáng thử hơn quán gắn biển “đặc sản cho khách du lịch”.', sourceNote: 'Đặc sản địa phương được ghi nhận rộng rãi; giá thay đổi theo quán — xem bảng giá niêm yết trước khi gọi.' },
  { name: 'Bánh mướt', area: 'TP. Vinh', note: 'Bánh bột mỏng cuốn nhân hành hoặc thịt, chấm nước mắm pha. Thường đi cặp với cháo lươn trong bữa sáng.', sourceNote: 'Ẩm thực địa phương; không có giá chuẩn toàn tỉnh.' },
  { name: 'Cơm lam – gà nướng', area: 'Con Cuông', note: 'Cơm nấu trong ống nứa ăn tại bản; kèm canh môn hoặc rau rừng theo mùa. Homestay thường tính sẵn trong suất ăn — hỏi rõ trước khi ăn.', sourceNote: 'Dịch vụ homestay bản Thái ở Con Cuông; giá do từng hộ niêm yết.' },
  { name: 'Hải sản Cửa Lò', area: 'Thị xã Cửa Lò', note: 'Ghẹ, mực, tôm, sò huyết. Chọn quán lâu năm gần bờ và tránh quán có bảng “giá khách du lịch”.', sourceNote: 'Giá hải sản biến động theo mùa vụ, thời tiết và giờ đánh bắt — luôn hỏi giá/ký trước khi chế biến.' },
  { name: 'Bún chả Vinh', area: 'TP. Vinh', note: 'Khác bún chả Hà Nội ở cách nêm và đồ kèm, vị đậm hơn. Hợp làm bữa sáng trước khi ra biển.', sourceNote: 'Ẩm thực địa phương.' },
  { name: 'Mía đường & kẹo lạc', area: 'Chợ Vinh, các làng nghề', note: 'Quà quê mang về được: nhẹ, để lâu, không sợ hỏng dọc đường như hải sản tươi sống.', sourceNote: 'Mua tại chợ/điểm bán địa phương; giá theo thời điểm.' },
];

export const FALLBACK_ITINERARIES: ItineraryDay[] = [
  {
    day: 'Ngày 1', title: 'Vinh → Kim Liên → Cửa Lò',
    routeNote: 'Vinh → Kim Liên ~17 km (14 phút lái), Kim Liên → Cửa Lò ~35 km (OSRM/OpenStreetMap, đo 12/2026)',
    detail: 'Sáng tới Vinh, ăn cháo lươn rồi chạy lên Kim Liên, dành 2–3 giờ cho làng Sen. Chiều về Cửa Lò nhận phòng, tắm biển lúc 16h nắng đã dịu, hoàng hôn ở đảo Lan Châu. Tối ăn hải sản ven biển — hỏi giá trước khi gọi món.',
  },
  {
    day: 'Ngày 2', title: 'Cửa Lò/Vinh → Con Cuông → sông Giăng',
    routeNote: 'Vinh → Con Cuông ~119 km, khoảng 1h47 lái xe (OSRM/OpenStreetMap, đo 12/2026) — khởi hành sớm, không lái đêm',
    detail: 'Chèo thuyền nan trên sông Giăng, ghé bản Nưa, ăn cơm lam + gà nướng. Ngủ lại homestay ở Con Cuông thay vì cố quay về Vinh trong ngày khi trời tối.',
  },
  {
    day: 'Ngày 3', title: 'Tuỳ chọn: Pù Mát hoặc biển Quỳnh',
    routeNote: 'Vinh → Pù Mát ~152 km (gần 2h45); Vinh → Quỳnh Lưu ~66 km (54 phút) — đều là số đo OSRM, thời gian thực tế tuỳ tốc độ và đường đèo',
    detail: 'Thích rừng thì đặt tour Pù Mát có kiểm lâm/hướng dẫn viên của vườn, đăng ký trước. Thích biển yên tĩnh thì sang Quỳnh Lưu: đền Cờn, biển Quỳnh Bảng, rồi theo đường ven biển về Vinh.',
  },
];

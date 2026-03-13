import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Plane, Clock, Ticket, Play, X, Check, Volume2, List, RefreshCw, ChevronRight, Lock, Pause, Layers, Map as MapIcon, Globe, Navigation, Armchair, ChevronLeft, ChevronDown, Search, Radio } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// =====================================================
// ===== 全球機場資料庫 (45 座主要國際機場) =====
// =====================================================
const AIRPORTS = [
  { code: 'TPE', name: '台北桃園', city: '台北', lat: 25.0797, lng: 121.2342, region: 'asia' },
  { code: 'NRT', name: '東京成田', city: '東京', lat: 35.7720, lng: 140.3929, region: 'asia' },
  { code: 'KIX', name: '大阪關西', city: '大阪', lat: 34.4347, lng: 135.2440, region: 'asia' },
  { code: 'ICN', name: '首爾仁川', city: '首爾', lat: 37.4602, lng: 126.4407, region: 'asia' },
  { code: 'HKG', name: '香港赤鱲角', city: '香港', lat: 22.3080, lng: 113.9185, region: 'asia' },
  { code: 'PVG', name: '上海浦東', city: '上海', lat: 31.1443, lng: 121.8083, region: 'asia' },
  { code: 'PEK', name: '北京首都', city: '北京', lat: 40.0799, lng: 116.6031, region: 'asia' },
  { code: 'BKK', name: '曼谷素萬那普', city: '曼谷', lat: 13.6900, lng: 100.7501, region: 'asia' },
  { code: 'SIN', name: '新加坡樟宜', city: '新加坡', lat: 1.3644, lng: 103.9915, region: 'asia' },
  { code: 'KUL', name: '吉隆坡', city: '吉隆坡', lat: 2.7456, lng: 101.7099, region: 'asia' },
  { code: 'MNL', name: '馬尼拉', city: '馬尼拉', lat: 14.5086, lng: 121.0198, region: 'asia' },
  { code: 'SGN', name: '胡志明市', city: '胡志明', lat: 10.8188, lng: 106.6520, region: 'asia' },
  { code: 'HAN', name: '河內內排', city: '河內', lat: 21.2212, lng: 105.8070, region: 'asia' },
  { code: 'DEL', name: '新德里', city: '新德里', lat: 28.5562, lng: 77.1000, region: 'asia' },
  { code: 'BOM', name: '孟買', city: '孟買', lat: 19.0896, lng: 72.8656, region: 'asia' },
  { code: 'DXB', name: '杜拜', city: '杜拜', lat: 25.2532, lng: 55.3657, region: 'mideast' },
  { code: 'DOH', name: '杜哈', city: '杜哈', lat: 25.2731, lng: 51.6081, region: 'mideast' },
  { code: 'IST', name: '伊斯坦堡', city: '伊斯坦堡', lat: 41.2753, lng: 28.7519, region: 'europe' },
  { code: 'JFK', name: '紐約乃迺迪', city: '紐約', lat: 40.6413, lng: -73.7781, region: 'americas' },
  { code: 'LAX', name: '洛杉磯', city: '洛杉磯', lat: 33.9416, lng: -118.4085, region: 'americas' },
  { code: 'SFO', name: '舊金山', city: '舊金山', lat: 37.6213, lng: -122.3790, region: 'americas' },
  { code: 'ORD', name: '芝加哥歐海爾', city: '芝加哥', lat: 41.9742, lng: -87.9073, region: 'americas' },
  { code: 'YVR', name: '溫哥華', city: '溫哥華', lat: 49.1967, lng: -123.1815, region: 'americas' },
  { code: 'YYZ', name: '多倫多皮爾遜', city: '多倫多', lat: 43.6777, lng: -79.6248, region: 'americas' },
  { code: 'LHR', name: '倫敦希斯洛', city: '倫敦', lat: 51.4700, lng: -0.4543, region: 'europe' },
  { code: 'CDG', name: '巴黎戴高樂', city: '巴黎', lat: 49.0097, lng: 2.5479, region: 'europe' },
  { code: 'FRA', name: '法蘭克福', city: '法蘭克福', lat: 50.0379, lng: 8.5622, region: 'europe' },
  { code: 'AMS', name: '阿姆斯特丹', city: '阿姆斯特丹', lat: 52.3105, lng: 4.7683, region: 'europe' },
  { code: 'FCO', name: '羅馬', city: '羅馬', lat: 41.8003, lng: 12.2389, region: 'europe' },
  { code: 'MAD', name: '馬德里', city: '馬德里', lat: 40.4983, lng: -3.5676, region: 'europe' },
  { code: 'ZRH', name: '蘇黎世', city: '蘇黎世', lat: 47.4647, lng: 8.5492, region: 'europe' },
  { code: 'MUC', name: '慕尼黑', city: '慕尼黑', lat: 48.3537, lng: 11.7750, region: 'europe' },
  { code: 'HEL', name: '赫爾辛基', city: '赫爾辛基', lat: 60.3172, lng: 24.9633, region: 'europe' },
  { code: 'CPH', name: '哥本哈根', city: '哥本哈根', lat: 55.6180, lng: 12.6508, region: 'europe' },
  { code: 'ATH', name: '雅典', city: '雅典', lat: 37.9364, lng: 23.9445, region: 'europe' },
  { code: 'SYD', name: '雪梨', city: '雪梨', lat: -33.9399, lng: 151.1753, region: 'oceania' },
  { code: 'MEL', name: '墨爾本', city: '墨爾本', lat: -37.6733, lng: 144.8433, region: 'oceania' },
  { code: 'AKL', name: '奧克蘭', city: '奧克蘭', lat: -37.0082, lng: 174.7850, region: 'oceania' },
  { code: 'GRU', name: '聖保羅', city: '聖保羅', lat: -23.4356, lng: -46.4731, region: 'americas' },
  { code: 'EZE', name: '布宜諾斯艾利斯', city: '布宜諾斯', lat: -34.8222, lng: -58.5358, region: 'americas' },
  { code: 'MEX', name: '墨西哥城', city: '墨西哥城', lat: 19.4363, lng: -99.0721, region: 'americas' },
  { code: 'JNB', name: '約翰尼斯堡', city: '約堡', lat: -26.1392, lng: 28.2460, region: 'africa' },
  { code: 'CAI', name: '開羅', city: '開羅', lat: 30.1219, lng: 31.4056, region: 'africa' },
  { code: 'NBO', name: '奈洛比', city: '奈洛比', lat: -1.3192, lng: 36.9278, region: 'africa' },
  { code: 'HNL', name: '夏威夷檀香山', city: '夏威夷', lat: 21.3187, lng: -157.9224, region: 'americas' },
];

const TAGS = ['工作', '學習', '閱讀', '程式', '冥想'];

// =====================================================
// ===== 半正矢公式 (Haversine Formula) =====
// =====================================================
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const toRad = (deg) => deg * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// =====================================================
// ===== 貝茲曲線路徑 =====
// =====================================================
const getCurvePoints = (start, end, numPoints = 500) => {
  const points = [];
  const midLat = (start[0] + end[0]) / 2 + Math.abs(start[1] - end[1]) * 0.15;
  const midLng = (start[1] + end[1]) / 2;
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const lat = (1 - t) ** 2 * start[0] + 2 * (1 - t) * t * midLat + t ** 2 * end[0];
    const lng = (1 - t) ** 2 * start[1] + 2 * (1 - t) * t * midLng + t ** 2 * end[1];
    points.push([lat, lng]);
  }
  return points;
};

// =====================================================
// ===== OSM 地圖圖層 =====
// =====================================================
const TILE_CONFIGS = {
  dark: {
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OSM &copy; CARTO',
  },
  standard: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri',
  },
};

// =====================================================
// ===== 飛機座位配置 (全機) =====
// =====================================================
// 商務艙: 排 1-3, 座位 A C | D F (2-2 配置)
// 經濟艙: 排 4-30, 座位 A B C | D E F (3-3 配置)
const BUSINESS_ROWS = Array.from({ length: 3 }, (_, i) => i + 1);
const BUSINESS_COLS = ['A', 'C', 'D', 'F'];
const ECONOMY_ROWS = Array.from({ length: 37 }, (_, i) => i + 4);
const ECONOMY_COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
// 緊急出口排
const EXIT_ROWS = [14, 15, 28, 29];
// 機翼對應排數範圍
const WING_ROW_START = 12;
const WING_ROW_END = 26;

// =====================================================
// ===== 區域名稱對照 =====
// =====================================================
const REGION_LABELS = { asia: '亞洲', mideast: '中東', europe: '歐洲', americas: '美洲', oceania: '大洋洲', africa: '非洲' };

// =====================================================
// ===== 傳統列表機場選擇器元件 =====
// =====================================================
function AirportListPanel({ airports, selected, onSelect, onClose, center, title }) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('distance'); // 'distance' | 'region'

  const airportsWithDist = useMemo(() => {
    return airports
      .filter(a => a.code !== center?.code)
      .map(a => ({ ...a, dist: haversineDistance(center.lat, center.lng, a.lat, a.lng) }));
  }, [airports, center]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = airportsWithDist;
    if (q) list = list.filter(a => a.code.toLowerCase().includes(q) || a.name.toLowerCase().includes(q) || a.city.toLowerCase().includes(q));
    if (sortBy === 'distance') return list.sort((a, b) => a.dist - b.dist);
    return list.sort((a, b) => a.region.localeCompare(b.region) || a.dist - b.dist);
  }, [airportsWithDist, search, sortBy]);

  const grouped = useMemo(() => {
    if (sortBy !== 'region') return null;
    const g = {};
    filtered.forEach(a => { (g[a.region] = g[a.region] || []).push(a); });
    return g;
  }, [filtered, sortBy]);

  const renderItem = (airport) => (
    <button
      key={airport.code}
      onClick={() => { onSelect(airport); onClose(); }}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors ${
        selected?.code === airport.code ? 'bg-blue-600/20 border border-blue-500/40' : 'hover:bg-slate-800 border border-transparent'
      }`}
    >
      <div className="flex items-center space-x-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-black ${
          selected?.code === airport.code ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-200'
        }`}>{airport.code}</div>
        <div className="text-left">
          <p className="text-sm text-white font-medium">{airport.name}</p>
          <p className="text-xs text-slate-500">{airport.city} · {REGION_LABELS[airport.region] || airport.region}</p>
        </div>
      </div>
      <span className="text-xs text-blue-400 font-bold whitespace-nowrap">{Math.round(airport.dist).toLocaleString()} km</span>
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg h-[80vh] bg-slate-900/95 border-t border-white/10 rounded-t-[2rem] shadow-2xl flex flex-col">
        {/* 標題 */}
        <div className="p-5 pb-3">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-white font-bold text-lg">{title}</h3>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-2"><X className="w-5 h-5" /></button>
          </div>
          {/* 搜尋欄 */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="搜尋機場代碼、名稱或城市..."
              className="w-full bg-slate-800 text-white text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-blue-500 placeholder:text-slate-600"
            />
          </div>
          {/* 排序切換 */}
          <div className="flex mt-3 space-x-2">
            <button onClick={() => setSortBy('distance')} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${sortBy === 'distance' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
              依距離排序
            </button>
            <button onClick={() => setSortBy('region')} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${sortBy === 'region' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
              依區域分類
            </button>
            <span className="text-xs text-slate-600 flex items-center ml-auto">從 {center.code} 出發</span>
          </div>
        </div>
        {/* 列表 */}
        <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-1 no-scrollbar">
          {sortBy === 'region' && grouped ? (
            Object.entries(grouped).map(([region, list]) => (
              <div key={region} className="mb-3">
                <p className="text-xs text-slate-500 font-bold px-2 py-2 sticky top-0 bg-slate-900/95 backdrop-blur-sm z-10">{REGION_LABELS[region] || region} ({list.length})</p>
                {list.map(renderItem)}
              </div>
            ))
          ) : (
            filtered.map(renderItem)
          )}
          {filtered.length === 0 && <p className="text-center text-slate-500 py-10">找不到符合的機場</p>}
        </div>
      </div>
    </div>
  );
}

// =====================================================
// ===== 超擬真全機座位圖元件 (SVG 飛機含翅膀) =====
// =====================================================
function AircraftSeatMap({ selectedSeat, onSelectSeat, onClose }) {
  const svgRef = useRef(null);
  const [scrollY, setScrollY] = useState(0);
  const containerRef = useRef(null);

  // 飛機 SVG 尺寸
  const W = 320;           // 機身寬度
  const FUSELAGE_W = 180;  // 機身筒寬度
  const NOSE_H = 100;      // 機頭長度
  const TAIL_H = 80;       // 機尾長度
  const BIZ_H = BUSINESS_ROWS.length * 48 + 30;
  const ECO_H = ECONOMY_ROWS.length * 32 + 30;
  const BODY_H = NOSE_H + BIZ_H + ECO_H + TAIL_H;
  const WING_Y = NOSE_H + BIZ_H + (WING_ROW_START - 4) * 32;
  const WING_H = (WING_ROW_END - WING_ROW_START) * 32;

  const seatColor = (seatId, isBusiness) => {
    if (selectedSeat === seatId) return '#3b82f6';
    if (isBusiness) return '#a78bfa';
    return '#475569';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm h-[85vh] bg-slate-900/95 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* 標題 */}
        <div className="flex justify-between items-center p-4 border-b border-slate-800">
          <div>
            <h3 className="text-white font-bold text-base flex items-center"><Armchair className="w-4 h-4 mr-2 text-blue-400" /> 選擇座位</h3>
            <p className="text-[10px] text-slate-500 mt-0.5">SEAT SELECTION · 商務 + 經濟艙 · 含機翼視圖</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-xs text-blue-400 font-bold bg-blue-500/20 px-3 py-1 rounded-full">{selectedSeat || '—'}</span>
            <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
        </div>

        {/* 圖例 */}
        <div className="flex items-center justify-center space-x-4 py-2 border-b border-slate-800/50 text-[10px] text-slate-400">
          <span className="flex items-center"><span className="w-3 h-3 rounded-sm bg-[#a78bfa] mr-1" />商務艙</span>
          <span className="flex items-center"><span className="w-3 h-3 rounded-sm bg-[#475569] mr-1" />經濟艙</span>
          <span className="flex items-center"><span className="w-3 h-3 rounded-sm bg-[#3b82f6] mr-1" />已選</span>
          <span className="flex items-center"><span className="w-3 h-3 rounded-sm bg-[#1e293b] border border-slate-600 mr-1" />走道</span>
        </div>

        {/* 可滾動的機身 SVG */}
        <div ref={containerRef} className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar flex justify-center" onScroll={(e) => setScrollY(e.target.scrollTop)}>
          <svg
            ref={svgRef}
            width={W}
            height={BODY_H + 40}
            viewBox={`0 0 ${W} ${BODY_H + 40}`}
            className="mt-2"
          >
            <defs>
              <linearGradient id="fuselageGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#334155" />
                <stop offset="50%" stopColor="#475569" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
              <linearGradient id="wingGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="30%" stopColor="#334155" />
                <stop offset="50%" stopColor="#475569" />
                <stop offset="70%" stopColor="#334155" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
              <filter id="wingBlur"><feGaussianBlur stdDeviation="1" /></filter>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            {/* ====== 機翼 (在機身後面) ====== */}
            {/* 左翼 */}
            <polygon
              points={`
                ${(W - FUSELAGE_W) / 2},${WING_Y + 10}
                5,${WING_Y + WING_H * 0.4}
                2,${WING_Y + WING_H * 0.55}
                ${(W - FUSELAGE_W) / 2},${WING_Y + WING_H - 10}
              `}
              fill="url(#wingGrad)"
              stroke="#64748b"
              strokeWidth="0.5"
              opacity="0.9"
            />
            {/* 左翼翼肋細節 */}
            {Array.from({ length: 6 }).map((_, i) => {
              const startX = (W - FUSELAGE_W) / 2;
              const t = (i + 1) / 7;
              const y1 = WING_Y + 10 + t * (WING_H - 20) * 0.3;
              const y2 = WING_Y + WING_H - 10 - (1 - t) * (WING_H - 20) * 0.3;
              return <line key={`lwrib-${i}`} x1={startX - 2} y1={y1 + (y2 - y1) * 0.5} x2={5 + t * (startX - 10)} y2={WING_Y + WING_H * 0.4 + t * WING_H * 0.15} stroke="#64748b" strokeWidth="0.3" opacity="0.4" />;
            })}
            {/* 左翼發動機 */}
            <ellipse cx={(W - FUSELAGE_W) / 2 - 30} cy={WING_Y + WING_H * 0.42} rx="10" ry="16" fill="#334155" stroke="#64748b" strokeWidth="0.7" />
            <ellipse cx={(W - FUSELAGE_W) / 2 - 30} cy={WING_Y + WING_H * 0.42} rx="6" ry="10" fill="#1e293b" />

            {/* 右翼 */}
            <polygon
              points={`
                ${(W + FUSELAGE_W) / 2},${WING_Y + 10}
                ${W - 5},${WING_Y + WING_H * 0.4}
                ${W - 2},${WING_Y + WING_H * 0.55}
                ${(W + FUSELAGE_W) / 2},${WING_Y + WING_H - 10}
              `}
              fill="url(#wingGrad)"
              stroke="#64748b"
              strokeWidth="0.5"
              opacity="0.9"
            />
            {/* 右翼翼肋 */}
            {Array.from({ length: 6 }).map((_, i) => {
              const startX = (W + FUSELAGE_W) / 2;
              const t = (i + 1) / 7;
              const y1 = WING_Y + 10 + t * (WING_H - 20) * 0.3;
              const y2 = WING_Y + WING_H - 10 - (1 - t) * (WING_H - 20) * 0.3;
              return <line key={`rwrib-${i}`} x1={startX + 2} y1={y1 + (y2 - y1) * 0.5} x2={W - 5 - t * (W - startX - 10)} y2={WING_Y + WING_H * 0.4 + t * WING_H * 0.15} stroke="#64748b" strokeWidth="0.3" opacity="0.4" />;
            })}
            {/* 右翼發動機 */}
            <ellipse cx={(W + FUSELAGE_W) / 2 + 30} cy={WING_Y + WING_H * 0.42} rx="10" ry="16" fill="#334155" stroke="#64748b" strokeWidth="0.7" />
            <ellipse cx={(W + FUSELAGE_W) / 2 + 30} cy={WING_Y + WING_H * 0.42} rx="6" ry="10" fill="#1e293b" />

            {/* ====== 水平尾翼 ====== */}
            <polygon
              points={`${(W - FUSELAGE_W) / 2},${NOSE_H + BIZ_H + ECO_H + 5} ${(W - FUSELAGE_W) / 2 - 35},${NOSE_H + BIZ_H + ECO_H + TAIL_H * 0.7} ${(W - FUSELAGE_W) / 2},${NOSE_H + BIZ_H + ECO_H + TAIL_H - 10}`}
              fill="#334155" stroke="#64748b" strokeWidth="0.5"
            />
            <polygon
              points={`${(W + FUSELAGE_W) / 2},${NOSE_H + BIZ_H + ECO_H + 5} ${(W + FUSELAGE_W) / 2 + 35},${NOSE_H + BIZ_H + ECO_H + TAIL_H * 0.7} ${(W + FUSELAGE_W) / 2},${NOSE_H + BIZ_H + ECO_H + TAIL_H - 10}`}
              fill="#334155" stroke="#64748b" strokeWidth="0.5"
            />
            {/* 垂直尾翼 */}
            <polygon
              points={`${W / 2},${NOSE_H + BIZ_H + ECO_H} ${W / 2 - 8},${NOSE_H + BIZ_H + ECO_H + TAIL_H} ${W / 2 + 8},${NOSE_H + BIZ_H + ECO_H + TAIL_H}`}
              fill="#475569" stroke="#64748b" strokeWidth="0.5"
            />

            {/* ====== 機身外殼 ====== */}
            <rect
              x={(W - FUSELAGE_W) / 2}
              y={NOSE_H}
              width={FUSELAGE_W}
              height={BIZ_H + ECO_H}
              rx="8"
              fill="url(#fuselageGrad)"
              stroke="#64748b"
              strokeWidth="1"
            />

            {/* ====== 機頭 (圓弧) ====== */}
            <path
              d={`M ${(W - FUSELAGE_W) / 2} ${NOSE_H} Q ${(W - FUSELAGE_W) / 2} 20 ${W / 2} 10 Q ${(W + FUSELAGE_W) / 2} 20 ${(W + FUSELAGE_W) / 2} ${NOSE_H}`}
              fill="url(#fuselageGrad)"
              stroke="#64748b"
              strokeWidth="1"
            />
            {/* 駕駛艙窗 */}
            <path
              d={`M ${W / 2 - 18} 42 Q ${W / 2} 30 ${W / 2 + 18} 42`}
              fill="none" stroke="#60a5fa" strokeWidth="2" opacity="0.6"
            />
            <path
              d={`M ${W / 2 - 12} 52 Q ${W / 2} 44 ${W / 2 + 12} 52`}
              fill="none" stroke="#60a5fa" strokeWidth="1.5" opacity="0.4"
            />
            {/* 機頭標誌 */}
            <text x={W / 2} y={75} textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="bold">COCKPIT</text>

            {/* ====== 機尾 ====== */}
            <path
              d={`M ${(W - FUSELAGE_W) / 2} ${NOSE_H + BIZ_H + ECO_H} Q ${(W - FUSELAGE_W) / 2 + 20} ${NOSE_H + BIZ_H + ECO_H + TAIL_H} ${W / 2} ${NOSE_H + BIZ_H + ECO_H + TAIL_H} Q ${(W + FUSELAGE_W) / 2 - 20} ${NOSE_H + BIZ_H + ECO_H + TAIL_H} ${(W + FUSELAGE_W) / 2} ${NOSE_H + BIZ_H + ECO_H}`}
              fill="url(#fuselageGrad)"
              stroke="#64748b"
              strokeWidth="1"
            />

            {/* ====== 機窗 (沿機身兩側) ====== */}
            {Array.from({ length: Math.floor((BIZ_H + ECO_H) / 14) }).map((_, i) => (
              <React.Fragment key={`win-${i}`}>
                <rect x={(W - FUSELAGE_W) / 2 + 3} y={NOSE_H + 10 + i * 14} width="4" height="6" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="0.3" opacity="0.6" />
                <rect x={(W + FUSELAGE_W) / 2 - 7} y={NOSE_H + 10 + i * 14} width="4" height="6" rx="2" fill="#1e293b" stroke="#64748b" strokeWidth="0.3" opacity="0.6" />
              </React.Fragment>
            ))}

            {/* ====== 緊急出口標記 ====== */}
            {EXIT_ROWS.map(row => {
              const y = NOSE_H + BIZ_H + (row - 4) * 32 + 10;
              return (
                <React.Fragment key={`exit-${row}`}>
                  <rect x={(W - FUSELAGE_W) / 2 - 4} y={y} width="10" height="16" rx="2" fill="#dc2626" opacity="0.7" />
                  <text x={(W - FUSELAGE_W) / 2 + 1} y={y + 11} textAnchor="middle" fill="white" fontSize="5" fontWeight="bold">EXIT</text>
                  <rect x={(W + FUSELAGE_W) / 2 - 6} y={y} width="10" height="16" rx="2" fill="#dc2626" opacity="0.7" />
                  <text x={(W + FUSELAGE_W) / 2 - 1} y={y + 11} textAnchor="middle" fill="white" fontSize="5" fontWeight="bold">EXIT</text>
                </React.Fragment>
              );
            })}

            {/* ====== 商務艙分區標籤 ====== */}
            <text x={W / 2} y={NOSE_H + 14} textAnchor="middle" fill="#a78bfa" fontSize="8" fontWeight="bold" opacity="0.8">
              ✦ BUSINESS CLASS ✦
            </text>

            {/* ====== 商務艙座位 (2-2 配置) ====== */}
            {BUSINESS_ROWS.map((row, ri) => {
              const y = NOSE_H + 22 + ri * 48;
              const leftStart = (W - FUSELAGE_W) / 2 + 18;
              const seatW = 28;
              const seatH = 36;
              const gap = 8;
              const cols = BUSINESS_COLS; // A, C, D, F
              return (
                <React.Fragment key={`brow-${row}`}>
                  <text x={W / 2} y={y + seatH / 2 + 4} textAnchor="middle" fill="#64748b" fontSize="8" fontWeight="bold">{row}</text>
                  {cols.map((col, ci) => {
                    const seatId = `${String(row).padStart(2, '0')}${col}`;
                    const xOffset = ci < 2
                      ? leftStart + ci * (seatW + gap)
                      : leftStart + FUSELAGE_W - 36 - (3 - ci) * (seatW + gap);
                    const isSel = selectedSeat === seatId;
                    return (
                      <g key={seatId} onClick={() => onSelectSeat(seatId)} style={{ cursor: 'pointer' }}>
                        {/* 座位靠背 */}
                        <rect x={xOffset} y={y} width={seatW} height={seatH} rx="5"
                          fill={seatColor(seatId, true)} stroke={isSel ? '#60a5fa' : '#64748b'} strokeWidth={isSel ? 2 : 0.5}
                          filter={isSel ? 'url(#glow)' : undefined}
                        />
                        {/* 扶手 */}
                        <rect x={xOffset - 2} y={y + 4} width="3" height={seatH - 8} rx="1" fill="#334155" />
                        <rect x={xOffset + seatW - 1} y={y + 4} width="3" height={seatH - 8} rx="1" fill="#334155" />
                        {/* 座位編號 */}
                        <text x={xOffset + seatW / 2} y={y + seatH / 2 + 3} textAnchor="middle" fill="white" fontSize="7" fontWeight="bold">{seatId}</text>
                      </g>
                    );
                  })}
                </React.Fragment>
              );
            })}

            {/* ====== 艙等分隔線 ====== */}
            <line x1={(W - FUSELAGE_W) / 2 + 14} y1={NOSE_H + BIZ_H - 6} x2={(W + FUSELAGE_W) / 2 - 14} y2={NOSE_H + BIZ_H - 6} stroke="#64748b" strokeWidth="0.5" strokeDasharray="4,3" />
            <text x={W / 2} y={NOSE_H + BIZ_H + 10} textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold" opacity="0.7">
              ECONOMY CLASS
            </text>

            {/* ====== 經濟艙座位 (3-3 配置) ====== */}
            {ECONOMY_ROWS.map((row, ri) => {
              const y = NOSE_H + BIZ_H + 18 + ri * 32;
              const leftStart = (W - FUSELAGE_W) / 2 + 14;
              const seatW = 22;
              const seatH = 24;
              const gap = 3;
              const isExit = EXIT_ROWS.includes(row);
              const isWing = row >= WING_ROW_START && row <= WING_ROW_END;

              return (
                <React.Fragment key={`erow-${row}`}>
                  {/* 排號 */}
                  <text x={W / 2} y={y + seatH / 2 + 3} textAnchor="middle" fill={isExit ? '#f87171' : '#64748b'} fontSize="7" fontWeight="bold">{row}</text>
                  {/* 機翼範圍提示背景 */}
                  {isWing && <rect x={(W - FUSELAGE_W) / 2 + 2} y={y - 3} width={FUSELAGE_W - 4} height={seatH + 6} rx="3" fill="#3b82f6" opacity="0.03" />}

                  {ECONOMY_COLS.map((col, ci) => {
                    const seatId = `${String(row).padStart(2, '0')}${col}`;
                    const xOffset = ci < 3
                      ? leftStart + ci * (seatW + gap)
                      : leftStart + FUSELAGE_W - 28 - (5 - ci) * (seatW + gap);
                    const isSel = selectedSeat === seatId;

                    return (
                      <g key={seatId} onClick={() => onSelectSeat(seatId)} style={{ cursor: 'pointer' }}>
                        <rect x={xOffset} y={y} width={seatW} height={seatH} rx="3"
                          fill={seatColor(seatId, false)} stroke={isSel ? '#60a5fa' : '#475569'} strokeWidth={isSel ? 2 : 0.3}
                          filter={isSel ? 'url(#glow)' : undefined}
                        />
                        {/* 頭枕 */}
                        <rect x={xOffset + 4} y={y + 1} width={seatW - 8} height={6} rx="2" fill={isSel ? '#2563eb' : '#334155'} opacity="0.6" />
                        <text x={xOffset + seatW / 2} y={y + seatH / 2 + 4} textAnchor="middle" fill={isSel ? 'white' : '#94a3b8'} fontSize="6" fontWeight="bold">{col}</text>
                      </g>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </svg>
        </div>

        {/* 底部確認 */}
        <div className="p-4 border-t border-slate-800 flex justify-between items-center">
          <p className="text-xs text-slate-500">40 排 · 234 座位</p>
          <button onClick={onClose} className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full text-sm font-bold transition-colors">
            確認座位 {selectedSeat}
          </button>
        </div>
      </div>
    </div>
  );
}

// =====================================================
// ===== 主應用程式 =====
// =====================================================
export default function App() {
  const [appState, setAppState] = useState('boarding');
  const [isTearing, setIsTearing] = useState(false);

  // 航班設定
  const [departure, setDeparture] = useState(AIRPORTS[0]); // TPE
  const [destination, setDestination] = useState(AIRPORTS.find(a => a.code === 'LHR'));
  const [activeTag, setActiveTag] = useState(TAGS[0]);
  const [selectedSeat, setSelectedSeat] = useState('01A');
  const [lastAirport, setLastAirport] = useState(AIRPORTS[0]); // 上一次機場 (輪盤圓心)

  // UI 全螢幕面板
  const [showDepList, setShowDepList] = useState(false);
  const [showDestList, setShowDestList] = useState(false);
  const [showSeatMap, setShowSeatMap] = useState(false);
  const [showNoisePanel, setShowNoisePanel] = useState(false);
  const [activeNoises, setActiveNoises] = useState({});

  // 飛行狀態
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [flightLog, setFlightLog] = useState([]);

  // 地圖
  const [mapStyle, setMapStyle] = useState('dark');
  const [isFollowing, setIsFollowing] = useState(true);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markerRef = useRef(null);
  const curvePointsRef = useRef([]);
  const animTargetPosRef = useRef(null);
  const animCurrentPosRef = useRef(null);
  const animFrameRef = useRef(null);
  const isFollowingRef = useRef(true);
  const hasLandingZoomRef = useRef(false);
  const isAnimatingRef = useRef(true); // true during flyTo zoom animations — pauses nav-follow
  const navZoomRef = useRef(5);        // navigation zoom level, synced from navZoom
  const lastHeadingRef = useRef([0, 1]); // smoothed [dLat, dLng] unit vector for stable heading
  const [showLiveFlights, setShowLiveFlights] = useState(false);
  const liveFlightsLayerRef = useRef(null);
  const liveFlightsTimerRef = useRef(null);

  // ===== 半正矢公式計算 =====
  const flightDistance = useMemo(() =>
    haversineDistance(departure.lat, departure.lng, destination.lat, destination.lng),
    [departure, destination]
  );
  const flightMinutes = useMemo(() =>
    Math.max(1, Math.round(flightDistance / 900 * 60)),
    [flightDistance]
  );

  // Navigation zoom: car-nav style, comfortably close
  const navZoom = useMemo(() => {
    if (flightDistance < 500) return 11;
    if (flightDistance < 1500) return 10;
    if (flightDistance < 4000) return 9;
    return 8;
  }, [flightDistance]);
  useEffect(() => { navZoomRef.current = navZoom; }, [navZoom]);
  const formatFlightTime = (minutes) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m.toString().padStart(2, '0')}m` : `${m}m`;
  };

  // ===== 計時器 =====
  useEffect(() => {
    let interval = null;
    if (isActive && !isPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((t) => {
          const newT = t - 1;
          setProgress(((flightMinutes * 60 - newT) / (flightMinutes * 60)) * 100);
          return newT;
        });
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      handleArrival(true);
    }
    return () => clearInterval(interval);
  }, [isActive, isPaused, timeLeft]);

  // ===== Leaflet 地圖 =====
  useEffect(() => {
    if (appState !== 'inflight') return;
    const timer = setTimeout(() => {
      const mapDiv = document.getElementById('flight-map');
      if (!mapDiv || mapInstanceRef.current) return;

      const map = L.map('flight-map', { center: [(departure.lat + destination.lat) / 2, (departure.lng + destination.lng) / 2], zoom: 4, zoomControl: false, attributionControl: false });
      const cfg = TILE_CONFIGS[mapStyle];
      const tileLayer = L.tileLayer(cfg.url, { attribution: cfg.attribution, maxZoom: 18 }).addTo(map);

      const curvePoints = getCurvePoints([departure.lat, departure.lng], [destination.lat, destination.lng], 500);
      curvePointsRef.current = curvePoints;
      const polyline = L.polyline(curvePoints, { color: '#3b82f6', weight: 3, opacity: 0.8, dashArray: '8, 6' }).addTo(map);
      map.fitBounds(polyline.getBounds().pad(0.15));

      // Initialize smooth animation
      animCurrentPosRef.current = [...curvePoints[0]];
      animTargetPosRef.current = [...curvePoints[0]];
      hasLandingZoomRef.current = false;

      // Takeoff zoom: zoom into departure → settle into navigation zoom
      isAnimatingRef.current = true;
      setTimeout(() => {
        if (mapInstanceRef.current) map.flyTo([departure.lat, departure.lng], 12, { duration: 2 });
      }, 500);
      setTimeout(() => {
        if (!mapInstanceRef.current) return;
        const pos = animCurrentPosRef.current || curvePoints[0];
        map.flyTo(pos, navZoomRef.current, { duration: 2 });
      }, 3500);
      // Enable navigation following once animations finish
      setTimeout(() => { isAnimatingRef.current = false; }, 6200);

      const planeIcon = L.divIcon({
        className: '',
        html: `<div id="dynamic-plane" style="filter:drop-shadow(0 0 10px rgba(59,130,246,1));display:flex;align-items:center;justify-content:center;"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#3b82f6" stroke="white" stroke-width="1.5"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.5l-1.3 2.6c-.2.4-.1.9.3 1.1l5.5 2.1-2.9 2.9-2.7-.9c-.4-.1-.8.1-1 .5l-.9 1.8c-.2.4 0 .9.4 1.1l3.8 1.4 1.4 3.8c.2.4.7.6 1.1.4l1.8-.9c.4-.2.6-.6.5-1l-.9-2.7 2.9-2.9 2.1 5.5c.2.4.7.5 1.1.3l2.6-1.3c.3-.2.6-.6.5-1.1z"/></svg></div>`,
        iconSize: [32, 32], iconAnchor: [16, 16],
      });
      const marker = L.marker(curvePoints[0], { icon: planeIcon }).addTo(map);

      const makeLabel = (code, color) => L.divIcon({ className: '', html: `<div style="background:${color};color:white;padding:3px 8px;border-radius:8px;font-size:11px;font-weight:bold;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.3);">${code}</div>`, iconAnchor: [20, 10] });
      L.marker([departure.lat, departure.lng], { icon: makeLabel(departure.code, '#10b981') }).addTo(map);
      L.marker([destination.lat, destination.lng], { icon: makeLabel(destination.code, '#f59e0b') }).addTo(map);

      map.on('dragstart', () => setIsFollowing(false));
      map.on('zoomstart', () => { if (!isAnimatingRef.current) setIsFollowing(false); });
      mapInstanceRef.current = map;
      tileLayerRef.current = tileLayer;
      markerRef.current = marker;
    }, 50);
    return () => { clearTimeout(timer); if (liveFlightsTimerRef.current) { clearInterval(liveFlightsTimerRef.current); liveFlightsTimerRef.current = null; } if (liveFlightsLayerRef.current) { liveFlightsLayerRef.current = null; } if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; tileLayerRef.current = null; markerRef.current = null; } };
  }, [appState, departure, destination]);

  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    tileLayerRef.current.remove();
    const cfg = TILE_CONFIGS[mapStyle];
    tileLayerRef.current = L.tileLayer(cfg.url, { attribution: cfg.attribution, maxZoom: 18 }).addTo(mapInstanceRef.current);
  }, [mapStyle]);

  // ===== 即時航班顯示 (OpenSky Network API) =====
  useEffect(() => {
    if (appState !== 'inflight' || !mapInstanceRef.current) return;
    if (!showLiveFlights) {
      if (liveFlightsLayerRef.current) { liveFlightsLayerRef.current.clearLayers(); }
      if (liveFlightsTimerRef.current) { clearInterval(liveFlightsTimerRef.current); liveFlightsTimerRef.current = null; }
      return;
    }
    if (!liveFlightsLayerRef.current) {
      liveFlightsLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);
    }
    const fetchFlights = async () => {
      try {
        const bounds = mapInstanceRef.current.getBounds();
        const url = `https://opensky-network.org/api/states/all?lamin=${bounds.getSouth().toFixed(2)}&lomin=${bounds.getWest().toFixed(2)}&lamax=${bounds.getNorth().toFixed(2)}&lomax=${bounds.getEast().toFixed(2)}`;
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        if (!liveFlightsLayerRef.current) return;
        liveFlightsLayerRef.current.clearLayers();
        const states = data.states || [];
        const maxPlanes = 200;
        states.slice(0, maxPlanes).forEach(s => {
          const lat = s[6]; const lng = s[5]; const track = s[10] || 0; const callsign = (s[1] || '').trim();
          if (lat == null || lng == null) return;
          const icon = L.divIcon({
            className: '',
            html: `<div style="transform:rotate(${Math.round(track)}deg);opacity:0.6;font-size:14px;line-height:1;" title="${callsign}">\u2708</div>`,
            iconSize: [16, 16], iconAnchor: [8, 8],
          });
          L.marker([lat, lng], { icon, interactive: false }).addTo(liveFlightsLayerRef.current);
        });
      } catch (e) { /* network error, silently ignore */ }
    };
    fetchFlights();
    liveFlightsTimerRef.current = setInterval(fetchFlights, 30000);
    const onMoveEnd = () => fetchFlights();
    mapInstanceRef.current.on('moveend', onMoveEnd);
    return () => {
      if (liveFlightsTimerRef.current) { clearInterval(liveFlightsTimerRef.current); liveFlightsTimerRef.current = null; }
      if (mapInstanceRef.current) mapInstanceRef.current.off('moveend', onMoveEnd);
    };
  }, [showLiveFlights, appState]);

  // Keep isFollowingRef in sync
  useEffect(() => { isFollowingRef.current = isFollowing; }, [isFollowing]);

  // Update target position based on progress
  useEffect(() => {
    if (appState !== 'inflight') return;
    const path = curvePointsRef.current;
    if (!path || !path.length) return;
    const exactIdx = (progress / 100) * (path.length - 1);
    const lowIdx = Math.floor(exactIdx);
    const highIdx = Math.min(lowIdx + 1, path.length - 1);
    const frac = exactIdx - lowIdx;
    animTargetPosRef.current = [
      path[lowIdx][0] + (path[highIdx][0] - path[lowIdx][0]) * frac,
      path[lowIdx][1] + (path[highIdx][1] - path[lowIdx][1]) * frac,
    ];
    // Landing zoom: zoom into destination when approaching
    if (progress >= 85 && !hasLandingZoomRef.current && mapInstanceRef.current) {
      hasLandingZoomRef.current = true;
      isAnimatingRef.current = true;
      mapInstanceRef.current.flyTo([destination.lat, destination.lng], 10, { duration: 4 });
      setTimeout(() => { isAnimatingRef.current = false; }, 4500);
    }
  }, [progress, appState, destination]);

  // RAF-based smooth animation loop for plane movement
  useEffect(() => {
    if (appState !== 'inflight') return;
    const animate = () => {
      if (!markerRef.current || !mapInstanceRef.current) {
        animFrameRef.current = requestAnimationFrame(animate);
        return;
      }
      const path = curvePointsRef.current;
      if (!path || !path.length) {
        animFrameRef.current = requestAnimationFrame(animate);
        return;
      }
      const target = animTargetPosRef.current;
      if (!target) { animFrameRef.current = requestAnimationFrame(animate); return; }
      let current = animCurrentPosRef.current;
      if (!current) { current = [...target]; animCurrentPosRef.current = current; }
      const lerp = 0.005;
      const newLat = current[0] + (target[0] - current[0]) * lerp;
      const newLng = current[1] + (target[1] - current[1]) * lerp;
      animCurrentPosRef.current = [newLat, newLng];
      markerRef.current.setLatLng([newLat, newLng]);

      // Compute smoothed heading direction to avoid jitter
      const dLat = target[0] - newLat;
      const dLng = target[1] - newLng;
      const len = Math.sqrt(dLat * dLat + dLng * dLng);
      const prev = lastHeadingRef.current;
      let hLat, hLng;
      if (len > 1e-8) {
        // Blend toward new direction for smooth heading
        const uLat = dLat / len;
        const uLng = dLng / len;
        const blend = 0.12;
        hLat = prev[0] + (uLat - prev[0]) * blend;
        hLng = prev[1] + (uLng - prev[1]) * blend;
        const hLen = Math.sqrt(hLat * hLat + hLng * hLng) || 1;
        hLat /= hLen; hLng /= hLen;
        lastHeadingRef.current = [hLat, hLng];
      } else {
        hLat = prev[0]; hLng = prev[1];
      }

      if (isFollowingRef.current && !isAnimatingRef.current) {
        const bounds = mapInstanceRef.current.getBounds();
        const latSpan = bounds.getNorth() - bounds.getSouth();
        const centerLat = newLat + hLat * latSpan * 0.15;
        const centerLng = newLng + hLng * latSpan * 0.15;
        mapInstanceRef.current.panTo([centerLat, centerLng], { animate: false });
      }
      const angle = Math.atan2(hLng, hLat) * (180 / Math.PI);
      const el = document.getElementById('dynamic-plane');
      if (el) el.style.transform = `rotate(${angle - 45}deg)`;
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animFrameRef.current = requestAnimationFrame(animate);
    return () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current); };
  }, [appState]);

  // ===== 白噪音功能 =====
  const toggleNoise = useCallback((type) => {
    setActiveNoises(prev => {
      const next = { ...prev };
      if (next[type]) {
        next[type].nodes.forEach(n => { try { n.stop(); } catch(e) {} });
        try { next[type].gainNode.disconnect(); } catch(e) {}
        try { next[type].ctx.close(); } catch(e) {}
        delete next[type];
      } else {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const gainNode = ctx.createGain();
        gainNode.connect(ctx.destination);
        const bufferSize = 2 * ctx.sampleRate;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        const nodes = [];
        if (type === 'engine') {
          let lastOut = 0;
          for (let i = 0; i < bufferSize; i++) { const w = Math.random() * 2 - 1; data[i] = (lastOut + 0.02 * w) / 1.02; lastOut = data[i]; data[i] *= 3.5; }
          const source = ctx.createBufferSource(); source.buffer = buffer; source.loop = true;
          const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 150;
          source.connect(filter); filter.connect(gainNode); gainNode.gain.value = 0.25; source.start();
          nodes.push(source);
        } else if (type === 'rain') {
          for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
          const source = ctx.createBufferSource(); source.buffer = buffer; source.loop = true;
          const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 5000; filter.Q.value = 0.5;
          source.connect(filter); filter.connect(gainNode); gainNode.gain.value = 0.1; source.start();
          nodes.push(source);
        } else if (type === 'wind') {
          for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
          const source = ctx.createBufferSource(); source.buffer = buffer; source.loop = true;
          const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 800; filter.Q.value = 5;
          const lfo = ctx.createOscillator(); const lfoGain = ctx.createGain();
          lfo.frequency.value = 0.3; lfoGain.gain.value = 400;
          lfo.connect(lfoGain); lfoGain.connect(filter.frequency); lfo.start();
          source.connect(filter); filter.connect(gainNode); gainNode.gain.value = 0.15; source.start();
          nodes.push(source, lfo);
        } else if (type === 'ocean') {
          let lastOut = 0;
          for (let i = 0; i < bufferSize; i++) { const w = Math.random() * 2 - 1; data[i] = (lastOut + 0.04 * w) / 1.04; lastOut = data[i]; data[i] *= 2.5; }
          const source = ctx.createBufferSource(); source.buffer = buffer; source.loop = true;
          const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 500;
          const lfo = ctx.createOscillator(); const lfoGain = ctx.createGain();
          lfo.frequency.value = 0.1; lfoGain.gain.value = 0.2;
          lfo.connect(lfoGain); lfoGain.connect(gainNode.gain); lfo.start();
          source.connect(filter); filter.connect(gainNode); gainNode.gain.value = 0.3; source.start();
          nodes.push(source, lfo);
        }
        next[type] = { ctx, nodes, gainNode };
      }
      return next;
    });
  }, []);

  // Cleanup noises when leaving inflight
  useEffect(() => {
    if (appState !== 'inflight') {
      setActiveNoises(prev => {
        Object.values(prev).forEach(n => { n.nodes.forEach(nd => { try { nd.stop(); } catch(e) {} }); try { n.gainNode.disconnect(); } catch(e) {} try { n.ctx.close(); } catch(e) {} });
        return {};
      });
      setShowNoisePanel(false);
    }
  }, [appState]);

  // ===== 航班操作 =====
  const handleTakeOff = () => {
    if (departure.code === destination.code) return alert('出發地與目的地不能相同！');
    setIsTearing(true);
    setTimeout(() => {
      setTimeLeft(flightMinutes * 60);
      setProgress(0);
      setIsActive(true);
      setIsPaused(false);
      setIsFollowing(true);
      setAppState('inflight');
      setIsTearing(false);
    }, 800);
  };
  const handleArrival = (isSuccess) => {
    setIsActive(false);
    setIsPaused(false);
    setLastAirport(destination); // 下次的圓心改為目的地
    setFlightLog([{ id: Date.now(), date: new Date().toLocaleDateString(), from: departure.code, to: destination.code, duration: flightMinutes, distance: Math.round(flightDistance), tag: activeTag, seat: selectedSeat, success: isSuccess, earnedMiles: isSuccess ? Math.round(flightDistance) : 0 }, ...flightLog]);
    setAppState('arrived');
  };
  const formatTime = (s) => { const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0'); const sec = (s % 60).toString().padStart(2, '0'); return h > 0 ? `${h}:${m}:${sec}` : `${m}:${sec}`; };
  const centerOnPlane = () => { setIsFollowing(true); if (mapInstanceRef.current && markerRef.current) mapInstanceRef.current.panTo(markerRef.current.getLatLng()); };

  // =====================================================
  // ===== 登機畫面 =====
  // =====================================================
  const renderBoarding = () => (
    <div className="flex flex-col items-center w-full h-full p-6 relative z-20 overflow-y-auto no-scrollbar">
      <div className="relative w-full max-w-md perspective-1000 mt-4 mb-10">

        {/* 機票上半部 */}
        <div className={`bg-slate-800/90 backdrop-blur-xl rounded-t-3xl border border-white/20 border-b-0 overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] ${isTearing ? '-translate-y-[120%] opacity-0 -rotate-6 scale-95' : ''}`}>
          <div className="bg-blue-600 p-6 flex justify-between items-center text-white">
            <div className="flex items-center space-x-2">
              <Ticket className="w-6 h-6" />
              <span className="font-bold text-lg tracking-wider">登機證 BOARDING PASS</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-blue-200 block">SEAT</span>
              <span className="font-bold text-xl">{selectedSeat}</span>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* ===== 航線選擇 (點按開啟半圓輪盤) ===== */}
            <div className="flex justify-between items-center relative">
              <div className="flex-1">
                <label className="text-xs text-slate-400 mb-1 block">出發地 FROM</label>
                <button onClick={() => setShowDepList(true)} className="w-full bg-slate-700 hover:bg-slate-600 text-white p-3 rounded-xl border border-slate-600 focus:outline-none focus:border-blue-500 font-bold text-xl text-left transition-colors flex items-center justify-between">
                  <span>{departure.code}</span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>
                <p className="text-[10px] text-slate-500 mt-1">{departure.name}</p>
              </div>
              <div className="px-4 flex flex-col items-center justify-center pt-5">
                <Plane className="w-5 h-5 text-blue-400" />
                <div className="w-12 h-px bg-slate-600 mt-2 border-t border-dashed border-slate-500"></div>
              </div>
              <div className="flex-1">
                <label className="text-xs text-slate-400 mb-1 block">目的地 TO</label>
                <button onClick={() => setShowDestList(true)} className="w-full bg-slate-700 hover:bg-slate-600 text-white p-3 rounded-xl border border-slate-600 focus:outline-none focus:border-blue-500 font-bold text-xl text-right transition-colors flex items-center justify-between">
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                  <span>{destination.code}</span>
                </button>
                <p className="text-[10px] text-slate-500 mt-1 text-right">{destination.name}</p>
              </div>
            </div>

            {/* 飛行資訊 */}
            <div className="bg-slate-700/50 p-4 rounded-2xl border border-slate-600/50 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-300 flex items-center"><Navigation className="w-4 h-4 mr-2 text-blue-400" /> 飛行距離</span>
                <span className="text-xl font-bold text-blue-400">{Math.round(flightDistance).toLocaleString()} km</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-300 flex items-center"><Clock className="w-4 h-4 mr-2 text-emerald-400" /> 真實飛行時間</span>
                <span className="text-xl font-bold text-emerald-400">{formatFlightTime(flightMinutes)}</span>
              </div>
              <p className="text-[10px] text-slate-500">* Haversine 公式大圓距離 · 巡航 900 km/h</p>
            </div>

            {/* ===== 座位選擇 (點按開啟全機座位圖) ===== */}
            <div>
              <label className="text-xs text-slate-400 mb-2 block">選擇座位 SEAT SELECTION</label>
              <button onClick={() => setShowSeatMap(true)} className="w-full bg-slate-900/50 hover:bg-slate-800 p-4 rounded-2xl border border-slate-700 flex items-center justify-between transition-colors group">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <Armchair className="w-6 h-6 text-blue-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-white font-bold text-lg">{selectedSeat}</p>
                    <p className="text-[10px] text-slate-500">{parseInt(selectedSeat) <= 3 ? '商務艙 BUSINESS' : '經濟艙 ECONOMY'}</p>
                  </div>
                </div>
                <div className="flex items-center text-slate-400 group-hover:text-blue-400 transition-colors">
                  <span className="text-xs mr-2">查看全機</span>
                  <ChevronRight className="w-5 h-5" />
                </div>
              </button>
            </div>

            {/* 標籤 */}
            <div>
              <label className="text-xs text-slate-400 mb-2 block">航班目的 PURPOSE</label>
              <div className="flex flex-wrap gap-2">
                {TAGS.map(tag => (
                  <button key={tag} onClick={() => setActiveTag(tag)} className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTag === tag ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>{tag}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-4 relative w-full overflow-hidden">
            <div className="absolute bottom-2 left-0 w-full border-b-[2px] border-dashed border-slate-500 opacity-50"></div>
            <div className="absolute left-0 bottom-0 w-4 h-4 bg-slate-900 rounded-tr-full -ml-2"></div>
            <div className="absolute right-0 bottom-0 w-4 h-4 bg-slate-900 rounded-tl-full -mr-2"></div>
          </div>
        </div>

        {/* 機票下半 */}
        <div className={`bg-slate-800/90 backdrop-blur-xl rounded-b-3xl border border-white/20 border-t-0 overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] ${isTearing ? 'translate-y-[120%] opacity-0 rotate-6 scale-95' : ''}`}>
          <div className="h-4 relative w-full overflow-hidden">
            <div className="absolute left-0 top-0 w-4 h-4 bg-slate-900 rounded-br-full -ml-2"></div>
            <div className="absolute right-0 top-0 w-4 h-4 bg-slate-900 rounded-bl-full -mr-2"></div>
          </div>
          <div className="p-6 pb-8">
            <button onClick={handleTakeOff} className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-blue-500/25 flex items-center justify-center transition-all transform hover:scale-[1.02] active:scale-95">
              <Play className="w-5 h-5 mr-2" fill="currentColor" />
              準備起飛 TAKE OFF
            </button>
          </div>
        </div>
      </div>

      <div className={`flex space-x-6 z-20 mb-6 transition-opacity duration-300 ${isTearing ? 'opacity-0' : 'opacity-100'}`}>
        <button onClick={() => setAppState('log')} className="flex items-center text-slate-400 hover:text-white transition-colors">
          <List className="w-5 h-5 mr-2" /> 飛行日誌
        </button>
      </div>

      {/* 列表與座位圖 overlays */}
      {showDepList && (
        <AirportListPanel airports={AIRPORTS} selected={departure} onSelect={(a) => { setDeparture(a); }} onClose={() => setShowDepList(false)} center={lastAirport} title="選擇出發機場" />
      )}
      {showDestList && (
        <AirportListPanel airports={AIRPORTS} selected={destination} onSelect={(a) => { setDestination(a); }} onClose={() => setShowDestList(false)} center={departure} title="選擇目的機場" />
      )}
      {showSeatMap && (
        <AircraftSeatMap selectedSeat={selectedSeat} onSelectSeat={setSelectedSeat} onClose={() => setShowSeatMap(false)} />
      )}
    </div>
  );

  // =====================================================
  // ===== 飛行中畫面 =====
  // =====================================================
  const renderInFlight = () => (
    <div className="flex w-full h-full relative overflow-hidden animate-fade-in">
      <div id="flight-map" className="absolute inset-0 z-0" style={{ background: mapStyle === 'dark' ? '#1a1a2e' : '#e5e3df' }}></div>

      {/* ===== 桌機版：頂部三欄佈局（md 以上顯示）===== */}
      <div className="hidden md:flex absolute top-0 left-0 right-0 p-8 z-[1000] justify-between items-start pointer-events-none">
        <div className="bg-slate-900/80 backdrop-blur-2xl border border-white/10 p-5 rounded-3xl flex items-center space-x-4 shadow-xl pointer-events-auto">
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-1">出發</p>
            <p className="text-3xl font-black text-white leading-none">{departure.code}</p>
          </div>
          <div className="flex flex-col items-center px-4">
            <div className="text-xs text-blue-400 mb-1 bg-blue-500/20 px-3 py-1 rounded-full">{activeTag}</div>
            <div className="text-[10px] text-slate-400 mb-1">座 {selectedSeat}</div>
            <Plane className="w-6 h-6 text-slate-300 animate-pulse" />
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-400 mb-1">抵達</p>
            <p className="text-3xl font-black text-white leading-none">{destination.code}</p>
          </div>
        </div>
        <div className="bg-slate-900/80 backdrop-blur-2xl border border-white/10 p-5 rounded-3xl flex flex-col items-end shadow-xl pointer-events-auto min-w-[140px]">
          <p className="text-xs text-blue-400 font-bold tracking-widest mb-1">FLIGHT PROGRESS</p>
          <p className="text-4xl font-black text-white leading-none">{Math.round(progress)}%</p>
          <p className="text-base text-blue-300 font-bold mt-1">{Math.round(flightDistance * (1 - progress / 100)).toLocaleString()} km 剩餘</p>
        </div>
      </div>

      {/* 桌機計時器（居中，md 以上）*/}
      <div className="hidden md:block absolute top-8 left-1/2 transform -translate-x-1/2 z-[1000] pointer-events-none">
        <div className={`bg-slate-900/85 backdrop-blur-3xl border ${isPaused ? 'border-amber-500/50' : 'border-white/10'} p-5 rounded-[2rem] shadow-2xl pointer-events-auto text-center min-w-[180px]`}>
          <div className={`text-5xl font-light tracking-tight leading-none tabular-nums ${isPaused ? 'text-amber-400' : 'text-white'}`}>{formatTime(timeLeft)}</div>
          <div className="mt-2 flex items-center justify-center">
            <Clock className={`w-4 h-4 mr-2 ${isPaused ? 'text-amber-400' : 'text-slate-400'}`} />
            <span className={`text-xs font-medium ${isPaused ? 'text-amber-400' : 'text-slate-300'}`}>{isPaused ? '已暫停' : '預計抵達 ETA'}</span>
          </div>
        </div>
      </div>

      {/* ===== 手機版：計時器頂部居中 + 底部資訊 bar（md 以下顯示）===== */}
      <div className="md:hidden absolute top-3 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
        <div className={`bg-slate-900/85 backdrop-blur-3xl border ${isPaused ? 'border-amber-500/50' : 'border-white/10'} px-5 py-3 rounded-[2rem] shadow-2xl pointer-events-auto text-center`}>
          <div className={`text-3xl font-light tracking-tight leading-none tabular-nums ${isPaused ? 'text-amber-400' : 'text-white'}`}>{formatTime(timeLeft)}</div>
          <div className="mt-1 flex items-center justify-center">
            <Clock className={`w-3 h-3 mr-1 ${isPaused ? 'text-amber-400' : 'text-slate-400'}`} />
            <span className={`text-[10px] font-medium ${isPaused ? 'text-amber-400' : 'text-slate-300'}`}>{isPaused ? '已暫停' : '預計抵達 ETA'}</span>
          </div>
        </div>
      </div>

      {/* 手機版底部資訊 bar */}
      <div className="md:hidden absolute bottom-4 left-3 right-3 z-[1000] pointer-events-none">
        <div className="bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl px-5 py-3.5 shadow-xl flex items-center justify-between pointer-events-auto gap-x-3">
          {/* 出發 */}
          <div className="text-center">
            <p className="text-[9px] text-slate-500 leading-none mb-1">出發</p>
            <p className="text-lg font-black text-white leading-none">{departure.code}</p>
          </div>
          {/* 中間：標籤 + 飛機 */}
          <div className="flex flex-col items-center flex-1">
            <span className="text-[9px] text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded-full mb-1">{activeTag}</span>
            <Plane className="w-4 h-4 text-slate-300 animate-pulse" />
            <span className="text-[9px] text-slate-500 mt-1">座 {selectedSeat}</span>
          </div>
          {/* 抵達 */}
          <div className="text-center">
            <p className="text-[9px] text-slate-500 leading-none mb-1">抵達</p>
            <p className="text-lg font-black text-white leading-none">{destination.code}</p>
          </div>
          {/* 分隔 */}
          <div className="w-px h-10 bg-white/10 mx-1" />
          {/* 進度與距離 */}
          <div className="text-right">
            <p className="text-xl font-black text-white leading-none">{Math.round(progress)}%</p>
            <p className="text-[10px] text-blue-300 font-bold leading-none mt-1">{Math.round(flightDistance * (1 - progress / 100)).toLocaleString()} km</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[160px] left-4 md:bottom-8 md:left-8 z-[1000] flex flex-col space-y-3 pointer-events-auto">
        {/* 白噪音面板 */}
        <div className="bg-slate-900/85 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl">
          <button onClick={() => setShowNoisePanel(!showNoisePanel)} className={`p-3 rounded-xl transition-all w-full ${Object.keys(activeNoises).length > 0 ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-400'}`}>
            <Volume2 className="w-5 h-5 md:w-6 md:h-6 mx-auto" />
          </button>
          {showNoisePanel && (
            <div className="mt-2 space-y-1">
              {[{ key: 'engine', label: '引擎', emoji: '✈️' }, { key: 'rain', label: '雨聲', emoji: '🌧️' }, { key: 'wind', label: '風切', emoji: '💨' }, { key: 'ocean', label: '海浪', emoji: '🌊' }].map(n => (
                <button key={n.key} onClick={() => toggleNoise(n.key)} className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center space-x-2 transition-all ${activeNoises[n.key] ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
                  <span>{n.emoji}</span><span>{n.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {/* 地圖風格 */}
        <div className="bg-slate-900/85 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl flex flex-col space-y-2">
          <button onClick={() => setMapStyle('dark')} className={`p-3 rounded-xl transition-all ${mapStyle === 'dark' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-400'}`}><Layers className="w-5 h-5 md:w-6 md:h-6" /></button>
          <button onClick={() => setMapStyle('satellite')} className={`p-3 rounded-xl transition-all ${mapStyle === 'satellite' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-400'}`}><Globe className="w-5 h-5 md:w-6 md:h-6" /></button>
          <button onClick={() => setMapStyle('standard')} className={`p-3 rounded-xl transition-all ${mapStyle === 'standard' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 text-slate-400'}`}><MapIcon className="w-5 h-5 md:w-6 md:h-6" /></button>
        </div>
        {/* 即時航班 */}
        <div className="bg-slate-900/85 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl">
          <button onClick={() => setShowLiveFlights(v => !v)} className={`p-3 rounded-xl transition-all w-full flex flex-col items-center ${showLiveFlights ? 'bg-emerald-600 text-white' : 'hover:bg-slate-800 text-slate-400'}`}>
            <Radio className="w-5 h-5 md:w-6 md:h-6" />
            <span className="text-[8px] mt-1 leading-none">{showLiveFlights ? 'LIVE' : 'OFF'}</span>
          </button>
        </div>
      </div>

      <button onClick={centerOnPlane} className={`absolute bottom-[115px] right-4 md:bottom-[110px] md:right-8 z-[1000] p-3 md:p-4 rounded-full transition-all shadow-2xl backdrop-blur-xl border pointer-events-auto ${isFollowing ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-900/85 text-slate-400 hover:text-white border-white/10'}`}>
        <Navigation className={`w-5 h-5 md:w-6 md:h-6 ${isFollowing ? 'animate-pulse' : ''}`} />
      </button>

      <div className="absolute bottom-[160px] right-4 md:bottom-8 md:right-8 z-[1000] flex flex-row md:flex-row space-x-2 md:space-x-4 pointer-events-auto">
        <button onClick={() => setIsPaused(!isPaused)} className={`px-4 py-2.5 md:px-8 md:py-4 text-white rounded-2xl md:rounded-3xl font-bold backdrop-blur-xl flex items-center justify-center border transition-all shadow-2xl text-sm md:text-base ${isPaused ? 'bg-amber-600/85 hover:bg-amber-500 border-amber-400/30' : 'bg-blue-600/85 hover:bg-blue-500 border-blue-400/30'}`}>
          {isPaused ? <Play className="w-4 h-4 md:w-5 md:h-5 mr-1.5 md:mr-2" fill="currentColor" /> : <Pause className="w-4 h-4 md:w-5 md:h-5 mr-1.5 md:mr-2" fill="currentColor" />}
          {isPaused ? '恢復' : '暫停'}
        </button>
        <button disabled className="px-4 py-2.5 md:px-8 md:py-4 bg-slate-900/85 text-slate-500 rounded-2xl md:rounded-3xl font-medium cursor-not-allowed backdrop-blur-xl flex items-center justify-center border border-slate-700/50 shadow-2xl text-sm md:text-base">
          <Lock className="w-4 h-4 md:w-5 md:h-5 md:mr-2 text-slate-500" /><span className="hidden md:inline"> 艙門已鎖定</span>
        </button>
      </div>
    </div>
  );

  // =====================================================
  // ===== 降落 / 日誌畫面 =====
  // =====================================================
  const renderArrived = () => {
    const f = flightLog[0];
    const ok = f?.success;
    return (
      <div className="flex flex-col items-center justify-center w-full h-full p-6 animate-fade-in relative z-20">
        <div className={`w-full max-w-md p-8 rounded-3xl text-center shadow-2xl border ${ok ? 'bg-gradient-to-b from-blue-900/50 to-slate-800 border-blue-500/30' : 'bg-slate-800 border-red-500/30'}`}>
          <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 shadow-lg ${ok ? 'bg-blue-500/20 text-blue-400' : 'bg-red-500/20 text-red-400'}`}>
            {ok ? <Check className="w-12 h-12" /> : <X className="w-12 h-12" />}
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">{ok ? '安全降落！' : '航班取消'}</h2>
          <p className="text-slate-400 mb-2">{ok ? `完成 ${formatFlightTime(f?.duration || 0)} 的專注飛行！` : '很遺憾，專注飛行被中斷了。'}</p>
          {ok && <p className="text-slate-500 text-sm mb-6">飛行距離 {(f?.distance || 0).toLocaleString()} km</p>}
          {ok && (
            <div className="bg-slate-900/50 rounded-2xl p-6 mb-8 border border-slate-700">
              <p className="text-sm text-slate-400 mb-1">本次獲得里程</p>
              <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">+{(f?.earnedMiles || 0).toLocaleString()} <span className="text-lg text-slate-500 font-medium">miles</span></p>
            </div>
          )}
          <button onClick={() => { setDeparture(destination); setAppState('boarding'); }} className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-bold flex items-center justify-center transition-colors shadow-lg shadow-blue-600/20">
            <RefreshCw className="w-5 h-5 mr-2" /> 預訂下一趟航班
          </button>
        </div>
      </div>
    );
  };

  const renderLog = () => (
    <div className="flex flex-col items-center w-full h-full p-6 animate-fade-in overflow-y-auto relative z-20">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-8 mt-10">
          <h2 className="text-2xl font-bold text-white flex items-center"><List className="w-6 h-6 mr-3 text-blue-400" /> 飛行日誌</h2>
          <button onClick={() => setAppState('boarding')} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 text-slate-300"><X className="w-5 h-5" /></button>
        </div>
        {flightLog.length === 0 ? (
          <div className="text-center py-20 bg-slate-800/50 rounded-3xl border border-slate-700 border-dashed">
            <Plane className="w-12 h-12 mx-auto text-slate-600 mb-4" /><p className="text-slate-400">還沒有飛行紀錄。</p>
          </div>
        ) : (
          <div className="space-y-4">
            {flightLog.map(log => (
              <div key={log.id} className="bg-slate-800 rounded-2xl p-5 border border-slate-700 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${log.success ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700 text-slate-500'}`}>
                    {log.success ? <Check className="w-6 h-6" /> : <X className="w-6 h-6" />}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2"><span className="font-bold text-white">{log.from}</span><ChevronRight className="w-4 h-4 text-slate-500" /><span className="font-bold text-white">{log.to}</span></div>
                    <div className="flex items-center space-x-3 mt-1 text-sm text-slate-400">
                      <span>{formatFlightTime(log.duration)}</span><span className="w-1 h-1 bg-slate-600 rounded-full"></span><span>{(log.distance || 0).toLocaleString()} km</span><span className="w-1 h-1 bg-slate-600 rounded-full"></span><span>{log.tag}</span><span className="w-1 h-1 bg-slate-600 rounded-full"></span><span>座 {log.seat}</span>
                    </div>
                  </div>
                </div>
                {log.success && <div className="text-right"><p className="text-xs text-slate-500 mb-1">里程</p><p className="font-bold text-blue-400">+{(log.earnedMiles || 0).toLocaleString()}</p></div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // =====================================================
  // ===== 主畫面 =====
  // =====================================================
  return (
    <div className="min-h-screen w-full bg-slate-900 text-slate-200 selection:bg-blue-500/30 flex justify-center overflow-hidden">
      <div className="w-full h-screen relative bg-slate-900 flex flex-col perspective-1000">
        {appState !== 'inflight' && <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50 z-0"></div>}
        {appState === 'boarding' && renderBoarding()}
        {appState === 'inflight' && renderInFlight()}
        {appState === 'arrived' && renderArrived()}
        {appState === 'log' && renderLog()}
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@300;400;500;700;900&display=swap');
        body { font-family: 'Noto Sans TC', sans-serif; }
        .perspective-1000 { perspective: 1000px; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .leaflet-container { background: #1a1a2e !important; }
      `}} />
    </div>
  );
}

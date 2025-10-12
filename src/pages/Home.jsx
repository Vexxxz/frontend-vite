import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Typewriter } from "react-simple-typewriter";
import axios from "axios";

const CATEGORIES = [
  {
    id: 1,
    name: "Elektronik",
    desc: "Gadget & perangkat",
    icon: "M17 1H7C5.9 1 5 1.9 5 3V21C5 22.1 5.9 23 7 23H17C18.1 23 19 22.1 19 21V3C19 1.9 18.1 1 17 1M17 19H7V5H17V19M12 21C11.45 21 11 20.55 11 20C11 19.45 11.45 19 12 19C12.55 19 13 19.45 13 20C13 20.55 12.55 21 12 21Z",
  },
  {
    id: 2,
    name: "Pakaian",
    desc: "Fashion & aksesoris",
    icon: "m15.867 7.593-1.534.967a.544.544 0 0 1-.698-.118l-.762-.957v7.256a.476.476 0 0 1-.475.475h-7.79a.476.476 0 0 1-.475-.475V7.477l-.769.965a.544.544 0 0 1-.697.118l-1.535-.967a.387.387 0 0 1-.083-.607l2.245-2.492a2.814 2.814 0 0 1 2.092-.932h.935a2.374 2.374 0 0 0 4.364 0h.934a2.816 2.816 0 0 1 2.093.933l2.24 2.49a.388.388 0 0 1-.085.608z",
  },
  {
    id: 3,
    name: "Buku",
    desc: "Literasi & novel",
    icon: "M18 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V4C20 2.9 19.1 2 18 2ZM6 4H11V12L8.5 10.5L6 12V4Z",
  },
  {
    id: 4,
    name: "Perabotan",
    desc: "Furniture & dekor",
    icon: "M7.4 4.5C7 5.2 7 6.13 7 8V11.03C7.43 11 7.91 11 8.43 11H15.56C16.09 11 16.57 11 17 11.03V8C17 6.13 17 5.2 16.6 4.5C16.33 4.04 15.96 3.67 15.5 3.4C14.8 3 13.87 3 12 3C10.13 3 9.2 3 8.5 3.4C8.04 3.67 7.67 4.04 7.4 4.5ZM6.25 15.99C5.75 15.97 5.44 15.9 5.24 15.68C4.94 15.35 4.98 14.9 5.06 14C5.11 13.35 5.24 12.91 5.52 12.59C6.03 12 6.86 12 8.51 12H15.49C17.14 12 17.97 12 18.48 12.59C18.76 12.91 18.89 13.35 18.94 14C19.02 14.9 19.06 15.35 18.76 15.68C18.56 15.9 18.25 15.97 17.75 15.99V21C17.75 21.41 17.41 21.75 17 21.75C16.59 21.75 16.25 21.41 16.25 21V16H7.75V21C7.75 21.41 7.41 21.75 7 21.75C6.59 21.75 6.25 21.41 6.25 21V15.99Z",
  },
  {
    id: 5,
    name: "Peralatan",
    desc: "Alat & perlengkapan",
    icon: "M22.7 19L13.6 9.9C14.5 7.6 14 4.9 12.1 3C10.1 1 7.1 0.6 4.7 1.7L9 6L6 9L1.6 4.7C0.4 7.1 0.9 10.1 2.9 12.1C4.8 14 7.5 14.5 9.8 13.6L18.9 22.7C19.3 23.1 19.9 23.1 20.3 22.7L22.6 20.4C23.1 20 23.1 19.3 22.7 19Z",
  },
];

const STATUS_CONFIG = {
  available: { label: "Tersedia", color: "bg-green-500 text-white" },
  requested: { label: "Sedang Diproses", color: "bg-yellow-500 text-white" },
  reserved: { label: "Sedang Diproses", color: "bg-yellow-500 text-white" },
  completed: { label: "Sudah Diambil", color: "bg-gray-500 text-white" },
};

const sanitize = (str, max = 100) =>
  typeof str === "string"
    ? str
        .slice(0, max)
        .replace(/[<>"']/g, "")
        .trim()
    : "";

const validateApi = (data) =>
  data &&
  typeof data === "object" &&
  (!data.items || Array.isArray(data.items)) &&
  (!data.stats || typeof data.stats === "object");

const formatTime = (date) => {
  if (!date) return "Waktu tidak diketahui";
  const diff = Date.now() - new Date(date);
  const days = Math.floor(diff / 864e5);
  const hours = Math.floor(diff / 36e5);
  return days > 0
    ? `${days} hari lalu`
    : hours > 0
    ? `${hours} jam lalu`
    : "Baru saja";
};

const CountUp = ({ end, duration = 2 }) => {
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(false);
  const ref = useRef();
  const validEnd = Number.isNaN(end) || end == null ? 0 : Number(end);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => e.isIntersecting && setVisible(true)
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || validEnd === 0) return setCount(validEnd);
    let start = null;
    const animate = (time) => {
      if (!start) start = time;
      const progress = Math.min((time - start) / (duration * 1000), 1);
      setCount(Math.floor(progress * validEnd));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [visible, validEnd, duration]);

  return <span ref={ref}>{count}</span>;
};

const SkeletonCard = () => (
  <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl overflow-hidden animate-pulse border border-slate-200">
    <div className="h-48 bg-gray-300"></div>
    <div className="p-4 space-y-3">
      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
      <div className="h-3 bg-gray-300 rounded"></div>
      <div className="h-3 bg-gray-300 rounded w-5/6"></div>
      <div className="flex items-center justify-between pt-2">
        <div className="h-6 bg-gray-300 rounded-full w-16"></div>
        <div className="h-4 bg-gray-300 rounded w-20"></div>
      </div>
    </div>
  </div>
);

const ItemCard = React.memo(({ item }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const isDisabled = item.status !== "available";
  const statusInfo = STATUS_CONFIG[item.status] || {
    label: "Tidak Tersedia",
    color: "bg-gray-500 text-white",
  };

  return (
    <Link
      to={`/item/${item.id}`}
      className={`group bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:border-green-300 flex flex-col cursor-pointer ${
        isDisabled ? "opacity-75" : ""
      }`}
      style={{ minHeight: "320px" }}>
      <div className="w-full h-48 bg-slate-300 relative overflow-hidden">
        <div className="absolute top-2 right-2 z-10">
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>
        {isDisabled && (
          <div className="absolute inset-0 bg-gray-900/20 z-5"></div>
        )}
        {item.images?.length > 0 && !imageError ? (
          <>
            <img
              src={`/uploads/items/${item.images[0]}`}
              alt={item.title}
              className={`w-full h-full object-cover transition-transform duration-500 ${
                !isDisabled && "group-hover:scale-110"
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              loading="lazy"
            />
            {!imageLoaded && (
              <div className="absolute inset-0 bg-slate-200 animate-pulse"></div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-500">
            <svg
              className="w-16 h-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="flex-1">
          <h3
            className={`font-bold text-slate-900 mb-2 text-lg leading-tight transition-colors line-clamp-2 ${
              isDisabled ? "text-gray-600" : "group-hover:text-green-600"
            }`}>
            {item.title}
          </h3>
          <div className="flex items-start text-sm text-slate-600 mb-2">
            <svg
              className="w-4 h-4 mr-1 mt-0.5 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                clipRule="evenodd"
              />
            </svg>
            <div className="flex-1 min-w-0">
              <span className="block truncate text-sm">
                {item.location || "Lokasi belum diatur"}
              </span>
              <span className="block text-sm text-slate-500">
                {formatTime(item.created_at)}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
          <span className="px-2 py-1 bg-lime-400 text-black text-xs font-medium rounded-full capitalize flex-shrink-0">
            {item.condition_item || "Baik"}
          </span>
          <div
            className={`flex items-center text-sm font-medium transition-opacity ${
              isDisabled
                ? "text-gray-500"
                : "text-green-600 opacity-0 group-hover:opacity-100"
            }`}>
            {isDisabled ? "Tidak Tersedia" : "Lihat Detail"}
            <svg
              className={`w-4 h-4 ml-1 transition-transform ${
                !isDisabled && "transform group-hover:translate-x-1"
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
});

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({ totalItems: 0, totalDonors: 0 });
  const [hoveredCat, setHoveredCat] = useState(null);
  const { user } = useAuth();
  const refreshInterval = useRef(null);
  const userName = useMemo(() => {
    const name = sanitize(user?.full_name || user?.username || "User", 50);
    return name.charAt(0).toUpperCase() + name.slice(1);
  }, [user]);

  const greetingMessages = useMemo(
    () => [
      `Selamat Datang Kembali, ${userName}!`,
      `Halo ${userName}, Ayo Berbagi Hari Ini!`,
      `${userName}, Mari Wujudkan Kebaikan Bersama!`,
      `Semangat Berbagi, ${userName}!`,
      `${userName}, Setiap Donasi Membuat Perbedaan!`,
    ],
    [userName]
  );

  const fetchData = useCallback(async () => {
    try {
      setRefreshing(true);
      const [itemsRes, statsRes] = await Promise.all([
        axios.get("/api/items?limit=5"),
        axios.get("/api/items/stats"),
      ]);
      if (validateApi(itemsRes.data) && itemsRes.data.success)
        setItems(itemsRes.data.items || []);
      if (validateApi(statsRes.data) && statsRes.data.success)
        setStats({
          totalItems: Math.max(0, Number(statsRes.data.stats.totalItems) || 0),
          totalDonors: Math.max(
            0,
            Number(statsRes.data.stats.totalDonors) || 0
          ),
        });
    } catch {
      setItems([]);
      setStats({ totalItems: 0, totalDonors: 0 });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    refreshInterval.current = setInterval(() => !loading && fetchData(), 30000);
    const handleKey = (e) =>
      e.ctrlKey && e.key === "r" && (e.preventDefault(), fetchData());
    window.addEventListener("keydown", handleKey);
    return () => {
      clearInterval(refreshInterval.current);
      window.removeEventListener("keydown", handleKey);
    };
  }, [fetchData, loading]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50">
      <section className="relative h-64 sm:h-80 md:h-96 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-green-600/80 via-emerald-600/80 to-green-700/80">
          <div className="absolute inset-0 bg-[url('/assets/donation.png')] bg-cover bg-center opacity-20"></div>
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-bold text-white mb-2 sm:mb-4">
            <Typewriter
              words={greetingMessages}
              loop={0}
              cursor
              cursorStyle="_"
              typeSpeed={60}
              deleteSpeed={50}
              delaySpeed={2000}
            />
          </h1>
          <p className="text-sm sm:text-lg md:text-xl text-white/90 mb-4 sm:mb-8">
            Berbagi kebaikan dimulai dari sini
          </p>
          <Link
            to="/add-item"
            className="inline-flex items-center px-4 sm:px-6 py-2 sm:py-3 bg-white text-green-700 font-semibold rounded-full hover:bg-green-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95">
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Donasi Sekarang
          </Link>
        </div>
      </section>

      <section className="py-6 sm:py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 gap-4 sm:gap-8 text-center">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-green-200 transition-all duration-300 hover:shadow-lg">
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-green-700 mb-1">
                <CountUp end={stats.totalItems} duration={2} />
              </div>
              <div className="text-xs sm:text-sm md:text-base text-gray-600">
                Total Barang
              </div>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-green-200 transition-all duration-300 hover:shadow-lg">
              <div className="text-xl sm:text-2xl md:text-3xl font-bold text-green-700 mb-1">
                <CountUp end={stats.totalDonors} duration={2} />
              </div>
              <div className="text-xs sm:text-sm md:text-base text-gray-600">
                Donatur Aktif
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-12 md:py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-gray-900 text-center mb-6 sm:mb-8 md:mb-12">
            Kategori
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-4 md:gap-6">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/browse?category=${cat.id}`}
                className="group bg-white rounded-xl p-3 sm:p-4 md:p-6 lg:p-8 border border-gray-100 hover:border-green-300 hover:shadow-lg transition-all duration-300 text-center relative min-h-[120px] sm:min-h-[140px] md:min-h-[160px] flex flex-col items-center justify-center"
                onMouseEnter={() => setHoveredCat(cat.id)}
                onMouseLeave={() => setHoveredCat(null)}>
                <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-2 sm:mb-3 md:mb-6 text-green-600 group-hover:bg-green-100 group-hover:scale-110 transition-all">
                  <svg
                    className={
                      cat.id === 2
                        ? "w-7 h-7 sm:w-9 sm:h-9 md:w-10 md:h-10"
                        : cat.id === 5
                        ? "w-5 h-5 sm:w-7 sm:h-7 md:w-8 md:h-8"
                        : "w-6 h-6 sm:w-8 sm:h-8 md:w-9 md:h-9"
                    }
                    fill="currentColor"
                    viewBox={cat.id === 2 ? "-1 0 19 19" : "0 0 24 24"}>
                    <path d={cat.icon} />
                  </svg>
                </div>
                <h3 className="font-semibold text-xs sm:text-sm md:text-lg text-gray-900 group-hover:text-green-600 transition-colors">
                  {cat.name}
                </h3>
                {hoveredCat === cat.id && (
                  <div className="absolute inset-x-0 -bottom-2 bg-white border border-gray-200 rounded-lg p-2 shadow-xl z-10 animate-fade-in hidden sm:block">
                    <p className="text-xs text-gray-600 whitespace-nowrap">
                      {cat.desc}
                    </p>
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-12 md:py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8 md:mb-12 gap-4">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-gray-800">
              Donasi Terbaru
            </h2>
            <div className="flex items-center space-x-4">
              <button
                onClick={fetchData}
                disabled={refreshing}
                className="flex items-center space-x-2 px-3 sm:px-4 py-2 bg-white border border-gray-200 hover:border-green-300 rounded-lg transition-all disabled:opacity-50 cursor-pointer">
                <svg
                  className={`w-4 h-4 ${refreshing && "animate-spin"}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                {refreshing && (
                  <span className="text-xs sm:text-sm text-gray-600">
                    Memuat...
                  </span>
                )}
              </button>
              <Link
                to="/browse"
                className="text-green-700 hover:text-green-800 font-medium text-sm sm:text-base">
                Lihat Semua →
              </Link>
            </div>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
              {[...Array(5)].map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-8 sm:py-12 bg-white rounded-2xl border border-gray-100">
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-700 mb-2">
                Belum ada barang
              </h3>
              <p className="text-sm sm:text-base text-gray-500 mb-4">
                Jadilah yang pertama berbagi kebaikan
              </p>
              <Link
                to="/add-item"
                className="inline-block px-4 sm:px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-all transform hover:scale-105">
                Tambah Barang
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

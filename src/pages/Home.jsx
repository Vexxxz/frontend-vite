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
    icon: "M7.4 4.5C7 5.2 7 6.13 7 8V11.03C7.43 11 7.91 11 8.43 11H15.56C16.09 11 16.57 11 17 11.03V8C17 6.13 17 5.2 16.6 4.5C16.33 4.04 15.96 3.67 15.5 3.4C14.8 3 13.87 3 12 3C10.13 3 9.2 3 8.5 3.4C8.04 3.67 7.67 4.04 7.4 4.5ZM6.25 15.99C5.75 15.97 5.44 15.9 5.24 15.68C4.94 15.35 4.98 14.9 5.06 14C5.11 13.35 5.24 12.91 5.52 12.59C6.03 12 6.86 12 8.51 12H15.49C17.14 12 17.97 12 18.48 12.59C18.76 12.91 18.89 13.35 18.94 14C19.02 14.9 19.06 15.35 18.94 14C19.02 14.9 19.06 15.35 18.76 15.68C18.56 15.9 18.25 15.97 17.75 15.99V21C17.75 21.41 17.41 21.75 17 21.75C16.59 21.75 16.25 21.41 16.25 21V16H7.75V21C7.75 21.41 7.41 21.75 7 21.75C6.59 21.75 6.25 21.41 6.25 21V15.99Z",
  },
  {
    id: 5,
    name: "Peralatan",
    desc: "Alat & perlengkapan",
    icon: "M22.7 19L13.6 9.9C14.5 7.6 14 4.9 12.1 3C10.1 1 7.1 0.6 4.7 1.7L9 6L6 9L1.6 4.7C0.4 7.1 0.9 10.1 2.9 12.1C4.8 14 7.5 14.5 9.8 13.6L18.9 22.7C19.3 23.1 19.9 23.1 20.3 22.7L22.6 20.4C23.1 20 23.1 19.3 22.7 19Z",
  },
];

const STATUS_CONFIG = {
  active: {
    label: "Tersedia",
    color: "bg-emerald-500",
    textColor: "text-white",
  },
  requested: {
    label: "Sedang Diproses",
    color: "bg-amber-500",
    textColor: "text-white",
  },
  reserved: {
    label: "Sedang Diproses",
    color: "bg-amber-500",
    textColor: "text-white",
  },
  completed: {
    label: "Sudah Diambil",
    color: "bg-slate-400",
    textColor: "text-white",
  },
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
      ([e]) => e.isIntersecting && setVisible(true),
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
  <div className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden animate-pulse border border-slate-100 shadow-sm">
    <div className="w-full aspect-4/3 bg-slate-200"></div>
    <div className="p-3 sm:p-5 space-y-2 sm:space-y-3">
      <div className="h-3 sm:h-5 bg-slate-200 rounded-full w-3/4"></div>
      <div className="h-2.5 sm:h-4 bg-slate-200 rounded-full w-1/2"></div>
      <div className="flex items-center justify-between pt-2.5 sm:pt-3">
        <div className="h-4 sm:h-6 bg-slate-200 rounded-full w-12 sm:w-16"></div>
        <div className="h-3 sm:h-5 bg-slate-200 rounded-full w-10 sm:w-12"></div>
      </div>
    </div>
  </div>
);

const ItemCard = React.memo(({ item, index }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const isDisabled = item.status !== "active";
  const statusInfo = STATUS_CONFIG[item.status] || {
    label: "Tidak Tersedia",
    color: "bg-slate-500",
    textColor: "text-white",
  };

  const getImageUrl = (img) => {
    if (!img) return "";
    if (img.startsWith("http")) return img;
    const filename = img.split("/").pop();
    return `http://127.0.0.1:5000/uploads/items/${filename}`;
  };

  return (
    <Link
      to={`/item/${item.id}`}
      className={`group bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500 border border-slate-100 flex flex-col ${
        isDisabled ? "opacity-75 grayscale-30" : "hover:-translate-y-2"
      }`}
      style={{ animationDelay: `${index * 100}ms` }}>
      <div className="w-full aspect-4/3 bg-slate-100 relative overflow-hidden">
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20">
          <span
            className={`px-2 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider rounded-full backdrop-blur-md shadow-sm ${statusInfo.color} ${statusInfo.textColor}`}>
            {statusInfo.label}
          </span>
        </div>
        {isDisabled && (
          <div className="absolute inset-0 bg-slate-900/30 z-10 backdrop-blur-[2px]"></div>
        )}
        {item.images?.length > 0 && !imageError ? (
          <>
            <img
              src={getImageUrl(item.images[0])}
              alt={item.title}
              className={`w-full h-full object-cover transition-transform duration-700 ${
                !isDisabled && "group-hover:scale-110"
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              loading="lazy"
            />
            {!imageLoaded && (
              <div className="absolute inset-0 bg-slate-200 animate-pulse z-0"></div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <svg
              className="w-10 h-10 sm:w-16 sm:h-16"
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
      </div>
      <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between relative bg-white">
        <div className="flex-1">
          <h3
            className={`font-bold text-slate-900 mb-1.5 sm:mb-2 text-sm sm:text-lg leading-snug line-clamp-2 transition-colors ${
              isDisabled ? "text-slate-600" : "group-hover:text-emerald-600"
            }`}>
            {item.title}
          </h3>
          <div className="flex items-start text-[10px] sm:text-sm text-slate-500 mb-2 sm:mb-3">
            <svg
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1 sm:mr-1.5 shrink-0 text-emerald-500"
              fill="currentColor"
              viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                clipRule="evenodd"
              />
            </svg>
            <div className="flex-1 min-w-0">
              <span className="block truncate font-medium">
                {item.address
                  ? item.address.split(",")[0]
                  : "Lokasi belum diatur"}
              </span>
              <span className="block text-[9px] sm:text-[10px] md:text-xs mt-0.5 opacity-80">
                {formatTime(item.created_at)}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between pt-2.5 sm:pt-3 border-t border-slate-100">
          <span className="px-2 py-1 sm:px-3 sm:py-1 bg-slate-100 text-slate-700 text-[9px] sm:text-[10px] md:text-xs font-bold rounded-full capitalize">
            {item.condition_item || "Baik"}
          </span>
          <div
            className={`flex items-center text-[9px] sm:text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              isDisabled
                ? "text-slate-400"
                : "text-emerald-600 sm:opacity-0 sm:group-hover:opacity-100 sm:-translate-x-2 sm:group-hover:translate-x-0"
            }`}>
            {isDisabled ? "Habis" : "Detail"}
            <svg
              className="w-3 h-3 sm:w-4 sm:h-4 ml-0.5 sm:ml-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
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
  const [scrollY, setScrollY] = useState(0);
  const { user } = useAuth();
  const refreshInterval = useRef(null);

  const userName = useMemo(() => {
    const name = sanitize(user?.full_name || user?.username || "User", 50);
    return name.charAt(0).toUpperCase() + name.slice(1);
  }, [user]);

  const greetingMessages = useMemo(
    () => [
      `Selamat Datang Kembali,\n${userName}!`,
      `Halo ${userName},\nAyo Berbagi Hari Ini!`,
      `${userName},\nMari Wujudkan Kebaikan!`,
      `Semangat Berbagi,\n${userName}!`,
      `${userName},\nTiap Donasi Berarti!`,
    ],
    [userName],
  );

  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const delayPromise = new Promise((resolve) => setTimeout(resolve, 800));
      const [itemsRes, statsRes] = await Promise.all([
        axios.get("/api/items?limit=5&status=available"),
        axios.get("/api/items/stats"),
        delayPromise,
      ]);
      if (validateApi(itemsRes.data) && itemsRes.data.success) {
        setItems(
          (itemsRes.data.items || []).filter(
            (item) => item.status === "active",
          ),
        );
      }
      if (validateApi(statsRes.data) && statsRes.data.success) {
        setStats({
          totalItems: Math.max(0, Number(statsRes.data.stats.totalItems) || 0),
          totalDonors: Math.max(
            0,
            Number(statsRes.data.stats.totalDonors) || 0,
          ),
        });
      }
    } catch (error) {
      console.error("Data gagal dimuat:", error);
      if (isRefresh) {
        setItems([]);
        setStats({ totalItems: 0, totalDonors: 0 });
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData(true);
    refreshInterval.current = setInterval(() => fetchData(false), 30000);
    const handleKey = (e) => {
      if (e.ctrlKey && e.key === "r") {
        e.preventDefault();
        fetchData(true);
      }
    };
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("keydown", handleKey);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      clearInterval(refreshInterval.current);
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [fetchData]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-emerald-500 selection:text-white pb-0">
      <section className="relative min-h-[65vh] lg:min-h-[85vh] flex items-center justify-center pt-16 overflow-hidden">
        <div
          className="absolute inset-0 z-0 bg-slate-900"
          style={{ transform: `translateY(${scrollY * 0.3}px)` }}>
          <img
            className="w-full h-full object-cover scale-105 opacity-60"
            src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"
            alt="Hero"
          />
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px]"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center mt-4 sm:mt-0">
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold text-white tracking-tight leading-[1.3] sm:leading-[1.15] mb-6 sm:mb-8 min-h-30 sm:min-h-30 md:min-h-0 flex items-center justify-center whitespace-pre-line w-full px-2">
            <span className="inline-block">
              <Typewriter
                words={greetingMessages}
                loop={0}
                cursor
                cursorStyle="_"
                typeSpeed={50}
                deleteSpeed={30}
                delaySpeed={2500}
              />
            </span>
          </h1>

          <p className="text-sm sm:text-lg md:text-xl text-slate-300 mb-8 sm:mb-12 max-w-2xl mx-auto font-medium leading-relaxed px-2 sm:px-0">
            Ribuan barang layak pakai menunggu pemilik baru. Mulai langkah
            kecilmu hari ini untuk menyelamatkan lingkungan dan membantu sesama.
          </p>

          <Link
            to="/add-item"
            className="w-full sm:w-auto flex items-center justify-center px-6 py-3.5 sm:px-10 sm:py-4 bg-emerald-500 text-slate-900 text-sm sm:text-base font-bold rounded-full hover:bg-emerald-400 transition-all transform hover:scale-105 shadow-xl shadow-emerald-500/20 active:scale-95">
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Donasi Sekarang
          </Link>
        </div>
      </section>

      <section className="py-8 sm:py-16 px-4 relative z-20 -mt-8 sm:-mt-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 gap-3 sm:gap-6">
            {[
              {
                label: "Total Barang",
                value: stats.totalItems,
                icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
                gradient: "from-emerald-600 to-teal-700",
              },
              {
                label: "Donatur Aktif",
                value: stats.totalDonors,
                icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
                gradient: "from-teal-600 to-cyan-700",
              },
            ].map((stat, i) => (
              <div
                key={i}
                className={`relative bg-gradient-to-br ${stat.gradient} rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xl shadow-slate-300 hover:shadow-emerald-500/30 transition-all duration-500 sm:hover:-translate-y-2 group overflow-hidden`}>
                <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-white/10 rounded-full -mr-10 -mt-10 sm:-mr-16 sm:-mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                <div className="relative z-10 flex flex-col sm:block items-center sm:items-start text-center sm:text-left">
                  <svg
                    className="w-6 h-6 sm:w-8 sm:h-8 text-white/80 mb-2 sm:mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d={stat.icon}
                    />
                  </svg>
                  <div className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-1 sm:mb-2 leading-none">
                    <CountUp end={stat.value} duration={2} />
                  </div>
                  <div className="text-[10px] sm:text-sm md:text-base text-white/90 font-bold whitespace-nowrap uppercase tracking-wide">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-16 px-4 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8 sm:mb-12">
            <div>
              <div className="text-emerald-600 font-bold uppercase tracking-widest text-[10px] sm:text-xs mb-1 sm:mb-2">
                Kategori
              </div>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
                Pilihan
              </h2>
            </div>
          </div>

          <div className="flex sm:grid overflow-x-auto sm:overflow-visible hide-scrollbar pb-6 sm:pb-0 -mx-4 sm:mx-0 px-4 sm:px-0 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6 snap-x snap-mandatory sm:snap-none">
            {CATEGORIES.map((cat, i) => (
              <Link
                key={cat.id}
                to={`/browse?category=${cat.id}`}
                className="group relative bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 md:p-8 border border-slate-100 hover:border-emerald-200 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500 text-center min-w-32 sm:min-w-0 flex flex-col items-center justify-center sm:hover:-translate-y-2 snap-center sm:snap-align-none shrink-0"
                style={{ animationDelay: `${i * 100}ms` }}
                onMouseEnter={() => setHoveredCat(cat.id)}
                onMouseLeave={() => setHoveredCat(null)}>
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-3 sm:mb-4 text-emerald-600 group-hover:bg-emerald-50 group-hover:scale-110 sm:group-hover:scale-110 transition-all duration-500 shadow-sm group-hover:shadow-md">
                  <svg
                    className={
                      cat.id === 2
                        ? "w-8 h-8 sm:w-10 sm:h-10"
                        : cat.id === 5
                          ? "w-6 h-6 sm:w-8 sm:h-8"
                          : "w-7 h-7 sm:w-9 sm:h-9"
                    }
                    fill="currentColor"
                    viewBox={cat.id === 2 ? "-1 0 19 19" : "0 0 24 24"}>
                    <path d={cat.icon} />
                  </svg>
                </div>
                <h3 className="font-bold text-sm md:text-base text-slate-900 group-hover:text-emerald-600 transition-colors relative z-10">
                  {cat.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-16 gap-4">
            <div>
              <div className="text-emerald-600 font-bold uppercase tracking-widest text-[10px] sm:text-xs mb-1 sm:mb-2">
                Katalog
              </div>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
                Donasi Terbaru
              </h2>
            </div>
            <div className="flex items-center space-x-3 sm:space-x-4">
              <button
                onClick={() => fetchData(true)}
                disabled={refreshing}
                aria-label="Refresh"
                className={`flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-all cursor-pointer duration-300 disabled:opacity-70 ${
                  refreshing
                    ? "px-4 py-2 sm:px-5 sm:py-3"
                    : "w-10 h-10 sm:w-12 sm:h-12"
                }`}>
                <svg
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${refreshing ? "animate-spin" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                {refreshing && (
                  <span className="ml-2 text-xs sm:text-sm font-bold animate-fade-in cursor-not-allowed">
                    Memuat...
                  </span>
                )}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6">
              {[...Array(5)].map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 sm:py-24 bg-slate-50 rounded-2xl sm:rounded-4xl border border-slate-100 px-4">
              <div className="w-16 h-16 sm:w-24 sm:h-24 bg-white rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-sm border border-slate-100">
                <svg
                  className="w-8 h-8 sm:w-12 sm:h-12 text-slate-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <h3 className="text-lg sm:text-2xl font-bold text-slate-900 mb-2 sm:mb-3">
                Belum ada barang
              </h3>
              <p className="text-xs sm:text-base text-slate-500 mb-6 sm:mb-8 max-w-md mx-auto font-medium">
                Jadilah yang pertama berbagi kebaikan. Bagikan barang yang tidak
                Anda butuhkan lagi.
              </p>
              <Link
                to="/add-item"
                className="inline-flex px-6 py-3 sm:px-8 sm:py-4 bg-emerald-600 text-white text-sm sm:text-base font-bold rounded-full hover:bg-emerald-700 shadow-lg shadow-emerald-600/20 transition-all hover:scale-105 active:scale-95">
                Mulai Donasi Pertama
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6">
                {items.map((item, i) => (
                  <ItemCard key={item.id} item={item} index={i} />
                ))}
              </div>
              <div className="mt-10 sm:mt-14 flex justify-center">
                <Link
                  to="/browse?sortBy=newest&page=1"
                  className="inline-flex items-center justify-center px-6 py-3 sm:px-8 sm:py-3.5 border-2 border-emerald-500 text-emerald-600 font-bold rounded-full hover:bg-emerald-500 hover:text-white transition-all duration-300 transform hover:scale-105 shadow-sm hover:shadow-emerald-500/20 active:scale-95 text-sm sm:text-base">
                  Lihat Barang Lainnya
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      <style jsx="true">{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Typewriter } from "react-simple-typewriter";

const STATUS_CONFIG = {
  available: {
    label: "Tersedia",
    color: "bg-emerald-500",
    textColor: "text-white",
  },
  requested: {
    label: "Diproses",
    color: "bg-amber-500",
    textColor: "text-white",
  },
  reserved: {
    label: "Diproses",
    color: "bg-amber-500",
    textColor: "text-white",
  },
  default: {
    label: "Tidak Tersedia",
    color: "bg-slate-500",
    textColor: "text-white",
  },
};

const FEATURES = [
  {
    id: "feature-1",
    title: "Mudah Berbagi",
    desc: "Proses sederhana untuk mendonasikan barang Anda",
    icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    id: "feature-2",
    title: "Mudah Digunakan",
    desc: "Interface sederhana untuk donasi dan pencarian barang",
    icon: "M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z",
  },
  {
    id: "feature-3",
    title: "Buat Dampak",
    desc: "Bantu mengurangi limbah dan membantu sesama",
    icon: "M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z",
  },
];

export default function LandingPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleElements, setVisibleElements] = useState(new Set());
  const observerRef = useRef(null);

  const sanitizeString = (str, maxLength = 100) =>
    typeof str === "string"
      ? str
          .slice(0, maxLength)
          .replace(/[&<>"'/\\]/g, "")
          .trim()
      : "";

  const formatTime = (dateString) => {
    if (!dateString) return "Waktu tidak diketahui";
    const diffInMs = Date.now() - new Date(dateString).getTime();
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInHours / 24);
    return diffInDays > 0
      ? `${diffInDays} hari yang lalu`
      : diffInHours > 0
        ? `${diffInHours} jam yang lalu`
        : "Baru saja";
  };

  const getImageUrl = (img) => {
    if (!img) return "";
    const imgStr = String(img);
    if (imgStr.includes("http")) return imgStr;
    return `http://127.0.0.1:5000/uploads/items/${imgStr.split("/").pop()}`;
  };

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting)
            setVisibleElements((prev) => new Set([...prev, entry.target.id]));
        }),
      { threshold: 0.1 },
    );
    return () => observerRef.current?.disconnect();
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll("[data-animate]");
    els.forEach((el) => observerRef.current?.observe(el));
    return () => els.forEach((el) => observerRef.current?.unobserve(el));
  }, [items]);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/items?limit=5");
        const d = await r.json();
        setItems(d.success ? d.items : []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const ItemCard = ({ item }) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);
    const statusInfo = STATUS_CONFIG[item.status] || STATUS_CONFIG.default;
    const isDisabled = item.status !== "available" && item.status !== "active";
    const sanitizedTitle = sanitizeString(item.name || item.title, 50);
    const sanitizedLocation = sanitizeString(item.location || item.address, 30);

    return (
      <Link
        to={`/item/${item.id}`}
        className={`group bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-500 border border-slate-100 flex flex-col ${
          isDisabled ? "opacity-75 grayscale-30" : "hover:-translate-y-2"
        }`}>
        <div className="w-full aspect-4/3 bg-slate-100 relative overflow-hidden">
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20">
            <span
              className={`px-2 py-1 sm:px-3 sm:py-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider rounded-full backdrop-blur-md shadow-sm ${statusInfo.color} ${statusInfo.textColor}`}>
              {statusInfo.label}
            </span>
          </div>
          {item.images?.length > 0 && !imageError ? (
            <>
              <img
                src={getImageUrl(item.images[0])}
                alt={sanitizedTitle}
                className={`w-full h-full object-cover transition-transform duration-700 ${!isDisabled && "group-hover:scale-110"}`}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
                loading="lazy"
              />
              {!imageLoaded && (
                <div className="absolute inset-0 bg-slate-200 animate-pulse"></div>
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
              className={`font-bold text-slate-900 mb-1.5 sm:mb-2 text-sm sm:text-lg leading-snug line-clamp-2 transition-colors ${isDisabled ? "text-slate-600" : "group-hover:text-emerald-600"}`}>
              {sanitizedTitle}
            </h3>
            <div className="flex items-start text-[10px] sm:text-sm text-slate-500 mb-2 sm:mb-3">
              <svg
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1 sm:mr-1.5 shrink-0 text-emerald-500 mt-0.5"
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
                  {sanitizedLocation.split(",")[0] || "Lokasi belum diatur"}
                </span>
                <span className="block text-[9px] sm:text-[10px] md:text-xs mt-0.5 opacity-80">
                  {formatTime(item.created_at)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2.5 sm:pt-3 border-t border-slate-100">
            <span className="px-2 py-1 sm:px-3 sm:py-1 bg-slate-100 text-slate-700 text-[9px] sm:text-[10px] md:text-xs font-bold rounded-full capitalize">
              {item.item_condition || item.condition_item || "Baik"}
            </span>
            <div
              className={`flex items-center text-[9px] sm:text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all duration-300 ${isDisabled ? "text-slate-400" : "text-emerald-600 sm:opacity-0 sm:group-hover:opacity-100 sm:-translate-x-1 sm:group-hover:translate-x-0"}`}>
              {isDisabled ? "Habis" : "Detail"}
            </div>
          </div>
        </div>
      </Link>
    );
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

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-emerald-500 selection:text-white">
      <section className="relative min-h-[90vh] flex items-center justify-center pt-20 overflow-hidden px-4 sm:px-6">
        <div className="absolute inset-0 z-0">
          <img
            className="w-full h-full object-cover scale-105"
            src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"
            alt="Charity"
          />
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-[2px]"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-transparent to-transparent"></div>
        </div>

        <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center mt-4 sm:mt-0">
          <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold text-white tracking-tight leading-[1.3] sm:leading-[1.1] mb-6 sm:mb-8 min-h-25 sm:min-h-40 flex items-center justify-center whitespace-pre-line w-full px-2">
            <span>
              <Typewriter
                words={[
                  "Barang Tidak Terpakai? Bagikan Saja!",
                  "Temukan Barang Gratis di Sekitar Anda",
                  "Beri Kehidupan Kedua Untuk Barangmu",
                ]}
                loop={0}
                cursor={false}
                typeSpeed={50}
                deleteSpeed={30}
                delaySpeed={2500}
              />
              <span className="animate-pulse">_</span>
            </span>
          </h1>
          <p className="text-sm sm:text-lg md:text-xl text-slate-300 mb-8 sm:mb-12 max-w-2xl font-medium leading-relaxed px-2 sm:px-0">
            Banyak barang layak pakai sedang menunggu untuk dimanfaatkan
            kembali. Mulai aksi kecilmu sekarang demi lingkungan yang lebih baik
            dan berbagi dengan sesama.
          </p>
          <div className="flex items-center gap-5 w-full sm:w-auto px-4 sm:px-0">
            <Link
              to="/sign-up"
              className="w-full sm:w-auto flex items-center justify-center px-6 py-3.5 sm:px-10 sm:py-4 bg-emerald-500 text-slate-900 text-sm sm:text-base font-bold rounded-full hover:bg-emerald-400 transition-all transform hover:scale-105 shadow-xl shadow-emerald-500/20 active:scale-95">
              Mulai Donasi Sekarang
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-24 px-4 sm:px-6 relative z-20 -mt-12 sm:-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-8">
            {FEATURES.map((f, index) => (
              <div
                key={f.id}
                id={f.id}
                data-animate
                className={`bg-white p-6 sm:p-10 rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 transition-all duration-700 ease-out transform ${
                  visibleElements.has(f.id)
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-12"
                }`}
                style={{ transitionDelay: `${index * 150}ms` }}>
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-4 sm:mb-6 text-emerald-600">
                  <svg
                    className="w-6 h-6 sm:w-8 sm:h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d={f.icon}
                    />
                  </svg>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2 sm:mb-3">
                  {f.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-medium">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-24 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-16 gap-4">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
              Donasi Terbaru
            </h2>
            <Link
              to="/browse"
              className="w-full sm:w-auto flex items-center justify-center px-5 py-2.5 sm:px-6 sm:py-3 bg-slate-100 text-slate-700 text-sm sm:text-base font-bold rounded-full hover:bg-slate-200 transition-colors">
              Lihat Semua
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {Array(4)
                .fill()
                .map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {items.slice(0, 8).map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

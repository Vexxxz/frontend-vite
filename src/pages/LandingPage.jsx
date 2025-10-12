import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Typewriter } from "react-simple-typewriter";

const STATUS_CONFIG = {
  available: {
    label: "Tersedia",
    color: "bg-green-500",
    textColor: "text-white",
  },
  requested: {
    label: "Diproses",
    color: "bg-yellow-500",
    textColor: "text-white",
  },
  reserved: {
    label: "Diproses",
    color: "bg-yellow-500",
    textColor: "text-white",
  },
  default: {
    label: "Tidak Tersedia",
    color: "bg-gray-500",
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
    title: "Mudah digunakan",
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

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting)
            setVisibleElements((prev) => new Set([...prev, entry.target.id]));
        }),
      { threshold: 0.1 }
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
    const isDisabled = item.status !== "available";
    const sanitizedTitle = sanitizeString(item.name || item.title, 50);
    const sanitizedLocation = sanitizeString(item.location, 30);

    return (
      <Link
        to={`/item/${item.id}`}
        className={`group bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:border-green-300 flex flex-col ${
          isDisabled ? "opacity-75" : ""
        }`}
        style={{ minHeight: "280px" }}>
        <div className="w-full h-32 sm:h-40 md:h-48 bg-slate-300 relative overflow-hidden">
          <div className="absolute top-2 right-2 z-10">
            <span
              className={`px-2 py-1 text-xs font-medium rounded-full ${statusInfo.color} ${statusInfo.textColor}`}>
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
                alt={sanitizedTitle}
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
                className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16"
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
        <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
          <div className="flex-1">
            <h3
              className={`font-semibold text-slate-900 mb-2 text-sm sm:text-base md:text-lg leading-tight transition-colors line-clamp-2 ${
                isDisabled ? "text-gray-600" : "group-hover:text-green-600"
              }`}>
              {sanitizedTitle}
            </h3>
            <div className="flex items-start text-xs sm:text-sm text-slate-600 mb-2">
              <svg
                className="w-3 h-3 sm:w-4 sm:h-4 mr-1 mt-0.5 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                  clipRule="evenodd"
                />
              </svg>
              <div className="flex-1 min-w-0">
                <span className="block truncate text-xs sm:text-sm">
                  {sanitizedLocation || "Lokasi belum diatur"}
                </span>
                <span className="block text-xs text-slate-500">
                  {formatTime(item.created_at)}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
            <span className="px-2 py-1 bg-lime-400 text-black text-xs font-medium rounded-full capitalize flex-shrink-0">
              {item.item_condition || item.condition_item || "Baik"}
            </span>
            <div
              className={`flex items-center text-xs sm:text-sm font-medium transition-opacity ${
                isDisabled
                  ? "text-gray-500"
                  : "text-green-600 opacity-0 group-hover:opacity-100"
              }`}>
              {isDisabled ? "Tidak Tersedia" : "Lihat Detail"}
              <svg
                className={`w-3 h-3 sm:w-4 sm:h-4 ml-1 transition-transform ${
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
  };

  return (
    <div className="min-h-screen bg-gray-200 font-inter">
      <section className="relative h-screen flex flex-col">
        <img
          className="absolute inset-0 w-full h-full object-cover"
          src="/assets/background.png"
          alt="hero background"
        />
        <div className="absolute inset-0 bg-black/40"></div>
        <header className="relative z-10 flex items-center justify-between p-6 lg:px-16 mt-7">
          <Link
            to="/"
            className="text-4xl tracking-[3px] font-extrabold text-darkgreen hover:text-green-800 transition-colors">
            RESHARE
          </Link>
          <div className="flex items-center space-x-4">
            <Link
              to="/sign-in"
              className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">
              Masuk
            </Link>
            <Link
              to="/sign-up"
              className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-colors">
              Daftar
            </Link>
          </div>
        </header>
        <div className="relative z-10 flex-1 flex items-center justify-center px-4">
          <div className="text-center text-white max-w-[1042px]">
            <h1 className="text-4xl md:text-6xl font-bold tracking-[0.03em] mb-8">
              <Typewriter
                words={[
                  "Barang Tidak Terpakai? Bagikan Saja!",
                  "Temukan Barang Gratis di Sekitar Anda",
                ]}
                loop
                cursor
                cursorStyle="_"
                typeSpeed={60}
                deleteSpeed={50}
                delaySpeed={1200}
              />
            </h1>
            <p className="text-xl mb-8 animate-fade-in-up">
              Temukan dan bagikan barang dengan mudah
            </p>
            <Link
              to="/sign-in"
              className="inline-flex items-center px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg text-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg active:scale-95">
              <svg
                className="w-5 h-5 mr-2 transition-transform duration-300"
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
              Mulai
            </Link>
          </div>
        </div>
      </section>

      <section className="py-8 px-4 bg-green-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {FEATURES.map((f) => (
              <div
                key={f.id}
                id={f.id}
                data-animate
                className={`transform transition-all duration-500 hover:scale-105 ${
                  visibleElements.has(f.id)
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-6"
                }`}>
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-green-700"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path d={f.icon} />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-green-700 mb-2">
                  {f.title}
                </h3>
                <p className="text-gray-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-12">
            <h2
              id="recent-title"
              data-animate
              className="text-3xl font-semibold">
              Donasi Terbaru
            </h2>
            <Link to="/browse" className="text-darkgreen hover:text-green-800">
              Lihat Semua →
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
              {Array(5)
                .fill()
                .map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse">
                    <div className="h-32 sm:h-40 md:h-48 bg-gray-300"></div>
                    <div className="p-3 sm:p-4">
                      <div className="h-3 sm:h-4 bg-gray-300 rounded mb-2"></div>
                      <div className="h-2 sm:h-3 bg-gray-300 rounded w-3/4 mb-3"></div>
                      <div className="flex items-center justify-between">
                        <div className="h-4 sm:h-6 bg-gray-300 rounded-full w-12 sm:w-16"></div>
                        <div className="h-6 sm:h-8 bg-gray-300 rounded w-16 sm:w-20"></div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4 transform transition-all duration-500 hover:scale-110">
                <svg
                  className="w-12 h-12 text-gray-400"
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
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Belum ada donasi
              </h3>
              <p className="text-gray-500 mb-4">
                Jadilah yang pertama berbagi barang Anda!
              </p>
              <Link
                to="/sign-in"
                className="inline-block px-6 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800">
                Mulai Donasi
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

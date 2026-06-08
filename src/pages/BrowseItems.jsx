import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import axios from "axios";

const STATUS_CONFIG = {
  active: { label: "Tersedia", color: "bg-green-500 text-white" },
  requested: { label: "Sedang Diproses", color: "bg-yellow-500 text-white" },
  completed: { label: "Sudah Diambil", color: "bg-gray-500 text-white" },
  default: { label: "Tidak Tersedia", color: "bg-gray-500 text-white" },
};

const API_BASE_URL = "http://localhost:5000";

export default function BrowseItems() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  });

  const filters = {
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    condition: searchParams.get("condition") || "",
    sortBy: searchParams.get("sortBy") || "newest",
    page: parseInt(searchParams.get("page") || "1", 10),
  };

  const withMinDelay = async (fn, ms = 500) => {
    const start = Date.now();
    const result = await fn();
    const elapsed = Date.now() - start;
    if (elapsed < ms) await new Promise((r) => setTimeout(r, ms - elapsed));
    return result;
  };

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get("/api/categories");
        setCategories(data.categories || []);
      } catch {
        setCategories([]);
      }
    })();
  }, []);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        setLoading(true);
        await withMinDelay(async () => {
          const params = new URLSearchParams();
          if (filters.search) params.append("search", filters.search);
          if (filters.category) params.append("category", filters.category);
          if (filters.condition) params.append("condition", filters.condition);
          params.append("sort", filters.sortBy);
          params.append("limit", "20");
          params.append("page", filters.page);

          if (filters.sortBy === "distance") {
            try {
              const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject);
              });
              params.append("lat", position.coords.latitude);
              params.append("lng", position.coords.longitude);
            } catch (err) {
              alert("Izin lokasi ditolak. Menampilkan barang terbaru.", err);
              setSearchParams((prev) => {
                prev.set("sortBy", "newest");
                return prev;
              });
              return;
            }
          }

          const { data } = await axios.get(`/api/items?${params}`);
          if (isMounted) {
            setItems(data.items || []);
            setPagination({
              currentPage: data.pagination?.currentPage || 1,
              totalPages: data.pagination?.totalPages || 1,
              totalItems: data.pagination?.totalItems || 0,
            });
          }
        });
      } catch {
        if (isMounted) {
          setItems([]);
          setPagination({ currentPage: 1, totalPages: 1, totalItems: 0 });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [
    filters.category,
    filters.condition,
    filters.page,
    filters.search,
    filters.sortBy,
    setSearchParams,
  ]);

  const updateFilters = (newFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => v && params.set(k, v));
    setSearchParams(params);
  };

  const handleFilter = (key, value) =>
    updateFilters({ ...filters, [key]: value, page: 1 });
  const handleSearch = (e) => {
    e.preventDefault();
    updateFilters({ ...filters, page: 1 });
  };
  const handlePage = (page) => updateFilters({ ...filters, page });
  const handleReset = () => setSearchParams({});

  const hasFilters = !!(
    filters.search ||
    filters.category ||
    filters.condition
  );

  const formatTime = (date) => {
    if (!date) return "Waktu tidak diketahui";
    const diff = Date.now() - new Date(date).getTime();
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(hours / 24);
    return days > 0
      ? `${days} hari yang lalu`
      : hours > 0
        ? `${hours} jam yang lalu`
        : "Baru saja";
  };

  const handleItemClick = (item) => {
    if (!user) {
      setSelectedItem(item);
      setShowAuthModal(true);
    }
  };

  const AuthModal = () => {
    if (!showAuthModal || !selectedItem) return null;

    let imageUrl = "/images/placeholder.png";
    if (selectedItem.images && selectedItem.images.length > 0) {
      const img = selectedItem.images[0];
      imageUrl = img.startsWith("http")
        ? img
        : img.startsWith("/uploads/")
          ? `${API_BASE_URL}${img}`
          : `${API_BASE_URL}/uploads/items/${img}`;
    }

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        onClick={() => setShowAuthModal(false)}>
        <div
          className="bg-white rounded-3xl shadow-2xl max-w-sm w-full mx-auto transform transition-all animate-in slide-in-from-bottom-4 duration-300"
          onClick={(e) => e.stopPropagation()}>
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-200 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              Masuk untuk Melihat
            </h3>
            <p className="text-gray-500 mb-6 leading-relaxed">
              Akses detail lengkap barang dan hubungi donatur langsung
            </p>

            <div className="bg-gray-50 rounded-2xl p-4 mb-6">
              <div className="flex items-center space-x-3">
                {selectedItem.images?.length > 0 ? (
                  <div className="relative">
                    <img
                      src={imageUrl}
                      alt={selectedItem.title}
                      className="w-12 h-12 object-cover rounded-xl"
                      onError={(e) => {
                        e.target.src = "/images/placeholder.png";
                      }}
                    />
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <svg
                        className="w-3 h-3 text-white"
                        fill="currentColor"
                        viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  </div>
                ) : (
                  <div className="w-12 h-12 bg-gray-200 rounded-xl flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}
                <div className="flex-1 text-left">
                  <h4 className="font-semibold text-gray-900 text-sm truncate">
                    {selectedItem.title}
                  </h4>
                  <div className="flex items-center space-x-2 mt-1">
                    <svg
                      className="w-3 h-3 text-gray-400"
                      fill="currentColor"
                      viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-xs text-gray-500">
                      {selectedItem.location ||
                        selectedItem.address ||
                        selectedItem.User?.address ||
                        selectedItem.user?.address ||
                        selectedItem.User?.location ||
                        selectedItem.user?.location ||
                        selectedItem.User?.city ||
                        selectedItem.user?.city ||
                        "Jakarta"}
                    </span>
                  </div>
                </div>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    STATUS_CONFIG[selectedItem.status]?.color ||
                    STATUS_CONFIG.default.color
                  }`}>
                  {STATUS_CONFIG[selectedItem.status]?.label ||
                    STATUS_CONFIG.default.label}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <Link
                to="/sign-in"
                className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3.5 px-6 rounded-2xl font-semibold hover:from-green-700 hover:to-green-800 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center space-x-2">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                  />
                </svg>
                <span>Masuk Sekarang</span>
              </Link>
              <Link
                to="/sign-up"
                className="w-full bg-white border-2 border-green-200 text-green-700 py-3.5 px-6 rounded-2xl font-semibold hover:bg-green-50 hover:border-green-300 transition-all duration-200 flex items-center justify-center space-x-2">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                  />
                </svg>
                <span>Buat Akun Baru</span>
              </Link>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-center space-x-8 text-xs text-gray-400">
                <div className="flex items-center space-x-1">
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Aman</span>
                </div>
                <div className="flex items-center space-x-1">
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Gratis</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const ItemCard = ({ item }) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);
    const isDisabled = item.status !== "available" && item.status !== "active";
    const statusInfo = STATUS_CONFIG[item.status] || STATUS_CONFIG.default;

    let imageUrl = "/images/placeholder.png";
    if (item.images && item.images.length > 0) {
      const img = item.images[0];
      imageUrl = img.startsWith("http")
        ? img
        : img.startsWith("/uploads/")
          ? `${API_BASE_URL}${img}`
          : `${API_BASE_URL}/uploads/items/${img}`;
    }

    const CardContent = () => (
      <div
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
                src={imageUrl}
                alt={item.title}
                className={`w-full h-full object-cover transition-transform duration-500 ${
                  !isDisabled && "group-hover:scale-110"
                }`}
                onLoad={() => setImageLoaded(true)}
                onError={() => {
                  setImageError(true);
                  setImageLoaded(true);
                }}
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
                  {item.location ||
                    item.address ||
                    item.User?.address ||
                    item.user?.address ||
                    item.User?.location ||
                    item.user?.location ||
                    item.User?.city ||
                    item.user?.city ||
                    "Lokasi belum diatur"}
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
      </div>
    );

    return user ? (
      <Link to={`/item/${item.id}`} className="block h-full">
        <CardContent />
      </Link>
    ) : (
      <div onClick={() => handleItemClick(item)} className="block h-full">
        <CardContent />
      </div>
    );
  };

  const Pagination = ({ currentPage, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;
    const getPages = () => {
      const pages = [];
      const start = Math.max(1, currentPage - 2);
      const end = Math.min(totalPages, currentPage + 2);
      for (let i = start; i <= end; i++) pages.push(i);
      return pages;
    };

    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              currentPage === 1
                ? "bg-gray-50 text-gray-300 cursor-not-allowed"
                : "bg-gray-100 text-gray-700 hover:bg-darkgreen hover:text-white"
            }`}>
            ←
          </button>
          {getPages().map((num) => (
            <button
              key={num}
              onClick={() => onPageChange(num)}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                num === currentPage
                  ? "bg-darkgreen text-white shadow-lg"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}>
              {num}
            </button>
          ))}
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              currentPage === totalPages
                ? "bg-gray-50 text-gray-300 cursor-not-allowed"
                : "bg-gray-100 text-gray-700 hover:bg-darkgreen hover:text-white"
            }`}>
            →
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all border border-gray-100 p-6 sm:p-8 mb-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-green-50/50 blur-3xl pointer-events-none"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Jelajahi Barang
              </h1>
              <p className="text-gray-600 font-medium">
                Temukan barang yang kamu butuhkan dari donatur di sekitarmu
              </p>
            </div>
            {pagination.totalItems > 0 && (
              <div className="bg-green-50 border border-green-100 px-4 py-2.5 rounded-xl text-center md:text-right shrink-0">
                <span className="text-xs text-green-600 font-bold uppercase tracking-wider block mb-0.5">
                  Total Ditemukan
                </span>
                <span className="text-xl font-extrabold text-green-700">
                  {pagination.totalItems} Barang
                </span>
              </div>
            )}
          </div>

          <div className="relative z-10 flex flex-col lg:grid lg:grid-cols-12 gap-4 lg:items-end">
            <div className="lg:col-span-3">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">
                Kategori
              </label>
              <div className="relative">
                <select
                  value={filters.category}
                  onChange={(e) => handleFilter("category", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-700 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 focus:bg-white transition-all appearance-none cursor-pointer">
                  <option value="">Semua Kategori</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">
                Kondisi
              </label>
              <div className="relative">
                <select
                  value={filters.condition}
                  onChange={(e) => handleFilter("condition", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-700 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 focus:bg-white transition-all appearance-none cursor-pointer">
                  <option value="">Semua Kondisi</option>
                  <option value="seperti baru">Seperti Baru</option>
                  <option value="baik">Baik</option>
                  <option value="perlu perbaikan">Perlu Perbaikan</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">
                Pencarian
              </label>
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  placeholder="Ketik nama barang..."
                  value={filters.search}
                  onChange={(e) => handleFilter("search", e.target.value)}
                  className="w-full px-4 py-3 pl-11 border border-gray-200 rounded-xl bg-gray-50 text-gray-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 focus:bg-white transition-all placeholder:text-gray-400"
                />
                <svg
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </form>
            </div>

            <div className="lg:col-span-2 flex gap-3 mt-2 lg:mt-0">
              <div className="relative flex-1">
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilter("sortBy", e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-700 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 focus:bg-white transition-all appearance-none cursor-pointer">
                  <option value="newest">Terbaru</option>
                  <option value="oldest">Terlama</option>
                  <option value="distance">Terdekat</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
                    />
                  </svg>
                </div>
              </div>

              {hasFilters && (
                <button
                  onClick={handleReset}
                  className="shrink-0 w-12 h-11.5 bg-red-50 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all duration-300 flex items-center justify-center shadow-sm"
                  title="Reset Filter">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {hasFilters && (
            <div className="relative z-10 flex flex-wrap gap-2 mt-6 pt-5 border-t border-gray-100 items-center">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">
                Filter Aktif:
              </span>
              {filters.search && (
                <span className="px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-xl text-xs font-bold shadow-sm">
                  "{filters.search}"
                </span>
              )}
              {filters.category && (
                <span className="px-3 py-1.5 bg-green-50 text-green-700 border border-green-100 rounded-xl text-xs font-bold shadow-sm">
                  {categories.find((c) => c.id === filters.category)?.name ||
                    "Kategori"}
                </span>
              )}
              {filters.condition && (
                <span className="px-3 py-1.5 bg-yellow-50 text-yellow-700 border border-yellow-100 rounded-xl text-xs font-bold shadow-sm capitalize">
                  {filters.condition}
                </span>
              )}
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative w-12 h-12 mb-4">
              <div className="absolute inset-0 border-4 border-green-200 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 border-4 border-transparent border-t-green-500 rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-500 font-medium">Mencari barang...</p>
            <p className="text-gray-400 text-sm mt-1">Mohon tunggu sebentar</p>
          </div>
        ) : items.length > 0 ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
            <div className="flex justify-center">
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={handlePage}
              />
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 p-12">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <svg
                  className="w-12 h-12 text-gray-400"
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
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Barang tidak ditemukan
              </h3>
              <p className="text-gray-500 mb-6 max-w-md">
                Maaf, tidak ada barang yang sesuai dengan pencarian kamu. Coba
                ubah filter atau kata kunci pencarian.
              </p>
              {hasFilters && (
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-darkgreen text-white rounded-xl hover:bg-green-800 transition-all font-medium">
                  Reset Semua Filter
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      <AuthModal />
    </div>
  );
}

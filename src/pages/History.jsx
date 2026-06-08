import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ProfileLayout from "../components/ProfileLayouts";
import PINInputModal from "../components/PINInputModal";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUS_CONFIG = {
  pending: {
    className: "bg-yellow-100 text-yellow-800 border-yellow-200",
    label: "Menunggu",
  },
  approved: {
    className: "bg-green-100 text-green-800 border-green-200",
    label: "Disetujui",
  },
  rejected: {
    className: "bg-red-100 text-red-800 border-red-200",
    label: "Ditolak",
  },
  completed: {
    className: "bg-blue-100 text-blue-800 border-blue-200",
    label: "Selesai",
  },
  contacted: {
    className: "bg-purple-100 text-purple-800 border-purple-200",
    label: "Dikonfirmasi",
  },
};

const SORT_LABELS = {
  latest: "Terbaru",
  item_title: "Nama",
  created_at: "Terbaru",
};

const ERROR_MESSAGES = {
  network: "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.",
  server: "Terjadi kesalahan pada database server. Silakan coba lagi nanti.",
  auth: "Sesi Anda telah berakhir. Silakan login kembali.",
  forbidden: "Anda tidak memiliki akses untuk melihat data ini.",
};

const sanitizeString = (str, maxLength = 100) => {
  if (typeof str !== "string") return "";
  return String(str)
    .slice(0, maxLength)
    .replace(/[&<>"'/\\]/g, (char) => {
      const entityMap = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#x27;",
        "/": "&#x2F;",
        "\\": "&#x5C;",
      };
      return entityMap[char] || char;
    })
    .trim();
};

const formatWhatsAppNumber = (phone) => {
  let number = phone.replace(/\D/g, "");
  if (number.startsWith("0")) return "62" + number.substring(1);
  if (!number.startsWith("62")) return "62" + number;
  return number;
};

const getFirstImage = (imageString) => {
  if (!imageString) return "";
  try {
    const images = JSON.parse(imageString);
    return Array.isArray(images) && images.length > 0 ? images[0] : imageString;
  } catch (e) {
    console.error("Gagal mem-parse JSON gambar:", e);
    return imageString;
  }
};

const SuccessModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl p-6 md:p-8 max-w-sm w-full shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-emerald-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={2.5}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Verifikasi Berhasil!
        </h3>
        <p className="text-sm text-gray-500 mb-6">
          PIN yang Anda masukkan benar. Transaksi donasi telah selesai.
        </p>
        <button
          onClick={onClose}
          className="cursor-pointer w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition-colors">
          Tutup
        </button>
      </div>
    </div>
  );
};

export default function History() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [sortAnimation, setSortAnimation] = useState("");
  const [statusAnimation, setStatusAnimation] = useState("");
  const [filters, setFilters] = useState({
    type: "received",
    status: "",
    search: "",
    sortBy: "created_at",
    sortOrder: "desc",
  });

  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [selectedTransactionId, setSelectedTransactionId] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const statusRef = useRef(null);
  const sortRef = useRef(null);
  const sortTimeoutRef = useRef(null);
  const statusTimeoutRef = useRef(null);

  const getToken = useCallback(
    () => localStorage.getItem("token") || sessionStorage.getItem("token"),
    [],
  );

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      if (!token) {
        setError("Token tidak valid. Silakan login kembali.");
        return;
      }
      const params = new URLSearchParams({
        type: filters.type,
        ...(filters.status && { status: filters.status }),
        ...(filters.search && { search: sanitizeString(filters.search, 100) }),
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      });
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      const response = await axios.get(`/api/users/history?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (response.data.success) {
        setHistory(
          Array.isArray(response.data.history)
            ? response.data.history.slice(0, 1000)
            : [],
        );
        setError(null);
      } else {
        setError("Gagal mengambil data riwayat dari server");
        setHistory([]);
      }
    } catch (error) {
      if (error.name === "AbortError") return;
      const errorMap = {
        ECONNREFUSED: ERROR_MESSAGES.network,
        ERR_NETWORK: ERROR_MESSAGES.network,
        401: ERROR_MESSAGES.auth,
        403: ERROR_MESSAGES.forbidden,
        500: ERROR_MESSAGES.server,
      };
      const errorMessage =
        errorMap[error.code] ||
        errorMap[error.response?.status] ||
        error.response?.data?.message ||
        "Gagal memuat riwayat. Silakan coba lagi.";
      setError(errorMessage);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, [filters, getToken]);

  const handleWhatsAppContact = useCallback(
    async (itemId, phone, itemTitle) => {
      try {
        const token = getToken();
        await axios.post(
          `/api/users/items/${itemId}/contact`,
          {},
          { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 },
        );
        const sanitizedTitle = sanitizeString(itemTitle, 100);
        const whatsappNumber = formatWhatsAppNumber(phone);
        const message = `Halo, saya tertarik dengan donasi "${sanitizedTitle}" yang Anda posting. Apakah masih tersedia?`;
        window.open(
          `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
          "_blank",
          "noopener,noreferrer",
        );
        fetchHistory();
      } catch (error) {
        console.error("Error tracking WhatsApp contact:", error);
        alert("Gagal menghubungi via WhatsApp");
      }
    },
    [getToken, fetchHistory],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchHistory();
    setTimeout(() => setRefreshing(false), 500);
  }, [fetchHistory]);

  const closeSortDropdown = useCallback(() => {
    if (sortTimeoutRef.current) clearTimeout(sortTimeoutRef.current);
    setSortAnimation("animate-out slide-out-to-top-2 fade-out-0 duration-100");
    sortTimeoutRef.current = setTimeout(() => {
      setShowSortDropdown(false);
      setSortAnimation("");
    }, 100);
  }, []);

  const closeStatusDropdown = useCallback(() => {
    if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    setStatusAnimation(
      "animate-out slide-out-to-top-2 fade-out-0 duration-100",
    );
    statusTimeoutRef.current = setTimeout(() => {
      setShowStatusDropdown(false);
      setStatusAnimation("");
    }, 100);
  }, []);

  const toggleSortDropdown = useCallback(() => {
    if (showSortDropdown) closeSortDropdown();
    else {
      if (showStatusDropdown) closeStatusDropdown();
      setSortAnimation("animate-in slide-in-from-top-2 fade-in-0 duration-200");
      setShowSortDropdown(true);
    }
  }, [
    showSortDropdown,
    showStatusDropdown,
    closeSortDropdown,
    closeStatusDropdown,
  ]);

  const toggleStatusDropdown = useCallback(() => {
    if (showStatusDropdown) closeStatusDropdown();
    else {
      if (showSortDropdown) closeSortDropdown();
      setStatusAnimation(
        "animate-in slide-in-from-top-2 fade-in-0 duration-200",
      );
      setShowStatusDropdown(true);
    }
  }, [
    showStatusDropdown,
    showSortDropdown,
    closeStatusDropdown,
    closeSortDropdown,
  ]);

  const handleSortChange = useCallback(
    (sortBy) => {
      setFilters((prev) => ({ ...prev, sortBy }));
      closeSortDropdown();
    },
    [closeSortDropdown],
  );

  const handleStatusChange = useCallback(
    (status) => {
      setFilters((prev) => ({ ...prev, status }));
      closeStatusDropdown();
    },
    [closeStatusDropdown],
  );

  const handleFilterChange = useCallback((key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: sanitizeString(value, key === "search" ? 100 : 50),
    }));
  }, []);

  const handleConfirmPin = async (pin) => {
    setConfirmLoading(true);
    try {
      const token = getToken();
      const response = await axios.post(
        `/api/items/${selectedTransactionId}/verify`,
        { pin },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (response.data.success) {
        setHistory((prevHistory) =>
          prevHistory.map((t) =>
            t.item_id === selectedTransactionId
              ? { ...t, status: "completed" }
              : t,
          ),
        );

        setIsPinModalOpen(false);
        setIsSuccessModalOpen(true);
        setSelectedTransactionId(null);
      } else {
        throw new Error(response.data.message || "PIN Salah");
      }
    } finally {
      setConfirmLoading(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (statusRef.current && !statusRef.current.contains(event.target)) {
        if (showStatusDropdown) closeStatusDropdown();
      }
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        if (showSortDropdown) closeSortDropdown();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [
    showStatusDropdown,
    showSortDropdown,
    closeStatusDropdown,
    closeSortDropdown,
  ]);

  useEffect(() => {
    if (user) fetchHistory();
  }, [user, fetchHistory]);

  const counts = useMemo(() => ({ total: history.length }), [history]);

  const formatDate = useCallback(
    (dateString) =>
      new Date(dateString).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    [],
  );

  if (!user) {
    return (
      <ProfileLayout title="History">
        <div className="text-center py-12 px-4">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Silakan Login
          </h3>
          <p className="text-gray-600 text-sm md:text-base">
            Anda harus login untuk melihat riwayat request donasi.
          </p>
        </div>
      </ProfileLayout>
    );
  }

  return (
    <ProfileLayout title="Riwayat">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="text-gray-600 text-sm md:text-base">
              Riwayat barang yang pernah Anda minta ke donatur
            </p>
            {counts.total > 0 && (
              <div className="flex gap-4 mt-2 text-xs md:text-sm text-gray-500">
                <span>
                  Total request:{" "}
                  <span className="font-semibold text-gray-700">
                    {counts.total}
                  </span>
                </span>
              </div>
            )}
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="w-full sm:w-auto group relative cursor-pointer px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-xl shadow hover:shadow-md transition-all duration-300 ease-out disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center">
            <div className="relative flex items-center gap-2">
              <svg
                className={`w-5 h-5 transition-transform duration-500 ${refreshing ? "animate-spin" : "group-hover:rotate-180"}`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              <span className="text-sm font-semibold">
                {refreshing ? "Memuat..." : "Refresh Data"}
              </span>
            </div>
          </button>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-4 md:flex-row md:items-end">
          <div className="relative flex-1">
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Cari Barang
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Ketik nama barang..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="w-full px-3 py-2.5 pl-10 border border-gray-200 shadow-sm hover:border-emerald-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm transition-all"
                maxLength="100"
              />
              <svg
                className="absolute top-1/2 left-3 w-4 h-4 text-gray-400 transform -translate-y-1/2"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                />
              </svg>
            </div>
          </div>
          <div className="flex gap-3">
            <div
              className="relative flex-1 md:w-40 md:flex-none"
              ref={statusRef}>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Status
              </label>
              <button
                onClick={toggleStatusDropdown}
                className="w-full px-3 py-2.5 border border-gray-200 shadow-sm hover:border-emerald-300 hover:bg-gray-50 bg-white rounded-lg flex items-center justify-between text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all cursor-pointer">
                <span className="truncate pr-2">
                  {filters.status
                    ? STATUS_CONFIG[filters.status]?.label
                    : "Semua"}
                </span>
                <svg
                  className={`w-4 h-4 shrink-0 transition-transform ${showStatusDropdown ? "rotate-180 text-emerald-500" : "text-gray-400"}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m19 9-7 7-7-7"
                  />
                </svg>
              </button>
              {showStatusDropdown && (
                <ul
                  className={`absolute z-30 mt-1 w-full bg-white border border-gray-100 rounded-lg shadow-lg overflow-hidden py-1 ${statusAnimation}`}>
                  <li>
                    <button
                      onClick={() => handleStatusChange("")}
                      className="w-full px-4 py-2.5 text-sm text-left hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 transition-colors cursor-pointer">
                      Semua Status
                    </button>
                  </li>
                  {Object.entries(STATUS_CONFIG).map(([key, { label }]) => (
                    <li key={key}>
                      <button
                        onClick={() => handleStatusChange(key)}
                        className="w-full px-4 py-2.5 text-sm text-left hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 transition-colors cursor-pointer">
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="relative flex-1 md:w-40 md:flex-none" ref={sortRef}>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Urutkan
              </label>
              <button
                onClick={toggleSortDropdown}
                className="w-full px-3 py-2.5 border border-gray-200 shadow-sm hover:border-emerald-300 hover:bg-gray-50 bg-white rounded-lg flex items-center justify-between text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all cursor-pointer">
                <span className="truncate pr-2">
                  {SORT_LABELS[filters.sortBy] || "Terbaru"}
                </span>
                <svg
                  className={`w-4 h-4 shrink-0 transition-transform ${showSortDropdown ? "rotate-180 text-emerald-500" : "text-gray-400"}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m19 9-7 7-7-7"
                  />
                </svg>
              </button>
              {showSortDropdown && (
                <ul
                  className={`absolute z-30 mt-1 w-full bg-white border border-gray-100 rounded-lg shadow-lg overflow-hidden py-1 ${sortAnimation}`}>
                  {Object.entries(SORT_LABELS).map(([key, label]) => (
                    <li key={key}>
                      <button
                        onClick={() => handleSortChange(key)}
                        className="w-full px-4 py-2.5 text-sm text-left hover:bg-emerald-50 text-gray-700 hover:text-emerald-700 transition-colors cursor-pointer">
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start animate-in slide-in-from-top-2">
            <svg
              className="h-5 w-5 text-red-500 mt-0.5 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                clipRule="evenodd"
              />
            </svg>
            <div className="ml-3">
              <h3 className="text-sm font-semibold text-red-800">
                Gagal Memuat Data
              </h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
              <button
                onClick={fetchHistory}
                className="mt-2 text-sm font-medium text-red-700 underline hover:text-red-900 cursor-pointer">
                Coba Muat Ulang
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col justify-center items-center py-16">
            <div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500 font-medium text-sm">
              Menyiapkan riwayat Anda...
            </p>
          </div>
        ) : !error && history.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-2xl text-center py-16 px-4 shadow-sm animate-in fade-in">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-10 h-10"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Belum Ada Request
            </h3>
            <p className="text-gray-500 mb-8 max-w-sm mx-auto text-sm leading-relaxed">
              Anda belum pernah melakukan request barang apapun. Jelajahi
              barang-barang menarik dan kirim request pertama Anda!
            </p>
            <button
              onClick={() => navigate("/browse")}
              className="inline-flex items-center px-6 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors shadow-md hover:shadow-lg transform hover:-translate-y-0.5 cursor-pointer">
              Mulai Browse Barang
            </button>
          </div>
        ) : (
          <div className="space-y-4 pb-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {history.map((transaction) => {
                const statusConfig =
                  STATUS_CONFIG[transaction.status] || STATUS_CONFIG.pending;
                const sanitizedTitle = sanitizeString(
                  transaction.item_title,
                  50,
                );
                const sanitizedName = sanitizeString(
                  transaction.contact_name,
                  30,
                );
                return (
                  <div
                    key={transaction.id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col transition-all duration-300 hover:shadow-md hover:border-emerald-300 hover:-translate-y-0.5">
                    <div className="px-4 py-3 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                      <div className="flex flex-col">
                        <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">
                          Tanggal Request
                        </span>
                        <span className="text-sm text-gray-700 font-medium">
                          {formatDate(transaction.created_at)}
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${statusConfig.className}`}>
                        {statusConfig.label}
                      </span>
                    </div>
                    <div
                      className="p-4 flex gap-4 cursor-pointer hover:bg-gray-50/50 transition-colors"
                      onClick={() =>
                        window.open(`/item/${transaction.item_id}`, "_blank")
                      }>
                      <div className="shrink-0 cursor-pointer">
                        {transaction.item_image ? (
                          <img
                            className="h-20 w-20 rounded-xl object-cover border border-gray-100 shadow-sm"
                            src={
                              transaction.item_image.startsWith("http")
                                ? transaction.item_image
                                : `${API_BASE_URL}/uploads/items/${getFirstImage(transaction.item_image)}`
                            }
                            alt={sanitizedTitle}
                            loading="lazy"
                            onLoad={(e) =>
                              e.target.classList.remove("opacity-0")
                            }
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "/assets/placeholder-image.png";
                            }}
                          />
                        ) : (
                          <div className="h-20 w-20 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center">
                            <svg
                              className="w-8 h-8 text-gray-300"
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
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <h4 className="text-base font-bold text-gray-900 truncate mb-0.5">
                          {sanitizedTitle}
                        </h4>
                        <p className="text-xs text-gray-500 mb-3">
                          {transaction.category_name ||
                            "Kategori tidak diketahui"}
                        </p>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                            {transaction.owner_avatar ? (
                              <img
                                src={
                                  transaction.owner_avatar.startsWith("http")
                                    ? transaction.owner_avatar
                                    : `${API_BASE_URL}/uploads/avatars/${transaction.owner_avatar}`
                                }
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.style.display = "none";
                                  e.target.nextSibling.style.display = "flex";
                                }}
                              />
                            ) : null}
                            <div
                              className={`w-full h-full flex items-center justify-center bg-gray-200 ${transaction.owner_avatar ? "hidden" : "flex"}`}>
                              <span className="text-[10px] font-bold text-gray-500">
                                {sanitizedName.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          </div>
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(
                                `/user/${transaction.owner_id}`,
                                "_blank",
                              );
                            }}
                            className="text-sm text-gray-700 font-medium hover:text-emerald-600 truncate transition-colors cursor-pointer underline decoration-gray-300 underline-offset-4 hover:decoration-emerald-500">
                            {sanitizedName}
                          </span>
                        </div>
                      </div>
                    </div>
                    {(transaction.status === "approved" ||
                      transaction.status === "contacted") && (
                      <div className="px-4 py-2.5 bg-emerald-50 border-y border-emerald-100 flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                          <svg
                            className="w-3 h-3 text-emerald-600"
                            fill="currentColor"
                            viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <span className="text-xs font-medium text-emerald-800">
                          Barang siap diambil! Hubungi donatur sekarang.
                        </span>
                      </div>
                    )}
                    <div className="px-4 py-3 bg-gray-50 flex flex-wrap items-center justify-between gap-3 mt-auto border-t border-gray-100">
                      <div className="flex gap-2">
                        {transaction.contact_phone && (
                          <button
                            onClick={() =>
                              handleWhatsAppContact(
                                transaction.item_id,
                                transaction.contact_phone,
                                transaction.item_title,
                              )
                            }
                            className="p-2 text-green-600 bg-white hover:bg-green-50 rounded-lg transition-all border border-gray-200 cursor-pointer shadow-sm hover:border-green-300"
                            title="Hubungi WhatsApp">
                            <svg
                              className="w-5 h-5"
                              fill="currentColor"
                              viewBox="0 0 24 24">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.106" />
                            </svg>
                          </button>
                        )}
                        <button
                          onClick={() =>
                            window.open(
                              `/item/${transaction.item_id}`,
                              "_blank",
                            )
                          }
                          className="px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-100 rounded-lg transition-all cursor-pointer hover:border-gray-300">
                          Lihat Detail
                        </button>
                      </div>
                      <div className="flex-1 flex justify-end">
                        {(transaction.status === "contacted" ||
                          transaction.status === "approved") && (
                          <button
                            onClick={() => {
                              setSelectedTransactionId(transaction.item_id);
                              setIsPinModalOpen(true);
                            }}
                            className="w-full sm:w-auto px-4 py-2 bg-emerald-600 text-white text-sm font-bold rounded-lg hover:bg-emerald-700 shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 group cursor-pointer">
                            <svg
                              className="w-4 h-4 group-hover:scale-110 transition-transform"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                              />
                            </svg>
                            Input PIN Penerimaan
                          </button>
                        )}
                        {transaction.status === "completed" &&
                          !transaction.rating &&
                          transaction.type === "received" && (
                            <button
                              onClick={() =>
                                navigate(`/rate/${transaction.id}`)
                              }
                              className="w-full sm:w-auto px-4 py-2 bg-amber-500 text-white text-sm font-bold rounded-lg hover:bg-amber-600 shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                              <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              Beri Rating Donatur
                            </button>
                          )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <PINInputModal
        isOpen={isPinModalOpen}
        onClose={() => {
          setIsPinModalOpen(false);
          setSelectedTransactionId(null);
        }}
        onConfirm={handleConfirmPin}
        loading={confirmLoading}
      />

      <SuccessModal
        isOpen={isSuccessModalOpen}
        onClose={() => {
          setIsSuccessModalOpen(false);
          fetchHistory();
        }}
      />
    </ProfileLayout>
  );
}

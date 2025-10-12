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
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const STATUS_CONFIG = {
  pending: { className: "bg-yellow-100 text-yellow-800", label: "Menunggu" },
  approved: { className: "bg-green-100 text-green-800", label: "Disetujui" },
  rejected: { className: "bg-red-100 text-red-800", label: "Ditolak" },
  completed: { className: "bg-blue-100 text-blue-800", label: "Selesai" },
  contacted: {
    className: "bg-purple-100 text-purple-800",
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

  const sortTimeoutRef = useRef(null);
  const statusTimeoutRef = useRef(null);

  const getToken = useCallback(
    () => localStorage.getItem("token") || sessionStorage.getItem("token"),
    []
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
            : []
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
          { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 }
        );
        const sanitizedTitle = sanitizeString(itemTitle, 100);
        const whatsappNumber = formatWhatsAppNumber(phone);
        const message = `Halo, saya tertarik dengan donasi "${sanitizedTitle}" yang Anda posting. Apakah masih tersedia?`;
        window.open(
          `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
          "_blank",
          "noopener,noreferrer"
        );
        fetchHistory();
      } catch (error) {
        console.error("Error tracking WhatsApp contact:", error);
        alert("Gagal menghubungi via WhatsApp");
      }
    },
    [getToken, fetchHistory]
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
      "animate-out slide-out-to-top-2 fade-out-0 duration-100"
    );
    statusTimeoutRef.current = setTimeout(() => {
      setShowStatusDropdown(false);
      setStatusAnimation("");
    }, 100);
  }, []);

  const toggleSortDropdown = useCallback(() => {
    if (showSortDropdown) {
      closeSortDropdown();
    } else {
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
    if (showStatusDropdown) {
      closeStatusDropdown();
    } else {
      if (showSortDropdown) closeSortDropdown();
      setStatusAnimation(
        "animate-in slide-in-from-top-2 fade-in-0 duration-200"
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
    [closeSortDropdown]
  );

  const handleStatusChange = useCallback(
    (status) => {
      setFilters((prev) => ({ ...prev, status }));
      closeStatusDropdown();
    },
    [closeStatusDropdown]
  );

  const handleFilterChange = useCallback((key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: sanitizeString(value, key === "search" ? 100 : 50),
    }));
  }, []);

  useEffect(() => {
    if (user) fetchHistory();
  }, [user, fetchHistory]);

  useEffect(() => {
    return () => {
      if (sortTimeoutRef.current) clearTimeout(sortTimeoutRef.current);
      if (statusTimeoutRef.current) clearTimeout(statusTimeoutRef.current);
    };
  }, []);

  const counts = useMemo(
    () => ({
      total: history.length,
      received: history.filter((item) => item.type === "received").length,
    }),
    [history]
  );

  const formatDate = useCallback(
    (dateString) =>
      new Date(dateString).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    []
  );

  if (!user) {
    return (
      <ProfileLayout title="History">
        <div className="text-center py-12">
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
          <p className="text-gray-600">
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
            <p className="text-gray-600">
              Riwayat barang yang pernah Anda minta ke donatur
            </p>
            {counts.total > 0 && (
              <div className="flex gap-4 mt-2 text-sm text-gray-500">
                <span>Total request: {counts.total}</span>
              </div>
            )}
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="group relative cursor-pointer px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 ease-out disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-emerald-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex items-center gap-2">
              <svg
                className={`w-5 h-5 transition-transform duration-500 ${
                  refreshing ? "animate-spin" : "group-hover:rotate-180"
                }`}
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
                {refreshing ? "Memuat..." : "Refresh"}
              </span>
            </div>
            <div className="absolute inset-0 -top-[2px] bg-gradient-to-r from-white/0 via-white/40 to-white/0 transform -skew-x-12 -translate-x-full group-hover:animate-pulse group-hover:translate-x-full transition-transform duration-700"></div>
          </button>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="relative w-full lg:w-48">
              <label className="block text-xs text-gray-500 mb-1">Status</label>
              <div className="relative">
                <button
                  onClick={toggleStatusDropdown}
                  className={`w-full px-3 py-2 border border-gray-300 bg-white rounded-md flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 hover:border-emerald-300 ${
                    showStatusDropdown
                      ? "ring-2 ring-emerald-500 border-emerald-500"
                      : ""
                  }`}>
                  <span>
                    {filters.status
                      ? STATUS_CONFIG[filters.status]?.label
                      : "Semua Status"}
                  </span>
                  <svg
                    className={`w-4 h-4 transform transition-all duration-300 ease-out ${
                      showStatusDropdown
                        ? "rotate-180 text-emerald-500"
                        : "text-gray-400"
                    }`}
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
                    className={`absolute z-30 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden ${statusAnimation}`}>
                    <li>
                      <button
                        onClick={() => handleStatusChange("")}
                        className="w-full px-4 py-3 text-sm text-left hover:bg-emerald-50 hover:text-emerald-700 transition-all duration-200 border-b border-gray-100">
                        Semua Status
                      </button>
                    </li>
                    {Object.entries(STATUS_CONFIG).map(([key, { label }]) => (
                      <li key={key}>
                        <button
                          onClick={() => handleStatusChange(key)}
                          className="w-full px-4 py-3 text-sm text-left hover:bg-emerald-50 hover:text-emerald-700 transition-all duration-200 border-b border-gray-100 last:border-b-0">
                          {label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="relative flex-1">
              <label className="block text-xs text-gray-500 mb-1">
                Cari Barang
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ketik nama barang atau donatur…"
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                  className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 hover:border-emerald-300"
                  maxLength="100"
                />
                <svg
                  className="absolute top-1/2 left-3 w-5 h-5 text-gray-400 transform -translate-y-1/2"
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

            <div className="relative w-full lg:w-48">
              <label className="block text-xs text-gray-500 mb-1">
                Urutkan
              </label>
              <div className="relative">
                <button
                  onClick={toggleSortDropdown}
                  className={`w-full px-3 py-2 border border-gray-300 bg-white rounded-md flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all duration-200 hover:border-emerald-300 ${
                    showSortDropdown
                      ? "ring-2 ring-emerald-500 border-emerald-500"
                      : ""
                  }`}>
                  <span>{SORT_LABELS[filters.sortBy] || "Terbaru"}</span>
                  <svg
                    className={`w-4 h-4 transform transition-all duration-300 ease-out ${
                      showSortDropdown
                        ? "rotate-180 text-emerald-500"
                        : "text-gray-400"
                    }`}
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
                    className={`absolute z-30 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden ${sortAnimation}`}>
                    {Object.entries(SORT_LABELS).map(([key, label]) => (
                      <li key={key}>
                        <button
                          onClick={() => handleSortChange(key)}
                          className="w-full px-4 py-3 text-sm text-left hover:bg-emerald-50 hover:text-emerald-700 transition-all duration-200 border-b border-gray-100 last:border-b-0">
                          {label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 animate-in slide-in-from-top-2 duration-300">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  viewBox="0 0 20 20"
                  fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Terjadi Kesalahan
                </h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
                <button
                  onClick={fetchHistory}
                  className="mt-2 text-sm text-red-800 underline hover:text-red-900 transition-colors duration-150">
                  Coba lagi
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-600 text-sm">Memuat riwayat request...</p>
            </div>
          </div>
        ) : !error && history.length === 0 ? (
          <div className="text-center py-16 animate-in fade-in duration-500">
            <svg
              className="w-20 h-20 mx-auto mb-6 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
              Belum Ada Request
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto leading-relaxed">
              Anda belum pernah melakukan request barang apapun. Mulai jelajahi
              barang-barang yang tersedia dan kirim request pertama Anda!
            </p>
            <div className="space-y-4">
              <a
                href="/browse"
                className="inline-flex items-center px-8 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105">
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                  />
                </svg>
                Mulai Browse Barang
              </a>
            </div>
          </div>
        ) : !error && history.length > 0 ? (
          <div className="bg-white rounded-lg shadow overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {[
                      "Barang",
                      "Donatur",
                      "Tanggal Request",
                      "Status",
                      "Aksi",
                    ].map((header) => (
                      <th
                        key={header}
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {history.map((transaction) => {
                    const statusConfig =
                      STATUS_CONFIG[transaction.status] ||
                      STATUS_CONFIG.pending;
                    const sanitizedTitle = sanitizeString(
                      transaction.item_title,
                      50
                    );
                    const sanitizedName = sanitizeString(
                      transaction.contact_name,
                      30
                    );

                    return (
                      <tr
                        key={transaction.id}
                        className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {transaction.item_image ? (
                              <div className="flex-shrink-0 h-12 w-12 mr-3">
                                <img
                                  className="h-12 w-12 rounded-lg object-cover border border-gray-200"
                                  src={`${API_BASE_URL}/uploads/items/${transaction.item_image}`}
                                  alt={sanitizedTitle}
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src =
                                      "/assets/placeholder-image.png";
                                  }}
                                />
                              </div>
                            ) : (
                              <div className="flex-shrink-0 h-12 w-12 mr-3 bg-gray-100 rounded-lg flex items-center justify-center">
                                <svg
                                  className="w-6 h-6 text-gray-400"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={1.5}
                                    d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
                                  />
                                </svg>
                              </div>
                            )}
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {sanitizedTitle}
                              </div>
                              <div className="text-sm text-gray-500">
                                {transaction.category_name ||
                                  "Kategori tidak diketahui"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() =>
                              window.open(
                                `/user/${transaction.owner_id}`,
                                "_blank"
                              )
                            }
                            className="text-sm text-gray-900 font-medium hover:text-green-600 transition-colors cursor-pointer text-left">
                            {sanitizedName}
                          </button>
                          {transaction.contact_phone && (
                            <button
                              onClick={() =>
                                handleWhatsAppContact(
                                  transaction.item_id,
                                  transaction.contact_phone,
                                  transaction.item_title
                                )
                              }
                              className="text-sm text-green-600 hover:text-green-800 flex items-center gap-1 mt-1 font-medium transition-colors duration-150 cursor-pointer">
                              <svg
                                className="w-4 h-4"
                                fill="currentColor"
                                viewBox="0 0 24 24">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.106" />
                              </svg>
                              {transaction.contact_phone}
                            </button>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="font-medium">
                            {formatDate(transaction.created_at)}
                          </div>
                          {transaction.completed_at &&
                            transaction.completed_at !==
                              transaction.created_at && (
                              <div className="text-xs text-gray-500 mt-1">
                                Selesai: {formatDate(transaction.completed_at)}
                              </div>
                            )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${statusConfig.className}`}>
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex flex-col space-y-1">
                            <button
                              onClick={() =>
                                window.open(
                                  `/items/${transaction.item_id}`,
                                  "_blank",
                                  "noopener,noreferrer"
                                )
                              }
                              className="text-blue-600 hover:text-blue-800 transition-colors duration-150 text-left flex items-center gap-1 cursor-pointer">
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                              Lihat Detail
                            </button>
                            {transaction.status === "approved" && (
                              <span className="text-green-600 text-xs font-medium flex items-center gap-1">
                                <svg
                                  className="w-3 h-3"
                                  fill="currentColor"
                                  viewBox="0 0 20 20">
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                Hubungi donatur segera!
                              </span>
                            )}
                            {transaction.status === "completed" &&
                              !transaction.rating &&
                              transaction.type === "received" && (
                                <button
                                  onClick={() =>
                                    navigate(`/rate/${transaction.id}`)
                                  }
                                  className="text-yellow-600 hover:text-yellow-800 transition-colors duration-150 text-left flex items-center gap-1 cursor-pointer">
                                  <svg
                                    className="w-4 h-4"
                                    fill="currentColor"
                                    viewBox="0 0 20 20">
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                  </svg>
                                  Beri Rating
                                </button>
                              )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Menampilkan{" "}
                <span className="font-medium">{history.length}</span> request
                {filters.status && (
                  <span>
                    {" "}
                    dengan status{" "}
                    <span className="font-medium capitalize">
                      {STATUS_CONFIG[filters.status]?.label}
                    </span>
                  </span>
                )}
                {filters.search && (
                  <span>
                    {" "}
                    yang cocok dengan "
                    <span className="font-medium">{filters.search}</span>"
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </ProfileLayout>
  );
}

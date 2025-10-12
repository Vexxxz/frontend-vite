import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProfileLayout from "../components/ProfileLayouts";

const API_BASE_URL = window.location.origin;

const STATUS_CONFIG = {
  pending: { class: "bg-yellow-100 text-yellow-800", label: "Menunggu" },
  approved: { class: "bg-green-100 text-green-800", label: "Disetujui" },
  rejected: { class: "bg-red-100 text-red-800", label: "Ditolak" },
  completed: { class: "bg-blue-100 text-blue-800", label: "Selesai" },
  cancelled: { class: "bg-gray-100 text-gray-800", label: "Dibatalkan" },
};

const TOAST_COLORS = {
  success: "bg-green-500 text-white",
  error: "bg-red-500 text-white",
  info: "bg-blue-500 text-white",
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

const formatPhoneNumber = (phone) => {
  if (!phone) return "";
  let cleaned = phone.replace(/[^0-9]/g, "");
  if (cleaned.startsWith("0")) return "62" + cleaned.substring(1);
  if (!cleaned.startsWith("62")) return "62" + cleaned;
  return cleaned;
};

export default function ApprovalPage() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isProcessing, setIsProcessing] = useState({});
  const [confirmModal, setConfirmModal] = useState({
    show: false,
    type: "",
    requestId: null,
  });

  const getToken = useCallback(
    () => localStorage.getItem("token") || sessionStorage.getItem("token"),
    []
  );

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = getToken();
      if (!token) {
        setError("Token tidak valid. Silakan login kembali.");
        return;
      }
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const response = await fetch("/api/requests/incoming", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data.success !== false) {
        const sanitizedRequests = data.requests.slice(0, 1000).map((req) => ({
          ...req,
          requesterName: sanitizeString(req.requesterName, 50),
          requesterAvatar: req.requesterAvatar || null,
          title: sanitizeString(req.title, 100),
          reason: sanitizeString(req.reason, 500),
          requesterPhone: sanitizeString(req.requesterPhone, 20),
        }));
        setRequests(sanitizedRequests);
      } else {
        throw new Error(data.message || "Gagal memuat permintaan");
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      setError(err.message || "Gagal memuat permintaan");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchRequests();
    setTimeout(() => setRefreshing(false), 500);
  }, [fetchRequests]);

  const filterAndSearchRequests = useCallback(() => {
    let filtered = requests;
    if (filterStatus !== "all") {
      filtered = filtered.filter((req) => req.status === filterStatus);
    }
    if (searchTerm) {
      const term = sanitizeString(searchTerm, 50).toLowerCase();
      filtered = filtered.filter(
        (req) =>
          req.requesterName?.toLowerCase().includes(term) ||
          req.title?.toLowerCase().includes(term)
      );
    }
    setFilteredRequests(filtered);
  }, [requests, searchTerm, filterStatus]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  useEffect(() => {
    filterAndSearchRequests();
  }, [filterAndSearchRequests]);

  const showToast = useCallback((message, type) => {
    const toast = document.createElement("div");
    toast.className = `fixed top-5 right-5 px-6 py-3 rounded-lg font-medium z-50 transition-all duration-300 ${TOAST_COLORS[type]}`;
    toast.textContent = sanitizeString(message, 100);
    toast.style.animation = "slideInRight 0.3s ease-out";
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = "slideOutRight 0.3s ease-in";
      setTimeout(() => {
        if (document.body.contains(toast)) document.body.removeChild(toast);
      }, 300);
    }, 3000);
  }, []);

  const showConfirmModal = (type, requestId) => {
    setConfirmModal({ show: true, type, requestId });
  };

  const closeConfirmModal = () => {
    setConfirmModal({ show: false, type: "", requestId: null });
  };

  const handleConfirm = async () => {
    const { type, requestId } = confirmModal;
    closeConfirmModal();

    if (type === "approve") {
      await executeApprove(requestId);
    } else if (type === "reject") {
      await executeReject(requestId);
    } else if (type === "complete") {
      await executeComplete(requestId);
    } else if (type === "cancel") {
      await executeCancel(requestId);
    }
  };

  const executeApprove = async (requestId) => {
    if (isProcessing[requestId]) return;
    try {
      setIsProcessing((prev) => ({ ...prev, [requestId]: true }));
      const token = getToken();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(`/api/requests/${requestId}/approve`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error("Gagal menyetujui permintaan");
      await fetchRequests();
      setShowModal(false);
      showToast("Permintaan berhasil disetujui!", "success");
    } catch (err) {
      if (err.name !== "AbortError")
        showToast("Gagal menyetujui permintaan", "error");
    } finally {
      setIsProcessing((prev) => ({ ...prev, [requestId]: false }));
    }
  };

  const executeReject = async (requestId) => {
    if (isProcessing[requestId]) return;
    try {
      setIsProcessing((prev) => ({ ...prev, [requestId]: true }));
      const token = getToken();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(`/api/requests/${requestId}/reject`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error("Gagal menolak permintaan");
      await fetchRequests();
      setShowModal(false);
      showToast("Permintaan telah ditolak", "info");
    } catch (err) {
      if (err.name !== "AbortError")
        showToast("Gagal menolak permintaan", "error");
    } finally {
      setIsProcessing((prev) => ({ ...prev, [requestId]: false }));
    }
  };

  const executeComplete = async (requestId) => {
    if (isProcessing[requestId]) return;
    try {
      setIsProcessing((prev) => ({ ...prev, [requestId]: true }));
      const token = getToken();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(`/api/requests/${requestId}/complete`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error("Gagal menyelesaikan donasi");
      await fetchRequests();
      setShowModal(false);
      showToast("Donasi berhasil diselesaikan!", "success");
    } catch (err) {
      if (err.name !== "AbortError")
        showToast("Gagal menyelesaikan donasi", "error");
    } finally {
      setIsProcessing((prev) => ({ ...prev, [requestId]: false }));
    }
  };

  const executeCancel = async (requestId) => {
    if (isProcessing[requestId]) return;
    try {
      setIsProcessing((prev) => ({ ...prev, [requestId]: true }));
      const token = getToken();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(`/api/requests/${requestId}/cancel`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error("Gagal membatalkan permintaan");
      await fetchRequests();
      setShowModal(false);
      showToast("Permintaan berhasil dibatalkan", "info");
    } catch (err) {
      if (err.name !== "AbortError")
        showToast("Gagal membatalkan permintaan", "error");
    } finally {
      setIsProcessing((prev) => ({ ...prev, [requestId]: false }));
    }
  };

  const handleApprove = (requestId) => showConfirmModal("approve", requestId);
  const handleReject = (requestId) => showConfirmModal("reject", requestId);
  const handleComplete = (requestId) => showConfirmModal("complete", requestId);
  const handleCancel = (requestId) => showConfirmModal("cancel", requestId);

  const openModal = useCallback((request) => {
    setSelectedRequest(request);
    setShowModal(true);
  }, []);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setSelectedRequest(null);
  }, []);

  const getStatusBadge = useCallback((status) => {
    const config = STATUS_CONFIG[status] || {
      class: "bg-gray-100 text-gray-800",
      label: status,
    };
    return (
      <span
        className={`inline-flex items-center text-xs font-medium px-3 py-1 rounded-full ${config.class}`}>
        {config.label}
      </span>
    );
  }, []);

  const formatTime = useCallback((dateString) => {
    if (!dateString) return "Waktu tidak diketahui";
    const diffInMs = Date.now() - new Date(dateString).getTime();
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInHours / 24);
    return diffInDays > 0
      ? `${diffInDays} hari yang lalu`
      : diffInHours > 0
      ? `${diffInHours} jam yang lalu`
      : "Baru saja";
  }, []);

  const handleKeyDown = useCallback((event, callback, ...args) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      callback(...args);
    }
  }, []);

  const toggleDropdown = useCallback(() => {
    setShowDropdown((prev) => !prev);
  }, []);

  const getConfirmMessage = () => {
    switch (confirmModal.type) {
      case "approve":
        return {
          title: "Setujui Permintaan?",
          message: "Anda yakin ingin menyetujui permintaan ini?",
          color: "green",
        };
      case "reject":
        return {
          title: "Tolak Permintaan?",
          message: "Anda yakin ingin menolak permintaan ini?",
          color: "red",
        };
      case "complete":
        return {
          title: "Selesaikan Donasi?",
          message: "Konfirmasi bahwa donasi telah selesai?",
          color: "blue",
        };
      case "cancel":
        return {
          title: "Batalkan Permintaan?",
          message: "Yakin ingin membatalkan permintaan yang sudah disetujui?",
          color: "red",
        };
      default:
        return { title: "", message: "", color: "gray" };
    }
  };

  if (error) {
    return (
      <ProfileLayout title="Permintaan Masuk">
        <div className="flex items-start justify-center pt-10">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center mb-4">
              <svg
                className="w-6 h-6 text-red-600 mr-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-.834-1.964-.834-2.732 0L3.732 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <h3 className="text-lg font-semibold text-red-900">
                Terjadi Kesalahan
              </h3>
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <button
              onClick={fetchRequests}
              className="w-full cursor-pointer bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium">
              Coba Lagi
            </button>
          </div>
        </div>
      </ProfileLayout>
    );
  }

  return (
    <ProfileLayout title="Permintaan Masuk">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <p className="text-gray-600">
              Kelola permintaan barang yang masuk dari para peminta
            </p>
            {filteredRequests.length > 0 && (
              <div className="flex gap-4 mt-2 text-sm text-gray-500">
                <span>Total permintaan: {filteredRequests.length}</span>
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

        <div className="flex flex-col lg:flex-row gap-6 mb-6">
          <div className="flex-1">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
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
              <input
                type="text"
                placeholder="Cari berdasarkan nama peminta atau barang..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 hover:border-green-300"
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(sanitizeString(e.target.value, 100))
                }
                maxLength="100"
              />
            </div>
          </div>
          <div className="lg:w-64 relative">
            <button
              onClick={toggleDropdown}
              className={`cursor-pointer w-full px-4 py-3 border border-gray-300 bg-white rounded-lg flex items-center justify-between focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 hover:border-green-300 ${
                showDropdown ? "ring-2 ring-green-500 border-green-500" : ""
              }`}>
              <span>
                {filterStatus === "all"
                  ? "Semua Status"
                  : STATUS_CONFIG[filterStatus]?.label}
              </span>
              <svg
                className={`w-4 h-4 transform transition-all duration-300 ${
                  showDropdown ? "rotate-180 text-green-500" : "text-gray-400"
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
            {showDropdown && (
              <ul className="absolute z-30 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden animate-in slide-in-from-top-2 duration-200">
                <li>
                  <button
                    onClick={() => {
                      setFilterStatus("all");
                      setShowDropdown(false);
                    }}
                    className="cursor-pointer w-full px-4 py-3 text-sm text-left hover:bg-green-50 hover:text-green-700 transition-all duration-200 border-b border-gray-100">
                    Semua Status
                  </button>
                </li>
                {Object.entries(STATUS_CONFIG).map(([key, { label }]) => (
                  <li key={key}>
                    <button
                      onClick={() => {
                        setFilterStatus(key);
                        setShowDropdown(false);
                      }}
                      className="cursor-pointer w-full px-4 py-3 text-sm text-left hover:bg-green-50 hover:text-green-700 transition-all duration-200 border-b border-gray-100 last:border-b-0">
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                  </div>
                  <div className="w-20 h-6 bg-gray-200 rounded-full"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-12 h-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-2.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 009.586 13H7"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Belum ada permintaan masuk
            </h3>
            <p className="text-gray-500 mb-6">
              Tetap semangat berbagi! Permintaan akan muncul di sini.
            </p>
            <Link
              to="/browse"
              className="cursor-pointer inline-block px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors">
              Lihat Barang Donasi
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRequests.map((request) => (
              <div
                key={request.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100">
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-50 to-green-100 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {request.requesterAvatar ? (
                        <img
                          src={`${API_BASE_URL}/uploads/avatars/${request.requesterAvatar}`}
                          alt={request.requesterName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = "none";
                            e.target.parentElement.innerHTML = `<svg class="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" /></svg>`;
                          }}
                        />
                      ) : (
                        <svg
                          className="w-8 h-8 text-gray-400"
                          fill="currentColor"
                          viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <button
                            onClick={() =>
                              navigate(`/user/${request.requester_id}`)
                            }
                            className="text-lg font-semibold text-gray-900 mb-1 hover:text-green-600 transition-colors cursor-pointer text-left">
                            {request.requesterName || "Pengguna"}
                          </button>
                          <p className="text-sm text-gray-600 mb-1">
                            Meminta{" "}
                            <span className="font-medium text-green-600">
                              {request.title}
                            </span>
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatTime(request.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          {getStatusBadge(request.status)}
                        </div>
                      </div>
                      {request.reason && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <p className="text-sm text-gray-700 line-clamp-2">
                            <span className="font-medium text-green-600">
                              Pesan:{" "}
                            </span>
                            {request.reason}
                          </p>
                        </div>
                      )}
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Link
                            to={`/item/${request.item_id}`}
                            className="cursor-pointer text-green-600 hover:text-green-700 text-sm font-medium">
                            Lihat Detail Barang
                          </Link>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => openModal(request)}
                            onKeyDown={(e) =>
                              handleKeyDown(e, openModal, request)
                            }
                            className="cursor-pointer px-4 py-2 bg-blue-50 text-blue-700 text-sm rounded-lg hover:bg-blue-100 transition-colors font-medium border border-blue-200">
                            Lihat Detail
                          </button>
                          {request.status === "pending" && (
                            <>
                              <button
                                onClick={() => handleReject(request.id)}
                                onKeyDown={(e) =>
                                  handleKeyDown(e, handleReject, request.id)
                                }
                                disabled={isProcessing[request.id]}
                                className="cursor-pointer px-4 py-2 bg-red-50 text-red-700 text-sm rounded-lg hover:bg-red-100 transition-colors font-medium border border-red-200 disabled:opacity-50 disabled:cursor-not-allowed">
                                {isProcessing[request.id]
                                  ? "Memproses..."
                                  : "Tolak"}
                              </button>
                              <button
                                onClick={() => handleApprove(request.id)}
                                onKeyDown={(e) =>
                                  handleKeyDown(e, handleApprove, request.id)
                                }
                                disabled={isProcessing[request.id]}
                                className="cursor-pointer px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                                {isProcessing[request.id]
                                  ? "Memproses..."
                                  : "Setujui"}
                              </button>
                            </>
                          )}
                          {request.status === "approved" && (
                            <>
                              <a
                                href={`https://wa.me/${formatPhoneNumber(
                                  request.requesterPhone
                                )}?text=${encodeURIComponent(
                                  `Halo! Terkait permintaan "${request.title}"`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="cursor-pointer px-4 py-2 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors font-medium">
                                Hubungi via WA
                              </a>
                              <button
                                onClick={() => handleComplete(request.id)}
                                onKeyDown={(e) =>
                                  handleKeyDown(e, handleComplete, request.id)
                                }
                                disabled={isProcessing[request.id]}
                                className="cursor-pointer px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5">
                                {isProcessing[request.id] ? (
                                  "Memproses..."
                                ) : (
                                  <>
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24">
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2.5}
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                    Selesai
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => handleCancel(request.id)}
                                onKeyDown={(e) =>
                                  handleKeyDown(e, handleCancel, request.id)
                                }
                                disabled={isProcessing[request.id]}
                                className="cursor-pointer px-4 py-2 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5">
                                {isProcessing[request.id] ? (
                                  "Memproses..."
                                ) : (
                                  <>
                                    <svg
                                      className="w-4 h-4"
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
                                    Batalkan
                                  </>
                                )}
                              </button>
                            </>
                          )}
                          {request.status === "completed" && (
                            <div className="flex items-center gap-2">
                              <div className="px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm font-medium flex items-center gap-2">
                                <svg
                                  className="w-4 h-4"
                                  fill="currentColor"
                                  viewBox="0 0 20 20">
                                  <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                Donasi Selesai
                              </div>
                              {!request.has_rating && (
                                <button
                                  onClick={() =>
                                    navigate(`/rate/${request.id}`)
                                  }
                                  className="cursor-pointer px-4 py-2 bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm rounded-lg hover:bg-yellow-100 transition-colors font-medium flex items-center gap-2">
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
                          )}
                          {(request.status === "rejected" ||
                            request.status === "cancelled") && (
                            <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 text-sm font-medium">
                              {request.status === "cancelled"
                                ? "Dibatalkan"
                                : "Ditolak"}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && selectedRequest && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Detail Permintaan
                </h2>
                <button
                  onClick={closeModal}
                  onKeyDown={(e) => handleKeyDown(e, closeModal)}
                  className="cursor-pointer text-gray-400 hover:text-gray-600 transition-colors">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-green-50 to-green-100 rounded-full overflow-hidden flex items-center justify-center">
                      {selectedRequest.requesterAvatar ? (
                        <img
                          src={`${API_BASE_URL}/uploads/avatars/${selectedRequest.requesterAvatar}`}
                          alt={selectedRequest.requesterName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = "none";
                            e.target.parentElement.innerHTML = `<svg class="w-10 h-10 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" /></svg>`;
                          }}
                        />
                      ) : (
                        <svg
                          className="w-10 h-10 text-gray-400"
                          fill="currentColor"
                          viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                    <div>
                      <button
                        onClick={() =>
                          navigate(`/user/${selectedRequest.requester_id}`)
                        }
                        className="text-lg font-semibold text-gray-900 hover:text-green-600 transition-colors cursor-pointer text-left">
                        {selectedRequest.requesterName || "Pengguna"}
                      </button>
                      <p className="text-sm text-gray-600">Peminta</p>
                      {selectedRequest.requesterPhone && (
                        <p className="text-sm text-gray-500">
                          {selectedRequest.requesterPhone}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm">
                      <span className="font-medium text-green-600">
                        Barang:{" "}
                      </span>
                      {selectedRequest.title}
                    </p>
                    <p className="text-sm">
                      <span className="font-medium text-green-600">
                        Status:{" "}
                      </span>
                      {getStatusBadge(selectedRequest.status)}
                    </p>
                    <p className="text-sm">
                      <span className="font-medium text-green-600">
                        Waktu:{" "}
                      </span>
                      {formatTime(selectedRequest.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  {selectedRequest.reason && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">
                        Pesan dari Peminta
                      </h4>
                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-sm text-gray-700">
                          {selectedRequest.reason}
                        </p>
                      </div>
                    </div>
                  )}
                  {selectedRequest.status === "pending" && (
                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleReject(selectedRequest.id)}
                        onKeyDown={(e) =>
                          handleKeyDown(e, handleReject, selectedRequest.id)
                        }
                        disabled={isProcessing[selectedRequest.id]}
                        className="cursor-pointer flex-1 px-4 py-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors font-medium border border-red-200 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isProcessing[selectedRequest.id]
                          ? "Memproses..."
                          : "Tolak Permintaan"}
                      </button>
                      <button
                        onClick={() => handleApprove(selectedRequest.id)}
                        onKeyDown={(e) =>
                          handleKeyDown(e, handleApprove, selectedRequest.id)
                        }
                        disabled={isProcessing[selectedRequest.id]}
                        className="cursor-pointer flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                        {isProcessing[selectedRequest.id]
                          ? "Memproses..."
                          : "Setujui"}
                      </button>
                    </div>
                  )}
                  {selectedRequest.status === "approved" && (
                    <div className="space-y-2">
                      <a
                        href={`https://wa.me/${formatPhoneNumber(
                          selectedRequest.requesterPhone
                        )}?text=${encodeURIComponent(
                          `Halo! Terkait permintaan "${selectedRequest.title}"`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cursor-pointer block w-full px-4 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium text-center">
                        Hubungi via WhatsApp
                      </a>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleComplete(selectedRequest.id)}
                          onKeyDown={(e) =>
                            handleKeyDown(e, handleComplete, selectedRequest.id)
                          }
                          disabled={isProcessing[selectedRequest.id]}
                          className="cursor-pointer flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                          {isProcessing[selectedRequest.id] ? (
                            "Memproses..."
                          ) : (
                            <>
                              <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2.5}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                              Selesai Didonasikan
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleCancel(selectedRequest.id)}
                          onKeyDown={(e) =>
                            handleKeyDown(e, handleCancel, selectedRequest.id)
                          }
                          disabled={isProcessing[selectedRequest.id]}
                          className="cursor-pointer flex-1 px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                          {isProcessing[selectedRequest.id] ? (
                            "Memproses..."
                          ) : (
                            <>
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
                              Batalkan
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                  {selectedRequest.status === "completed" && (
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-blue-700 text-sm font-medium flex items-center gap-2">
                        <svg
                          className="w-5 h-5"
                          fill="currentColor"
                          viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Donasi telah berhasil diselesaikan
                      </p>
                    </div>
                  )}
                  {selectedRequest.status === "rejected" && (
                    <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                      <p className="text-red-700 text-sm font-medium">
                        Permintaan telah ditolak.
                      </p>
                    </div>
                  )}
                  {selectedRequest.status === "cancelled" && (
                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-gray-700 text-sm font-medium">
                        Permintaan telah dibatalkan.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="text-center">
              <div
                className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center ${
                  getConfirmMessage().color === "green"
                    ? "bg-green-100"
                    : getConfirmMessage().color === "blue"
                    ? "bg-blue-100"
                    : "bg-red-100"
                }`}>
                <svg
                  className={`w-8 h-8 ${
                    getConfirmMessage().color === "green"
                      ? "text-green-600"
                      : getConfirmMessage().color === "blue"
                      ? "text-blue-600"
                      : "text-red-600"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {getConfirmMessage().title}
              </h3>
              <p className="text-gray-600 mb-6">
                {getConfirmMessage().message}
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={closeConfirmModal}
                  className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium cursor-pointer">
                  Batal
                </button>
                <button
                  onClick={handleConfirm}
                  className={`flex-1 px-4 py-3 text-white rounded-lg transition-colors font-medium cursor-pointer ${
                    getConfirmMessage().color === "green"
                      ? "bg-green-600 hover:bg-green-700"
                      : getConfirmMessage().color === "blue"
                      ? "bg-blue-600 hover:bg-blue-700"
                      : "bg-red-600 hover:bg-red-700"
                  }`}>
                  Ya, Lanjutkan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes slideOutRight {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(100%);
            opacity: 0;
          }
        }
      `}</style>
    </ProfileLayout>
  );
}

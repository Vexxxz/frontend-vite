import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProfileLayout from "../components/ProfileLayouts";
import PINDisplayModal from "../components/PINDisplayModal";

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
  const cleaned = phone.replace(/[^0-9]/g, "");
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
  const [imgErrors, setImgErrors] = useState({});
  const [confirmModal, setConfirmModal] = useState({
    show: false,
    type: "",
    requestId: null,
  });
  const [pinModal, setPinModal] = useState({
    isOpen: false,
    pin: "",
  });
  const [pinLoading, setPinLoading] = useState(false);

  const getToken = useCallback(
    () => localStorage.getItem("token") || sessionStorage.getItem("token"),
    [],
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
        setImgErrors({});
      } else {
        throw new Error(
          data.error || data.message || "Gagal memuat permintaan",
        );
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
          req.title?.toLowerCase().includes(term),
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
    toast.className = `fixed top-4 right-4 left-4 sm:left-auto px-5 py-3.5 rounded-xl font-bold z-50 transition-all duration-300 text-sm shadow-xl text-center sm:text-left ${TOAST_COLORS[type]}`;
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

  const executeRequestAction = async (
    requestId,
    actionEndpoint,
    method,
    successMsg,
    successColor,
    errorMsg,
  ) => {
    if (isProcessing[requestId]) return;
    try {
      setIsProcessing((prev) => ({ ...prev, [requestId]: true }));
      const token = getToken();
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      const response = await fetch(
        `/api/requests/${requestId}/${actionEndpoint}`,
        {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          signal: controller.signal,
        },
      );
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || errData.message || errorMsg);
      }

      await fetchRequests();
      setShowModal(false);
      showToast(successMsg, successColor);
    } catch (err) {
      if (err.name !== "AbortError")
        showToast(err.message || errorMsg, "error");
    } finally {
      setIsProcessing((prev) => ({ ...prev, [requestId]: false }));
    }
  };

  const handleConfirm = async () => {
    const { type, requestId } = confirmModal;
    closeConfirmModal();

    if (type === "approve") {
      await executeRequestAction(
        requestId,
        "approve",
        "PATCH",
        "Permintaan berhasil disetujui!",
        "success",
        "Gagal menyetujui permintaan",
      );
    } else if (type === "reject") {
      await executeRequestAction(
        requestId,
        "reject",
        "PATCH",
        "Permintaan telah ditolak",
        "info",
        "Gagal menolak permintaan",
      );
    } else if (type === "complete") {
      await executeRequestAction(
        requestId,
        "complete",
        "PUT",
        "Donasi berhasil diselesaikan!",
        "success",
        "Gagal menyelesaikan donasi",
      );
    } else if (type === "cancel") {
      await executeRequestAction(
        requestId,
        "cancel",
        "PUT",
        "Permintaan berhasil dibatalkan",
        "info",
        "Gagal membatalkan permintaan",
      );
    }
  };

  const handleGeneratePin = async (itemId) => {
    if (pinLoading) return;
    setPinLoading(true);
    try {
      const token = getToken();
      const response = await fetch(`/api/items/${itemId}/generate-pin`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || data.message || "Gagal membuat PIN");
      setPinModal({ isOpen: true, pin: data.data?.pin || data.pin });
    } catch (err) {
      showToast(err.message || "Gagal membuat PIN konfirmasi.", "error");
    } finally {
      setPinLoading(false);
    }
  };

  const handleApprove = (requestId) => showConfirmModal("approve", requestId);
  const handleReject = (requestId) => showConfirmModal("reject", requestId);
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
        className={`inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full ${config.class}`}>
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
        <div className="flex items-start justify-center pt-6 px-4">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 max-w-md w-full shadow-sm">
            <div className="flex items-center mb-3">
              <svg
                className="w-5 h-5 text-red-600 mr-2.5 shrink-0"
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
              <h3 className="text-base font-bold text-red-900">
                Terjadi Kesalahan
              </h3>
            </div>
            <p className="text-red-700 text-sm mb-4 leading-relaxed">{error}</p>
            <button
              onClick={fetchRequests}
              className="w-full cursor-pointer bg-red-600 text-white py-3 px-4 rounded-xl hover:bg-red-700 active:scale-95 transition font-bold text-sm shadow-sm">
              Coba Lagi
            </button>
          </div>
        </div>
      </ProfileLayout>
    );
  }

  return (
    <ProfileLayout title="Permintaan Masuk">
      <div className="space-y-5 px-1 sm:px-4 w-full min-w-0">
        <div className="flex flex-col-reverse sm:flex-row justify-between items-stretch sm:items-center gap-4 w-full">
          <div className="min-w-0">
            <p className="text-xs md:text-sm text-gray-500 font-medium leading-relaxed">
              Kelola permintaan barang yang masuk dari para peminta
            </p>
            {filteredRequests.length > 0 && (
              <div className="flex gap-4 mt-1.5 text-xs font-bold text-slate-400">
                <span>Total permintaan: {filteredRequests.length}</span>
              </div>
            )}
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="group relative cursor-pointer py-3.5 sm:py-2.5 px-5 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-xl shadow-md active:scale-95 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none overflow-hidden flex items-center justify-center gap-2">
            <svg
              className={`w-4 h-4 shrink-0 transition-transform duration-500 ${
                refreshing ? "animate-spin" : "group-hover:rotate-180"
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span className="text-xs md:text-sm">
              {refreshing ? "Memuat..." : "Refresh"}
            </span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <div className="flex-1 min-w-0">
            <div className="relative">
              <svg
                className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Cari nama peminta atau barang..."
                className="w-full pl-10 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-green-500 text-sm font-semibold transition-all"
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(sanitizeString(e.target.value, 100))
                }
                maxLength="100"
              />
            </div>
          </div>
          <div className="sm:w-56 relative">
            <button
              onClick={toggleDropdown}
              className={`cursor-pointer w-full px-4 py-3 border-2 border-slate-200 bg-white rounded-xl flex items-center justify-between text-sm font-bold text-slate-700 transition-all ${
                showDropdown ? "border-green-500 ring-4 ring-green-100" : ""
              }`}>
              <span>
                {filterStatus === "all"
                  ? "Semua Status"
                  : STATUS_CONFIG[filterStatus]?.label}
              </span>
              <svg
                className={`w-4 h-4 transform transition-transform duration-200 text-slate-400 shrink-0 ${
                  showDropdown ? "rotate-180 text-green-500" : ""
                }`}
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m19 9-7 7-7-7"
                />
              </svg>
            </button>
            {showDropdown && (
              <ul className="absolute z-30 mt-2 w-full bg-white border border-slate-100 rounded-xl shadow-xl overflow-hidden animate-in slide-in-from-top-2 duration-200">
                <li>
                  <button
                    onClick={() => {
                      setFilterStatus("all");
                      setShowDropdown(false);
                    }}
                    className="cursor-pointer w-full px-4 py-3 text-xs md:text-sm text-left font-bold text-slate-600 hover:bg-slate-50 hover:text-green-600 transition border-b border-slate-100">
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
                      className="cursor-pointer w-full px-4 py-3 text-xs md:text-sm text-left font-bold text-slate-600 hover:bg-slate-50 hover:text-green-600 transition border-b border-slate-100 last:border-b-0">
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3.5 w-full">
            {[...Array(3)].map((_, i) => (
              <div
                key={`skeleton-${i}`}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm animate-pulse w-full">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 bg-slate-200 rounded-full shrink-0"></div>
                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-3 bg-slate-200 rounded w-2/3"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/4"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-10 px-4 w-full">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
              <svg
                className="w-10 h-10 text-slate-400 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-2.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 009.586 13H7"
                />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-1">
              Belum ada permintaan masuk
            </h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto mb-5 leading-relaxed">
              Tetap semangat berbagi! Permintaan yang diajukan pengguna akan
              terdata di sini.
            </p>
            <Link
              to="/browse"
              className="cursor-pointer inline-flex items-center px-5 py-3 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 active:scale-95 transition">
              Lihat Barang Donasi
            </Link>
          </div>
        ) : (
          <div className="space-y-4 w-full">
            {filteredRequests.map((request) => (
              <div
                key={request.id}
                className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200/60 transition-all duration-200 w-full min-w-0">
                <div className="flex flex-col min-w-0 w-full gap-3.5">
                  <div className="flex items-start justify-between gap-3.5 w-full">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 bg-slate-50 border border-slate-100 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {!imgErrors[request.id] && request.requesterAvatar ? (
                          <img
                            key={`img-${request.id}`}
                            src={
                              request.requesterAvatar.startsWith("http")
                                ? request.requesterAvatar
                                : `${API_BASE_URL}/uploads/avatars/${request.requesterAvatar}`
                            }
                            alt={request.requesterName}
                            className="w-full h-full object-cover"
                            onError={() =>
                              setImgErrors((prev) => ({
                                ...prev,
                                [request.id]: true,
                              }))
                            }
                          />
                        ) : (
                          <svg
                            className="w-6 h-6 text-slate-400"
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
                      <div className="min-w-0">
                        <button
                          onClick={() =>
                            navigate(`/user/${request.requester_id}`)
                          }
                          className="text-sm font-bold text-slate-900 hover:text-green-600 transition truncate block text-left max-w-full">
                          {request.requesterName || "Pengguna"}
                        </button>
                        <p className="text-[11px] font-bold text-slate-400 mt-0.5">
                          {formatTime(request.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0">
                      {getStatusBadge(request.status)}
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 min-w-0 w-full">
                    <p className="text-xs text-slate-500 font-medium">
                      Meminta Barang:
                    </p>
                    <p className="text-sm font-bold text-slate-800 truncate mt-0.5">
                      {request.title}
                    </p>
                    {request.reason && (
                      <p className="text-xs text-slate-600 font-medium line-clamp-2 mt-2 pt-2 border-t border-slate-200/60 leading-relaxed">
                        <span className="font-bold text-green-600">
                          Pesan:{" "}
                        </span>
                        {request.reason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-1.5 w-full">
                    <div className="flex items-center justify-start">
                      <Link
                        to={`/item/${request.item_id}`}
                        className="cursor-pointer text-xs font-bold text-green-600 hover:text-green-700 flex items-center gap-1">
                        Lihat Informasi Barang →
                      </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => openModal(request)}
                        onKeyDown={(e) => handleKeyDown(e, openModal, request)}
                        className="cursor-pointer flex-1 sm:flex-initial px-3.5 py-2.5 sm:py-2 bg-white text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition border border-slate-200 active:scale-95 text-center">
                        Detail
                      </button>

                      {request.status === "pending" && (
                        <div className="flex items-center gap-2 flex-1 sm:flex-none w-full sm:w-auto">
                          <button
                            onClick={() => handleReject(request.id)}
                            onKeyDown={(e) =>
                              handleKeyDown(e, handleReject, request.id)
                            }
                            disabled={isProcessing[request.id]}
                            className="cursor-pointer flex-1 sm:flex-initial px-4 py-2.5 sm:py-2 bg-red-50 text-red-600 text-xs font-bold rounded-xl hover:bg-red-100 border border-red-100 transition disabled:opacity-50 active:scale-95">
                            {isProcessing[request.id] ? "..." : "Tolak"}
                          </button>
                          <button
                            onClick={() => handleApprove(request.id)}
                            onKeyDown={(e) =>
                              handleKeyDown(e, handleApprove, request.id)
                            }
                            disabled={isProcessing[request.id]}
                            className="cursor-pointer flex-1 sm:flex-initial px-4 py-2.5 sm:py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs font-bold rounded-xl hover:from-green-700 hover:to-emerald-700 transition disabled:opacity-50 active:scale-95 shadow-sm">
                            {isProcessing[request.id] ? "..." : "Setujui"}
                          </button>
                        </div>
                      )}

                      {request.status === "approved" && (
                        <div className="flex items-center gap-2 flex-1 sm:flex-none w-full sm:w-auto flex-wrap">
                          <button
                            onClick={() => handleGeneratePin(request.item_id)}
                            disabled={pinLoading}
                            className="cursor-pointer flex-1 sm:flex-initial px-4 py-2.5 sm:py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition active:scale-95 text-center shadow-sm flex items-center justify-center gap-1">
                            Serahkan (PIN)
                          </button>
                          <a
                            href={`https://wa.me/${formatPhoneNumber(
                              request.requesterPhone,
                            )}?text=${encodeURIComponent(
                              `Halo! Terkait permintaan "${request.title}"`,
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cursor-pointer flex-1 sm:flex-initial px-4 py-2.5 sm:py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl hover:bg-emerald-600 transition active:scale-95 text-center shadow-sm">
                            WhatsApp
                          </a>

                          <button
                            onClick={() => handleCancel(request.id)}
                            onKeyDown={(e) =>
                              handleKeyDown(e, handleCancel, request.id)
                            }
                            disabled={isProcessing[request.id]}
                            className="cursor-pointer flex-1 sm:flex-initial px-3 py-2.5 sm:py-2 bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-100 text-xs font-bold rounded-xl transition disabled:opacity-50 active:scale-95">
                            Batal
                          </button>
                        </div>
                      )}

                      {request.status === "completed" && (
                        <div className="flex items-center gap-2 flex-1 sm:flex-none w-full sm:w-auto">
                          {!request.has_rating && (
                            <button
                              onClick={() => navigate(`/rate/${request.id}`)}
                              className="cursor-pointer flex-1 sm:flex-initial px-3.5 py-2.5 sm:py-2 bg-yellow-50 hover:bg-yellow-100 border border-yellow-200 text-yellow-700 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1 active:scale-95">
                              Rating
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showModal && selectedRequest && (
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 z-50 animate-in fade-in duration-200"
            onClick={(e) => e.target === e.currentTarget && closeModal()}>
            <div className="bg-white rounded-t-3xl sm:rounded-2xl max-w-xl w-full max-h-[85vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl animate-in slide-in-from-bottom-8 sm:zoom-in-95 duration-300 flex flex-col">
              <div className="p-5 overflow-y-auto space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h2 className="text-base font-black text-slate-900">
                    Detail Permintaan Masuk
                  </h2>
                  <button
                    onClick={closeModal}
                    onKeyDown={(e) => handleKeyDown(e, closeModal)}
                    className="cursor-pointer text-slate-400 hover:text-slate-600 p-1 rounded-lg transition">
                    <svg
                      className="w-5 h-5 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <div className="flex items-center gap-3.5 bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <div className="w-14 h-14 bg-white border border-slate-200 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center shadow-sm">
                    {!imgErrors[`modal-${selectedRequest.id}`] &&
                    selectedRequest.requesterAvatar ? (
                      <img
                        key={`modal-img-${selectedRequest.id}`}
                        src={selectedRequest.requesterAvatar}
                        alt={selectedRequest.requesterName}
                        className="w-full h-full object-cover"
                        onError={() =>
                          setImgErrors((prev) => ({
                            ...prev,
                            [`modal-${selectedRequest.id}`]: true,
                          }))
                        }
                      />
                    ) : (
                      <svg
                        className="w-7 h-7 text-slate-400"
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
                  <div className="min-w-0">
                    <button
                      onClick={() => {
                        closeModal();
                        navigate(`/user/${selectedRequest.requester_id}`);
                      }}
                      className="text-base font-bold text-slate-900 hover:text-green-600 transition block text-left">
                      {selectedRequest.requesterName || "Pengguna"}
                    </button>
                    <p className="text-xs text-slate-400 font-semibold mt-0.5">
                      Peminta Donasi
                    </p>
                    {selectedRequest.requesterPhone && (
                      <p className="text-xs font-bold text-slate-500 mt-1 bg-slate-200/60 px-2 py-0.5 rounded-md inline-block">
                        {selectedRequest.requesterPhone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3.5 border-t border-b border-slate-100 py-4 font-semibold text-xs md:text-sm text-slate-700">
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-slate-400 shrink-0">Barang</span>
                    <span className="text-right text-slate-900 font-bold break-all">
                      {selectedRequest.title}
                    </span>
                  </div>
                  <div className="flex justify-between items-center gap-4">
                    <span className="text-slate-400 shrink-0">Status</span>
                    <span>{getStatusBadge(selectedRequest.status)}</span>
                  </div>
                  <div className="flex justify-between items-center gap-4">
                    <span className="text-slate-400 shrink-0">Diajukan</span>
                    <span className="text-slate-900">
                      {formatTime(selectedRequest.createdAt)}
                    </span>
                  </div>
                </div>

                {selectedRequest.reason && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Pesan Pengajuan
                    </h4>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60">
                      <p className="text-xs md:text-sm font-semibold text-slate-700 leading-relaxed break-words">
                        {selectedRequest.reason}
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex flex-col gap-2 w-full">
                  {selectedRequest.status === "pending" && (
                    <div className="flex gap-2.5 w-full">
                      <button
                        onClick={() => handleReject(selectedRequest.id)}
                        onKeyDown={(e) =>
                          handleKeyDown(e, handleReject, selectedRequest.id)
                        }
                        disabled={isProcessing[selectedRequest.id]}
                        className="cursor-pointer flex-1 px-4 py-3.5 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100 hover:bg-red-100 transition active:scale-95 text-center">
                        Tolak
                      </button>
                      <button
                        onClick={() => handleApprove(selectedRequest.id)}
                        onKeyDown={(e) =>
                          handleKeyDown(e, handleApprove, selectedRequest.id)
                        }
                        disabled={isProcessing[selectedRequest.id]}
                        className="cursor-pointer flex-1 px-4 py-3.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs font-bold rounded-xl hover:from-green-700 hover:to-emerald-700 transition active:scale-95 text-center shadow-md">
                        Setujui
                      </button>
                    </div>
                  )}

                  {selectedRequest.status === "approved" && (
                    <div className="flex flex-col gap-2 w-full">
                      <button
                        onClick={() =>
                          handleGeneratePin(selectedRequest.item_id)
                        }
                        disabled={pinLoading}
                        className="cursor-pointer block w-full px-4 py-3.5 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition active:scale-95 text-center shadow-sm flex justify-center items-center gap-2">
                        Serahkan Barang (PIN)
                      </button>
                      <a
                        href={`https://wa.me/${formatPhoneNumber(
                          selectedRequest.requesterPhone,
                        )}?text=${encodeURIComponent(
                          `Halo! Terkait permintaan "${selectedRequest.title}"`,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cursor-pointer block w-full px-4 py-3.5 bg-emerald-500 text-white text-xs font-bold rounded-xl hover:bg-emerald-600 transition active:scale-95 text-center shadow-sm">
                        Hubungi via WhatsApp
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {confirmModal.show && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-5 md:p-6 shadow-2xl max-w-sm w-full border border-slate-100 animate-in zoom-in-95 duration-200">
              <div className="text-center">
                <div
                  className={`w-14 h-14 rounded-full mx-auto mb-3.5 flex items-center justify-center ${
                    getConfirmMessage().color === "green"
                      ? "bg-green-100"
                      : getConfirmMessage().color === "blue"
                        ? "bg-blue-100"
                        : "bg-red-100"
                  }`}>
                  <svg
                    className={`w-7 h-7 ${
                      getConfirmMessage().color === "green"
                        ? "text-green-600"
                        : getConfirmMessage().color === "blue"
                          ? "text-blue-600"
                          : "text-red-600"
                    }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-base md:text-lg font-black text-slate-900 mb-1.5">
                  {getConfirmMessage().title}
                </h3>
                <p className="text-xs md:text-sm font-semibold text-slate-500 mb-5 leading-relaxed">
                  {getConfirmMessage().message}
                </p>
                <div className="flex gap-2.5">
                  <button
                    onClick={closeConfirmModal}
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 text-slate-500 rounded-xl text-xs font-bold hover:bg-slate-100 active:scale-95 transition cursor-pointer">
                    Batal
                  </button>
                  <button
                    onClick={handleConfirm}
                    className={`flex-1 px-4 py-3 text-white rounded-xl text-xs font-bold transition active:scale-95 shadow-sm cursor-pointer ${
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

        <PINDisplayModal
          isOpen={pinModal.isOpen}
          onClose={() => {
            setPinModal({ isOpen: false, pin: "" });
            fetchRequests();
          }}
          pin={pinModal.pin}
        />

        <style>{`
          @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
          @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
          }
        `}</style>
      </div>
    </ProfileLayout>
  );
}

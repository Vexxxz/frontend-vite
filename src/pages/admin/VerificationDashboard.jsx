import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";
import axios from "axios";

const VERIFICATION_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  SUSPENDED: "suspended",
};

const API = {
  GET: "/api/admin/verifications",
  UPDATE: (id) => `/api/admin/verifications/${encodeURIComponent(id)}`,
};

const getHeaders = () => {
  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token");
  if (!token) throw new Error("Token tidak ditemukan");
  return { Authorization: `Bearer ${token}` };
};

const ktpService = {
  async fetch(status) {
    const params = status === "all" ? { type: "ktp" } : { status, type: "ktp" };
    const res = await axios.get(API.GET, {
      params,
      headers: getHeaders(),
      timeout: 10000,
    });
    return res.data?.verifications || [];
  },
  async update(id, action) {
    if (!["approve", "reject", "unverify", "unban", "ban"].includes(action)) {
      throw new Error("Tindakan tidak valid");
    }
    await axios.put(
      API.UPDATE(id),
      { action, type: "ktp" },
      { headers: getHeaders(), timeout: 10000 },
    );
  },
};

const useKtpVerifications = () => {
  const [verifications, setVerifications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchData = useCallback(
    async (showLoading = true) => {
      try {
        if (showLoading) setLoading(true);
        setError(null);
        const data = await ktpService.fetch(filter);
        setVerifications(data);
      } catch (e) {
        setError(e.message);
        setVerifications([]);
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [filter],
  );

  const updateStatus = useCallback(
    async (id, action) => {
      try {
        setUpdating(true);
        setError(null);
        await ktpService.update(id, action);
        await new Promise((r) => setTimeout(r, 800));
        await fetchData(false);
      } catch (e) {
        setError(`Gagal melakukan tindakan ${action}: ${e.message}`);
      } finally {
        setUpdating(false);
      }
    },
    [fetchData],
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    verifications,
    filter,
    setFilter,
    error,
    setError,
    loading,
    updating,
    updateStatus,
  };
};

const StatusBadge = ({ status }) => {
  const config = {
    [VERIFICATION_STATUS.PENDING]:
      "bg-amber-50 text-amber-700 border-amber-200",
    [VERIFICATION_STATUS.APPROVED]:
      "bg-emerald-50 text-emerald-700 border-emerald-200",
    [VERIFICATION_STATUS.REJECTED]: "bg-rose-50 text-rose-700 border-rose-200",
    [VERIFICATION_STATUS.SUSPENDED]:
      "bg-slate-100 text-slate-700 border-slate-300",
  };

  const text = {
    [VERIFICATION_STATUS.PENDING]: "Menunggu",
    [VERIFICATION_STATUS.APPROVED]: "Disetujui",
    [VERIFICATION_STATUS.REJECTED]: "Ditolak",
    [VERIFICATION_STATUS.SUSPENDED]: "Banned",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] md:text-xs font-semibold border whitespace-nowrap ${
        config[status] || "bg-gray-50 text-gray-700 border-gray-200"
      }`}>
      <span
        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
          status === VERIFICATION_STATUS.APPROVED
            ? "bg-emerald-500"
            : status === VERIFICATION_STATUS.PENDING
              ? "bg-amber-500"
              : status === VERIFICATION_STATUS.REJECTED
                ? "bg-rose-500"
                : "bg-slate-500"
        }`}
      />
      {text[status] || status}
    </span>
  );
};

const StatCard = React.memo(
  ({ label, value, bg, border, text, valText, svgIcon }) => (
    <div
      className={`${bg} ${border} border rounded-2xl p-4 md:p-5 flex items-center justify-between transition-all duration-300 hover:shadow-md`}>
      <div>
        <p
          className={`${text} text-xs md:text-sm font-medium tracking-wide mb-1`}>
          {label}
        </p>
        <p
          className={`${valText} text-2xl md:text-3xl font-bold tracking-tight`}>
          {value}
        </p>
      </div>
      <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-white flex items-center justify-center shadow-sm text-slate-500 shrink-0">
        {svgIcon}
      </div>
    </div>
  ),
);

const Stats = React.memo(({ verifications }) => {
  const stats = useMemo(
    () => ({
      total: verifications.length,
      pending: verifications.filter(
        (v) => v.status === VERIFICATION_STATUS.PENDING,
      ).length,
      approved: verifications.filter(
        (v) => v.status === VERIFICATION_STATUS.APPROVED,
      ).length,
      suspended: verifications.filter(
        (v) => v.status === VERIFICATION_STATUS.SUSPENDED,
      ).length,
    }),
    [verifications],
  );

  const data = [
    {
      label: "Total Verifikasi",
      value: stats.total,
      bg: "bg-slate-50",
      border: "border-slate-200/60",
      text: "text-slate-600",
      valText: "text-slate-900",
      svgIcon: (
        <svg
          className="w-5 h-5 md:w-6 md:h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      ),
    },
    {
      label: "Butuh Review",
      value: stats.pending,
      bg: "bg-amber-50/60",
      border: "border-amber-200/60",
      text: "text-amber-700",
      valText: "text-amber-900",
      svgIcon: (
        <svg
          className="w-5 h-5 md:w-6 md:h-6 text-amber-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      label: "User Aktif",
      value: stats.approved,
      bg: "bg-emerald-50/60",
      border: "border-emerald-200/60",
      text: "text-emerald-700",
      valText: "text-emerald-900",
      svgIcon: (
        <svg
          className="w-5 h-5 md:w-6 md:h-6 text-emerald-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      label: "Akun Banned",
      value: stats.suspended,
      bg: "bg-slate-100",
      border: "border-slate-300/60",
      text: "text-slate-700",
      valText: "text-slate-900",
      svgIcon: (
        <svg
          className="w-5 h-5 md:w-6 md:h-6 text-slate-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-8">
      {data.map((item, idx) => (
        <StatCard key={idx} {...item} />
      ))}
    </div>
  );
});

const ActionButton = React.memo(
  ({ onClick, disabled, loading, label, className }) => (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center px-3 md:px-3.5 py-2.5 md:py-2 rounded-xl text-xs md:text-sm font-bold transition-all duration-200 active:scale-95 cursor-pointer w-full ${className} ${
        disabled || loading ? "opacity-40 cursor-not-allowed" : ""
      }`}>
      {loading ? (
        <>
          <svg
            className="animate-spin mr-1.5 h-3 w-3 md:h-4 md:w-4 text-current"
            fill="none"
            viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          Proses
        </>
      ) : (
        label
      )}
    </button>
  ),
);

const ErrorMsg = ({ message, onClose }) => {
  if (!message) return null;
  return (
    <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-3 md:p-4 mb-6 flex items-center justify-between shadow-sm">
      <div className="flex items-center space-x-2">
        <svg
          className="w-5 h-5 text-rose-500 shrink-0"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.351 16.5c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
        <p className="text-xs md:text-sm font-medium">{message}</p>
      </div>
      <button
        onClick={onClose}
        className="w-8 h-8 rounded-xl flex items-center justify-center text-rose-500 hover:bg-rose-100 transition cursor-pointer text-lg shrink-0">
        ×
      </button>
    </div>
  );
};

const ConfirmationModal = React.memo(
  ({ isOpen, onConfirm, onCancel, title, desc, actionColor }) => {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm cursor-pointer"
          onClick={onCancel}
        />
        <div className="relative w-full max-w-sm md:max-w-md rounded-3xl bg-white shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="p-5 md:p-6">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center mb-4">
              <svg
                className="w-5 h-5 md:w-6 md:h-6 text-amber-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.351 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h4 className="text-base md:text-lg font-bold text-slate-900 mb-2">
              {title}
            </h4>
            <p className="text-xs md:text-sm text-slate-600 leading-relaxed">
              {desc}
            </p>
          </div>
          <div className="px-5 md:px-6 pb-5 md:pb-6 flex justify-end gap-2">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs md:text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer">
              Batal
            </button>
            <button
              onClick={onConfirm}
              className={`px-4 py-2 rounded-xl text-xs md:text-sm font-semibold text-white transition cursor-pointer ${actionColor}`}>
              Konfirmasi
            </button>
          </div>
        </div>
      </div>
    );
  },
);

const ZoomImageModal = React.memo(({ src, onClose }) => {
  const [modalZoomLevel, setModalZoomLevel] = useState(1);
  const [modalTransformOrigin, setModalTransformOrigin] =
    useState("center center");
  const modalImageRef = useRef(null);

  const handleModalImageClick = (e) => {
    e.stopPropagation();
    if (modalZoomLevel === 1) {
      if (modalImageRef.current) {
        const rect = modalImageRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setModalTransformOrigin(`${x}% ${y}%`);
        setModalZoomLevel(2.5);
      }
    } else {
      setModalZoomLevel(1);
      setModalTransformOrigin("center center");
    }
  };

  const handleModalMouseMove = (e) => {
    if (modalZoomLevel > 1 && modalImageRef.current) {
      const rect = modalImageRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      const constrainedX = Math.max(0, Math.min(100, x));
      const constrainedY = Math.max(0, Math.min(100, y));
      setModalTransformOrigin(`${constrainedX}% ${constrainedY}%`);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-100 p-4"
      onClick={onClose}>
      <div className="relative w-full max-w-4xl h-full flex flex-col justify-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 md:-top-4 md:-right-12 text-white/80 hover:text-white bg-black/50 hover:bg-black p-2 rounded-full z-10 cursor-pointer transition-colors">
          <svg
            className="w-6 h-6 md:w-8 md:h-8"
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

        <div className="relative overflow-hidden rounded-xl bg-transparent flex items-center justify-center w-full h-[85vh] md:h-full md:max-h-[90vh]">
          <img
            ref={modalImageRef}
            src={src}
            alt="Zoomed File"
            className="max-w-full max-h-full object-contain transition-transform duration-300 ease-out"
            style={{
              cursor: modalZoomLevel === 1 ? "zoom-in" : "zoom-out",
              transform: `scale(${modalZoomLevel})`,
              transformOrigin: modalTransformOrigin,
            }}
            onClick={handleModalImageClick}
            onMouseMove={handleModalMouseMove}
            draggable={false}
          />
        </div>

        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-white text-center pointer-events-none">
          <p className="text-[10px] md:text-xs opacity-80 mt-2 bg-black/70 backdrop-blur-sm px-4 py-2 rounded-full whitespace-nowrap">
            Klik untuk zoom • Geser untuk navigasi
          </p>
        </div>
      </div>
    </div>
  );
});

const KtpModal = React.memo(({ isOpen, ktp, onClose }) => {
  const [zoomedImg, setZoomedImg] = useState(null);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-end md:items-center justify-center z-50 md:p-4 cursor-pointer"
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white w-full md:max-w-3xl h-[85vh] md:h-auto md:max-h-[90vh] rounded-t-3xl md:rounded-3xl overflow-hidden shadow-2xl flex flex-col border-t md:border border-slate-100 animate-in slide-in-from-bottom-10 md:slide-in-from-bottom-0 md:zoom-in-95 duration-200 cursor-default relative">
        <div className="w-12 h-1.5 bg-slate-200 rounded-full mx-auto mt-3 mb-1 md:hidden"></div>

        <div className="px-5 md:px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-base md:text-lg font-bold text-slate-900">
              Berkas Verifikasi
            </h3>
            <p className="text-[10px] md:text-xs text-slate-500">
              ID Pengajuan: {ktp.id}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 md:w-9 md:h-9 rounded-xl flex items-center justify-center bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 transition shadow-sm cursor-pointer text-lg md:text-xl shrink-0">
            ×
          </button>
        </div>

        <div className="p-4 md:p-6 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="block text-xs md:text-sm font-bold text-slate-700">
                Foto KTP
              </span>
              <div
                className="aspect-16/10 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 flex items-center justify-center relative group cursor-zoom-in"
                onClick={() =>
                  ktp.data?.ktpImage && setZoomedImg(ktp.data.ktpImage)
                }>
                {ktp.data?.ktpImage ? (
                  <>
                    <img
                      src={ktp.data.ktpImage}
                      alt="KTP"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <svg
                        className="w-8 h-8 text-white drop-shadow-md"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                        />
                      </svg>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4 flex flex-col items-center">
                    <svg
                      className="w-6 h-6 md:w-8 md:h-8 text-slate-400 mb-2"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5l-2-3H10l-2 3z"
                      />
                    </svg>
                    <p className="text-xs md:text-sm font-medium text-slate-500">
                      Gambar KTP tidak dimuat
                    </p>
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <StatusBadge status={ktp.status} />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs md:text-sm font-bold text-slate-700">
                Foto Selfie + KTP
              </span>
              <div
                className="aspect-16/10 bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 flex items-center justify-center relative group cursor-zoom-in"
                onClick={() =>
                  ktp.data?.selfieImage && setZoomedImg(ktp.data.selfieImage)
                }>
                {ktp.data?.selfieImage ? (
                  <>
                    <img
                      src={ktp.data.selfieImage}
                      alt="Selfie KTP"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <svg
                        className="w-8 h-8 text-white drop-shadow-md"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                        />
                      </svg>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4 flex flex-col items-center">
                    <svg
                      className="w-6 h-6 md:w-8 md:h-8 text-slate-400 mb-2"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    <p className="text-xs md:text-sm font-medium text-slate-500">
                      Gambar Selfie tidak dimuat
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 md:p-5 border border-slate-200/60 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-[10px] md:text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                Nama Lengkap
              </span>
              <span className="text-xs md:text-sm font-bold text-slate-800">
                {ktp?.user?.fullname || "-"}
              </span>
            </div>
            <div>
              <span className="block text-[10px] md:text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                Alamat Email
              </span>
              <span className="text-xs md:text-sm font-medium text-slate-800 break-all">
                {ktp?.user?.email || "-"}
              </span>
            </div>
            <div>
              <span className="block text-[10px] md:text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                Nomor Telepon
              </span>
              <span className="text-xs md:text-sm font-medium text-slate-800">
                {ktp?.user?.phone || "-"}
              </span>
            </div>
            <div>
              <span className="block text-[10px] md:text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                Tanggal Masuk
              </span>
              <span className="text-xs md:text-sm font-medium text-slate-800">
                {ktp.created_at
                  ? new Date(ktp.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "-"}
              </span>
            </div>
          </div>
        </div>

        <div className="px-4 md:px-6 py-4 border-t border-slate-100 bg-white md:bg-slate-50/50 flex flex-wrap justify-end relative">
          <button
            onClick={onClose}
            className="w-full md:w-auto px-4 py-2.5 md:py-2 border border-slate-200 rounded-xl text-xs md:text-sm font-bold text-slate-600 hover:bg-slate-100 transition active:scale-95 cursor-pointer">
            Tutup Detail
          </button>
        </div>
      </div>

      {zoomedImg && (
        <ZoomImageModal src={zoomedImg} onClose={() => setZoomedImg(null)} />
      )}
    </div>
  );
});

export default function Dashboard() {
  const {
    verifications,
    filter,
    setFilter,
    error,
    setError,
    loading,
    updating,
    updateStatus,
  } = useKtpVerifications();
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [confirm, setConfirm] = useState({
    open: false,
    id: null,
    action: null,
    title: "",
    desc: "",
    actionColor: "bg-slate-900 hover:bg-slate-800",
  });

  const options = [
    {
      value: "all",
      label: "Semua",
      active: "bg-slate-900 text-white shadow-sm",
      inactive:
        "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50",
    },
    {
      value: VERIFICATION_STATUS.PENDING,
      label: "Butuh Review",
      active: "bg-amber-500 text-white shadow-sm shadow-amber-500/10",
      inactive:
        "bg-white text-amber-600 border border-amber-200 hover:bg-amber-50/50",
    },
    {
      value: VERIFICATION_STATUS.APPROVED,
      label: "Disetujui",
      active: "bg-emerald-600 text-white shadow-sm shadow-emerald-600/10",
      inactive:
        "bg-white text-emerald-600 border border-emerald-200 hover:bg-emerald-50/50",
    },
    {
      value: VERIFICATION_STATUS.REJECTED,
      label: "Ditolak",
      active: "bg-rose-600 text-white shadow-sm shadow-rose-600/10",
      inactive:
        "bg-white text-rose-600 border border-rose-200 hover:bg-rose-50/50",
    },
    {
      value: VERIFICATION_STATUS.SUSPENDED,
      label: "Banned",
      active: "bg-slate-600 text-white shadow-sm",
      inactive:
        "bg-white text-slate-500 border border-slate-200 hover:bg-slate-50",
    },
  ];

  const filteredVerifications = useMemo(() => {
    if (!searchTerm) return verifications;
    const term = searchTerm.toLowerCase();
    return verifications.filter(
      (v) =>
        (v.user?.fullname || "").toLowerCase().includes(term) ||
        (v.user?.email || "").toLowerCase().includes(term),
    );
  }, [searchTerm, verifications]);

  const openModal = useCallback((item) => setSelected(item), []);
  const closeModal = useCallback(() => setSelected(null), []);

  const openConfirm = useCallback((id, action, title, desc, actionColor) => {
    setConfirm({
      open: true,
      id,
      action,
      title,
      desc,
      actionColor,
    });
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirm({
      open: false,
      id: null,
      action: null,
      title: "",
      desc: "",
      actionColor: "bg-slate-900 hover:bg-slate-800",
    });
  }, []);

  const runConfirm = useCallback(async () => {
    if (!confirm.id || !confirm.action) return;
    await updateStatus(confirm.id, confirm.action);
    closeConfirm();
  }, [confirm.id, confirm.action, updateStatus, closeConfirm]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 md:w-9 md:h-9 border-3 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
        <p className="text-xs md:text-sm font-semibold text-slate-500 tracking-wide">
          Menyelaraskan data...
        </p>
      </div>
    );
  }

  return (
    <div className="py-6 md:py-8 mx-auto max-w-7xl px-4 lg:px-8 bg-slate-50/30 min-h-screen relative">
      <div className="mb-6">
        <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
          Verifikasi Berkas
        </h1>
        <p className="text-xs md:text-sm text-slate-500 mt-1">
          Kelola data donatur, status KTP, hingga blokir akun.
        </p>
      </div>

      <ErrorMsg message={error} onClose={() => setError(null)} />

      {/* FILTER: MOBILE FIRST HORIZONTAL SCROLL */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide snap-x -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap">
        {options.map(({ value, label, active, inactive }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`snap-start whitespace-nowrap px-4 py-2 rounded-full font-bold text-xs md:text-sm transition-all duration-200 active:scale-95 cursor-pointer shrink-0 ${
              value === filter ? active : inactive
            }`}>
            {label}
          </button>
        ))}
      </div>

      <Stats verifications={verifications} />

      <div className="mb-6 relative">
        <input
          type="search"
          placeholder="Cari nama atau email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pr-4 py-3 bg-white border border-slate-200/80 rounded-2xl text-xs md:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-sm transition-all placeholder-slate-400"
          style={{ paddingLeft: "2.5rem" }}
        />
        <svg
          className="w-4 h-4 md:w-5 md:h-5 absolute left-4 top-3.5 text-slate-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      {/* MOBILE VIEW (Card Layout) */}
      <div className="md:hidden space-y-4">
        {filteredVerifications.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-200/70 shadow-sm">
            <svg
              className="w-8 h-8 mx-auto text-slate-300 mb-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5M5 19v-4a2 2 0 012-2h11a2 2 0 012 2v3m-7-2h1m3 0h1m-5 4h1m3 0h1"
              />
            </svg>
            <p className="text-xs font-medium text-slate-400">
              Tidak ada riwayat ditemukan
            </p>
          </div>
        ) : (
          filteredVerifications.map((v, i) => (
            <div
              key={v.id ?? i}
              className="bg-white rounded-2xl p-4 border border-slate-200/70 shadow-sm flex flex-col gap-3 relative overflow-hidden">
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-slate-800 text-sm truncate">
                    {v.user?.fullname || "Tidak Diketahui"}
                  </h4>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {v.user?.email || "-"}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {v.user?.phone || "-"}
                  </p>
                </div>
                <div className="shrink-0 mt-0.5">
                  <StatusBadge status={v.status} />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                <ActionButton
                  onClick={() => openModal(v)}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm"
                  label="Lihat Berkas KTP"
                />

                <div className="flex gap-2">
                  {v.status === VERIFICATION_STATUS.PENDING && (
                    <>
                      <ActionButton
                        onClick={() =>
                          openConfirm(
                            v.id,
                            "approve",
                            "Setujui KTP?",
                            "User ini akan berstatus aktif.",
                            "bg-emerald-600 hover:bg-emerald-700",
                          )
                        }
                        disabled={updating}
                        loading={updating}
                        label="Setuju"
                        className="bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-none"
                      />
                      <ActionButton
                        onClick={() =>
                          openConfirm(
                            v.id,
                            "reject",
                            "Tolak KTP?",
                            "User ini harus mengajukan ulang.",
                            "bg-rose-600 hover:bg-rose-700",
                          )
                        }
                        disabled={updating}
                        loading={updating}
                        label="Tolak"
                        className="bg-rose-50 text-rose-700 border border-rose-200 shadow-none"
                      />
                    </>
                  )}
                  {v.status === VERIFICATION_STATUS.APPROVED && (
                    <ActionButton
                      onClick={() =>
                        openConfirm(
                          v.id,
                          "unverify",
                          "Batalkan?",
                          "Cabut status verifikasi user ini.",
                          "bg-amber-600 hover:bg-amber-700",
                        )
                      }
                      disabled={updating}
                      loading={updating}
                      label="Unverif"
                      className="bg-amber-50 text-amber-800 border border-amber-200 shadow-none"
                    />
                  )}
                  {v.status === VERIFICATION_STATUS.SUSPENDED && (
                    <ActionButton
                      onClick={() =>
                        openConfirm(
                          v.id,
                          "unban",
                          "Buka Blokir?",
                          "Pulihkan akses sistem untuk user ini.",
                          "bg-slate-900 hover:bg-slate-800",
                        )
                      }
                      disabled={updating}
                      loading={updating}
                      label="Unban"
                      className="bg-slate-950 text-white"
                    />
                  )}
                  {v.status !== VERIFICATION_STATUS.SUSPENDED && (
                    <ActionButton
                      onClick={() =>
                        openConfirm(
                          v.id,
                          "ban",
                          "Blokir Akun?",
                          "Blokir user ini secara permanen.",
                          "bg-red-600 hover:bg-red-700",
                        )
                      }
                      disabled={updating}
                      loading={updating}
                      label="Ban"
                      className="bg-red-50 text-red-700 border border-red-200 shadow-none"
                    />
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DESKTOP VIEW (Table Layout) */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-5 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Donatur
                </th>
                <th className="px-5 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Kontak
                </th>
                <th className="px-5 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-5 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredVerifications.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center text-sm font-medium text-slate-400">
                    <svg
                      className="w-8 h-8 mx-auto text-slate-300 mb-2"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5M5 19v-4a2 2 0 012-2h11a2 2 0 012 2v3m-7-2h1m3 0h1m-5 4h1m3 0h1"
                      />
                    </svg>
                    Tidak ada riwayat verifikasi
                  </td>
                </tr>
              ) : (
                filteredVerifications.map((v, i) => (
                  <tr
                    key={v.id ?? i}
                    className="hover:bg-slate-50/60 transition-colors duration-150">
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-slate-800">
                        {v.user?.fullname || "Unknown"}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {v.user?.email || "-"}
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-600">
                      {v.user?.phone || "-"}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="px-5 py-4 min-w-70">
                      <div className="flex items-center justify-center gap-2">
                        <ActionButton
                          onClick={() => openModal(v)}
                          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 shadow-sm"
                          label="Detail"
                        />
                        {v.status === VERIFICATION_STATUS.PENDING && (
                          <>
                            <ActionButton
                              onClick={() =>
                                openConfirm(
                                  v.id,
                                  "approve",
                                  "Setujui?",
                                  "User ini akan berstatus aktif.",
                                  "bg-emerald-600 hover:bg-emerald-700",
                                )
                              }
                              disabled={updating}
                              loading={updating}
                              label="Setuju"
                              className="bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-none"
                            />
                            <ActionButton
                              onClick={() =>
                                openConfirm(
                                  v.id,
                                  "reject",
                                  "Tolak?",
                                  "User ini harus mengajukan ulang.",
                                  "bg-rose-600 hover:bg-rose-700",
                                )
                              }
                              disabled={updating}
                              loading={updating}
                              label="Tolak"
                              className="bg-rose-50 text-rose-700 border border-rose-200 shadow-none"
                            />
                          </>
                        )}
                        {v.status === VERIFICATION_STATUS.APPROVED && (
                          <ActionButton
                            onClick={() =>
                              openConfirm(
                                v.id,
                                "unverify",
                                "Batalkan?",
                                "Cabut status verifikasi.",
                                "bg-amber-600 hover:bg-amber-700",
                              )
                            }
                            disabled={updating}
                            loading={updating}
                            label="Unverif"
                            className="bg-amber-50 text-amber-800 border border-amber-200 shadow-none"
                          />
                        )}
                        {v.status === VERIFICATION_STATUS.SUSPENDED && (
                          <ActionButton
                            onClick={() =>
                              openConfirm(
                                v.id,
                                "unban",
                                "Buka Blokir?",
                                "Pulihkan akses user.",
                                "bg-slate-900 hover:bg-slate-800",
                              )
                            }
                            disabled={updating}
                            loading={updating}
                            label="Unban"
                            className="bg-slate-950 text-white"
                          />
                        )}
                        {v.status !== VERIFICATION_STATUS.SUSPENDED && (
                          <ActionButton
                            onClick={() =>
                              openConfirm(
                                v.id,
                                "ban",
                                "Blokir?",
                                "Blokir permanen.",
                                "bg-red-600 hover:bg-red-700",
                              )
                            }
                            disabled={updating}
                            loading={updating}
                            label="Ban"
                            className="bg-red-50 text-red-700 border border-red-200 shadow-none"
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <KtpModal isOpen={!!selected} ktp={selected} onClose={closeModal} />
      )}

      <ConfirmationModal
        isOpen={confirm.open}
        onCancel={closeConfirm}
        onConfirm={runConfirm}
        title={confirm.title}
        desc={confirm.desc}
        actionColor={confirm.actionColor}
      />
    </div>
  );
}

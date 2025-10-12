import React, { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";

const VERIFICATION_STATUS = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
};

const API = {
  GET: "/api/admin/verifications",
  UPDATE: (id) => `/api/admin/verifications/${encodeURIComponent(id)}`,
};

const getHeaders = () => {
  const tokenLocal = localStorage.getItem("token");
  const tokenSession = sessionStorage.getItem("token");
  const token = tokenLocal || tokenSession;
  if (!token) throw new Error("No token");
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
    if (!["approve", "reject"].includes(action))
      throw new Error("Invalid action");
    await axios.put(
      API.UPDATE(id),
      { action, type: "ktp" },
      { headers: getHeaders(), timeout: 10000 }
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
    [filter]
  );

  const updateStatus = useCallback(
    async (id, action) => {
      try {
        setUpdating(true);
        setError(null);
        await ktpService.update(id, action);
        await new Promise((r) => setTimeout(r, 1200));
        await fetchData(false);
      } catch (e) {
        setError(`Gagal melakukan ${action}: ${e.message}`);
      } finally {
        setUpdating(false);
      }
    },
    [fetchData]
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

const StatusText = ({ status }) => {
  if (status === VERIFICATION_STATUS.PENDING) return <>Menunggu</>;
  if (status === VERIFICATION_STATUS.APPROVED) return <>Disetujui</>;
  if (status === VERIFICATION_STATUS.REJECTED) return <>Ditolak</>;
  return <>{status}</>;
};

const StatCard = React.memo(({ label, value, bg, border, text, valText }) => (
  <div
    className={`${bg} ${border} border-2 rounded-xl shadow-sm p-6 flex justify-between items-center hover:shadow-lg transition`}>
    <div>
      <p className={`${text} text-base font-semibold mb-1`}>{label}</p>
      <p className={`${valText} text-3xl font-bold`}>{value}</p>
    </div>
  </div>
));

const Stats = React.memo(({ verifications }) => {
  const stats = useMemo(
    () => ({
      total: verifications.length,
      pending: verifications.filter(
        (v) => v.status === VERIFICATION_STATUS.PENDING
      ).length,
      approved: verifications.filter(
        (v) => v.status === VERIFICATION_STATUS.APPROVED
      ).length,
      rejected: verifications.filter(
        (v) => v.status === VERIFICATION_STATUS.REJECTED
      ).length,
    }),
    [verifications]
  );

  const data = [
    {
      label: "Total",
      value: stats.total,
      bg: "bg-green-50",
      border: "border-green-100",
      text: "text-green-700",
      valText: "text-green-900",
    },
    {
      label: "Menunggu",
      value: stats.pending,
      bg: "bg-amber-50",
      border: "border-amber-100",
      text: "text-amber-700",
      valText: "text-amber-900",
    },
    {
      label: "Disetujui",
      value: stats.approved,
      bg: "bg-emerald-50",
      border: "border-emerald-100",
      text: "text-emerald-700",
      valText: "text-emerald-900",
    },
    {
      label: "Ditolak",
      value: stats.rejected,
      bg: "bg-red-50",
      border: "border-red-100",
      text: "text-red-700",
      valText: "text-red-900",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
      {data.map((item, idx) => (
        <StatCard key={idx} {...item} />
      ))}
    </div>
  );
});

const Button = React.memo(
  ({ onClick, disabled, loading, label, className }) => (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${className} ${
        disabled || loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      }`}>
      {loading ? <>⏳ {label}</> : label}
    </button>
  )
);

const ErrorMsg = ({ message, onClose }) => {
  if (!message) return null;
  return (
    <div
      className="bg-red-100 border border-red-400 text-red-700 rounded relative p-4 mb-4"
      role="alert">
      <span className="block text-center">{message}</span>
      <button
        onClick={onClose}
        className="absolute top-1.5 right-3 flex items-center justify-center w-10 h-10 text-3xl cursor-pointer"
        aria-label="Close error">
        ×
      </button>
    </div>
  );
};

const TableCell = ({ children, className = "" }) => (
  <td className={`px-6 py-5 bg-white/90 ${className}`}>{children}</td>
);

const TableRow = ({ children, className = "" }) => (
  <tr
    className={`hover:bg-emerald-50 transition shadow-md rounded-xl ${className}`}
    style={{ borderRadius: "16px", overflow: "hidden" }}>
    {children}
  </tr>
);

const KtpModal = React.memo(
  ({ isOpen, ktp, onClose, onApprove, onReject, loading }) => {
    if (!isOpen) return null;
    const info = [
      { label: "Nama Lengkap", val: ktp?.user?.fullname || "N/A" },
      { label: "Email", val: ktp?.user?.email || "N/A" },
      { label: "Telepon", val: ktp?.user?.phone || "Tidak tersedia" },
    ];
    return (
      <div
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="bg-white p-8 rounded-lg max-w-3xl w-full max-h-screen overflow-auto relative">
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute right-6 top-6 flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 text-3xl cursor-pointer">
            ×
          </button>
          <div className="flex flex-col items-center mb-6">
            <h2 className="text-xl font-bold mb-2">
              {ktp?.user?.fullname || "Detail Pengguna"}
            </h2>
          </div>
          <div className="mb-4">
            <p>
              <b>Status: </b>
              {ktp.status === VERIFICATION_STATUS.PENDING
                ? "Menunggu"
                : ktp.status === VERIFICATION_STATUS.APPROVED
                ? "Disetujui"
                : "Ditolak"}
            </p>
            <p>
              <b>Tanggal: </b>
              {ktp.created_at
                ? new Date(ktp.created_at).toLocaleDateString("id-ID")
                : "N/A"}
            </p>
          </div>
          <div className="mb-4">
            {ktp.data?.ktpImage ? (
              <img
                src={ktp.data.ktpImage}
                alt="KTP"
                className="max-w-full rounded"
                loading="lazy"
              />
            ) : (
              <p>Tidak ada gambar KTP tersedia</p>
            )}
          </div>
          <div className="mb-6">
            {info.map(({ label, val }, idx) => (
              <p key={idx}>
                <b>{label}: </b>
                {val}
              </p>
            ))}
          </div>
          {ktp.status === VERIFICATION_STATUS.PENDING && (
            <div className="flex space-x-4 justify-center">
              <Button
                onClick={() => onApprove(ktp.id)}
                disabled={loading}
                loading={loading}
                label="Menyetujui..."
                className="bg-green-600 text-white rounded px-4 py-2"
              />
              <Button
                onClick={() => onReject(ktp.id)}
                disabled={loading}
                loading={loading}
                label="Menolak..."
                className="bg-red-600 text-white rounded px-4 py-2"
              />
            </div>
          )}
        </div>
      </div>
    );
  }
);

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
  const options = [
    {
      value: "all",
      label: "Semua",
      classActive: "bg-gray-600 text-white",
      classInactive: "bg-gray-100 text-gray-600",
      hover: "hover:bg-gray-700 hover:text-white",
    },
    {
      value: VERIFICATION_STATUS.PENDING,
      label: "Menunggu",
      classActive: "bg-amber-600 text-white",
      classInactive: "bg-amber-200/60 text-amber-600",
      hover: "hover:bg-amber-700 hover:text-white",
    },
    {
      value: VERIFICATION_STATUS.APPROVED,
      label: "Disetujui",
      classActive: "bg-emerald-600 text-white",
      classInactive: "bg-emerald-100 text-emerald-600",
      hover: "hover:bg-emerald-700 hover:text-white",
    },
    {
      value: VERIFICATION_STATUS.REJECTED,
      label: "Ditolak",
      classActive: "bg-red-600 text-white",
      classInactive: "bg-red-100 text-red-600",
      hover: "hover:bg-red-700 hover:text-white",
    },
  ];
  const filteredVerifications = useMemo(() => {
    if (!searchTerm) return verifications;
    return verifications.filter(
      (v) =>
        (v.user?.fullname || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (v.user?.email || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, verifications]);
  const openModal = useCallback((item) => setSelected(item), []);
  const closeModal = useCallback(() => setSelected(null), []);
  const onApprove = useCallback(
    (id) => {
      updateStatus(id, "approve");
      closeModal();
    },
    [updateStatus, closeModal]
  );
  const onReject = useCallback(
    (id) => {
      updateStatus(id, "reject");
      closeModal();
    },
    [updateStatus, closeModal]
  );
  const clearError = () => setError(null);
  if (loading) return <div className="p-8 text-center">Memuat...</div>;
  return (
    <div className="my-10 mx-auto max-w-6xl px-6">
      {error && <ErrorMsg message={error} onClose={clearError} />}
      <div className="mb-6 flex space-x-4 flex-wrap">
        {options.map(({ value, label, classActive, classInactive, hover }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`px-4 py-2 rounded font-semibold text-sm transition duration-300 cursor-pointer ${
              value === filter
                ? classActive + " shadow-lg brightness-110"
                : classInactive + " " + hover
            }`}
            style={{ minWidth: 110 }}>
            {label}
          </button>
        ))}
      </div>
      <Stats verifications={verifications} />
      <div className="mb-4 relative text-gray-500">
        <input
          type="search"
          placeholder="Cari pengguna berdasarkan nama atau email"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent"
          style={{ paddingLeft: "2.5rem" }}
        />
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5 absolute left-3 top-[16px] pointer-events-none text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}>
          <circle cx={11} cy={11} r={7} />
          <line x1={21} y1={21} x2={16.65} y2={16.65} />
        </svg>
      </div>
      <div className="overflow-x-auto rounded-xl shadow-md border border-emerald-100 bg-white">
        <table className="min-w-full rounded-xl">
          <thead>
            <tr
              className="bg-gradient-to-r from-emerald-200 to-green-100 rounded-xl"
              style={{ borderRadius: "16px" }}>
              <th className="px-6 py-4 text-center text-emerald-900 text-sm font-bold rounded-tl-xl">
                Username
              </th>
              <th className="px-6 py-4 text-center text-emerald-900 text-sm font-bold">
                Email
              </th>
              <th className="px-6 py-4 text-center text-emerald-900 text-sm font-bold">
                Nomor HP
              </th>
              <th className="px-6 py-4 text-center text-emerald-900 text-sm font-bold">
                Status
              </th>
              <th className="px-6 py-4 text-center text-emerald-900 text-sm font-bold rounded-tr-xl">
                Layanan
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredVerifications.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <div className="text-center py-10 font-semibold text-emerald-700">
                    Tidak ada data
                  </div>
                </td>
              </tr>
            ) : (
              filteredVerifications.map((v, i) => (
                <tr
                  key={v.id ?? i}
                  className="hover:bg-emerald-50 transition shadow-md rounded-xl">
                  <td className="text-center py-4">
                    {v.user?.fullname || "Tidak diketahui"}
                  </td>
                  <td className="text-center py-4">
                    {v.user?.email || "Tidak ada email"}
                  </td>
                  <td className="text-center py-4">
                    {v.user?.phone || "Tidak tersedia"}
                  </td>
                  <td className="text-center py-4">
                    <span
                      className={`inline-block px-4 py-1 rounded-lg text-sm font-bold ${
                        v.status === VERIFICATION_STATUS.PENDING
                          ? "bg-amber-100 text-amber-800"
                          : v.status === VERIFICATION_STATUS.APPROVED
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}>
                      <StatusText status={v.status} />
                    </span>
                  </td>
                  <td className="text-center py-4">
                    <div className="flex justify-center space-x-2">
                      <button
                        onClick={() => openModal(v)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded text-sm font-semibold cursor-pointer transition-colors">
                        Lihat
                      </button>
                      {v.status === VERIFICATION_STATUS.PENDING && (
                        <>
                          <Button
                            onClick={() => updateStatus(v.id, "approve")}
                            disabled={updating}
                            loading={updating}
                            label="Setuju"
                            className="bg-green-500 hover:bg-green-600 text-white rounded px-4 py-2 text-sm font-semibold cursor-pointer transition-colors"
                          />
                          <Button
                            onClick={() => updateStatus(v.id, "reject")}
                            disabled={updating}
                            loading={updating}
                            label="Tolak"
                            className="bg-red-500 hover:bg-red-600 text-white rounded px-4 py-2 text-sm font-semibold cursor-pointer transition-colors"
                          />
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {selected && (
        <KtpModal
          isOpen={!!selected}
          ktp={selected}
          onClose={closeModal}
          onApprove={onApprove}
          onReject={onReject}
          loading={updating}
        />
      )}
    </div>
  );
}

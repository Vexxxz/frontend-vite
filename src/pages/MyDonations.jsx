import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ProfileLayout from "../components/ProfileLayouts";
import DeleteConfirmationModal from "../components/DeleteConfirmation";
import NotificationModal from "../components/NotificationModal";
import axios from "axios";

const STATUS = {
  available: [
    "bg-gradient-to-r from-emerald-400 to-teal-500 text-white shadow-md shadow-emerald-500/20 border-white/20 border",
    "Tersedia",
  ],
  active: [
    "bg-gradient-to-r from-emerald-400 to-teal-500 text-white shadow-md shadow-emerald-500/20 border-white/20 border",
    "Tersedia",
  ],
  reserved: [
    "bg-gradient-to-r from-amber-400 to-orange-400 text-white shadow-md shadow-amber-500/20 border-white/20 border",
    "Dipesan",
  ],
  requested: [
    "bg-gradient-to-r from-amber-400 to-orange-400 text-white shadow-md shadow-amber-500/20 border-white/20 border",
    "Dipesan",
  ],
  contacted: [
    "bg-gradient-to-r from-indigo-400 to-purple-500 text-white shadow-md shadow-indigo-500/20 border-white/20 border",
    "Dikonfirmasi",
  ],
  approved: [
    "bg-gradient-to-r from-teal-400 to-emerald-500 text-white shadow-md shadow-teal-500/20 border-white/20 border",
    "Disetujui",
  ],
  taken: [
    "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md shadow-blue-500/20 border-white/20 border",
    "Sudah Diambil",
  ],
  completed: [
    "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md shadow-blue-500/20 border-white/20 border",
    "Sudah Diambil",
  ],
  expired: [
    "bg-gradient-to-r from-rose-400 to-red-500 text-white shadow-md shadow-rose-500/20 border-white/20 border",
    "Kadaluarsa",
  ],
};

const sanitize = (s, m = 100) =>
  typeof s === "string"
    ? s
        .slice(0, m)
        .replace(
          /[&<>"'/\\]/g,
          (c) =>
            ({
              "&": "&amp;",
              "<": "&lt;",
              ">": "&gt;",
              '"': "&quot;",
              "'": "&#x27;",
              "/": "&#x2F;",
              "\\": "&#x5C;",
            })[c] || c,
        )
        .trim()
    : "";
const fmtDate = (ds) =>
  ds
    ? new Date(ds).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "";
const getImageUrl = (imgs) => {
  try {
    const arr = Array.isArray(imgs) ? imgs : JSON.parse(imgs || "[]");
    const imgPath = arr[0];

    if (!imgPath) return null;
    if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) {
      return imgPath;
    }
    if (imgPath.includes("uploads/")) {
      return imgPath.startsWith("/") ? imgPath : `/${imgPath}`;
    }
    return `/uploads/items/${imgPath}`;
  } catch {
    return null;
  }
};
const resolveReceiver = (item) => {
  const id = item.receiver_id || item.recipient_id || item.receiver?.id;
  const name =
    item.receiver_name ||
    item.receiver_fullname ||
    item.receiver_username ||
    item.recipient_name ||
    item.receiver?.fullname ||
    item.receiver?.username;
  return id ? { id, name: name || "Lihat Profil" } : null;
};

const ItemImage = ({ src, alt, className }) => (
  <div
    className={`overflow-hidden bg-slate-100 flex items-center justify-center ${className}`}>
    {src ? (
      <img
        className="h-full w-full object-cover transition-transform duration-700 hover:scale-110"
        src={src}
        alt={alt}
        loading="lazy"
      />
    ) : (
      <svg
        className="w-12 h-12 text-slate-300"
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
    )}
  </div>
);

const ReceiverBadge = ({ receiver }) =>
  receiver ? (
    <Link
      to={`/user/${receiver.id}`}
      className="group flex items-center justify-between w-full px-3 py-2.5 bg-slate-50 hover:bg-emerald-50 rounded-xl transition-all border border-slate-100 hover:border-emerald-200">
      <div className="flex items-center gap-2 overflow-hidden">
        <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        </div>
        <span className="text-xs font-bold text-slate-700 group-hover:text-emerald-700 truncate">
          {receiver.name}
        </span>
      </div>
      <svg
        className="w-3.5 h-3.5 text-slate-300 group-hover:text-emerald-500 shrink-0 transition-colors"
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
    </Link>
  ) : (
    <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-100 border-dashed rounded-xl w-full">
      <div className="w-2 h-2 rounded-full bg-slate-300"></div>
      <span className="text-xs text-slate-400 font-bold italic">
        Belum ada penerima
      </span>
    </div>
  );

export default function MyDonations() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    item: null,
    loading: false,
  });
  const [notification, setNotification] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });
  const [pinModal, setPinModal] = useState({ isOpen: false, pin: "" });
  const [pinLoading, setPinLoading] = useState(false);

  const fetchDonations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get("/api/items/user/my-items");
      setDonations(
        (data.items || []).map((d) => ({
          ...d,
          title: sanitize(d.title, 50),
          description: sanitize(d.description, 100),
        })),
      );
    } catch {
      setError("Gagal memuat data donasi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    user ? fetchDonations() : setLoading(false);
  }, [user, fetchDonations]);

  const showNotification = useCallback(
    (type, title, message) =>
      setNotification({ isOpen: true, type, title, message }),
    [],
  );
  const closeNotification = useCallback(
    () => setNotification((n) => ({ ...n, isOpen: false })),
    [],
  );

  const openDeleteModal = useCallback(
    (item) => setDeleteModal({ isOpen: true, item, loading: false }),
    [],
  );
  const closeDeleteModal = useCallback(
    () => setDeleteModal({ isOpen: false, item: null, loading: false }),
    [],
  );

  const confirmDelete = useCallback(async () => {
    const it = deleteModal.item;
    if (!it) return showNotification("error", "Error", "Item tidak ditemukan");

    setDeleteModal((d) => ({ ...d, loading: true }));
    try {
      await axios.delete(`/api/items/${it.id}`);
      setDonations((prev) => prev.filter((x) => x.id !== it.id));
      closeDeleteModal();
      showNotification(
        "success",
        "Berhasil Dihapus",
        `"${sanitize(it.title, 50)}" telah dihapus`,
      );
    } catch (e) {
      const st = e.response?.status;
      const msg =
        st === 404
          ? "Barang tidak ditemukan"
          : st === 403
            ? "Anda tidak memiliki izin"
            : st === 401
              ? "Sesi habis. Silakan login kembali"
              : "Tidak dapat menghapus barang. Silakan coba lagi.";
      setDeleteModal((d) => ({ ...d, loading: false }));
      showNotification("error", "Gagal Menghapus", msg);
    }
  }, [deleteModal.item, closeDeleteModal, showNotification]);

  const handleGeneratePin = async (itemId) => {
    setPinLoading(true);
    try {
      const { data } = await axios.post(`/api/items/${itemId}/generate-pin`);
      setPinModal({ isOpen: true, pin: data.pin || data.data?.pin });
    } catch (err) {
      showNotification(
        "error",
        "Gagal",
        err.response?.data?.message || "Gagal membuat PIN konfirmasi.",
      );
    } finally {
      setPinLoading(false);
    }
  };

  const getStatusBadge = useCallback((status) => {
    const [bg, label] = STATUS[status] || [
      "bg-slate-100 text-slate-800",
      status,
    ];
    return {
      className: `px-3 py-1.5 inline-flex items-center justify-center rounded-xl text-[10px] font-black uppercase tracking-wider whitespace-nowrap shadow-sm backdrop-blur-sm ${bg}`,
      label,
    };
  }, []);

  if (!user)
    return (
      <ProfileLayout title="Donasi Saya">
        <div className="text-center py-20 px-4 bg-white/50 rounded-3xl border border-slate-100 shadow-sm backdrop-blur-xl">
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-tr from-emerald-100 to-teal-50 rounded-full flex items-center justify-center shadow-inner">
            <svg
              className="w-12 h-12 text-emerald-500"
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
          <h3 className="text-2xl font-black text-slate-800 mb-2">
            Akses Terkunci
          </h3>
          <p className="text-sm text-slate-500 mb-8 max-w-sm mx-auto leading-relaxed">
            Silakan masuk ke akun Anda terlebih dahulu untuk mengelola dan
            melihat daftar barang donasi Anda.
          </p>
          <Link
            to="/sign-in"
            className="px-8 py-3.5 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 hover:shadow-xl hover:shadow-slate-900/20 transition-all duration-300 inline-block active:scale-95">
            Masuk Sekarang
          </Link>
        </div>
      </ProfileLayout>
    );

  return (
    <ProfileLayout title="Donasi Saya">
      <div className="space-y-6 min-h-screen pb-12 w-full max-w-full block">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 w-full bg-white p-6 md:p-8 rounded-4xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute -top-24 -right-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="relative z-10">
            <h2 className="text-2xl md:text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-500 tracking-tight">
              Etalase Donasi
            </h2>
            <p className="text-sm text-slate-500 mt-2 font-medium max-w-md">
              Kelola semua barang-barang kebaikan yang telah Anda bagikan kepada
              mereka yang membutuhkan.
            </p>
            {donations.length > 0 && !loading && (
              <div className="mt-4 inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg border border-emerald-100/50">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-bold">
                  {donations.length} Barang Terdaftar
                </span>
              </div>
            )}
          </div>
          <Link
            to="/add-item"
            className="relative z-10 w-full md:w-auto text-center px-6 py-3.5 bg-slate-900 text-white rounded-2xl font-bold hover:shadow-xl hover:shadow-slate-900/20 hover:-translate-y-0.5 transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 shrink-0">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Tambah Donasi
          </Link>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-100 rounded-3xl p-5 w-full flex items-start shadow-sm">
            <div className="bg-rose-100 p-2 rounded-full shrink-0 mr-4">
              <svg
                className="h-5 w-5 text-rose-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-black text-rose-900">
                Gagal Memuat Data
              </h3>
              <p className="text-xs font-semibold text-rose-700/80 mt-1">
                {error}
              </p>
              <button
                onClick={fetchDonations}
                className="mt-3 px-4 py-2 bg-white text-rose-700 border border-rose-200 rounded-xl text-xs font-bold hover:bg-rose-50 transition active:scale-95 shadow-sm">
                Coba Muat Ulang
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col justify-center items-center py-32 bg-white/50 backdrop-blur-sm rounded-4xl border border-slate-100 shadow-sm w-full">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="mt-6 text-sm font-bold text-slate-500 animate-pulse">
              Menyiapkan etalase Anda...
            </p>
          </div>
        ) : donations.length === 0 ? (
          <div className="text-center py-24 px-4 bg-white rounded-4xl border border-slate-100 shadow-sm w-full relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-50 rounded-full blur-3xl opacity-50 pointer-events-none"></div>
            <div className="relative z-10 w-24 h-24 mx-auto mb-6 bg-slate-50 border-2 border-dashed border-slate-200 rounded-4xl flex items-center justify-center rotate-3 hover:rotate-0 transition-transform duration-500">
              <svg
                className="w-10 h-10 text-slate-300"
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
            <h3 className="relative z-10 text-xl font-black text-slate-900 mb-2">
              Etalase Masih Kosong
            </h3>
            <p className="relative z-10 text-slate-500 mb-8 max-w-sm mx-auto text-sm font-medium leading-relaxed">
              Anda belum membagikan barang apapun. Mulai tebarkan kebaikan
              dengan membagikan barang tak terpakai Anda.
            </p>
            <div className="relative z-10 flex flex-col items-center gap-4">
              <Link
                to="/add-item"
                className="px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-sm rounded-2xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all duration-300 active:scale-95">
                Donasikan Barang Pertama
              </Link>
              <Link
                to="/browse"
                className="text-sm text-slate-500 font-bold hover:text-emerald-600 transition-colors">
                Eksplorasi barang pengguna lain &rarr;
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6 w-full">
            {donations.map((d) => {
              const receiver = resolveReceiver(d);
              const isHandoverReady = [
                "reserved",
                "contacted",
                "approved",
              ].includes(d.status);
              const badge = getStatusBadge(d.status);

              return (
                <div
                  key={d.id}
                  className="group flex flex-col bg-white rounded-4xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500 transform hover:-translate-y-1">
                  <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
                    <ItemImage
                      src={getImageUrl(d.images)}
                      alt={d.title}
                      className="absolute inset-0 w-full h-full"
                    />

                    <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent opacity-80 pointer-events-none"></div>

                    <div className="absolute top-4 left-4 z-10">
                      <span className={badge.className}>{badge.label}</span>
                    </div>
                    <div className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1.5">
                      <svg
                        className="w-3.5 h-3.5 text-slate-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <span className="text-[10px] font-black text-slate-600">
                        {fmtDate(d.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex justify-between items-start gap-3 mb-1">
                      <h4 className="font-black text-slate-800 text-lg line-clamp-1 group-hover:text-emerald-600 transition-colors">
                        {d.title}
                      </h4>
                      <div
                        className="flex items-center gap-1.5 bg-slate-50 border border-slate-100 text-slate-500 px-2.5 py-1 rounded-lg text-[10px] font-black shrink-0"
                        title="Total dilihat">
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2.5}>
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        {d.views || 0}
                      </div>
                    </div>

                    <p className="text-[11px] font-black text-emerald-500 uppercase tracking-widest mb-3">
                      {d.category_name || "Lainnya"}
                    </p>

                    {d.description && (
                      <p className="text-xs text-slate-500 font-medium line-clamp-2 leading-relaxed mb-5">
                        {d.description}
                      </p>
                    )}

                    <div className="mt-auto pt-4 border-t border-slate-100/80">
                      <ReceiverBadge receiver={receiver} />
                    </div>
                  </div>
                  <div className="p-3 bg-slate-50/50 border-t border-slate-100 flex flex-wrap gap-2">
                    <Link
                      to={`/edit-item/${d.id}`}
                      className="flex-1 min-w-17.5 flex items-center justify-center py-2.5 bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 font-bold text-xs rounded-xl transition-all shadow-sm active:scale-95">
                      Edit
                    </Link>
                    <Link
                      to={`/item/${d.id}`}
                      className="flex-1 min-w-17.5 flex items-center justify-center py-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100 font-bold text-xs rounded-xl transition-all shadow-sm active:scale-95">
                      Lihat
                    </Link>
                    <button
                      onClick={() => openDeleteModal(d)}
                      className="flex-1 min-w-17.5 flex items-center justify-center py-2.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-100 font-bold text-xs rounded-xl transition-all shadow-sm active:scale-95">
                      Hapus
                    </button>

                    {isHandoverReady && (
                      <button
                        onClick={() => handleGeneratePin(d.id)}
                        disabled={pinLoading}
                        className="w-full mt-1 flex items-center justify-center gap-2 py-3 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-all shadow-md active:scale-95">
                        <svg
                          className="w-4 h-4 text-emerald-400"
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
                        Serahkan Barang (PIN)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <DeleteConfirmationModal
          isOpen={deleteModal.isOpen}
          onClose={closeDeleteModal}
          onConfirm={confirmDelete}
          itemName={deleteModal.item?.title || ""}
          loading={deleteModal.loading}
        />
        <NotificationModal
          isOpen={notification.isOpen}
          onClose={closeNotification}
          type={notification.type}
          title={notification.title}
          message={notification.message}
        />
      </div>
    </ProfileLayout>
  );
}

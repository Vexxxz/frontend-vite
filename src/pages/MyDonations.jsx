import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ProfileLayout from "../components/ProfileLayouts";
import DeleteConfirmationModal from "../components/DeleteConfirmation";
import NotificationModal from "../components/NotificationModal";
import axios from "axios";

const STATUS = {
  available: { badge: "bg-green-100 text-green-800", label: "Tersedia" },
  reserved: { badge: "bg-yellow-100 text-yellow-800", label: "Dipesan" },
  taken: { badge: "bg-blue-100 text-blue-800", label: "Sudah Diambil" },
  expired: { badge: "bg-red-100 text-red-800", label: "Kadaluarsa" },
};

const sanitize = (str, max = 100) =>
  typeof str === "string"
    ? str
        .slice(0, max)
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
            }[c] || c)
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
    return arr[0] ? `/uploads/items/${arr[0]}` : null;
  } catch {
    return null;
  }
};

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
        }))
      );
    } catch {
      setError("Gagal memuat data donasi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) fetchDonations();
    else setLoading(false);
  }, [user, fetchDonations]);

  const showNotification = useCallback((type, title, message) => {
    setNotification({ isOpen: true, type, title, message });
  }, []);

  const closeNotification = useCallback(() => {
    setNotification((n) => ({ ...n, isOpen: false }));
  }, []);

  const openDeleteModal = useCallback((item) => {
    setDeleteModal({ isOpen: true, item, loading: false });
  }, []);

  const closeDeleteModal = useCallback(() => {
    setDeleteModal({ isOpen: false, item: null, loading: false });
  }, []);

  const confirmDelete = useCallback(async () => {
    const it = deleteModal.item;
    if (!it) {
      showNotification("error", "Error", "Item tidak ditemukan");
      return;
    }
    setDeleteModal((d) => ({ ...d, loading: true }));
    try {
      await axios.delete(`/api/items/${it.id}`);
      setDonations((prev) => prev.filter((x) => x.id !== it.id));
      closeDeleteModal();
      showNotification(
        "success",
        "Berhasil Dihapus",
        `"${sanitize(it.title, 50)}" telah dihapus`
      );
    } catch (e) {
      const st = e.response?.status;
      let msg = "Tidak dapat menghapus barang. Silakan coba lagi.";
      if (st === 404) msg = "Barang tidak ditemukan";
      else if (st === 403) msg = "Anda tidak memiliki izin";
      else if (st === 401) msg = "Sesi habis. Silakan login kembali";
      setDeleteModal((d) => ({ ...d, loading: false }));
      showNotification("error", "Gagal Menghapus", msg);
    }
  }, [deleteModal.item, closeDeleteModal, showNotification]);

  const getStatusBadge = useCallback((status) => {
    const cfg = STATUS[status] || {};
    return `px-3 py-1 rounded-full text-xs font-medium ${
      cfg.badge || "bg-gray-100 text-gray-800"
    }`;
  }, []);

  if (!user) {
    return (
      <ProfileLayout title="Donasi Saya">
        <div className="text-center py-12">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl flex items-center justify-center">
            <svg
              className="w-10 h-10 text-green-600"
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
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Silakan masuk
          </h3>
          <p className="text-gray-600 mb-6">
            Anda harus login untuk melihat daftar donasi Anda.
          </p>
          <Link
            to="/sign-in"
            className="px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors">
            Masuk
          </Link>
        </div>
      </ProfileLayout>
    );
  }

  return (
    <ProfileLayout title="Donasi Saya">
      <div className="space-y-6 min-h-screen">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-gray-600">
              Kelola barang-barang yang Anda donasikan
            </p>
            {donations.length > 0 && !loading && (
              <p className="text-sm text-gray-500 mt-1">
                Total donasi: {donations.length}
              </p>
            )}
          </div>
          <Link
            to="/add-item"
            className="px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors">
            Tambah Barang Baru
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <svg
                className="h-5 w-5 text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Koneksi Gagal
                </h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
                <button
                  onClick={fetchDonations}
                  className="mt-2 text-sm text-red-800 underline hover:text-red-900">
                  Coba lagi
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow min-h-96">
          {loading ? (
            <div className="flex justify-center items-center py-24">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-green-700 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Memuat donasi Anda...</p>
              </div>
            </div>
          ) : donations.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl flex items-center justify-center">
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
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                Belum ada donasi
              </h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Anda belum pernah mendonasikan barang apapun. Mulai bagikan
                barang tidak terpakai Anda kepada sesama dan sebarkan kebaikan!
              </p>
              <div className="space-y-4">
                <Link
                  to="/add-item"
                  className="inline-block px-8 py-3 bg-green-700 text-white font-semibold rounded-lg hover:bg-green-800 transition-colors">
                  Donasikan Barang Pertama Anda
                </Link>
                <div className="text-sm text-gray-500">
                  <Link to="/browse" className="text-green-700 hover:underline">
                    atau lihat barang dari pengguna lain
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr className="uppercase text-xs text-gray-500 tracking-wide">
                    {[
                      "Barang",
                      "Kategori",
                      "Status",
                      "Dilihat",
                      "Tanggal Ditambah",
                      "Aksi",
                    ].map((h) => (
                      <th key={h} className="px-6 py-3 text-left">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {donations.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            {getImageUrl(d.images) ? (
                              <img
                                className="h-10 w-10 rounded-lg object-cover"
                                src={getImageUrl(d.images)}
                                alt={d.title}
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center">
                                <svg
                                  className="w-5 h-5 text-gray-400"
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
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {d.title}
                            </div>
                            {d.description && (
                              <div className="text-sm text-gray-500 truncate w-32">
                                {d.description.substring(0, 50)}...
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {d.category_name || "Tanpa Kategori"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getStatusBadge(d.status)}>
                          {STATUS[d.status]?.label || d.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {d.views || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {fmtDate(d.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <Link
                            to={`/edit-item/${d.id}`}
                            className="text-green-600 hover:text-green-900">
                            Edit
                          </Link>
                          <Link
                            to={`/item/${d.id}`}
                            className="text-blue-600 hover:text-blue-900">
                            Lihat
                          </Link>
                          <button
                            onClick={() => openDeleteModal(d)}
                            className="text-red-600 hover:text-red-900 cursor-pointer">
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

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

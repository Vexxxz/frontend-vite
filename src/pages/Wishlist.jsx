import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";

const API_URL = import.meta.env.VITE_API_URL;

const IconRequest = () => (
  <svg
    className="w-6 h-6"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const IconClipboard = () => (
  <svg
    className="w-8 h-8"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round">
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
  </svg>
);

const IconSearch = () => (
  <svg
    className="w-8 h-8"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const IconTrash = () => (
  <svg
    className="w-3.5 h-3.5 mr-1.5"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

const IconTag = () => (
  <svg
    className="w-3.5 h-3.5 mr-1"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const IconClock = () => (
  <svg
    className="w-3.5 h-3.5 mr-1"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

export default function Wishlist() {
  const { token } = useAuth?.() || {};
  const [items, setItems] = useState([]);
  const [allWishlists, setAllWishlists] = useState([]);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [activeTab, setActiveTab] = useState("my");

  const authHeaders = useMemo(() => {
    const savedToken =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token") ||
      token ||
      "";

    return {
      "Content-Type": "application/json",
      Authorization: savedToken ? `Bearer ${savedToken}` : "",
    };
  }, [token]);

  const request = useCallback(
    async (url, options = {}) => {
      const res = await fetch(url, {
        ...options,
        headers: {
          ...authHeaders,
          ...(options.headers || {}),
        },
        credentials: "include",
      });

      const text = await res.text();
      let data = null;

      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = { raw: text };
      }

      if (!res.ok) {
        const message =
          data?.message ||
          data?.error ||
          data?.raw ||
          `Request failed with status ${res.status}`;
        throw new Error(message);
      }

      return data;
    },
    [authHeaders],
  );

  const fetchData = useCallback(async () => {
    setFetching(true);
    try {
      const [wishlistData, categoryData] = await Promise.all([
        request(`${API_URL}/api/wishlist`).catch(() => ({ items: [] })),
        request(`${API_URL}/api/categories`).catch(() => ({ categories: [] })),
      ]);

      let globalData = { items: [] };
      try {
        globalData = await request(`${API_URL}/api/wishlist/all`);
      } catch (e) {
        console.warn("Backend /api/wishlist/all unavailable", e);
      }

      setItems(wishlistData.items || []);
      setCategories(categoryData.categories || []);
      setAllWishlists(globalData.items || []);
    } catch (error) {
      toast.error(error.message || "Gagal memuat data");
    } finally {
      setFetching(false);
    }
  }, [request]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Nama barang wajib diisi");
      return;
    }

    setLoading(true);
    try {
      await request(`${API_URL}/api/wishlist`, {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          categoryId: categoryId || null,
        }),
      });

      toast.success("Wishlist berhasil ditambahkan");
      setTitle("");
      setCategoryId("");
      fetchData();
      setActiveTab("my");
    } catch (error) {
      toast.error(error.message || "Gagal menambahkan wishlist");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus wishlist ini?")) return;

    try {
      await request(`${API_URL}/api/wishlist/${id}`, {
        method: "DELETE",
      });

      toast.success("Wishlist berhasil dihapus");
      setItems((prev) => prev.filter((item) => item.id !== id));
      setAllWishlists((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      toast.error(error.message || "Gagal menghapus wishlist");
    }
  };

  const getCategoryName = (id) => {
    const found = categories.find((c) => String(c.id) === String(id));
    return found ? found.name : "Tanpa kategori";
  };

  const displayItems = activeTab === "my" ? items : allWishlists;

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 text-green-700 text-xs font-semibold mb-2 border border-green-100 cursor-default">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Reshare Papan Request
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight cursor-default">
            Papan{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
              Request
            </span>
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl text-sm sm:text-base leading-relaxed cursor-default">
            Tulis barang yang kamu butuhkan atau eksplorasi daftar barang yang
            sedang dicari oleh pengguna lain.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="lg:col-span-2 h-fit static lg:sticky lg:top-24 z-10">
            <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center text-green-600 border border-green-100">
                  <IconRequest />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-950 cursor-default">
                    Tambah Request
                  </h2>
                  <p className="text-xs text-slate-500 font-medium cursor-default">
                    Buat daftar barang yang kamu cari
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide cursor-default">
                    Nama barang
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Kulkas bekas, meja belajar"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-green-400 focus:ring-4 focus:ring-green-100 outline-none transition-all placeholder-slate-400 font-medium cursor-text"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide cursor-default">
                    Kategori
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-green-400 focus:ring-4 focus:ring-green-100 outline-none transition-all font-medium text-slate-900 cursor-pointer">
                    <option value="">Tanpa kategori</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 cursor-default">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <span className="font-semibold text-green-700">Tips:</span>{" "}
                    Tulis nama spesifik agar donatur mudah mencocokkan.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white text-sm font-bold shadow-lg shadow-green-500/10 hover:shadow-green-500/20 hover:scale-[1.01] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                  {loading ? "Menyimpan..." : "Tambah Request"}
                </button>
              </form>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-3">
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-1.5 flex gap-1 mb-6">
              <button
                onClick={() => setActiveTab("my")}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === "my"
                    ? "bg-green-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}>
                Request Saya
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] cursor-pointer ${activeTab === "my" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"}`}>
                  {items.length}
                </span>
              </button>
              <button
                onClick={() => setActiveTab("all")}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === "all"
                    ? "bg-green-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}>
                Semua Request
              </button>
            </div>

            {fetching ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-24 rounded-2xl bg-white border border-slate-100 animate-pulse"
                  />
                ))}
              </div>
            ) : displayItems.length === 0 ? (
              <div className="text-center py-16 px-6 rounded-2xl border border-dashed border-slate-200 bg-white shadow-inner cursor-default">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 mb-4">
                  {activeTab === "my" ? <IconClipboard /> : <IconSearch />}
                </div>
                <h3 className="text-lg font-bold text-slate-950 mb-1">
                  {activeTab === "my"
                    ? "Papan Request Kosong"
                    : "Belum Ada Request"}
                </h3>
                <p className="text-slate-500 text-sm max-w-sm mx-auto leading-relaxed">
                  {activeTab === "my"
                    ? "Tambahkan barang yang kamu butuhkan di sebelah kiri untuk mulai menerima donasi."
                    : "Saat ini belum ada pengguna lain yang membuat request barang publik."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {displayItems.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      layout
                      className="group bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-sm hover:border-green-100 hover:shadow-md transition-all duration-300">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0 cursor-default">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-2.5">
                            <span className="inline-flex items-center text-[11px] font-bold text-green-700 uppercase tracking-wide">
                              <IconTag />
                              {getCategoryName(item.category_id)}
                            </span>
                            <span className="inline-flex items-center text-[11px] text-slate-500 font-medium">
                              <IconClock />
                              {new Date(item.created_at).toLocaleDateString(
                                "id-ID",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          </div>
                          <h3 className="text-base sm:text-lg font-bold text-slate-950 leading-snug mb-1 font-sans group-hover:text-green-700 transition-colors">
                            {item.title}
                          </h3>
                          {activeTab === "all" && (
                            <p className="text-xs text-slate-500 font-medium mt-1">
                              Oleh:{" "}
                              <span className="font-semibold text-slate-800">
                                {item.user_name || "Pengguna Reshare"}
                              </span>
                            </p>
                          )}
                        </div>

                        {activeTab === "my" && (
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="shrink-0 flex items-center px-3 py-1.5 rounded-lg bg-slate-50 text-rose-600 hover:bg-rose-50 font-bold text-xs transition-colors border border-slate-100 hover:border-rose-100 shadow-sm hover:shadow cursor-pointer">
                            <IconTrash />
                            Hapus
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import axios from "axios";

const IconBell = () => (
  <svg
    className="w-5 h-5 text-indigo-600"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9z" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const IconCheck = () => (
  <svg
    className="w-5 h-5 text-emerald-600"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const IconX = () => (
  <svg
    className="w-5 h-5 text-rose-600"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const IconHeart = () => (
  <svg
    className="w-5 h-5 text-purple-600"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const IconSparkles = () => (
  <svg
    className="w-5 h-5 text-amber-600"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round">
    <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707" />
  </svg>
);

const IconTrash = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

const IconInbox = () => (
  <svg
    className="w-12 h-12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1}
    strokeLinecap="round"
    strokeLinejoin="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

const IconRefresh = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const IconCheckAll = () => (
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round">
    <polyline points="18 6 7 17 2 12" />
    <polyline points="22 10 11 21 6 16" />
  </svg>
);

const IconClock = () => (
  <svg
    className="w-3.5 h-3.5 mr-1.5"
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

export default function NotificationPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  const handleItemClick = async (notif) => {
    if (notif.data?.requestId) {
      try {
        const { data } = await axios.get(
          `/api/requests/${notif.data.requestId}`,
        );
        if (data.success && data.itemId) {
          navigate(`/item/${data.itemId}`);
        } else {
          toast.error("Yah, data barangnya udah nggak ada nih.");
        }
      } catch {
        toast.error("Waduh, gagal ngebuka data barangnya.");
      }
    }
  };

  const fetchNotifications = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) setIsRefreshing(true);

    const startTime = Date.now();

    try {
      const { data } = await axios.get("/api/notifications");

      if (isManualRefresh) {
        const elapsedTime = Date.now() - startTime;
        const remainingTime = 800 - elapsedTime;
        if (remainingTime > 0) {
          await new Promise((resolve) => setTimeout(resolve, remainingTime));
        }
      }

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        sessionStorage.removeItem("token");
        localStorage.removeItem("token");
        toast.error("Sesi kamu udah habis nih, login ulang yuk!");
        window.location.href = "/sign-in";
      } else {
        toast.error("Gagal narik data notifikasi.");
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      await axios.patch(`/api/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      toast.error("Gagal nandain notif, coba lagi ya.");
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.patch("/api/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success("Sip! Semua notif udah ditandai dibaca.");
    } catch {
      toast.error("Gagal nandain semua notif.");
    }
  };

  const deleteNotification = async (id) => {
    try {
      await axios.delete(`/api/notifications/${id}`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success("Notifikasi berhasil dihapus.");
    } catch {
      toast.error("Gagal ngapus notifikasi.");
    }
  };

  const getNotificationStyle = (type, isRead) => {
    const base = isRead ? "opacity-75 grayscale-[50%]" : "opacity-100";
    switch (type) {
      case "request_received":
        return {
          wrapper: `bg-blue-50 text-blue-600 border-blue-100 ${base}`,
          bg: "bg-blue-500",
        };
      case "request_approved":
        return {
          wrapper: `bg-emerald-50 text-emerald-600 border-emerald-100 ${base}`,
          bg: "bg-emerald-500",
        };
      case "request_rejected":
        return {
          wrapper: `bg-rose-50 text-rose-600 border-rose-100 ${base}`,
          bg: "bg-rose-500",
        };
      case "item_donated":
        return {
          wrapper: `bg-purple-50 text-purple-600 border-purple-100 ${base}`,
          bg: "bg-purple-500",
        };
      case "wishlist_match":
        return {
          wrapper: `bg-amber-50 text-amber-600 border-amber-100 ${base}`,
          bg: "bg-amber-500",
        };
      default:
        return {
          wrapper: `bg-slate-100 text-slate-600 border-slate-200 ${base}`,
          bg: "bg-slate-500",
        };
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "request_received":
        return <IconBell />;
      case "request_approved":
        return <IconCheck />;
      case "request_rejected":
        return <IconX />;
      case "item_donated":
        return <IconHeart />;
      case "wishlist_match":
        return <IconSparkles />;
      default:
        return <IconBell />;
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "unread") return !n.isRead;
    if (filter === "read") return n.isRead;
    return true;
  });

  const formatTimeAgo = (iso) => {
    const diff = Math.floor((Date.now() - new Date(iso)) / 60000);
    if (diff < 1) return "Baru aja";
    if (diff < 60) return `${diff} menit yang lalu`;
    if (diff < 1440) return `${Math.floor(diff / 60)} jam yang lalu`;
    return `${Math.floor(diff / 1440)} hari yang lalu`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50/50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4 shadow-sm" />
          <p className="text-base text-slate-600 font-medium animate-pulse">
            Bentar ya, lagi muat notif...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50/30 font-sans pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white shadow-sm border border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider mb-4 cursor-default">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Update Terbaru
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-2 cursor-default">
              Notifikasi
            </h1>
            <p className="text-base text-slate-500 cursor-default">
              {unreadCount > 0
                ? `Kamu punya ${unreadCount} notif baru yang belum dibaca nih.`
                : "Semua notif udah kamu baca. Santai dulu~"}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3">
            <button
              onClick={() => fetchNotifications(true)}
              disabled={isRefreshing}
              className="flex items-center gap-2 px-5 py-3 bg-white text-slate-700 hover:text-green-700 border border-slate-200 hover:border-green-300 rounded-xl font-bold text-sm shadow-sm hover:shadow transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed group min-w-32.5 justify-center">
              <span
                className={
                  isRefreshing
                    ? "animate-spin text-green-600"
                    : "group-hover:text-green-600 transition-colors"
                }>
                <IconRefresh />
              </span>
              {isRefreshing ? "Memuat..." : "Refresh"}
            </button>

            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl font-bold text-sm shadow-md shadow-green-500/20 hover:shadow-lg hover:shadow-green-500/30 transition-all cursor-pointer transform hover:-translate-y-0.5">
                <IconCheckAll />
                Tandai Semua Dibaca
              </button>
            )}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-4xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex bg-slate-200/60 p-1.5 rounded-2xl gap-1 w-full sm:w-auto overflow-x-auto no-scrollbar">
              {[
                { key: "all", label: "Semua", count: notifications.length },
                { key: "unread", label: "Belum Dibaca", count: unreadCount },
                { key: "read", label: "Sudah Dibaca" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`flex-1 min-w-30 py-3 px-4 text-sm font-bold rounded-xl transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 ${
                    filter === tab.key
                      ? "bg-white text-green-700 shadow-sm"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"
                  }`}>
                  {tab.label}
                  {tab.count !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] ${filter === tab.key ? "bg-green-100 text-green-700" : "bg-slate-200 text-slate-500"}`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-6 min-h-100">
            <AnimatePresence mode="popLayout">
              {filteredNotifications.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center justify-center py-20 px-6 text-center h-full border-2 border-dashed border-slate-100 rounded-3xl cursor-default">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-6 border border-slate-100">
                    <IconInbox />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-800 mb-2">
                    {filter === "unread"
                      ? "Mantap! Udah kebaca semua."
                      : "Kotak Notif Masih Kosong"}
                  </h3>
                  <p className="text-base text-slate-500 max-w-sm mx-auto leading-relaxed">
                    {filter === "unread"
                      ? "Kamu udah nyimak semua info terbaru. Pantengin terus buat update selanjutnya ya."
                      : "Belum ada info atau kabar baru buat kamu di kategori ini."}
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  {filteredNotifications.map((notif) => {
                    const styles = getNotificationStyle(
                      notif.type,
                      notif.isRead,
                    );
                    return (
                      <motion.div
                        key={notif.id}
                        layout
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{
                          opacity: 0,
                          scale: 0.95,
                          transition: { duration: 0.2 },
                        }}
                        onClick={() => {
                          if (!notif.isRead) markAsRead(notif.id);
                          if (
                            notif.type === "request_approved" ||
                            notif.type === "wishlist_match"
                          ) {
                            handleItemClick(notif);
                          }
                        }}
                        className={`group relative flex flex-col sm:flex-row gap-5 p-5 sm:p-6 rounded-2xl transition-all duration-300 cursor-pointer overflow-hidden border ${
                          notif.isRead
                            ? "bg-white border-slate-100 hover:border-slate-300 hover:shadow-md"
                            : "bg-white border-green-200 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.15)] hover:shadow-[0_8px_25px_-4px_rgba(16,185,129,0.25)] hover:-translate-y-1"
                        }`}>
                        {!notif.isRead && (
                          <div
                            className={`absolute left-0 top-0 bottom-0 w-1.5 ${styles.bg}`}
                          />
                        )}

                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border ${styles.wrapper}`}>
                          {getNotificationIcon(notif.type)}
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                            <div>
                              <h3
                                className={`text-lg font-bold mb-1.5 leading-tight transition-colors ${
                                  notif.isRead
                                    ? "text-slate-700 group-hover:text-slate-900"
                                    : "text-slate-900 group-hover:text-green-700"
                                }`}>
                                {notif.title}
                              </h3>
                              <p
                                className={`text-base mb-3 leading-relaxed ${
                                  notif.isRead
                                    ? "text-slate-500"
                                    : "text-slate-600 font-medium"
                                }`}>
                                {notif.message}
                              </p>
                              <div className="flex items-center text-sm font-semibold text-slate-400">
                                <IconClock />
                                {formatTimeAgo(notif.createdAt)}
                              </div>
                            </div>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(notif.id);
                              }}
                              className="self-end sm:self-start p-2.5 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-transparent hover:border-rose-100 transition-all cursor-pointer opacity-0 group-hover:opacity-100 shadow-sm shrink-0">
                              <IconTrash />
                            </button>
                          </div>

                          {notif.data?.itemTitle && (
                            <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100 transition-colors group-hover:bg-slate-100/70">
                              <p className="text-sm font-bold text-slate-700 truncate">
                                <span className="text-slate-400 font-medium mr-2">
                                  Terkait Barang:
                                </span>
                                {notif.data.itemTitle}
                              </p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

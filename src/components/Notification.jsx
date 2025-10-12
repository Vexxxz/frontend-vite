import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";

const AUTOPOLL_INTERVAL = 30000;
const MAX_DISPLAY = 5;

export default function NotificationDropdown() {
  const [notes, setNotes] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const controllerRef = useRef();
  const retryAfterRef = useRef(AUTOPOLL_INTERVAL);
  const timerRef = useRef();
  const nav = useNavigate();

  const fetchNotes = async () => {
    controllerRef.current?.abort();
    controllerRef.current = new AbortController();
    try {
      const token =
        sessionStorage.getItem("token") || localStorage.getItem("token");
      const res = await fetch("/api/notifications/unread", {
        signal: controllerRef.current.signal,
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 429) {
        const ra = res.headers.get("retry-after");
        retryAfterRef.current = ra ? Number(ra) * 1000 : retryAfterRef.current;
        throw new Error("Rate limited");
      }
      if (!res.ok) throw new Error(res.status);
      const { notifications, unreadCount } = await res.json();
      setNotes(notifications.slice(0, MAX_DISPLAY));
      setUnread(unreadCount);
      retryAfterRef.current = AUTOPOLL_INTERVAL;
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (!open) {
      clearTimeout(timerRef.current);
      controllerRef.current?.abort();
      return;
    }
    fetchNotes();
    timerRef.current = setTimeout(function poll() {
      fetchNotes();
      timerRef.current = setTimeout(poll, retryAfterRef.current);
    }, retryAfterRef.current);
    return () => {
      clearTimeout(timerRef.current);
      controllerRef.current?.abort();
    };
  }, [open]);

  const onClick = async (n) => {
    try {
      const token =
        sessionStorage.getItem("token") || localStorage.getItem("token");
      await fetch(`/api/notifications/${n.id}/read`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchNotes();
    } catch (error) {
      console.error(error);
    }
    const path =
      {
        request_approved: `/item/${n.itemId}`,
        request_rejected: `/item/${n.itemId}`,
        item_donated: `/item/${n.itemId}`,
        new_request: `/approval/${n.requestId}`,
        request_cancelled: "/my-items",
      }[n.type] || "/dashboard";
    setOpen(false);
    nav(path);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 hover:text-green-600 cursor-pointer">
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9zM13.73 21a2 2 0 01-3.46 0"
          />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute right-0 mt-2 w-11/12 max-w-sm bg-white rounded-2xl shadow-lg border border-gray-200 z-50 sm:w-80">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-semibold text-gray-900">Notifikasi</h3>
              <Link
                to="/notifications"
                onClick={() => setOpen(false)}
                className="text-sm text-green-600 hover:text-green-700">
                Lihat Semua
              </Link>
            </div>
            <div className="max-h-72 overflow-y-auto">
              {notes.length === 0 ? (
                <div className="p-8 text-center text-gray-400">
                  <svg
                    className="w-16 h-16 mx-auto mb-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9zM13.73 21a2 2 0 01-3.46 0"
                    />
                  </svg>
                  <p className="font-medium">Tidak ada notifikasi baru</p>
                </div>
              ) : (
                notes.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => onClick(n)}
                    className="p-3 hover:bg-gray-50 border-b last:border-b-0 cursor-pointer">
                    <div className="flex space-x-3">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mt-2"></span>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {n.title}
                        </p>
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {n.message}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(n.createdAt).toLocaleString("id-ID")}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

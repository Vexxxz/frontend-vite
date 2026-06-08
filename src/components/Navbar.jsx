import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { motion, AnimatePresence } from "framer-motion";
import NotificationDropdown from "./Notification";
import axios from "axios";

const MAX_HISTORY = 5;
const DEBOUNCE = 300;
const SCROLL_THRESHOLD = 100;
const MIN_SEARCH_LENGTH = 3;

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const nav = useNavigate();
  const [userMenu, setUserMenu] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [q, setQ] = useState("");
  const [avatarErr, setAvatarErr] = useState(false);
  const [sug, setSug] = useState([]);
  const [hist, setHist] = useState([]);
  const [showSug, setShowSug] = useState(false);
  const [lastY, setLastY] = useState(0);
  const [visible, setVisible] = useState(true);
  const [hasNewRequest, setHasNewRequest] = useState(false);

  const refs = {
    menu: useRef(),
    suggest: useRef(),
    input: useRef(),
    timer: useRef(),
  };

  useEffect(() => {
    setHist(
      JSON.parse(localStorage.getItem("searchHistory") || "[]").slice(
        0,
        MAX_HISTORY,
      ),
    );
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          setVisible(!(y > lastY && y > SCROLL_THRESHOLD));
          setLastY(y);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lastY]);

  useEffect(() => {
    const onClick = (e) => {
      if (refs.menu.current && !refs.menu.current.contains(e.target))
        setUserMenu(false);
      if (refs.suggest.current && !refs.suggest.current.contains(e.target))
        setShowSug(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [refs.menu, refs.suggest]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setUserMenu(false);
        setShowSug(false);
        setMobileMenu(false);
      }
      if (e.key === "/" && e.ctrlKey) {
        e.preventDefault();
        refs.input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [refs.input]);

  useEffect(() => {
    if (user?.role === "admin") {
      const checkPending = async () => {
        try {
          const { data } = await axios.get("/api/admin/dashboard");
          setHasNewRequest((data.stats.pendingVerifications || 0) > 0);
        } catch {
          setHasNewRequest(false);
        }
      };
      checkPending();
      const interval = setInterval(checkPending, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated) {
      const interval = setInterval(() => {
        window.dispatchEvent(new Event("refreshNotifications"));
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const fetchSug = useCallback(
    (qr) => {
      if (!qr.trim() || qr.length < MIN_SEARCH_LENGTH) {
        setSug([]);
        return;
      }
      clearTimeout(refs.timer.current);
      refs.timer.current = setTimeout(async () => {
        try {
          const token = localStorage.getItem("token");
          const scheduleWork = (callback) => {
            if (window.requestIdleCallback) {
              window.requestIdleCallback(callback);
            } else {
              setTimeout(callback, 1);
            }
          };
          scheduleWork(async () => {
            const res = await fetch(
              `/api/items/search/suggestions?q=${encodeURIComponent(qr)}`,
              {
                headers: {
                  "Content-Type": "application/json",
                  ...(token && { Authorization: `Bearer ${token}` }),
                },
              },
            );
            const { suggestions = [] } = res.ok ? await res.json() : {};
            setSug(suggestions);
          });
        } catch {
          setSug([]);
        }
      }, DEBOUNCE);
    },
    [refs.timer],
  );

  const onChange = (e) => {
    const v = e.target.value;
    setQ(v);
    setShowSug(true);
    fetchSug(v);
  };

  const onSubmit = (e, t = q) => {
    if (e) e.preventDefault();
    const term = t.trim();
    if (!term) return;
    nav(`/browse?search=${encodeURIComponent(term)}`);
    const h = [term, ...hist.filter((x) => x !== term)].slice(0, MAX_HISTORY);
    localStorage.setItem("searchHistory", JSON.stringify(h));
    setHist(h);
    setQ(term);
    setShowSug(false);
  };

  const onLogout = () => {
    logout();
    nav("/sign-in");
    setUserMenu(false);
    setMobileMenu(false);
  };

  const Avatar = () => {
    const c = (user?.username || user?.fullname || "U")[0].toUpperCase();
    if (user?.avatar && !avatarErr) {
      return (
        <img
          src={user.avatar}
          onError={() => setAvatarErr(true)}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover shadow-sm cursor-pointer border border-slate-200 hover:border-emerald-500 transition-all duration-300"
          alt="User avatar"
        />
      );
    }
    return (
      <div className="w-10 h-10 sm:w-11 sm:h-11 bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center rounded-full shadow-sm cursor-pointer border border-transparent hover:border-emerald-300 transition-all duration-300">
        <span className="text-white font-bold sm:text-lg">{c}</span>
      </div>
    );
  };

  return (
    <>
      <nav
        className={`fixed top-0 inset-x-0 h-16 sm:h-20 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 transition-transform duration-300 ${
          visible ? "translate-y-0" : "-translate-y-full"
        }`}>
        <div className="flex items-center justify-between h-full max-w-7xl mx-auto px-4 sm:px-6">
          <Link
            to={isAuthenticated ? "/home" : "/"}
            className="text-3xl font-black text-slate-950 tracking-tighter cursor-pointer hover:opacity-80 transition-opacity">
            RESHARE<span className="text-emerald-500">.</span>
          </Link>

          {isAuthenticated ? (
            <>
              <div
                ref={refs.suggest}
                className="hidden md:flex flex-1 max-w-lg mx-8 relative">
                <form onSubmit={onSubmit} className="relative w-full">
                  <svg
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="8" strokeWidth="2" />
                    <line
                      x1="21"
                      y1="21"
                      x2="16.65"
                      y2="16.65"
                      strokeWidth="2"
                    />
                  </svg>
                  <input
                    ref={refs.input}
                    value={q}
                    onChange={onChange}
                    onFocus={() => setShowSug(true)}
                    placeholder="Cari barang donasi..."
                    className="w-full h-12 pl-12 pr-4 text-[15px] bg-slate-100/50 border border-slate-200/80 rounded-full focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all duration-300 text-slate-900 placeholder-slate-400"
                  />
                </form>
                <AnimatePresence>
                  {showSug && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-xl border border-slate-100 rounded-2xl shadow-xl z-50 overflow-hidden">
                      <div className="max-h-60 overflow-auto py-2">
                        {!q && hist.length > 0 && (
                          <div className="px-5 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Pencarian Terakhir
                          </div>
                        )}
                        {!q &&
                          hist.map((h) => (
                            <button
                              key={h}
                              onClick={(e) => onSubmit(e, h)}
                              className="w-full text-left px-5 py-2.5 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer flex items-center group">
                              <svg
                                className="w-5 h-5 mr-3 text-slate-400 group-hover:text-emerald-500"
                                fill="currentColor"
                                viewBox="0 0 16 16">
                                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zm-5.242.656a5 5 0 1 1 0-10 5 5 0 0 1 0 10z" />
                              </svg>
                              {h}
                            </button>
                          ))}
                        {q &&
                          sug.length > 0 &&
                          sug.map((s) => (
                            <button
                              key={s}
                              onClick={(e) => onSubmit(e, s)}
                              className="w-full text-left px-5 py-2.5 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer flex items-center group">
                              <svg
                                className="w-5 h-5 mr-3 text-slate-400 group-hover:text-emerald-500"
                                fill="currentColor"
                                viewBox="0 0 16 16">
                                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zm-5.242.656a5 5 0 1 1 0-10 5 5 0 0 1 0 10z" />
                              </svg>
                              {s}
                            </button>
                          ))}
                        {q &&
                          sug.length === 0 &&
                          q.length >= MIN_SEARCH_LENGTH && (
                            <div className="px-5 py-3 text-sm text-slate-400 italic">
                              Tidak ada saran untuk "{q}"
                            </div>
                          )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="hidden md:flex items-center space-x-3">
                <Link
                  to="/add-item"
                  className="px-7 py-2.5 mr-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[15px] font-bold rounded-full hover:from-emerald-600 hover:to-teal-600 shadow-lg shadow-emerald-500/20 transform hover:scale-105 active:scale-95 transition-all cursor-pointer">
                  Donasi
                </Link>

                {user.role === "admin" && (
                  <Link
                    to="/admin/verifications"
                    className="relative p-2.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-all cursor-pointer flex items-center justify-center group"
                    title="Verifikasi KTP">
                    <svg
                      className="w-6 h-6 transform group-hover:scale-110 transition-transform"
                      viewBox="0 -2 28 28"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <path d="M20.341 2.105l-7.576-2.525a2 2 0 00-1.53 0L3.659 2.105A2 2 0 002 4.071v8.627c0 3.157 1.502 6.137 4.046 7.993l5.295 3.903a2 2 0 002.318 0l5.295-3.903C20.498 18.835 22 15.855 22 12.499V4.071a2 2 0 00-1.659-1.966z" />
                      <path fill="currentColor" d="M9 12l2 2 4-4" />
                    </svg>
                    {hasNewRequest && (
                      <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full"></span>
                    )}
                  </Link>
                )}

                <Link
                  to="/wishlist"
                  className="relative p-2.5 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-all cursor-pointer flex items-center justify-center group"
                  title="Wishlist">
                  <svg
                    className="w-6 h-6 transform group-hover:scale-110 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </Link>

                <div className="text-slate-500 hover:text-emerald-600 transition-colors flex items-center justify-center">
                  <NotificationDropdown />
                </div>

                <div ref={refs.menu} className="relative ml-2">
                  <button
                    onClick={() => setUserMenu((v) => !v)}
                    className="p-0.5 flex items-center rounded-full transition-all transform active:scale-95">
                    <Avatar />
                  </button>
                  <AnimatePresence>
                    {userMenu && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 10 }}
                        transition={{
                          type: "spring",
                          damping: 20,
                          stiffness: 300,
                        }}
                        style={{ originX: "90%", originY: "0%" }}
                        className="absolute right-0 top-full mt-3 w-56 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-50 overflow-hidden">
                        {[
                          { to: "/edit-profile", label: "Edit Profil" },
                          { to: "/my-donations", label: "Donasi Saya" },
                          { to: "/approvals", label: "Permintaan Masuk" },
                          { to: "/history", label: "Riwayat" },
                        ].map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setUserMenu(false)}
                            className="block px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50 hover:text-emerald-600 transition-colors cursor-pointer">
                            {item.label}
                          </Link>
                        ))}
                        <div className="my-2 border-t border-slate-100"></div>
                        <button
                          onClick={onLogout}
                          className="w-full text-left px-5 py-2.5 font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer">
                          Keluar
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="md:hidden flex items-center space-x-2">
                <Link
                  to="/wishlist"
                  className="p-2 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-all cursor-pointer">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </Link>

                <div className="text-slate-500 flex items-center justify-center">
                  <NotificationDropdown />
                </div>

                <button
                  onClick={() => setMobileMenu((v) => !v)}
                  className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-full transition-all cursor-pointer">
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                    strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center space-x-3 sm:space-x-4">
              <Link
                to="/sign-in"
                className="font-bold text-slate-600 hover:text-emerald-600 transition-colors cursor-pointer">
                Masuk
              </Link>
              <Link
                to="/sign-up"
                className="font-bold bg-emerald-600 text-white px-6 py-2.5 rounded-full hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 hover:scale-105 active:scale-95 cursor-pointer">
                Daftar
              </Link>
            </div>
          )}
        </div>
      </nav>

      <AnimatePresence>
        {mobileMenu && (
          <div className="fixed inset-0 z-60 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setMobileMenu(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 bottom-0 w-72 bg-white shadow-2xl overflow-y-auto">
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <span className="text-xl font-black text-emerald-600 tracking-tighter">
                    RESHARE
                  </span>
                  <button
                    onClick={() => setMobileMenu(false)}
                    className="p-2 text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full transition-colors">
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
                  </button>
                </div>

                {isAuthenticated ? (
                  <>
                    <div className="relative">
                      <input
                        value={q}
                        onChange={onChange}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            onSubmit(e);
                            setMobileMenu(false);
                          }
                        }}
                        placeholder="Cari barang..."
                        className="w-full h-12 px-5 bg-slate-100 border-none rounded-full focus:ring-2 focus:ring-emerald-500/20 outline-none placeholder-slate-400"
                      />
                    </div>
                    <Link
                      to="/add-item"
                      onClick={() => setMobileMenu(false)}
                      className="flex items-center justify-center w-full px-5 py-3.5 bg-emerald-500 text-slate-900 rounded-full font-semibold shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-colors">
                      Donasi Barang
                    </Link>
                    <div className="space-y-1 pt-4 border-t border-slate-100">
                      {[
                        { to: "/wishlist", label: "Wishlist Barang" },
                        { to: "/edit-profile", label: "Edit Profil" },
                        { to: "/my-donations", label: "Donasi Saya" },
                        { to: "/approvals", label: "Permintaan Masuk" },
                        { to: "/history", label: "Riwayat" },
                      ].map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileMenu(false)}
                          className={`block px-5 py-3.5 rounded-2xl transition-all ${
                            item.to === "/wishlist"
                              ? "text-rose-600 hover:bg-rose-50 font-bold"
                              : "text-slate-700 hover:bg-slate-50 hover:text-emerald-600 font-medium"
                          }`}>
                          {item.label}
                        </Link>
                      ))}
                    </div>
                    <button
                      onClick={onLogout}
                      className="w-full text-left px-5 py-3.5 text-rose-600 hover:bg-rose-50 rounded-2xl font-bold transition-colors">
                      Keluar
                    </button>
                  </>
                ) : (
                  <div className="space-y-3 mt-4">
                    <Link
                      to="/sign-in"
                      onClick={() => setMobileMenu(false)}
                      className="block text-center px-5 py-3.5 bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors rounded-full font-bold">
                      Masuk
                    </Link>
                    <Link
                      to="/sign-up"
                      onClick={() => setMobileMenu(false)}
                      className="block text-center px-5 py-3.5 bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/20 rounded-full font-bold">
                      Daftar
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

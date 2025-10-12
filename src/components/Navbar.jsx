import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import NotificationDropdown from "./Notification";
import axios from "axios";

const MAX_HISTORY = 5;
const DEBOUNCE = 1000;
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
        MAX_HISTORY
      )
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
              }
            );
            const { suggestions = [] } = res.ok ? await res.json() : {};
            setSug(suggestions);
          });
        } catch {
          setSug([]);
        }
      }, DEBOUNCE);
    },
    [refs.timer]
  );

  const onChange = (e) => {
    const v = e.target.value;
    setQ(v);
    setShowSug(true);
    fetchSug(v);
  };

  const onSubmit = (e, t = q) => {
    e.preventDefault();
    const term = t.trim();
    if (!term) return;
    nav(`/browse?search=${encodeURIComponent(term)}`);
    const h = [term, ...hist.filter((x) => x !== term)].slice(0, MAX_HISTORY);
    localStorage.setItem("searchHistory", JSON.stringify(h));
    setHist(h);
    setQ("");
    setShowSug(false);
  };

  const onLogout = () => {
    logout();
    nav("/sign-in");
    setUserMenu(false);
    setMobileMenu(false);
  };

  const Avatar = () => {
    const c = (user.username || user.fullname || "U")[0].toUpperCase();
    if (user.avatar && !avatarErr) {
      return (
        <img
          src={user.avatar}
          onError={() => setAvatarErr(true)}
          className="w-10 h-10 rounded-full object-cover shadow-md cursor-pointer"
        />
      );
    }
    return (
      <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center rounded-full shadow-md cursor-pointer">
        <span className="text-white font-bold">{c}</span>
      </div>
    );
  };

  return (
    <>
      <nav
        className={`fixed top-0 inset-x-0 h-16 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200/50 shadow-sm transition-all duration-300 ${
          visible ? "translate-y-0" : "-translate-y-full"
        }`}>
        <div className="flex items-center justify-between h-full max-w-7xl mx-auto px-4 sm:px-6">
          <Link
            to={isAuthenticated ? "/home" : "/"}
            className="text-2xl sm:text-3xl tracking-wider font-black bg-gradient-to-r from-green-800 via-emerald-900 to-green-700 bg-clip-text text-transparent hover:from-green-700 hover:via-emerald-800 hover:to-green-600 transition-all duration-300 transform hover:scale-105 cursor-pointer">
            RESHARE
          </Link>
          {isAuthenticated ? (
            <>
              <div
                ref={refs.suggest}
                className="hidden md:flex flex-1 max-w-lg mx-8 relative">
                <form onSubmit={onSubmit} className="relative w-full">
                  <svg
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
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
                    placeholder="Cari barang donasi..."
                    className="w-full h-11 pl-10 pr-4 text-sm bg-dimgray-100/10 border border-gray-200/80 rounded-xl focus:bg-white focus:border-darkgreen focus:ring-2 focus:ring-darkgreen/20 outline-none transition duration-300 text-gray-900 placeholder-gray-500"
                  />
                </form>
                {showSug && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-md border border-gray-200/80 rounded-xl shadow-xl z-50">
                    <div className="max-h-60 overflow-auto">
                      {!q &&
                        hist.map((h) => (
                          <button
                            key={h}
                            onClick={(e) => onSubmit(e, h)}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer flex items-center">
                            <svg
                              className="w-4 h-4 mr-2 text-gray-400"
                              fill="currentColor"
                              viewBox="0 0 16 16">
                              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zm-5.242.656a5 5 0 1 1 0-10 5 5 0 0 1 0 10z" />
                            </svg>
                            {h}
                          </button>
                        ))}
                      {sug.map((s) => (
                        <button
                          key={s}
                          onClick={(e) => onSubmit(e, s)}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer flex items-center">
                          <svg
                            className="w-4 h-4 mr-2 text-gray-400"
                            fill="currentColor"
                            viewBox="0 0 16 16">
                            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85zm-5.242.656a5 5 0 1 1 0-10 5 5 0 0 1 0 10z" />
                          </svg>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="hidden md:flex items-center space-x-4">
                <Link
                  to="/add-item"
                  className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl transform hover:scale-105 transition cursor-pointer">
                  Donasi
                </Link>
                {user.role === "admin" && (
                  <Link
                    to="/admin/verifications"
                    className="relative p-2 hover:text-green-600 transition-colors cursor-pointer flex items-center justify-center"
                    title="Verifikasi KTP">
                    <svg
                      className="w-6 h-6"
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
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
                    )}
                  </Link>
                )}
                <NotificationDropdown />
                <div ref={refs.menu} className="relative">
                  <button
                    onClick={() => setUserMenu((v) => !v)}
                    className="p-2 flex items-center rounded-lg transform hover:scale-105 transition cursor-pointer">
                    <Avatar />
                  </button>
                  {userMenu && (
                    <div className="absolute right-0 top-full mt-3 w-56 bg-white/95 backdrop-blur-md rounded-xl shadow-xl border border-gray-200/80 py-2 z-50">
                      {[
                        "/edit-profile",
                        "/my-donations",
                        "/approvals",
                        "/history",
                      ].map((to) => (
                        <Link
                          key={to}
                          to={to}
                          onClick={() => setUserMenu(false)}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer">
                          {to
                            .split("/")[1]
                            .split("-")
                            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                            .join(" ")}
                        </Link>
                      ))}
                      <button
                        onClick={onLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer">
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="md:hidden flex items-center space-x-2">
                <NotificationDropdown />
                <button
                  onClick={() => setMobileMenu((v) => !v)}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition cursor-pointer">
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
            <div className="flex items-center space-x-4">
              <Link
                to="/sign-in"
                className="px-4 py-2 text-white bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5 cursor-pointer">
                Masuk
              </Link>
              <Link
                to="/sign-up"
                className="px-4 py-2 bg-gradient-to-r from-green-800 via-emerald-900 to-green-700 text-white rounded-xl hover:from-green-700 hover:via-emerald-800 hover:to-green-600 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-0.5 cursor-pointer">
                Daftar
              </Link>
            </div>
          )}
        </div>
      </nav>
      {mobileMenu && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileMenu(false)}
          />
          <div className="absolute top-16 inset-x-0 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-xl">
            <div className="px-4 py-4 space-y-4">
              {isAuthenticated ? (
                <>
                  <input
                    value={q}
                    onChange={onChange}
                    placeholder="Cari barang donasi..."
                    className="w-full h-11 px-4 border rounded-xl"
                  />
                  <Link
                    to="/add-item"
                    onClick={() => setMobileMenu(false)}
                    className="block px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl cursor-pointer">
                    Donasi Barang
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      to="/admin/verifications"
                      onClick={() => setMobileMenu(false)}
                      className="block px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer">
                      Verifikasi KTP
                    </Link>
                  )}
                  {[
                    "/edit-profile",
                    "/my-donations",
                    "/approvals",
                    "/history",
                  ].map((to) => (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setMobileMenu(false)}
                      className="block px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer">
                      {to
                        .split("/")[1]
                        .split("-")
                        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                        .join(" ")}
                    </Link>
                  ))}
                  <button
                    onClick={onLogout}
                    className="block w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer">
                    Keluar
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/"
                    onClick={() => setMobileMenu(false)}
                    className="block px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg cursor-pointer">
                    RESHARE
                  </Link>
                  <Link
                    to="/sign-in"
                    onClick={() => setMobileMenu(false)}
                    className="block px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl cursor-pointer hover:from-orange-600 hover:to-orange-700 transition-all duration-200">
                    Masuk
                  </Link>
                  <Link
                    to="/sign-up"
                    onClick={() => setMobileMenu(false)}
                    className="block px-4 py-3 bg-gradient-to-r from-green-800 via-emerald-900 to-green-700 text-white rounded-xl cursor-pointer hover:from-green-700 hover:via-emerald-800 hover:to-green-600 transition-all duration-300">
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

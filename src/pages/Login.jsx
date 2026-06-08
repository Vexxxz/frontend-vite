import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { motion, AnimatePresence } from "framer-motion";

export default function Login() {
  const [{ email, password }, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showContactSupport, setShowContactSupport] = useState(false);
  const { login, getSavedCredentials } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        if (window.PublicKeyCredential && navigator.credentials) {
          const credential = await navigator.credentials.get({
            password: true,
            mediation: "silent",
          });
          if (credential?.type === "password") {
            setFormData({
              email: credential.id,
              password: credential.password,
            });
            setRememberMe(true);
            return;
          }
        }
        const saved = getSavedCredentials?.();
        if (saved) setFormData({ email: saved.email || "", password: "" });
      } catch (e) {
        void e;
      }
    })();
  }, [getSavedCredentials]);

  const validate = useCallback((name, value) => {
    if (name === "email") {
      if (!value) return "Mohon masukkan email";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        return "Format email salah";
    }
    if (name === "password" && !value) return "Password masih kosong";
    return "";
  }, []);

  const storeCredentials = useCallback(async (email, password) => {
    if (window.PasswordCredential && navigator.credentials) {
      try {
        await navigator.credentials.store(
          new window.PasswordCredential({ id: email, password, name: email }),
        );
      } catch (e) {
        void e;
      }
    }
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const errorMsg =
        validate("email", email) || validate("password", password);
      setTouched({ email: true, password: true });
      if (errorMsg) return setNotice(errorMsg);

      setLoading(true);
      setNotice("");
      setShowContactSupport(false);

      try {
        const result = await login(
          { email: email.trim().toLowerCase(), password: password.trim() },
          rememberMe,
        );

        if (result?.success) {
          if (result.needsVerification) {
            return navigate("/verify-email", {
              state: {
                email: result.user?.email || email,
                message:
                  result.message ||
                  "Silakan verifikasi email Anda terlebih dahulu",
              },
            });
          }
          if (result.user && result.token) {
            if (rememberMe)
              await storeCredentials(email.trim().toLowerCase(), password);
            localStorage.removeItem("pendingVerificationEmail");
            return navigate("/dashboard", { replace: true });
          }
        }

        if (result?.code === "ACCOUNT_SUSPENDED") {
          setShowContactSupport(true);
          setNotice(result.error || "Akun disuspend, hubungi support");
        } else {
          setNotice(
            result?.error ||
              "Email atau password salah. Periksa kembali kredensial Anda.",
          );
        }
      } catch (error) {
        const status = error.response?.status;
        const errorMap = {
          401: "Email atau password salah. Pastikan kredensial Anda benar dan akun tidak terkunci.",
          429: "Terlalu banyak percobaan login. Tunggu 5 menit dan coba lagi.",
          403: "Akses ditolak. Akun mungkin diblokir atau pending verifikasi.",
          ERR_NETWORK:
            "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.",
          ERR_CONNECTION_REFUSED:
            "Koneksi ditolak. Server mungkin sedang down.",
        };
        setNotice(
          errorMap[status] ||
            errorMap[error.code] ||
            "Terjadi kesalahan tidak terduga. Coba lagi dalam beberapa saat.",
        );
      } finally {
        setLoading(false);
      }
    },
    [email, password, rememberMe, login, navigate, storeCredentials, validate],
  );

  const handleChange = (e) => {
    setFormData((v) => ({ ...v, [e.target.name]: e.target.value }));
    setNotice("");
  };

  const handleBlur = (e) =>
    setTouched((v) => ({ ...v, [e.target.name]: true }));

  const getInputClassName = useMemo(
    () => (field) => {
      const base =
        "w-full pl-12 pr-4 h-14 bg-slate-50 border-2 rounded-2xl text-slate-900 font-medium placeholder:text-slate-400 transition-all duration-300 focus:outline-none focus:bg-white focus:ring-4 focus:ring-emerald-500/10 text-sm sm:text-base";
      if (notice && touched[field])
        return `${base} border-red-300 focus:border-red-500 bg-red-50/50`;
      if (touched[field] && !notice && (field === "email" ? email : password))
        return `${base} border-emerald-300 focus:border-emerald-500`;
      return `${base} border-transparent focus:border-emerald-500 hover:border-slate-200`;
    },
    [notice, touched, email, password],
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4 sm:p-8 relative overflow-hidden font-sans">
      <div className="absolute top-[-15%] left-[-10%] w-[50vw] h-[50vw] max-w-150 max-h-150 rounded-full bg-emerald-400/20 blur-[80px] sm:blur-[120px] mix-blend-multiply pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[50vw] h-[50vw] max-w-150 max-h-150 rounded-full bg-teal-400/20 blur-[80px] sm:blur-[120px] mix-blend-multiply pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-105 bg-white/80 backdrop-blur-xl rounded-4xl sm:rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-white p-6 sm:p-10 relative z-10">
        <div className="text-center mb-8 sm:mb-10">
          <Link
            to="/"
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500 text-white shadow-xl shadow-emerald-500/30 mb-6 hover:scale-105 transition-all duration-300">
            <span className="text-3xl font-black">R</span>
          </Link>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-2">
            Selamat Datang!
          </h2>
          <p className="text-slate-500 font-medium text-sm sm:text-base">
            Masuk untuk melanjutkan kebaikanmu hari ini.
          </p>
        </div>

        <AnimatePresence>
          {notice && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 24 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden">
              <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start">
                <svg
                  className="w-5 h-5 text-red-500 mt-0.5 shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                    clipRule="evenodd"
                  />
                </svg>
                <div className="ml-3">
                  <p className="text-sm font-semibold text-red-800 leading-snug">
                    {notice}
                  </p>
                  {showContactSupport && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() =>
                          window.open(
                            "mailto:support@reshare.com?subject=Akun Disuspend - Permintaan Bantuan",
                          )
                        }
                        className="inline-flex items-center justify-center px-4 py-2 bg-white border border-red-200 text-red-700 text-xs font-bold rounded-xl hover:bg-red-50 hover:border-red-300 transition-all shadow-sm">
                        Hubungi Dukungan
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-5" autoComplete="on">
          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700 ml-1">
              Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg
                  className="h-5 w-5 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                  />
                </svg>
              </div>
              <input
                type="email"
                name="email"
                value={email}
                onChange={handleChange}
                onBlur={handleBlur}
                className={getInputClassName("email")}
                placeholder="nama@email.com"
                required
                autoComplete="username"
                maxLength={100}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-bold text-slate-700 ml-1">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg
                  className="h-5 w-5 text-slate-400"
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
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={password}
                onChange={handleChange}
                onBlur={handleBlur}
                className={`${getInputClassName("password")} pr-12`}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                maxLength={200}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors focus:outline-none">
                {showPassword ? (
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                    />
                  </svg>
                ) : (
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 pb-4">
            <label className="flex items-center cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input
                  type="checkbox"
                  name="remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="peer appearance-none w-5 h-5 border-2 border-slate-300 rounded-lg checked:bg-emerald-500 checked:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 transition-all cursor-pointer"
                />
                <svg
                  className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <span className="ml-2.5 text-sm font-medium text-slate-600 select-none group-hover:text-slate-900 transition-colors">
                Ingat saya
              </span>
            </label>
            <Link
              to="/forgot-password"
              className="text-sm font-bold text-emerald-600 hover:text-emerald-500 transition-colors">
              Lupa password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer w-full h-14 bg-slate-900 text-white rounded-2xl font-bold text-base shadow-lg shadow-slate-900/20 hover:bg-emerald-500 hover:shadow-emerald-500/30 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed transform active:scale-[0.98] flex items-center justify-center overflow-hidden relative">
            {loading ? (
              <div className="flex items-center space-x-2">
                <svg
                  className="animate-spin h-5 w-5 text-white"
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
                <span>Memproses...</span>
              </div>
            ) : (
              <span>Masuk Sekarang</span>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-slate-600 text-sm font-medium">
            Belum bergabung bersama kami?{" "}
            <Link
              to="/register"
              className="font-bold text-emerald-600 hover:text-emerald-500 transition-colors">
              Buat akun baru
            </Link>
          </p>
        </div>
      </motion.div>

      <div className="mt-8 text-center relative z-10 hidden sm:block">
        <p className="text-slate-500 text-xs font-medium tracking-wide">
          "Kita hidup dari apa yang kita dapatkan, tetapi kita bermakna dari apa
          yang kita berikan."
          <br />
          <span className="font-bold text-slate-400 mt-1 block">
            — Winston Churchill
          </span>
        </p>
      </div>
    </div>
  );
}

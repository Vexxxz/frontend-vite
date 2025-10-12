import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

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
      if (window.PublicKeyCredential && navigator.credentials) {
        try {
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
        } catch (e) {
          void e;
        }
      }
      const saved = getSavedCredentials?.();
      if (saved) setFormData({ email: saved.email || "", password: "" });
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

  const formNotice = useCallback(
    () =>
      Object.entries({ email, password })
        .map(([k, v]) => [k, validate(k, v)])
        .filter(([, v]) => v)[0]?.[1] || "",
    [email, password, validate]
  );

  const storeCredentials = useCallback(async (email, password) => {
    if (window.PasswordCredential && navigator.credentials) {
      try {
        await navigator.credentials.store(
          new window.PasswordCredential({ id: email, password, name: email })
        );
      } catch (e) {
        void e;
      }
    }
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      const validationMsg = formNotice();
      setTouched({ email: true, password: true });
      if (validationMsg) return setNotice(validationMsg);

      setLoading(true);
      setNotice("");
      setShowContactSupport(false);

      try {
        const sanitizedEmail = email.trim().toLowerCase();

        console.log("🔍 LOGIN DEBUG - REQUEST:");
        console.log("Email:", sanitizedEmail);
        console.log("Email length:", sanitizedEmail.length);
        console.log(
          "Email format valid:",
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sanitizedEmail)
        );
        console.log("Password length:", password.length);
        console.log("Password first char:", password[0]);
        console.log("Password last char:", password[password.length - 1]);
        console.log("Has special chars:", /[^a-zA-Z0-9]/.test(password));
        console.log("Remember me:", rememberMe);
        console.log("Browser:", navigator.userAgent);
        console.log("Timestamp:", new Date().toISOString());

        const result = await login(
          { email: sanitizedEmail, password: password.trim() },
          rememberMe
        );

        console.log("🔍 LOGIN DEBUG - RESPONSE:");
        console.log("Full result object:", result);
        console.log("Success status:", result?.success);
        console.log("Has user object:", !!result?.user);
        console.log("Has token:", !!result?.token);
        console.log("User data:", result?.user);
        console.log(
          "Token preview:",
          result?.token ? result.token.substring(0, 20) + "..." : "none"
        );
        console.log("Error message:", result?.error);
        console.log("Response code:", result?.code);
        console.log("Needs verification:", result?.needsVerification);

        if (result?.success) {
          if (result.needsVerification) {
            console.log("🔍 Email verification needed - redirecting...");
            navigate("/verify-email", {
              state: {
                email: result.user?.email || sanitizedEmail,
                message:
                  result.message ||
                  "Silakan verifikasi email Anda terlebih dahulu",
              },
            });
            return;
          }

          if (result.user && result.token) {
            console.log("🔍 LOGIN SUCCESS - Processing...");
            console.log("User ID:", result.user.id);
            console.log("User email:", result.user.email);
            console.log("User status:", result.user.status);
            console.log("Email verified:", result.user.email_verified);
            console.log("Phone verified:", result.user.phone_verified);

            if (rememberMe) {
              console.log("🔍 Storing credentials...");
              await storeCredentials(sanitizedEmail, password);
            }
            localStorage.removeItem("pendingVerificationEmail");
            console.log("🔍 Navigating to dashboard...");
            return navigate("/dashboard", { replace: true });
          }
        }

        if (result?.code === "ACCOUNT_SUSPENDED") {
          console.log("🔍 Account suspended detected");
          setShowContactSupport(true);
          setNotice(result.error || "Akun disuspend, hubungi support");
          return;
        }

        console.log("🔍 Login failed - showing error message");
        setNotice(
          result?.error ||
            "Email atau password salah. Periksa kembali kredensial Anda."
        );
      } catch (error) {
        console.error("🔍 LOGIN DEBUG - ERROR:");
        console.error("Error object:", error);
        console.error("Error type:", typeof error);
        console.error("Error message:", error.message);
        console.error("Error name:", error.name);
        console.error("Error stack:", error.stack);

        if (error.response) {
          console.error("Response status:", error.response.status);
          console.error("Response statusText:", error.response.statusText);
          console.error("Response data:", error.response.data);
          console.error("Response headers:", error.response.headers);
        }

        if (error.request) {
          console.error("Request object:", error.request);
          console.error("Request readyState:", error.request.readyState);
          console.error("Request status:", error.request.status);
        }

        console.error("Error config:", error.config);
        console.error("Error code:", error.code);

        if (error.response?.status === 401) {
          setNotice(
            "Email atau password salah. Pastikan kredensial Anda benar dan akun tidak terkunci."
          );
        } else if (error.response?.status === 429) {
          setNotice(
            "Terlalu banyak percobaan login. Tunggu 5 menit dan coba lagi."
          );
        } else if (error.response?.status === 403) {
          setNotice(
            "Akses ditolak. Akun mungkin diblokir atau pending verifikasi."
          );
        } else if (error.code === "ERR_NETWORK") {
          setNotice(
            "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."
          );
        } else if (error.code === "ERR_CONNECTION_REFUSED") {
          setNotice("Koneksi ditolak. Server mungkin sedang down.");
        } else {
          setNotice(
            "Terjadi kesalahan tidak terduga. Coba lagi dalam beberapa saat."
          );
        }
      } finally {
        setLoading(false);
      }
    },
    [email, password, formNotice, rememberMe, login, navigate, storeCredentials]
  );

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((v) => ({ ...v, [name]: value }));
    setNotice("");
  }, []);

  const handleBlur = useCallback(
    (e) => setTouched((v) => ({ ...v, [e.target.name]: true })),
    []
  );

  const getInputClassName = useMemo(
    () => (field) => {
      const base =
        "w-full px-4 py-3 sm:py-4 md:py-3 border-2 rounded-xl bg-white transition-all duration-200 focus:outline-none focus:ring-4 text-base sm:text-sm cursor-text";
      if (notice && touched[field])
        return `${base} border-red-400 focus:border-red-500 focus:ring-red-100`;
      if (touched[field] && !notice && { email, password }[field])
        return `${base} border-green-400 focus:border-green-500 focus:ring-green-100`;
      return `${base} border-gray-300 focus:border-green-500 focus:ring-green-100 hover:border-green-400`;
    },
    [notice, touched, email, password]
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/assets/donation.png')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-green-600/90 to-emerald-700/90" />
        <div className="relative z-10 flex flex-col justify-center items-center text-white p-12">
          <Link to="/" className="mb-12 group cursor-pointer">
            <h1 className="text-6xl font-bold tracking-wider group-hover:text-green-200 transition-colors duration-300">
              RESHARE
            </h1>
          </Link>
          <div className="text-center max-w-md">
            <blockquote className="text-xl font-medium leading-relaxed mb-6">
              "Kita hidup dari apa yang kita dapatkan, tetapi kita bermakna dari
              apa yang kita berikan."
            </blockquote>
            <cite className="text-green-200 font-semibold">
              - Winston Churchill
            </cite>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-6 md:p-8 lg:p-8">
        <div className="w-full max-w-md md:max-w-lg lg:max-w-md space-y-6 sm:space-y-8">
          <div className="lg:hidden text-center">
            <Link
              to="/"
              className="inline-flex items-center space-x-3 mb-6 sm:mb-8 cursor-pointer">
              <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-12 lg:h-12 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg sm:text-xl md:text-2xl lg:text-xl">
                  R
                </span>
              </div>
              <span className="text-2xl sm:text-3xl md:text-4xl lg:text-3xl font-bold text-gray-900 tracking-wider">
                RESHARE
              </span>
            </Link>
            <div className="bg-green-50 rounded-2xl p-4 sm:p-6 md:p-8 lg:p-6 mb-6 sm:mb-8">
              <blockquote className="text-green-800 font-medium leading-relaxed text-sm md:text-base lg:text-sm">
                "Kita hidup dari apa yang kita dapatkan, tetapi kita bermakna
                dari apa yang kita berikan."
              </blockquote>
              <cite className="text-green-600 font-semibold text-xs md:text-sm lg:text-xs mt-2 block">
                - Winston Churchill
              </cite>
            </div>
          </div>

          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-3xl font-bold text-gray-900 mb-2">
              Selamat datang kembali di RESHARE
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-base text-gray-600">
              Masuk ke akun Anda untuk melanjutkan berbagi kebaikan
            </p>
          </div>

          {notice && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400"
                    viewBox="0 0 20 20"
                    fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3 text-sm text-red-700 font-medium">
                  {notice}
                  {showContactSupport && (
                    <div className="mt-3">
                      <p className="text-red-600 mb-2">
                        Akun Anda disuspend. Hubungi tim dukungan kami.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          window.open(
                            "mailto:support@reshare.com?subject=Akun Disuspend - Permintaan Bantuan"
                          )
                        }
                        className="inline-flex items-center px-3 py-2 sm:py-1.5 border border-red-300 text-xs font-medium rounded text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 min-h-[44px] sm:min-h-[auto] touch-manipulation cursor-pointer">
                        Hubungi Dukungan
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5 sm:space-y-6"
            autoComplete="on">
            <div>
              <label className="block text-sm md:text-base lg:text-sm font-semibold text-gray-700 mb-2 cursor-default">
                Email <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 md:h-6 md:w-6 lg:h-5 lg:w-5 text-gray-400"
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
                  className={`${getInputClassName(
                    "email"
                  )} pl-11 md:pl-12 lg:pl-11`}
                  placeholder="Masukkan alamat email Anda"
                  required
                  autoComplete="username"
                  maxLength={100}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm md:text-base lg:text-sm font-semibold text-gray-700 mb-2 cursor-default">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 md:h-6 md:w-6 lg:h-5 lg:w-5 text-gray-400"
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
                  className={`${getInputClassName(
                    "password"
                  )} pl-11 md:pl-12 lg:pl-11 pr-11 md:pr-12 lg:pr-11`}
                  placeholder="Masukkan password Anda"
                  required
                  autoComplete="current-password"
                  maxLength={200}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none transition-colors duration-200 min-w-[44px] min-h-[44px] touch-manipulation cursor-pointer">
                  {showPassword ? (
                    <svg
                      className="h-5 w-5 md:h-6 md:w-6 lg:h-5 lg:w-5"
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
                      className="h-5 w-5 md:h-6 md:w-6 lg:h-5 lg:w-5"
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

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 md:h-5 md:w-5 lg:h-4 lg:w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded cursor-pointer"
                />
                <label
                  htmlFor="remember-me"
                  className="ml-2 block text-sm md:text-base lg:text-sm text-gray-700 cursor-pointer">
                  Ingat saya
                </label>
              </div>
              <div className="text-sm md:text-base lg:text-sm">
                <Link
                  to="/forgot-password"
                  className="font-medium text-green-600 hover:text-green-500 transition-colors duration-200 min-h-[44px] inline-flex items-center touch-manipulation cursor-pointer">
                  Lupa password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-4 sm:py-3 md:py-4 lg:py-3 px-4 border border-transparent rounded-xl shadow-sm text-base sm:text-sm md:text-base lg:text-sm font-medium text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] min-h-[44px] touch-manipulation cursor-pointer">
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin -ml-1 mr-3 h-5 w-5 text-white">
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
                  </div>
                  Masuk...
                </div>
              ) : (
                "Masuk"
              )}
            </button>
          </form>

          <div className="text-center">
            <p className="text-sm md:text-base lg:text-sm text-gray-600">
              Belum punya akun?{" "}
              <Link
                to="/register"
                className="font-medium text-green-600 hover:text-green-500 transition-colors duration-200 min-h-[44px] inline-flex items-center touch-manipulation cursor-pointer">
                Daftar sekarang
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

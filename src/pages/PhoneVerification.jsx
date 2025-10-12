import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";

const PhoneVerification = () => {
  const { user, clearAuth, refreshUserData } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState("input");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+62");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [error, setError] = useState("");

  const sanitizeInput = useCallback((input, maxLength = 50) => {
    if (typeof input !== "string") return "";
    return input.slice(0, maxLength).replace(/[<>"'&]/g, "");
  }, []);

  const secureRequest = useCallback(async (url, options = {}) => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token || token.length > 2000) throw new Error("Invalid token");

    const secureHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "X-Requested-With": "XMLHttpRequest",
      ...options.headers,
    };

    return fetch(url, {
      ...options,
      headers: secureHeaders,
      credentials: "same-origin",
      mode: "cors",
    });
  }, []);

  const countryCodes = useMemo(
    () => [
      { code: "+62", flag: "🇮🇩", country: "ID" },
      { code: "+1", flag: "🇺🇸", country: "US" },
      { code: "+65", flag: "🇸🇬", country: "SG" },
      { code: "+60", flag: "🇲🇾", country: "MY" },
    ],
    []
  );

  const formatTime = useCallback((seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }, []);

  const maskPhone = useCallback((phoneNum) => {
    if (!phoneNum || phoneNum.length < 6) return phoneNum;
    const start = phoneNum.slice(0, 3);
    const end = phoneNum.slice(-2);
    const middle = "*".repeat(phoneNum.length - 5);
    return `${start}${middle}${end}`;
  }, []);

  useEffect(() => {
    if (!user?.email_verified) {
      navigate("/verify-email", { replace: true });
      return;
    }
    if (user?.phone_verified) {
      navigate("/dashboard", { replace: true });
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    let timer;
    if (timeLeft > 0) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [timeLeft]);

  const handleSendCode = useCallback(
    async (e) => {
      e.preventDefault();
      const sanitizedPhone = sanitizeInput(phone.replace(/\D/g, ""), 15);

      if (!sanitizedPhone || sanitizedPhone.length < 8) {
        setError("Nomor telepon tidak valid");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await secureRequest("/api/auth/verify-phone/send", {
          method: "POST",
          body: JSON.stringify({ phone: `${countryCode}${sanitizedPhone}` }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setStep("verify");
          setTimeLeft(300);
          toast.success("Kode verifikasi telah dikirim via SMS");
        } else {
          setError(data.error || "Gagal mengirim kode verifikasi");
        }
      } catch (sendError) {
        setError("Gagal mengirim kode verifikasi");
        console.error("Send error:", sendError);
      } finally {
        setLoading(false);
      }
    },
    [phone, countryCode, sanitizeInput, secureRequest]
  );

  const handleVerifyCode = useCallback(
    async (e) => {
      e.preventDefault();
      const sanitizedCode = sanitizeInput(code.replace(/\D/g, ""), 6);

      if (!sanitizedCode || sanitizedCode.length !== 6) {
        setError("Masukkan kode 6 digit dengan benar");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await secureRequest("/api/auth/verify-phone/confirm", {
          method: "POST",
          body: JSON.stringify({
            phone: `${countryCode}${sanitizeInput(
              phone.replace(/\D/g, ""),
              15
            )}`,
            code: sanitizedCode,
          }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          toast.success("Nomor telepon berhasil diverifikasi!");
          await refreshUserData();
          setTimeout(() => {
            navigate("/dashboard", { replace: true });
          }, 1500);
        } else {
          setError(data.error || "Kode verifikasi tidak valid");
        }
      } catch (verifyError) {
        setError("Gagal memverifikasi kode");
        console.error("Verify error:", verifyError);
      } finally {
        setLoading(false);
      }
    },
    [
      code,
      phone,
      countryCode,
      sanitizeInput,
      secureRequest,
      refreshUserData,
      navigate,
    ]
  );

  const handleResendCode = useCallback(async () => {
    setTimeLeft(0);
    await handleSendCode({ preventDefault: () => {} });
  }, [handleSendCode]);

  const handleUseOtherAccount = useCallback(() => {
    clearAuth();
    ["pendingVerificationEmail", "verificationTimestamp"].forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });
    navigate("/sign-in", { replace: true });
  }, [clearAuth, navigate]);

  const StepIndicator = () => (
    <div className="text-center mb-6">
      <div className="flex items-center justify-center space-x-3 mb-3">
        <div className="flex items-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
            ✓
          </motion.div>
          <div className="w-8 h-0.5 bg-green-600"></div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1 }}
            className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
            2
          </motion.div>
        </div>
      </div>
      <p className="text-xs text-slate-500">
        Langkah 2 dari 2 - Verifikasi Telepon
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-green-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8">
        <StepIndicator />

        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="mx-auto w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mb-6">
            <svg
              className="w-10 h-10 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
          </motion.div>

          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Verifikasi Telepon
          </h1>
          <p className="text-slate-600 leading-relaxed">
            {step === "input"
              ? "Masukkan nomor telepon untuk keamanan akun"
              : `Kami telah mengirim kode ke ${countryCode}${maskPhone(phone)}`}
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center">
              <svg
                className="w-5 h-5 text-red-500 mr-3"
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
              <span className="text-red-700 font-medium">{error}</span>
            </div>
          </motion.div>
        )}

        {step === "input" && (
          <form onSubmit={handleSendCode} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">
                Nomor Telepon
              </label>
              <div className="flex space-x-3">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-24 px-3 py-4 border-2 border-slate-200 rounded-2xl focus:border-green-500 focus:ring-0 transition-colors font-medium">
                  {countryCodes.map(({ code, flag }) => (
                    <option key={code} value={code}>
                      {flag} {code}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 15))
                  }
                  className="flex-1 px-4 py-4 border-2 border-slate-200 rounded-2xl focus:border-green-500 focus:ring-0 transition-colors font-medium"
                  placeholder="81234567890"
                  maxLength={15}
                />
              </div>
              <p className="text-xs text-slate-500 mt-2 text-center">
                Contoh: 81234567890 (tanpa awalan 0)
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading || phone.length < 8}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 px-6 rounded-2xl font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl transition-all duration-200 cursor-pointer">
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Mengirim Kode...
                </div>
              ) : (
                "Kirim Kode SMS"
              )}
            </motion.button>
          </form>
        )}

        {step === "verify" && (
          <form onSubmit={handleVerifyCode} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">
                Kode Verifikasi
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                className="w-full px-4 py-4 text-center text-2xl font-mono tracking-widest border-2 border-slate-200 rounded-2xl focus:border-green-500 focus:ring-0 transition-colors"
                maxLength={6}
                autoComplete="off"
              />
              <p className="text-xs text-slate-500 mt-2 text-center">
                Masukkan 6 digit kode yang dikirim via SMS
              </p>
            </div>

            {timeLeft > 0 && (
              <div className="text-center text-slate-600">
                <p className="text-sm">
                  Kode berlaku selama:{" "}
                  <span className="font-bold text-green-600">
                    {formatTime(timeLeft)}
                  </span>
                </p>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={code.length !== 6 || loading}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 px-6 rounded-2xl font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl transition-all duration-200 cursor-pointer">
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Memverifikasi...
                </div>
              ) : (
                "Verifikasi Kode"
              )}
            </motion.button>

            <div className="text-center space-y-3">
              {timeLeft === 0 ? (
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={loading}
                  className="text-green-600 font-semibold hover:text-green-700 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer">
                  Kirim ulang kode
                </button>
              ) : (
                <p className="text-slate-500 text-sm">
                  Tunggu {formatTime(timeLeft)} untuk kirim ulang
                </p>
              )}

              <button
                type="button"
                onClick={() => setStep("input")}
                className="block w-full text-slate-500 hover:text-slate-700 transition-colors text-sm cursor-pointer">
                ← Ganti nomor telepon
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-center text-sm text-slate-500 mb-4">
            <svg
              className="w-4 h-4 mr-2"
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
            Verifikasi ini diperlukan untuk keamanan akun Anda
          </div>

          <button
            onClick={handleUseOtherAccount}
            className="w-full text-red-500 hover:text-red-700 transition-colors text-sm cursor-pointer">
            Gunakan akun lain
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default PhoneVerification;

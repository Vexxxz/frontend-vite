import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";

const EmailVerification = () => {
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [userEmail, setUserEmail] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { clearAuth, refreshUserData } = useAuth();

  const sanitizeInput = useCallback((input, maxLength = 100) => {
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

  const maskEmail = useCallback((email) => {
    if (!email || email === "your email") return email;
    const [name, domain] = email.split("@");
    if (!domain) return email;
    if (name.length < 4) return email;
    const prefix = name.slice(0, 3);
    const suffix = name.length > 5 ? name.slice(-2) : "";
    const stars = "*".repeat(
      Math.max(0, name.length - (prefix.length + suffix.length))
    );
    return `${prefix}${stars}${suffix}@${domain}`;
  }, []);

  const emailSources = useMemo(
    () => [
      () => searchParams.get("email"),
      () => localStorage.getItem("pendingVerificationEmail"),
      () => sessionStorage.getItem("pendingVerificationEmail"),
      () => {
        const session = sessionStorage.getItem("user");
        return session ? JSON.parse(session)?.email : null;
      },
      () => location?.state?.email,
      () => "your email",
    ],
    [searchParams, location]
  );

  useEffect(() => {
    const email =
      emailSources.find((source) => {
        try {
          const result = source();
          return result && result !== "your email";
        } catch {
          return false;
        }
      })?.() || "your email";

    setUserEmail(sanitizeInput(email, 100));
  }, [emailSources, sanitizeInput]);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerifyCode = useCallback(
    async (e) => {
      e.preventDefault();
      const sanitizedCode = sanitizeInput(code.replace(/\D/g, ""), 6);

      if (sanitizedCode.length !== 6) {
        toast.error("Kode verifikasi harus 6 digit");
        return;
      }

      setIsVerifying(true);
      try {
        const response = await secureRequest("/api/verification/email/verify", {
          method: "POST",
          body: JSON.stringify({
            code: sanitizedCode,
            email: sanitizeInput(userEmail, 100),
          }),
        });

        const data = await response.json();
        if (data.success) {
          toast.success("Email berhasil diverifikasi!");
          localStorage.removeItem("pendingVerificationEmail");
          localStorage.removeItem("verificationTimestamp");
          sessionStorage.removeItem("pendingVerificationEmail");

          await refreshUserData();
          setTimeout(() => {
            navigate("/dashboard", { replace: true });
          }, 1500);
        } else {
          toast.error(data.error || "Kode verifikasi tidak valid");
        }
      } catch (verifyError) {
        console.error("Verify error:", verifyError);
        toast.error("Terjadi kesalahan. Silakan coba lagi.");
      } finally {
        setIsVerifying(false);
      }
    },
    [code, userEmail, sanitizeInput, secureRequest, refreshUserData, navigate]
  );

  const handleResendCode = useCallback(async () => {
    if (countdown > 0 || isResending) return;

    setIsResending(true);
    try {
      const response = await secureRequest("/api/verification/email/send", {
        method: "POST",
        body: JSON.stringify({ email: sanitizeInput(userEmail, 100) }),
      });

      if (response.ok) {
        toast.success("Kode verifikasi baru telah dikirim");
        setCountdown(60);
        setCode("");
      } else {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
    } catch (resendError) {
      console.error("Resend error:", resendError);
      toast.error("Gagal mengirim ulang kode. Coba lagi nanti.");
    } finally {
      setIsResending(false);
    }
  }, [countdown, isResending, userEmail, sanitizeInput, secureRequest]);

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
            1
          </motion.div>
          <div className="w-8 h-0.5 bg-slate-300"></div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1 }}
            className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center text-slate-500 text-sm font-bold">
            2
          </motion.div>
        </div>
      </div>
      <p className="text-xs text-slate-500">
        Langkah 1 dari 2 - Verifikasi Email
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
                d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </motion.div>

          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Verifikasi Email
          </h1>
          <p className="text-slate-600 leading-relaxed">
            Kami telah mengirim kode verifikasi 6 digit ke
          </p>
          <p className="text-green-600 font-semibold mt-1">
            {maskEmail(userEmail)}
          </p>
        </div>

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
              Masukkan 6 digit kode yang dikirim ke email Anda
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={code.length !== 6 || isVerifying}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 px-6 rounded-2xl font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl transition-all duration-200 cursor-pointer">
            {isVerifying ? (
              <div className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Memverifikasi...
              </div>
            ) : (
              "Verifikasi Email"
            )}
          </motion.button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-slate-600 mb-4">Tidak menerima kode?</p>
          <button
            onClick={handleResendCode}
            disabled={countdown > 0 || isResending}
            className="text-green-600 font-semibold hover:text-green-700 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer">
            {isResending ? (
              <div className="flex items-center justify-center">
                <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                Mengirim ulang...
              </div>
            ) : countdown > 0 ? (
              `Kirim ulang dalam ${countdown}s`
            ) : (
              "Kirim ulang kode"
            )}
          </button>
        </div>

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

export default EmailVerification;

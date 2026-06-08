import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function PINInputModal({ isOpen, onClose, onConfirm, loading }) {
  const [pin, setPin] = useState(["", "", "", ""]);
  const [isSuccess, setIsSuccess] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (isOpen && inputRefs.current[0]) {
      setTimeout(() => inputRefs.current[0].focus(), 100);
    } else {
      setPin(["", "", "", ""]);
      setIsSuccess(false);
    }
  }, [isOpen]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value.substring(value.length - 1);
    setPin(newPin);

    if (value && index < 3) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !pin[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleSubmit = async () => {
    const fullPin = pin.join("");
    if (fullPin.length === 4) {
      try {
        await onConfirm(fullPin);
        setIsSuccess(true);
        setTimeout(() => onClose(), 1500);
      } catch (err) {
        console.error("Verification failed:", err);
        setPin(["", "", "", ""]);
        if (inputRefs.current[0]) inputRefs.current[0].focus();
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-sm bg-white rounded-t-4xl p-6 sm:p-8 shadow-2xl overflow-hidden">
            {isSuccess ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center justify-center py-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4 text-green-600">
                  <svg
                    className="w-10 h-10"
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
                <h3 className="text-2xl font-bold text-gray-900 mb-1">
                  Berhasil!
                </h3>
                <p className="text-gray-500 text-sm">
                  Barang telah kamu terima.
                </p>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center text-center mt-2">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  Verifikasi Penerimaan
                </h3>
                <p className="text-gray-500 text-sm mb-6 px-2">
                  Masukkan 4-digit PIN dari donatur untuk mengonfirmasi bahwa
                  kamu telah menerima barang.
                </p>

                <div
                  className="flex justify-center gap-3 mb-8 w-full"
                  dir="ltr">
                  {pin.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => (inputRefs.current[idx] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      disabled={loading}
                      className={`w-14 h-16 text-center text-3xl font-bold rounded-xl border-2 transition-all outline-none 
                        ${digit ? "border-green-500 bg-green-50/50 text-green-700" : "border-gray-200 bg-white text-gray-900"}
                        focus:border-green-600 focus:ring-4 focus:ring-green-100
                      `}
                    />
                  ))}
                </div>

                <div className="flex w-full gap-3">
                  <button
                    onClick={onClose}
                    disabled={loading}
                    className="cursor-pointer flex-1 py-3.5 text-gray-500 hover:text-white font-semibold rounded-xl hover:bg-gray-300/20 transition-colors">
                    Batal
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading || pin.join("").length < 4}
                    className="cursor-pointer flex-1 py-3.5 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex items-center justify-center">
                    {loading ? (
                      <svg
                        className="animate-spin h-5 w-5 text-white"
                        viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : (
                      "Verifikasi"
                    )}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function PINDisplayModal({ isOpen, onClose, pin }) {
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
            <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-br from-green-50 to-green-100 -z-10 rounded-t-4xl" />

            <div className="flex flex-col items-center text-center mt-2">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4 text-green-600 border border-green-100">
                <svg
                  className="w-8 h-8"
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

              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Kode Konfirmasi
              </h3>
              <p className="text-gray-500 text-sm mb-8 px-4">
                Berikan 4-digit kode ini kepada penerima untuk menyelesaikan
                donasi.
              </p>

              <div className="flex justify-center gap-3 mb-8 w-full">
                {pin.split("").map((digit, idx) => (
                  <div
                    key={idx}
                    className="w-14 h-16 flex items-center justify-center text-3xl font-black text-green-700 bg-white border-2 border-green-200 rounded-xl shadow-sm">
                    {digit}
                  </div>
                ))}
              </div>

              <button
                onClick={onClose}
                className="w-full py-3.5 bg-gray-900 text-white rounded-xl font-bold hover:bg-black active:scale-[0.98] transition-all">
                Tutup
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

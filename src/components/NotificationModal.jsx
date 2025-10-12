import React, { useState, useEffect, useRef, useCallback } from "react";

export default function NotificationModal({
  isOpen,
  onClose,
  type = "success",
  title,
  message,
  autoClose = true,
  autoCloseDelay = 3000,
}) {
  const [isClosing, setIsClosing] = useState(false);
  const [, setForceUpdate] = useState(0);
  const startTimeRef = useRef(null);
  const timerRef = useRef();

  useEffect(() => {
    if (!isOpen || !autoClose) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, autoClose]);

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 200);
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || !autoClose) return;
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now();
    }
    timerRef.current = setInterval(() => {
      setForceUpdate((n) => n + 1);
      const elapsed = Date.now() - startTimeRef.current;
      if (elapsed >= autoCloseDelay) {
        clearInterval(timerRef.current);
        handleClose();
      }
    }, 100);
    return () => {
      clearInterval(timerRef.current);
      startTimeRef.current = null;
    };
  }, [isOpen, autoClose, autoCloseDelay, handleClose]);

  if (!isOpen) return null;

  const now = Date.now();
  const elapsed = startTimeRef.current ? now - startTimeRef.current : 0;
  const remaining = Math.max(0, autoCloseDelay - elapsed);
  const countdown = Math.ceil(remaining / 1000);
  const progressPercentage = autoClose
    ? Math.min(100, (elapsed / autoCloseDelay) * 100)
    : 0;

  const getModalStyles = () => {
    switch (type) {
      case "success":
        return {
          bgColor: "bg-green-100",
          borderColor: "border-green-200",
          iconColor: "text-green-600",
          titleColor: "text-green-800",
          messageColor: "text-green-700",
          buttonColor: "bg-green-600 hover:bg-green-700",
          countdownColor: "text-green-600",
          progressColor: "bg-green-500",
        };
      case "error":
        return {
          bgColor: "bg-red-100",
          borderColor: "border-red-200",
          iconColor: "text-red-600",
          titleColor: "text-red-800",
          messageColor: "text-red-700",
          buttonColor: "bg-red-600 hover:bg-red-700",
          countdownColor: "text-red-600",
          progressColor: "bg-red-500",
        };
      case "warning":
        return {
          bgColor: "bg-yellow-100",
          borderColor: "border-yellow-200",
          iconColor: "text-yellow-600",
          titleColor: "text-yellow-800",
          messageColor: "text-yellow-700",
          buttonColor: "bg-yellow-600 hover:bg-yellow-700",
          countdownColor: "text-yellow-600",
          progressColor: "bg-yellow-500",
        };
      case "loading":
        return {
          bgColor: "bg-blue-100",
          borderColor: "border-blue-200",
          iconColor: "text-blue-600",
          titleColor: "text-blue-800",
          messageColor: "text-blue-700",
          buttonColor: "bg-blue-600 hover:bg-blue-700",
          countdownColor: "text-blue-600",
          progressColor: "bg-blue-500",
        };
      default:
        return {
          bgColor: "bg-gray-100",
          borderColor: "border-gray-200",
          iconColor: "text-gray-600",
          titleColor: "text-gray-800",
          messageColor: "text-gray-700",
          buttonColor: "bg-gray-600 hover:bg-gray-700",
          countdownColor: "text-gray-600",
          progressColor: "bg-gray-500",
        };
    }
  };

  const getIcon = () => {
    switch (type) {
      case "success":
        return (
          <div className="relative">
            <svg
              className="w-8 h-8 animate-bounce"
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
            <div className="absolute inset-0 w-8 h-8 border-4 border-green-300 rounded-full animate-ping opacity-20"></div>
          </div>
        );
      case "error":
        return (
          <div className="relative">
            <svg
              className="w-8 h-8 animate-shake"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            <div className="absolute inset-0 w-8 h-8 border-4 border-red-300 rounded-full animate-ping opacity-20"></div>
          </div>
        );
      case "warning":
        return (
          <div className="relative">
            <svg
              className="w-8 h-8 animate-pulse"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.351 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
            <div className="absolute inset-0 w-8 h-8 border-4 border-yellow-300 rounded-full animate-ping opacity-20"></div>
          </div>
        );
      case "loading":
        return (
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        );
      default:
        return (
          <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
    }
  };

  const styles = getModalStyles();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
      <div
        className={`bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 transform transition-all duration-300 ${
          isClosing
            ? "scale-95 opacity-0"
            : "scale-100 opacity-100 animate-scale-in"
        } ${styles.borderColor} border-2 relative`}>
        {autoClose && type !== "loading" && (
          <div className="absolute left-0 top-0 w-full h-2 overflow-hidden rounded-t-2xl">
            <div
              className={`h-full ${styles.progressColor} transition-all duration-100 linear`}
              style={{
                width: `${progressPercentage}%`,
                borderTopLeftRadius: "1rem",
                borderTopRightRadius:
                  progressPercentage >= 99.5 ? "1rem" : "0.25rem",
                borderBottomLeftRadius: 0,
                borderBottomRightRadius: 0,
              }}
            />
          </div>
        )}

        <div className="p-8 text-center">
          <div
            className={`w-20 h-20 ${styles.bgColor} rounded-full flex items-center justify-center mx-auto mb-6`}>
            <div className={styles.iconColor}>{getIcon()}</div>
          </div>
          <h3 className={`text-2xl font-bold ${styles.titleColor} mb-4`}>
            {title}
          </h3>
          <p className={`${styles.messageColor} mb-6 leading-relaxed`}>
            {message}
          </p>
          {autoClose && type !== "loading" && (
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div
                className={`w-6 h-6 rounded-full border-2 ${styles.countdownColor} border-current relative`}>
                <div className="absolute inset-0.5 rounded-full bg-white flex items-center justify-center">
                  <span
                    className={`text-xs font-bold ${styles.countdownColor}`}>
                    {countdown}
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500">
                Menutup otomatis dalam{" "}
                <span className={`font-medium ${styles.countdownColor}`}>
                  {countdown}
                </span>{" "}
                detik
              </p>
            </div>
          )}

          <div className="flex gap-3">
            {type !== "loading" && !autoClose && (
              <button
                onClick={handleClose}
                className={`flex-1 ${styles.buttonColor} text-white py-3 px-6 rounded-lg transition-colors font-semibold text-sm cursor-pointer`}>
                {type === "success"
                  ? "Oke!"
                  : type === "error"
                  ? "Coba Lagi"
                  : "Tutup"}
              </button>
            )}
          </div>
        </div>
      </div>

      <style jsx="true">{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes scale-in {
          from {
            transform: scale(0.9);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          10%,
          30%,
          50%,
          70%,
          90% {
            transform: translateX(-3px);
          }
          20%,
          40%,
          60%,
          80% {
            transform: translateX(3px);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
        .animate-shake {
          animation: shake 0.6s ease-in-out;
        }
      `}</style>
    </div>
  );
}

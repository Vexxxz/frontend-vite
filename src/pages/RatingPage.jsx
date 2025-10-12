import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function RatingPage() {
  const { requestId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [ratingInfo, setRatingInfo] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [review, setReview] = useState("");
  const [notification, setNotification] = useState({
    show: false,
    type: "",
    message: "",
  });

  const starRefs = useRef([]);
  const [confettiShow, setConfettiShow] = useState(false);

  const fetchRatingInfo = useCallback(async () => {
    try {
      const { data } = await axios.get(`/api/users/requests/${requestId}`);
      if (data.success) {
        setRatingInfo(data.request);
        if (data.request.already_rated) {
          setRating(data.request.existing_rating.rating);
          setReview(data.request.existing_rating.comment || "");
        }
      } else {
        showNotification("error", data.error || "Request tidak ditemukan");
        setTimeout(() => navigate("/history"), 2000);
      }
    } catch (error) {
      showNotification(
        "error",
        error.response?.data?.error || "Gagal memuat data"
      );
      setTimeout(() => navigate("/history"), 2000);
    } finally {
      setLoading(false);
    }
  }, [requestId, navigate]);

  useEffect(() => {
    fetchRatingInfo();
  }, [fetchRatingInfo]);

  const handleSubmitRating = async (e) => {
    e.preventDefault();

    if (rating === 0) {
      showNotification("error", "Silakan pilih rating terlebih dahulu");
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await axios.post(
        `/api/users/requests/${requestId}/rate`,
        {
          rating,
          review: review.trim() || null,
        }
      );

      if (data.success) {
        setConfettiShow(true);
        showNotification("success", "Rating berhasil dikirim! 🎉");
        setTimeout(() => navigate("/history"), 2500);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || "Gagal mengirim rating";
      showNotification("error", errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: "", message: "" });
    }, 4000);
  };

  const getRatingText = (stars) => {
    const ratingTexts = {
      0.5: "Sangat Mengecewakan",
      1: "Sangat Buruk",
      1.5: "Buruk Sekali",
      2: "Buruk",
      2.5: "Kurang Baik",
      3: "Cukup",
      3.5: "Cukup Baik",
      4: "Baik",
      4.5: "Sangat Baik",
      5: "Luar Biasa! 🌟",
    };
    return ratingTexts[stars] || "";
  };

  const getRatingColor = (stars) => {
    if (stars <= 1.5) return "text-red-600";
    if (stars <= 2.5) return "text-orange-600";
    if (stars <= 3.5) return "text-yellow-600";
    if (stars <= 4.5) return "text-green-600";
    return "text-emerald-600";
  };

  const getRatingEmoji = (stars) => {
    if (stars <= 1.5) return "😞";
    if (stars <= 2.5) return "😕";
    if (stars <= 3.5) return "😐";
    if (stars <= 4.5) return "😊";
    return "🤩";
  };

  const getRoleInfo = () => {
    if (!ratingInfo) return { role: "", target: "", description: "" };

    const isDonor = ratingInfo.current_user_role === "donor";

    return {
      role: isDonor ? "Donatur" : "Penerima Donasi",
      target: isDonor ? "Penerima Donasi" : "Donatur",
      targetName: ratingInfo.target_user_name,
      description: isDonor
        ? "Bagaimana pengalaman Anda memberikan donasi kepada penerima ini?"
        : "Bagaimana pengalaman Anda menerima donasi dari donatur ini?",
    };
  };

  const handleStarClick = (starIndex, event) => {
    const star = starRefs.current[starIndex];
    const rect = star.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const starWidth = rect.width;
    const newRating = clickX < starWidth / 2 ? starIndex + 0.5 : starIndex + 1;
    setRating(newRating);

    if (newRating >= 4.5) {
      setConfettiShow(true);
      setTimeout(() => setConfettiShow(false), 2000);
    }
  };

  const handleStarHover = (starIndex, event) => {
    const star = starRefs.current[starIndex];
    const rect = star.getBoundingClientRect();
    const hoverX = event.clientX - rect.left;
    const starWidth = rect.width;
    const newHover = hoverX < starWidth / 2 ? starIndex + 0.5 : starIndex + 1;
    setHoveredRating(newHover);
  };

  const getStarFill = (starIndex) => {
    const currentRating = hoveredRating || rating;
    if (currentRating >= starIndex + 1) return 100;
    if (currentRating >= starIndex + 0.5) return 50;
    return 0;
  };

  if (loading) {
    return (
      <div className="pt-16 min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-green-200 rounded-full"></div>
            <div className="absolute top-0 left-0 w-20 h-20 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-gray-700 font-semibold mt-6 text-lg animate-pulse">
            Memuat data...
          </p>
        </div>
      </div>
    );
  }

  const roleInfo = getRoleInfo();

  return (
    <div className="pt-16 min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      {confettiShow && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: "-10%",
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}>
              <div
                className={`w-2 h-2 rounded-full ${
                  [
                    "bg-yellow-400",
                    "bg-green-400",
                    "bg-blue-400",
                    "bg-pink-400",
                    "bg-purple-400",
                  ][Math.floor(Math.random() * 5)]
                }`}></div>
            </div>
          ))}
        </div>
      )}

      {notification.show && (
        <div className="fixed top-20 right-4 z-50 animate-slide-in-right">
          <div
            className={`${
              notification.type === "success"
                ? "bg-gradient-to-r from-green-500 to-emerald-600"
                : "bg-gradient-to-r from-red-500 to-pink-600"
            } text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 backdrop-blur-sm`}>
            {notification.type === "success" ? (
              <svg
                className="w-6 h-6 flex-shrink-0 animate-bounce"
                fill="currentColor"
                viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6 flex-shrink-0"
                fill="currentColor"
                viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            <span className="font-semibold">{notification.message}</span>
          </div>
        </div>
      )}

      <div className="py-8 px-4 relative z-10">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => navigate("/history")}
            className="group mb-8 flex items-center text-gray-600 hover:text-green-700 transition-all duration-300 font-medium">
            <div className="mr-3 w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center group-hover:shadow-lg transition-all duration-300 group-hover:-translate-x-1">
              <svg
                className="w-5 h-5 transform transition-transform duration-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </div>
            <span className="text-lg">Kembali ke Riwayat</span>
          </button>

          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/50 transform hover:scale-[1.01] transition-transform duration-300">
            <div className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 p-8 text-white relative overflow-hidden">
              <div className="absolute inset-0 bg-black/5"></div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <svg
                    className="w-10 h-10"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-3xl font-bold mb-1">Beri Rating</h1>
                  <p className="text-green-50 text-base font-medium">
                    Sebagai{" "}
                    <span className="font-bold text-white">
                      {roleInfo.role}
                    </span>{" "}
                    · Rating untuk {roleInfo.target}:{" "}
                    <span className="font-bold text-white">
                      {roleInfo.targetName}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {ratingInfo && (
              <div className="p-8 bg-gradient-to-br from-gray-50/50 to-white/50 border-b border-gray-100">
                <h3 className="text-sm font-bold text-gray-500 mb-4 uppercase tracking-wider flex items-center gap-2">
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Detail Donasi
                </h3>
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                  <div className="flex items-center gap-6">
                    {ratingInfo.item_images?.[0] && (
                      <div className="relative group">
                        <img
                          src={`/uploads/items/${ratingInfo.item_images[0]}`}
                          alt={ratingInfo.item_title}
                          className="w-24 h-24 object-cover rounded-xl border-4 border-green-100 group-hover:border-green-300 transition-all duration-300 shadow-md"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </div>
                    )}
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 text-xl mb-1">
                        {ratingInfo.item_title}
                      </h4>
                      <p className="text-gray-500 text-sm mb-2 flex items-center gap-2">
                        <svg
                          className="w-4 h-4"
                          fill="currentColor"
                          viewBox="0 0 20 20">
                          <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                        </svg>
                        {ratingInfo.category_name}
                      </p>
                      <p className="text-green-600 font-bold text-base flex items-center gap-2">
                        <svg
                          className="w-5 h-5"
                          fill="currentColor"
                          viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {roleInfo.target}: {roleInfo.targetName}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitRating} className="p-8 space-y-10">
              <div>
                <div className="text-center mb-8">
                  <h2 className="text-gray-900 font-bold text-2xl mb-2 flex items-center justify-center gap-3">
                    <span className="text-4xl">
                      {getRatingEmoji(hoveredRating || rating)}
                    </span>
                    <span>{roleInfo.description}</span>
                  </h2>
                  <p className="text-gray-500 text-base">
                    Klik bintang untuk memberi rating
                  </p>
                </div>

                <div className="flex justify-center gap-4 mb-6">
                  {[0, 1, 2, 3, 4].map((starIndex) => (
                    <div
                      key={starIndex}
                      ref={(el) => (starRefs.current[starIndex] = el)}
                      onClick={(e) => handleStarClick(starIndex, e)}
                      onMouseMove={(e) => handleStarHover(starIndex, e)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="relative cursor-pointer transform transition-all duration-200 hover:scale-125 active:scale-110 group">
                      <svg
                        className="w-16 h-16 transition-all duration-200"
                        viewBox="0 0 20 20">
                        <defs>
                          <linearGradient id={`grad-${starIndex}`}>
                            <stop
                              offset={`${getStarFill(starIndex)}%`}
                              stopColor="#FBBF24"
                            />
                            <stop
                              offset={`${getStarFill(starIndex)}%`}
                              stopColor="#D1D5DB"
                            />
                          </linearGradient>
                        </defs>
                        <path
                          d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                          fill={`url(#grad-${starIndex})`}
                          className={`transition-all duration-200 ${
                            getStarFill(starIndex) > 0 ? "drop-shadow-lg" : ""
                          }`}
                        />
                      </svg>
                      {getStarFill(starIndex) > 0 && (
                        <>
                          <div className="sparkle absolute -top-2 -right-2 w-3 h-3 bg-yellow-400 rounded-full opacity-0"></div>
                          <div className="sparkle absolute -bottom-2 -left-2 w-2 h-2 bg-yellow-400 rounded-full opacity-0"></div>
                          <div className="sparkle absolute top-0 -left-3 w-2 h-2 bg-yellow-400 rounded-full opacity-0"></div>
                        </>
                      )}
                    </div>
                  ))}
                </div>

                {(rating > 0 || hoveredRating > 0) && (
                  <div className="text-center animate-in fade-in slide-in-from-top-2 duration-300">
                    <div
                      className={`inline-flex items-center gap-3 px-6 py-3 rounded-full ${getRatingColor(
                        hoveredRating || rating
                      )} bg-opacity-10 border-2`}
                      style={{ borderColor: "currentColor" }}>
                      <span className="text-3xl font-bold">
                        {hoveredRating || rating}
                      </span>
                      <span className="text-xl font-bold">
                        {getRatingText(hoveredRating || rating)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block mb-3">
                  <span className="text-gray-900 font-bold text-lg flex items-center gap-2">
                    <svg
                      className="w-5 h-5 text-green-600"
                      fill="currentColor"
                      viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Ulasan (Opsional)
                  </span>
                  <span className="text-gray-500 text-sm ml-7">
                    Ceritakan pengalaman Anda dengan detail
                  </span>
                </label>
                <div className="relative">
                  <textarea
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    rows={5}
                    maxLength={500}
                    placeholder="Bagikan pengalaman Anda dengan donasi ini... Apakah prosesnya lancar? Komunikasinya baik? (maksimal 500 karakter)"
                    className="w-full px-5 py-4 border-2 border-gray-200 rounded-2xl focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all resize-none placeholder-dimgray-200 shadow-sm hover:border-gray-300"
                    style={{ color: "#374151" }}
                  />

                  <div className="absolute bottom-4 right-4 flex items-center gap-2">
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        review.length > 450
                          ? "bg-orange-100 text-orange-700"
                          : "bg-gray-100 text-gray-600"
                      }`}>
                      {review.length}/500
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => navigate("/history")}
                  className="flex-1 px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-2xl hover:bg-gray-50 hover:border-gray-400 transition-all font-bold text-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={rating === 0 || submitting}
                  className="flex-1 px-8 py-4 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white rounded-2xl hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold text-lg shadow-lg hover:shadow-2xl transform hover:-translate-y-1 disabled:transform-none relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                  {submitting ? (
                    <div className="flex items-center justify-center gap-3 relative z-10">
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Mengirim...</span>
                    </div>
                  ) : ratingInfo?.already_rated ? (
                    <span className="relative z-10">✨ Update Rating</span>
                  ) : (
                    <span className="relative z-10">🚀 Kirim Rating</span>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-6 shadow-lg backdrop-blur-sm">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center shadow-md">
                  <svg
                    className="w-7 h-7 text-white"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
              <div className="text-sm text-green-900">
                <p className="font-bold text-lg mb-3">
                  💡 Tips memberikan rating:
                </p>
                <ul className="space-y-2">
                  {[
                    "Berikan rating jujur sesuai pengalaman Anda",
                    "Ulasan yang detail membantu pengguna lain",
                    "Rating membantu meningkatkan kualitas layanan",
                    "Klik setengah bintang untuk rating lebih presisi",
                  ].map((tip, i) => (
                    <li key={i} className="flex items-start gap-2 group">
                      <svg
                        className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform"
                        fill="currentColor"
                        viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="text-green-800 font-medium">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%,
          100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        @keyframes confetti {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-confetti {
          animation: confetti 3s ease-in-out forwards;
        }
        @keyframes sparkle {
          0%,
          100% {
            transform: scale(0) rotate(0deg);
            opacity: 0;
          }
          50% {
            transform: scale(1.5) rotate(180deg);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

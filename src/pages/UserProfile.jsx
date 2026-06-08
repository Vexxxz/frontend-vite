import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import axios from "axios";

const STATUS_CONFIG = {
  available: { label: "Tersedia", color: "bg-green-500/90 text-white" },
  requested: { label: "Sedang Diproses", color: "bg-yellow-500/90 text-white" },
  reserved: { label: "Sedang Diproses", color: "bg-yellow-500/90 text-white" },
  completed: { label: "Sudah Diambil", color: "bg-gray-500/90 text-white" },
};

const formatTime = (date) => {
  if (!date) return "Waktu tidak diketahui";
  const diff = Date.now() - new Date(date);
  const days = Math.floor(diff / 864e5);
  const hours = Math.floor(diff / 36e5);
  return days > 0
    ? `${days} hari lalu`
    : hours > 0
      ? `${hours} jam lalu`
      : "Baru saja";
};

const ItemCard = React.memo(({ item }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const isDisabled = item.donation_status !== "available";
  const statusInfo = STATUS_CONFIG[item.donation_status] || {
    label: "Tidak Tersedia",
    color: "bg-gray-500/90 text-white",
  };

  return (
    <Link
      to={`/item/${item.id}`}
      className={`group bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:border-green-300 flex flex-col cursor-pointer ${
        isDisabled ? "opacity-75" : ""
      }`}
      style={{ minHeight: "320px" }}>
      <div className="w-full h-48 bg-slate-300 relative overflow-hidden">
        <div className="absolute top-2 right-2 z-10">
          <span
            className={`px-2 py-1 text-xs font-medium rounded-full ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>
        {isDisabled && (
          <div className="absolute inset-0 bg-gray-900/20 z-5"></div>
        )}
        {item.images && item.images.length > 0 && !imageError ? (
          <>
            <img
              src={`/uploads/items/${item.images[0]}`}
              alt={item.title}
              className={`w-full h-full object-cover transition-transform duration-500 ${
                !isDisabled && "group-hover:scale-110"
              }`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              loading="lazy"
            />
            {!imageLoaded && (
              <div className="absolute inset-0 bg-slate-200 animate-pulse"></div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-500">
            <svg
              className="w-16 h-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div className="flex-1">
          <h3
            className={`font-bold text-slate-900 mb-2 text-lg leading-tight transition-colors line-clamp-2 ${
              isDisabled ? "text-gray-600" : "group-hover:text-green-600"
            }`}>
            {item.title}
          </h3>
          <div className="flex items-start text-sm text-slate-600 mb-2">
            <svg
              className="w-4 h-4 mr-1 mt-0.5 shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                clipRule="evenodd"
              />
            </svg>
            <div className="flex-1 min-w-0">
              <span className="block truncate text-sm">
                {item.location ? (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-green-600 hover:underline"
                    onClick={(e) => e.stopPropagation()}>
                    {item.location}
                  </a>
                ) : (
                  "Lokasi belum diatur"
                )}
              </span>
              <span className="block text-sm text-slate-500">
                {formatTime(item.created_at)}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
          <span className="px-2 py-1 bg-lime-400 text-black text-xs font-medium rounded-full capitalize shrink-0">
            {item.condition_item || "Baik"}
          </span>
          <div
            className={`flex items-center text-sm font-medium transition-opacity ${
              isDisabled
                ? "text-gray-500"
                : "text-green-600 opacity-0 group-hover:opacity-100"
            }`}>
            {isDisabled ? "Tidak Tersedia" : "Lihat Detail"}
            <svg
              className={`w-4 h-4 ml-1 transition-transform ${
                !isDisabled && "transform group-hover:translate-x-1"
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
});

export default function UserProfile() {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [userItems, setUserItems] = useState([]);
  const [userReviews, setUserReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("items");
  const [error, setError] = useState(null);
  const [showFullBio, setShowFullBio] = useState(false);

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    reviewId: null,
    title: "",
    desc: "",
  });

  const fetchProfileData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axios.get(`/api/users/profile/${userId}`);
      if (data.success) {
        setProfileData(data.user);
        setUserItems(data.items || []);
        setUserReviews(data.reviews || []);
      } else {
        setError(data.error);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      if (error.response?.status === 401) {
        setError("Silakan login untuk melihat profil ini");
      } else if (error.response?.status === 404) {
        setError("Pengguna tidak ditemukan");
      } else {
        setError("Gagal memuat profil");
      }
      setUserItems([]);
      setUserReviews([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!currentUser) {
      setError("Silakan login untuk melihat profil ini");
      setLoading(false);
      return;
    }
    fetchProfileData();
  }, [fetchProfileData, currentUser]);

  const handleImageError = (e) => {
    if (e.target.dataset.fallbackApplied === "true") return;
    e.target.dataset.fallbackApplied = "true";
    e.target.src =
      "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjBmMGYwIi8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5IiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiPgogICAgVGlkYWsgQWRhIEdhbWJhcgogIDwvdGV4dD4KPC9zdmc+Cg==";
  };

  const handleBanUser = async () => {
    if (
      !window.confirm(
        "Apakah Anda yakin ingin melakukan ban pada pengguna ini?",
      )
    )
      return;
    try {
      const { data } = await axios.put("/api/users/users/ban", { id: userId });
      if (data.success) {
        alert(data.message);
        fetchProfileData();
      }
    } catch (error) {
      console.error("Error banning user:", error);
      alert(error.response?.data?.error || "Gagal melakukan tindakan ban");
    }
  };

  const handleDeleteReview = useCallback(
    async (reviewId) => {
      try {
        const { data } = await axios.delete(`/api/users/reviews/${reviewId}`);
        if (data.success) {
          fetchProfileData();
        }
      } catch (error) {
        console.error("Error deleting review:", error);
      }
    },
    [fetchProfileData],
  );

  const renderStarRating = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <svg
          key={i}
          className="w-4 h-4 text-amber-400 fill-current"
          viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>,
      );
    }
    if (hasHalfStar) {
      stars.push(
        <svg key="half" className="w-4 h-4 text-amber-400" viewBox="0 0 20 20">
          <defs>
            <linearGradient id="half">
              <stop offset="50%" stopColor="currentColor" />
              <stop offset="50%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <path
            fill="url(#half)"
            d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
          />
        </svg>,
      );
    }
    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(
        <svg
          key={`empty-${i}`}
          className="w-4 h-4 text-gray-300"
          fill="currentColor"
          viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>,
      );
    }
    return stars;
  };

  const getTrustBadge = (avgRating, totalRatings, totalDonated, userRole) => {
    if (userRole === "admin")
      return {
        level: "Administrator",
        color: "text-red-700",
        bg: "bg-red-50",
        border: "border-red-200",
        icon: (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        ),
      };
    if (totalRatings >= 10 && avgRating >= 4.5 && totalDonated >= 5)
      return {
        level: "Anggota Sangat Terpercaya",
        color: "text-emerald-700",
        bg: "bg-emerald-50",
        border: "border-emerald-200",
        icon: (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ),
      };
    if (totalRatings >= 5 && avgRating >= 4.0 && totalDonated >= 3)
      return {
        level: "Anggota Terpercaya",
        color: "text-green-700",
        bg: "bg-green-50",
        border: "border-green-200",
        icon: (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        ),
      };
    if (totalRatings >= 2 && avgRating >= 3.5 && totalDonated >= 1)
      return {
        level: "Anggota Aktif",
        color: "text-blue-700",
        bg: "bg-blue-50",
        border: "border-blue-200",
        icon: (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ),
      };
    return {
      level: "Anggota Baru",
      color: "text-slate-700",
      bg: "bg-slate-50",
      border: "border-slate-200",
      icon: (
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      ),
    };
  };

  const triggerDeleteConfirm = useCallback((id) => {
    setConfirmModal({
      isOpen: true,
      reviewId: id,
      title: "Hapus Ulasan Pengguna?",
      desc: "Tindakan ini permanen. Ulasan yang dihapus tidak dapat dipulihkan kembali ke profil donatur ini.",
    });
  }, []);

  const handleExecuteDelete = useCallback(() => {
    if (confirmModal.reviewId) {
      handleDeleteReview(confirmModal.reviewId);
    }
    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
  }, [confirmModal.reviewId, handleDeleteReview]);

  const handleCancelAction = useCallback(() => {
    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto"></div>
            <div
              className="absolute inset-0 w-20 h-20 border-4 border-transparent border-r-green-400 rounded-full animate-spin mx-auto"
              style={{
                animationDirection: "reverse",
                animationDuration: "0.8s",
              }}></div>
          </div>
          <p className="mt-6 text-slate-600 font-medium">Memuat profil...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-lg w-full text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 via-green-500 to-green-600"></div>
          <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center mx-auto mb-6 relative">
            <svg
              className="w-12 h-12 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-400 rounded-full flex items-center justify-center">
              <svg
                className="w-3 h-3 text-emerald-800"
                fill="currentColor"
                viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Silakan Masuk untuk Melihat Profil Donatur
          </h2>
          <p className="text-slate-600 mb-2 text-lg leading-relaxed">
            Untuk mengakses informasi lengkap tentang donatur,
          </p>
          <p className="text-slate-600 mb-8 text-lg leading-relaxed">
            <span className="font-semibold text-green-600">
              Silakan masuk terlebih dahulu.
            </span>
          </p>
          <div className="text-left mb-8 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
            <h3 className="font-bold text-slate-800 mb-4 text-center">
              Dengan masuk, Anda dapat:
            </h3>
            <ul className="space-y-3 text-slate-700">
              <li className="flex items-center">
                <svg
                  className="w-5 h-5 text-green-500 mr-3 shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Melihat profil lengkap beserta riwayat barang yang
                didonasikannya
              </li>
              <li className="flex items-center">
                <svg
                  className="w-5 h-5 text-green-500 mr-3 shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Melihat rating dan ulasan dari User lainnya
              </li>
              <li className="flex items-center">
                <svg
                  className="w-5 h-5 text-green-500 mr-3 shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Mengirim permintaan barang secara langsung
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <Link
              to="/sign-in"
              className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-2xl hover:from-green-700 hover:to-green-800 transition-all duration-200 font-medium inline-flex items-center justify-center shadow-lg hover:shadow-xl">
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013-3h7a3 3 0 013 3v1"
                />
              </svg>
              Masuk Sekarang
            </Link>
            <Link
              to="/sign-up"
              className="w-full text-center bg-white text-green-600 px-6 py-3 rounded-2xl border-2 border-green-500 hover:bg-green-50 transition-all duration-200 font-semibold block">
              Belum punya akun? Daftar di sini
            </Link>
            <Link
              to="/browse"
              className="w-full bg-slate-100 text-slate-600 px-6 py-3 rounded-2xl hover:bg-slate-200 transition-all duration-200 font-medium inline-flex items-center justify-center">
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Kembali
            </Link>
          </div>
          <p className="text-sm text-slate-500 mt-6">
            Bergabunglah dengan donatur lainnya! ⭐
          </p>
        </div>
      </div>
    );
  }

  if (!profileData) return null;

  const isAdmin = currentUser?.role === "admin";
  const isOwnProfile = currentUser?.id === profileData.id;

  const trustBadge = getTrustBadge(
    parseFloat(profileData.avg_rating || 0),
    profileData.total_ratings || 0,
    profileData.total_donated || 0,
    profileData.role,
  );

  const statsData = [
    {
      label: "Item Dibagikan",
      value: Array.isArray(userItems)
        ? userItems.length
        : (profileData?.total_donated || 0) + (profileData?.active_items || 0),
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          />
        </svg>
      ),
      color: "from-blue-500 to-blue-600",
    },
    {
      label: "Berhasil Didonasikan",
      value: Array.isArray(userItems)
        ? userItems.filter((item) =>
            ["completed", "donated"].includes(item.donation_status),
          ).length
        : profileData?.total_donated || 0,
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
      ),
      color: "from-green-500 to-green-600",
    },
    {
      label: "Orang Terbantu",
      value: profileData?.people_helped || 0,
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      ),
      color: "from-purple-500 to-purple-600",
    },
    {
      label: "Rating Rata-rata",
      value: parseFloat(profileData?.avg_rating || 0).toFixed(1),
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
          />
        </svg>
      ),
      color: "from-amber-500 to-amber-600",
    },
  ];

  const tabs = [
    {
      id: "items",
      label: "Item",
      count: Array.isArray(userItems) ? userItems.length : 0,
      icon: (
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          />
        </svg>
      ),
    },
    {
      id: "reviews",
      label: "Ulasan",
      count: Array.isArray(userReviews) ? userReviews.length : 0,
      icon: (
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
          />
        </svg>
      ),
    },
    {
      id: "about",
      label: "Tentang",
      count: null,
      icon: (
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
      ),
    },
  ];

  const profileDetails = [
    {
      icon: (
        <svg
          className="w-5 h-5 text-green-600 mr-3 mt-0.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      ),
      label: "Lokasi",
      value: profileData?.address ? (
        <a
          href={
            profileData.latitude && profileData.longitude
              ? `https://www.google.com/maps/search/?api=1&query=${profileData.latitude},${profileData.longitude}`
              : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profileData.address + ", Indonesia")}`
          }
          target="_blank"
          rel="noopener noreferrer"
          className="text-green-600 hover:text-green-800 hover:underline inline-flex items-center gap-1 font-medium transition-colors">
          {/* Yang tampil di depan TETAP teks alamatnya saja */}
          {profileData.address}
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </a>
      ) : (
        "Lokasi belum diatur"
      ),
      show: !!profileData?.address,
    },
    {
      icon: (
        <svg
          className="w-5 h-5 text-green-600 mr-3 mt-0.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      ),
      label: "Bergabung Sejak",
      value:
        profileData?.member_since ||
        new Date(profileData?.created_at).toLocaleDateString("id-ID", {
          year: "numeric",
          month: "long",
        }),
      show: true,
    },
    {
      icon: (
        <svg
          className="w-5 h-5 text-green-600 mr-3 mt-0.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      label: "Status Verifikasi",
      value:
        profileData?.status === "suspended"
          ? "Akun Ditangguhkan (Suspended)"
          : "Akun Terverifikasi",
      show: true,
      valueClass:
        profileData?.status === "suspended"
          ? "text-red-600 font-medium"
          : "text-green-600 font-medium",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-green-800 via-emerald-900 to-green-700">
          <div className="absolute inset-0 bg-black/10"></div>
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-16">
          <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
              <div className="relative group">
                {profileData.avatar ? (
                  <img
                    src={profileData.avatar}
                    alt={profileData.fullname}
                    className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl object-cover border-4 border-white/20 shadow-2xl group-hover:scale-105 transition-transform duration-300"
                    onError={handleImageError}
                  />
                ) : (
                  <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-5xl font-bold border-4 border-white/20 shadow-2xl group-hover:scale-105 transition-transform duration-300">
                    {profileData.fullname?.charAt(0)?.toUpperCase() ||
                      profileData.username?.charAt(0)?.toUpperCase() ||
                      "U"}
                  </div>
                )}
              </div>
              <div className="text-center sm:text-left">
                <h1 className="text-4xl sm:text-5xl font-bold text-white mb-2">
                  {profileData.fullname || profileData.username}
                </h1>
                <p className="text-green-100 text-xl mb-4">
                  @{profileData.username}
                </p>
                <div
                  className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${trustBadge.bg} ${trustBadge.color} ${trustBadge.border} border backdrop-blur-sm`}>
                  <span className="mr-2">{trustBadge.icon}</span>
                  {trustBadge.level}
                </div>
              </div>
            </div>

            {isAdmin && !isOwnProfile && profileData.status !== "suspended" && (
              <button
                onClick={handleBanUser}
                className="bg-red-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-red-700 shadow-lg hover:shadow-xl transition-all duration-200 cursor-pointer w-full sm:w-auto self-center lg:self-end">
                🚫 Ban Pengguna Ini (Admin)
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-8 relative z-10 mb-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statsData.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-300 group">
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-r ${stat.color} flex items-center justify-center text-white group-hover:scale-110 transition-transform duration-300`}>
                  {stat.icon}
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-slate-900">
                    {stat.value}
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-600 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            {profileData.avg_rating && profileData.total_ratings > 0 ? (
              <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100">
                <h3 className="text-xl font-bold text-slate-900 mb-4">
                  Rating & Ulasan
                </h3>
                <div className="text-center mb-6">
                  <div className="text-5xl font-bold text-slate-900 mb-2">
                    {parseFloat(profileData.avg_rating).toFixed(1)}
                  </div>
                  <div className="flex items-center justify-center mb-2">
                    {renderStarRating(parseFloat(profileData.avg_rating))}
                  </div>
                  <p className="text-slate-600">
                    Berdasarkan {profileData.total_ratings} ulasan
                  </p>
                </div>
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((rating) => {
                    const count =
                      profileData.rating_distribution?.[rating] || 0;
                    const percentage =
                      profileData.total_ratings > 0
                        ? (count / profileData.total_ratings) * 100
                        : 0;
                    return (
                      <div key={rating} className="flex items-center">
                        <span className="text-sm text-slate-600 w-3">
                          {rating}
                        </span>
                        <svg
                          className="w-4 h-4 text-amber-400 ml-1 mr-2"
                          fill="currentColor"
                          viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <div className="flex-1 h-2 bg-gray-200 rounded-full mx-2">
                          <div
                            className="h-full bg-amber-400 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}></div>
                        </div>
                        <span className="text-sm text-slate-500 w-8 text-right">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100">
                <h3 className="text-xl font-bold text-slate-900 mb-4">
                  Rating & Ulasan
                </h3>
                <div className="text-center py-8">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-10 h-10 text-gray-400"
                      fill="currentColor"
                      viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">
                    Belum Ada Rating
                  </h4>
                  <p className="text-gray-500 text-sm">
                    Pengguna ini belum menerima rating apapun
                  </p>
                </div>
              </div>
            )}
            <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100">
              <h3 className="text-xl font-bold text-slate-900 mb-4">
                Detail Profil
              </h3>
              <div className="space-y-4">
                {profileDetails
                  .filter((detail) => detail.show)
                  .map((detail, index) => (
                    <div key={index} className="flex items-start">
                      {detail.icon}
                      <div className="flex-1">
                        <p className="font-medium text-slate-900">
                          {detail.label}
                        </p>
                        <div className={detail.valueClass || "text-slate-600"}>
                          {detail.value}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="border-b border-gray-200 bg-gray-50">
                <nav className="flex">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-1 px-6 py-4 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                        activeTab === tab.id
                          ? "bg-white text-green-600 border-b-2 border-green-500 -mb-px"
                          : "text-slate-500 hover:text-slate-700 hover:bg-white/50"
                      }`}>
                      <span className="flex items-center justify-center">
                        {tab.icon}
                        <span className="ml-2">{tab.label}</span>
                        {tab.count !== null && (
                          <span
                            className={`ml-2 px-2 py-1 rounded-full text-xs ${
                              activeTab === tab.id
                                ? "bg-green-100 text-green-600"
                                : "bg-gray-200 text-gray-600"
                            }`}>
                            {tab.count}
                          </span>
                        )}
                      </span>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-8">
                {activeTab === "items" && (
                  <div>
                    {Array.isArray(userItems) && userItems.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {userItems.map((item) => (
                          <ItemCard key={item.id} item={item} />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16">
                        <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
                          <svg
                            className="w-12 h-12 text-slate-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                            />
                          </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-3">
                          Belum Ada Item
                        </h3>
                        <p className="text-slate-600 max-w-md mx-auto">
                          Pengguna ini belum membagikan item apapun. Periksa
                          kembali nanti untuk melihat apa yang mungkin mereka
                          tawarkan kepada komunitas!
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "reviews" && (
                  <div>
                    {Array.isArray(userReviews) && userReviews.length > 0 ? (
                      <div className="space-y-6">
                        {userReviews.map((review, index) => (
                          <div
                            key={review.review_id || index}
                            className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-2xl p-6 border border-slate-200 hover:shadow-lg transition-all duration-300 relative group">
                            {isAdmin && (
                              <div className="absolute top-5 right-5 z-10 dropdown-container">
                                <div className="relative inline-block text-left">
                                  <button
                                    type="button"
                                    className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 flex items-center justify-center shadow-sm transition-all duration-200 focus:outline-none cursor-pointer active:scale-95"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      const panel =
                                        e.currentTarget.nextElementSibling;
                                      panel.classList.toggle("hidden");
                                    }}
                                    onBlur={(e) => {
                                      setTimeout(() => {
                                        if (
                                          e.currentTarget?.nextElementSibling
                                        ) {
                                          e.currentTarget.nextElementSibling.classList.add(
                                            "hidden",
                                          );
                                        }
                                      }, 200);
                                    }}>
                                    <svg
                                      className="w-4 h-4"
                                      fill="currentColor"
                                      viewBox="0 0 24 24">
                                      <path d="M12 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 12c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
                                    </svg>
                                  </button>

                                  <div className="hidden absolute right-0 mt-1.5 w-36 bg-white border border-slate-200 rounded-xl shadow-xl z-25 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                                    <button
                                      onClick={() =>
                                        triggerDeleteConfirm(review.review_id)
                                      }
                                      className="w-full px-4 py-2.5 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center space-x-2 transition cursor-pointer">
                                      <svg
                                        className="w-3.5 h-3.5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2.5}>
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                        />
                                      </svg>
                                      <span>Hapus Ulasan</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                            <div className="flex items-start space-x-4">
                              <div className="shrink-0">
                                {review.reviewer_avatar ? (
                                  <img
                                    src={review.reviewer_avatar}
                                    alt={review.reviewer_name}
                                    className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-md"
                                    onError={handleImageError}
                                  />
                                ) : (
                                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white font-bold text-lg border-2 border-white shadow-md">
                                    {review.reviewer_name
                                      ?.charAt(0)
                                      ?.toUpperCase() || "U"}
                                  </div>
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3 pr-10">
                                  <h4 className="font-bold text-slate-900 text-lg">
                                    {review.reviewer_name}
                                  </h4>
                                  <div className="flex items-center bg-white px-2.5 py-0.5 rounded-full border border-gray-200 self-start sm:self-center shadow-2xs">
                                    {renderStarRating(review.rating)}
                                  </div>
                                </div>
                                {review.comment && (
                                  <p className="text-slate-700 mb-4 leading-relaxed bg-white p-4 rounded-xl border border-gray-100 shadow-3xs">
                                    "{review.comment}"
                                  </p>
                                )}
                                <p className="text-sm text-slate-400 font-semibold tracking-wide">
                                  {new Date(
                                    review.created_at,
                                  ).toLocaleDateString("id-ID", {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16">
                        <div className="w-24 h-24 bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
                          <svg
                            className="w-12 h-12 text-slate-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1.5}
                              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.001 8.001 0 01-7.993-7.708c0-.07.003-.14.007-.21C5.184 16.348 4 20.933 4 12c0-4.418 3.582-8 8-8s8 3.582 8 8z"
                            />
                          </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-3">
                          Belum Ada Ulasan
                        </h3>
                        <p className="text-slate-600 max-w-md mx-auto">
                          Pengguna ini belum menerima ulasan apapun. Jadilah
                          yang pertama memberikan umpan balik setelah donasi
                          yang berhasil!
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "about" && (
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900 mb-4">
                        Tentang {profileData.fullname || profileData.username}
                      </h3>
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
                        <p className="text-slate-700 leading-relaxed">
                          {profileData.bio ||
                            `Halo! Saya ${
                              profileData.fullname || profileData.username
                            }, anggota bangga dari komunitas Reshare. Saya believe pada berbagi sumber daya dan membantu orang lain melalui kekuatan memberi. Setiap item yang saya bagikan mewakili komitmen saya terhadap keberlanjutan dan dukungan komunitas.`}
                        </p>
                        {!showFullBio && (
                          <button
                            onClick={() => setShowFullBio(true)}
                            className="text-green-600 font-medium mt-2 hover:text-green-700 transition-colors cursor-pointer">
                            Baca selengkapnya
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {confirmModal.isOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-100 p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center text-slate-500 text-xl mb-4">
              <svg
                className="w-6 h-6 text-rose-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </div>
            <h4 className="text-base font-bold text-slate-900 mb-1.5">
              {confirmModal.title}
            </h4>
            <p className="text-sm text-slate-500 mb-5 leading-relaxed">
              {confirmModal.desc}
            </p>
            <div className="flex justify-end space-x-2.5">
              <button
                onClick={handleCancelAction}
                className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition active:scale-95 cursor-pointer">
                Batal
              </button>
              <button
                onClick={handleExecuteDelete}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition bg-rose-600 hover:bg-rose-700 shadow-sm active:scale-95 cursor-pointer">
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

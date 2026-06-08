import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import DeleteConfirmationModal from "../components/DeleteConfirmation";
import NotificationModal from "../components/NotificationModal";
import axios from "axios";

export default function ItemDetails() {
  const { id } = useParams();
  const { user, actions } = useAuth();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [donorInfo, setDonorInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [userRequest, setUserRequest] = useState(null);
  const [relatedItems, setRelatedItems] = useState([]);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    loading: false,
  });
  const [notification, setNotification] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });
  const [isMobile, setIsMobile] = useState(false);

  const [modalZoomLevel, setModalZoomLevel] = useState(1);
  const [modalTransformOrigin, setModalTransformOrigin] =
    useState("center center");
  const modalImageRef = useRef(null);

  const API_BASE_URL = useMemo(() => {
    if (typeof window !== "undefined") {
      const protocol = window.location.protocol;
      const hostname = window.location.hostname;

      if (hostname === "localhost" || hostname === "127.0.0.1") {
        return "http://127.0.0.1:5000";
      }

      const port = import.meta.env.VITE_API_PORT || "5000";
      return `${protocol}//${hostname}:${port}`;
    }
    return (
      import.meta.env.VITE_API_URL?.replace("/api", "") ||
      "http://127.0.0.1:5000"
    );
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const checkExistingRequest = useCallback(async () => {
    if (!item || !user) return;

    try {
      const { data } = await axios.get(
        `/api/requests?item_id=${item.id}&user_id=${user.id}`,
      );
      if (data.requests && data.requests.length > 0) {
        setUserRequest(data.requests[0]);
      }
    } catch (error) {
      console.error("Error checking existing request:", error);
    }
  }, [item, user]);

  const fetchDonorInfo = useCallback(async (uid) => {
    try {
      const { data } = await axios.get(`/api/users/public/${uid}`);
      if (data.success && data.user) {
        setDonorInfo(data.user);
        return;
      }
      setDonorInfo(createFallbackDonorInfo(uid));
    } catch {
      setDonorInfo(createFallbackDonorInfo(uid));
    }
  }, []);

  const fetchItem = useCallback(async () => {
    if (!id || id === "undefined" || id === "null") {
      navigate("/browse");
      return;
    }

    try {
      const { data } = await axios.get(`/api/items/${id}`);
      const itemData = data.item || data;

      if (itemData.images && typeof itemData.images === "string") {
        try {
          itemData.images = JSON.parse(itemData.images);
        } catch (e) {
          console.error("Failed to parse images JSON:", e);
          itemData.images = [];
        }
      }

      setItem(itemData);

      if (itemData?.user_id) {
        await fetchDonorInfo(itemData.user_id);
      }
    } catch (error) {
      console.error("Error fetching item:", error);
      navigate("/browse");
    } finally {
      setLoading(false);
    }
  }, [id, navigate, fetchDonorInfo]);

  useEffect(() => {
    fetchItem();
  }, [fetchItem]);

  useEffect(() => {
    if (item && user) {
      checkExistingRequest();
    }
  }, [item, user, checkExistingRequest]);

  useEffect(() => {
    const fetchRelated = async () => {
      if (!item?.category_name) return;
      try {
        const { data } = await axios.get("/api/items");
        const itemsList = data.items || data;
        const filtered = itemsList
          .filter(
            (i) =>
              i.category_name === item.category_name &&
              String(i.id) !== String(item.id) &&
              i.donation_status === "active",
          )
          .slice(0, 4);
        setRelatedItems(filtered);
      } catch (error) {
        console.error("Error fetching related items:", error);
      }
    };
    if (item) {
      fetchRelated();
    }
  }, [item]);

  const createFallbackDonorInfo = (userId) => ({
    id: userId,
    fullname: "User",
    username: `user${userId}`,
    location: "Jakarta",
    rating: 0,
    total_donations: 0,
    total_reviews: 0,
    join_date: new Date().toISOString(),
    avatar: null,
  });

  const openImageModal = (index = 0) => {
    setCurrentImageIndex(index);
    setImageModalOpen(true);
    setModalZoomLevel(1);
    setModalTransformOrigin("center center");
    document.body.style.overflow = "hidden";
  };

  const closeImageModal = () => {
    setImageModalOpen(false);
    setModalZoomLevel(1);
    setModalTransformOrigin("center center");
    document.body.style.overflow = "unset";
  };

  const handleModalImageClick = (e) => {
    e.stopPropagation();

    if (modalZoomLevel === 1) {
      if (modalImageRef.current) {
        const rect = modalImageRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        setModalTransformOrigin(`${x}% ${y}%`);
        setModalZoomLevel(2.5);
      }
    } else {
      setModalZoomLevel(1);
      setModalTransformOrigin("center center");
    }
  };

  const handleModalMouseMove = (e) => {
    if (modalZoomLevel > 1 && modalImageRef.current) {
      const rect = modalImageRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      const constrainedX = Math.max(0, Math.min(100, x));
      const constrainedY = Math.max(0, Math.min(100, y));

      setModalTransformOrigin(`${constrainedX}% ${constrainedY}%`);
    }
  };

  const handleRequest = async () => {
    if (!user) {
      navigate("/sign-in");
      return;
    }

    setRequesting(true);
    try {
      await axios.post(`/api/items/${id}/request`, {
        message: "Saya tertarik dengan barang ini.",
      });

      showNotification(
        "success",
        "Permintaan Dikirim!",
        "Permintaan berhasil dikirim! Pemilik barang akan segera menghubungi Anda.",
      );
      setItem((prev) => ({ ...prev, donation_status: "requested" }));
      checkExistingRequest();
    } catch (error) {
      console.error("Error requesting item:", error);
      const errorMessage =
        error.response?.data?.error || "Gagal mengirim permintaan";
      showNotification("error", "Permintaan Gagal", errorMessage);
    } finally {
      setRequesting(false);
    }
  };

  const handleDelete = async () => {
    setDeleteModal((prev) => ({ ...prev, loading: true }));
    try {
      await axios.delete(`/api/items/${id}`);
      showNotification("success", "Barang dihapus", "Barang berhasil dihapus.");
      setTimeout(() => {
        navigate("/browse");
      }, 3000);
    } catch (error) {
      console.error("Error deleting item:", error);
      showNotification(
        "error",
        "Koneksi Bermasalah",
        "Terjadi kesalahan, silakan coba lagi",
      );
    } finally {
      setDeleteModal({ isOpen: false, loading: false });
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: item.title,
      text: `Lihat barang donasi: ${item.title} di Reshare`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    showNotification(
      "success",
      "Link Disalin",
      "Link berhasil disalin ke clipboard",
    );
  };

  const handleWhatsAppContact = () => {
    if (donorInfo?.phone) {
      const phoneNumber = donorInfo.phone.replace(/^0/, "62");
      const message = encodeURIComponent(
        `Halo, saya tertarik dengan barang "${item.title}" yang sudah disetujui. Kapan bisa saya ambil?`,
      );
      const waUrl = `https://wa.me/${phoneNumber}?text=${message}`;
      window.open(waUrl, "_blank");
    }
  };

  const showNotification = (type, title, message) => {
    setNotification({
      isOpen: true,
      type,
      title,
      message,
    });
  };

  const closeNotification = () => {
    setNotification((prev) => ({ ...prev, isOpen: false }));
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const itemDate = new Date(dateString);
    const diffInHours = Math.floor((now - itemDate) / (1000 * 60 * 60));

    if (diffInHours < 1) return "Baru saja";
    if (diffInHours < 24) return `${diffInHours} jam lalu`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} hari lalu`;

    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks} minggu lalu`;
  };

  const getConditionColor = (condition) => {
    switch (condition) {
      case "seperti baru":
        return "bg-green-100 text-green-800 border-green-200";
      case "baik":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "perlu perbaikan":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getConditionText = (condition) => {
    switch (condition) {
      case "seperti baru":
        return "Seperti Baru";
      case "baik":
        return "Baik";
      case "perlu perbaikan":
        return "Perlu Perbaikan";
      default:
        return "Tidak Diketahui";
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "requested":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "completed":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "active":
        return "Tersedia";
      case "requested":
        return "Sedang Diproses";
      case "completed":
        return "Sudah Diambil";
      default:
        return "Tidak Tersedia";
    }
  };

  const renderImage = () => {
    if (!item.images || item.images.length === 0) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gradient-to-br from-gray-50 to-gray-100">
          <svg
            className="w-24 h-24 mb-4 opacity-50"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <p className="text-sm font-medium">No Image Available</p>
        </div>
      );
    }

    const imgPath = item.images[currentImageIndex];
    const imageUrl = imgPath.startsWith("http")
      ? imgPath
      : imgPath.startsWith("/uploads/")
        ? `${API_BASE_URL}${imgPath}`
        : `${API_BASE_URL}/uploads/items/${imgPath}`;

    return (
      <div
        className="w-full h-full relative cursor-pointer group"
        onClick={() => openImageModal(currentImageIndex)}>
        <img
          src={imageUrl}
          alt={item.title}
          className="w-full h-full object-contain bg-white transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            const target = e.target;
            target.src = "/images/placeholder.png";
          }}
          draggable={false}
        />
        <div className="absolute inset-0 bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white bg-opacity-90 rounded-full p-3">
            <svg
              className="w-6 h-6 text-gray-700"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
              />
            </svg>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center min-h-screen">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-600">Loading item details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center bg-white p-8 rounded-lg shadow-md">
            <svg
              className="w-16 h-16 mx-auto mb-4 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Barang tidak ditemukan
            </h2>
            <p className="text-gray-600 mb-6">
              Item yang Anda cari tidak ada atau telah dihapus.
            </p>
            <Link
              to="/browse"
              className="px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors">
              Kembali ke Jelajahi
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const timeAgo = formatTimeAgo(item.created_at);
  const isOwner = user && user.id === item.user_id;
  const isAdmin = actions?.isAdmin
    ? actions.isAdmin()
    : user?.role === "admin" || user?.is_admin;
  const canRequest =
    user &&
    !isOwner &&
    !isAdmin &&
    item.donation_status === "active" &&
    !userRequest;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="py-8">
        <div className="max-w-7xl mx-auto px-4">
          <button
            onClick={() => navigate(-1)}
            className="mb-6 cursor-pointer flex items-center text-gray-600 hover:text-gray-800 transition-colors group">
            <svg
              className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform"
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
            Kembali
          </button>

          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              <div className="p-4 lg:p-8">
                <div className="sticky top-8">
                  <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden mb-6 relative group">
                    {renderImage()}

                    {item.images && item.images.length > 1 && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCurrentImageIndex((prev) =>
                              prev === 0 ? item.images.length - 1 : prev - 1,
                            );
                          }}
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 lg:w-12 lg:h-12 bg-black/60 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-all duration-300 opacity-0 group-hover:opacity-100">
                          <svg
                            className="w-4 h-4 lg:w-6 lg:h-6"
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
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCurrentImageIndex((prev) =>
                              prev === item.images.length - 1 ? 0 : prev + 1,
                            );
                          }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 lg:w-12 lg:h-12 bg-black/60 backdrop-blur-sm text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-all duration-300 opacity-0 group-hover:opacity-100">
                          <svg
                            className="w-4 h-4 lg:w-6 lg:h-6"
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
                        </button>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                          {item.images.map((_, index) => (
                            <button
                              key={index}
                              onClick={(e) => {
                                e.stopPropagation();
                                setCurrentImageIndex(index);
                              }}
                              className={`w-2 h-2 lg:w-3 lg:h-3 rounded-full transition-all duration-300 ${
                                currentImageIndex === index
                                  ? "bg-white scale-110"
                                  : "bg-white/60 hover:bg-white/40"
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  {item.images && item.images.length > 1 && (
                    <div className="flex gap-2 lg:gap-3 overflow-x-auto pb-2">
                      {item.images.map((image, index) => {
                        const thumbUrl = image.startsWith("http")
                          ? image
                          : image.startsWith("/uploads/")
                            ? `${API_BASE_URL}${image}`
                            : `${API_BASE_URL}/uploads/items/${image}`;
                        return (
                          <button
                            key={index}
                            onClick={() => openImageModal(index)}
                            className={`shrink-0 w-16 h-16 lg:w-20 lg:h-20 rounded-lg border-2 overflow-hidden transition-all duration-300 cursor-pointer hover:shadow-lg ${
                              currentImageIndex === index
                                ? "border-green-500 ring-2 ring-green-200"
                                : "border-gray-200 hover:border-gray-300"
                            }`}>
                            <img
                              src={thumbUrl}
                              alt={`${item.title} ${index + 1}`}
                              className="w-full h-full object-cover transition-transform hover:scale-110"
                              onError={(e) => {
                                const target = e.target;
                                target.src = "/images/placeholder.png";
                              }}
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 lg:p-8 bg-gradient-to-br from-gray-50 to-white">
                <div className="space-y-6">
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 lg:gap-3 mb-4">
                        <span
                          className={`px-3 py-1 lg:px-4 lg:py-2 text-xs lg:text-sm font-semibold rounded-full border ${getStatusColor(
                            item.donation_status,
                          )}`}>
                          {getStatusText(item.donation_status)}
                        </span>
                        <span
                          className={`px-3 py-1 lg:px-4 lg:py-2 text-xs lg:text-sm font-semibold rounded-full border ${getConditionColor(
                            item.condition_item,
                          )}`}>
                          {getConditionText(item.condition_item)}
                        </span>
                      </div>

                      <h1 className="text-2xl lg:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                        {item.title}
                      </h1>
                      <div className="flex items-center text-xs lg:text-sm text-gray-600 mb-6">
                        <svg
                          className="w-4 h-4 lg:w-5 lg:h-5 mr-2 text-green-600 shrink-0"
                          fill="currentColor"
                          viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        <span className="truncate">
                          {donorInfo?.location || "Jakarta"} • {timeAgo}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={handleShare}
                      className="cursor-pointer flex items-center px-3 py-2 lg:px-4 lg:py-2 text-green-700 hover:text-green-800 border-2 border-green-700 rounded-xl hover:bg-green-50 transition-all duration-300 group shrink-0">
                      <svg
                        className="w-4 h-4 lg:w-5 lg:h-5 mr-2 transform group-hover:scale-110 transition-transform"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"
                        />
                      </svg>
                      <span className="hidden lg:inline">Bagikan</span>
                      <span className="lg:hidden">Share</span>
                    </button>
                  </div>

                  <div className="bg-white rounded-xl p-4 lg:p-6 shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-4 text-base lg:text-lg">
                      Deskripsi
                    </h3>
                    <div className="prose prose-sm max-w-none">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm lg:text-base">
                        {item.description ||
                          "Tidak ada deskripsi tersedia untuk item ini."}
                      </p>
                    </div>
                  </div>

                  {item.donatur_notes && (
                    <div className="bg-blue-50 rounded-xl p-4 lg:p-6 border-l-4 border-blue-400">
                      <h3 className="font-bold text-blue-900 mb-3 flex items-center text-sm lg:text-base">
                        <svg
                          className="w-4 h-4 lg:w-5 lg:h-5 mr-2"
                          fill="currentColor"
                          viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Catatan Donatur
                      </h3>
                      <p className="text-blue-800 text-sm lg:text-base">
                        {item.donatur_notes}
                      </p>
                    </div>
                  )}

                  {item.category_name && (
                    <div className="flex items-center justify-between py-3 lg:py-4 px-4 lg:px-6 bg-white rounded-xl border border-gray-100">
                      <span className="text-gray-600 font-medium text-sm lg:text-base">
                        Kategori:
                      </span>
                      <span className="px-3 py-1 lg:px-4 lg:py-2 bg-gray-100 text-gray-800 rounded-full font-semibold text-sm lg:text-base">
                        {item.category_name}
                      </span>
                    </div>
                  )}

                  {!isOwner && !isAdmin && (
                    <div className="bg-yellow-50 rounded-xl p-4 lg:p-6 border-l-4 border-yellow-400">
                      <h3 className="font-bold text-yellow-900 mb-2 flex items-center text-sm lg:text-base">
                        <span className="mr-2">💡</span> Tips Aman
                      </h3>
                      <p className="text-yellow-800 text-sm lg:text-base">
                        Cek dulu foto barangnya{" "}
                        <strong>dari berbagai sudut</strong> ya! Kalau fotonya
                        cuma satu sisi atau kelihatan terlalu mulus kayak nyomot
                        dari Google/AI, mending waspada. Nanti pas ketemuan,
                        pastiin kondisi aslinya beneran sesuai sama foto di
                        sini.
                      </p>
                    </div>
                  )}

                  {isAdmin && !isOwner && (
                    <div className="p-4 lg:p-6 bg-red-50 rounded-xl border-2 border-red-200 mt-4 shadow-sm">
                      <h3 className="font-bold text-red-800 mb-3 flex items-center text-sm lg:text-base">
                        <span className="mr-2">🛡️</span> Opsi Administrator
                      </h3>
                      <p className="text-red-700 text-xs lg:text-sm mb-4">
                        Anda memiliki akses administratif untuk menghapus
                        postingan ini jika melanggar ketentuan layanan.
                      </p>
                      <button
                        onClick={() =>
                          setDeleteModal({ isOpen: true, loading: false })
                        }
                        className="w-full flex items-center justify-center px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-bold shadow-md cursor-pointer">
                        <svg
                          className="w-5 h-5 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                        Hapus Postingan
                      </button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {userRequest ? (
                      userRequest.status === "pending" ? (
                        <div className="p-4 lg:p-6 bg-yellow-50 rounded-xl border border-yellow-200">
                          <div className="flex items-center mb-4">
                            <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                            <p className="text-yellow-800 font-bold text-base lg:text-lg">
                              Request Terkirim
                            </p>
                          </div>
                          <p className="text-yellow-700 text-sm lg:text-base">
                            Request Anda sedang menunggu konfirmasi dari pemilik
                            barang.
                          </p>
                        </div>
                      ) : userRequest.status === "approved" ? (
                        <div className="p-4 lg:p-6 bg-green-50 rounded-xl border border-green-200">
                          <div className="flex items-center mb-4">
                            <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                            <p className="text-green-800 font-bold text-base lg:text-lg">
                              Request Disetujui
                            </p>
                          </div>
                          <p className="text-green-700 text-sm lg:text-base mb-4">
                            Silakan hubungi pemilik barang untuk koordinasi
                            pengambilan.
                          </p>

                          <div className="mb-4 p-4 bg-orange-50 rounded-xl border border-orange-200">
                            <h4 className="font-bold text-orange-900 mb-2 text-sm lg:text-base">
                              ⚠️ Cek Fisik Pas Ketemuan, Ya!
                            </h4>
                            <p className="text-orange-800 text-xs lg:text-sm mb-2">
                              Jangan lupa cocokin kondisi asli barang sama{" "}
                              <strong>foto dari berbagai angle</strong> yang ada
                              di aplikasi pas kalian ketemuan nanti.
                            </p>
                            <p className="text-orange-800 text-xs lg:text-sm">
                              <strong>Kamu berhak nolak kok</strong> kalau
                              ternyata barangnya beda jauh, fiktif, atau nggak
                              sesuai foto. Dan ingat, donasi ini 100% gratis,
                              jangan mau kalau tiba-tiba dimintain uang ongkos!
                            </p>
                          </div>

                          {donorInfo?.phone && (
                            <button
                              onClick={handleWhatsAppContact}
                              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all duration-300 font-bold text-base lg:text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 cursor-pointer">
                              <svg
                                className="w-5 h-5"
                                fill="currentColor"
                                viewBox="0 0 24 24">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
                              </svg>
                              Hubungi via WhatsApp
                            </button>
                          )}
                        </div>
                      ) : userRequest.status === "rejected" ? (
                        <>
                          <div className="p-4 lg:p-6 bg-red-50 rounded-xl border border-red-200">
                            <div className="flex items-center mb-4">
                              <div className="w-3 h-3 bg-red-500 rounded-full mr-3"></div>
                              <p className="text-red-800 font-bold text-base lg:text-lg">
                                Request Ditolak
                              </p>
                            </div>
                            <p className="text-red-700 text-sm lg:text-base">
                              Request sebelumnya ditolak. Anda dapat mencoba
                              request lagi.
                            </p>
                          </div>
                          <button
                            onClick={handleRequest}
                            disabled={requesting}
                            className="w-full cursor-pointer px-6 py-3 lg:py-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold text-base lg:text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                            {requesting ? (
                              <div className="flex items-center justify-center">
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                                Mengirim Permintaan...
                              </div>
                            ) : (
                              "Request Lagi"
                            )}
                          </button>
                        </>
                      ) : null
                    ) : (
                      canRequest && (
                        <button
                          onClick={handleRequest}
                          disabled={requesting}
                          className="w-full cursor-pointer px-6 py-3 lg:py-4 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-bold text-base lg:text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                          {requesting ? (
                            <div className="flex items-center justify-center">
                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                              Mengirim Permintaan...
                            </div>
                          ) : (
                            "Minta Barang Ini"
                          )}
                        </button>
                      )
                    )}

                    {!user && (
                      <div className="text-center p-4 lg:p-6 bg-yellow-50 rounded-xl border border-yellow-200">
                        <svg
                          className="w-12 h-12 mx-auto mb-3 text-yellow-600"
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
                        <p className="text-yellow-800 mb-4 font-semibold text-sm lg:text-base">
                          Masuk untuk meminta barang ini
                        </p>
                        <div className="flex gap-3">
                          <Link
                            to="/sign-in"
                            className="flex-1 px-4 py-2 lg:py-3 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors text-center font-semibold text-sm lg:text-base">
                            Masuk
                          </Link>
                          <Link
                            to="/sign-up"
                            className="flex-1 px-4 py-2 lg:py-3 border-2 border-green-700 text-green-700 rounded-lg hover:bg-green-50 transition-colors text-center font-semibold text-sm lg:text-base">
                            Daftar
                          </Link>
                        </div>
                      </div>
                    )}

                    {isOwner && (
                      <div className="p-4 lg:p-6 bg-green-50 rounded-xl border border-green-200">
                        <div className="flex items-center mb-4">
                          <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                          <p className="text-green-800 font-bold text-base lg:text-lg">
                            Ini adalah barang Anda
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <Link
                            to={`/edit-item/${item.id}`}
                            className="flex items-center justify-center px-4 py-2 lg:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold text-sm lg:text-base">
                            <svg
                              className="w-4 h-4 mr-2"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                            Edit Item
                          </Link>
                          <button
                            onClick={() =>
                              setDeleteModal({ isOpen: true, loading: false })
                            }
                            className="flex cursor-pointer items-center justify-center px-4 py-2 lg:py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold text-sm lg:text-base">
                            <svg
                              className="w-4 h-4 mr-2"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                            Hapus
                          </button>
                          <Link
                            to="/my-donations"
                            className="flex items-center justify-center px-4 py-2 lg:py-3 border-2 border-green-600 text-green-600 rounded-lg hover:bg-green-100 transition-colors font-semibold text-sm lg:text-base">
                            <svg
                              className="w-4 h-4 mr-2"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37.996.608 2.296.07 2.572-1.065z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            Kelola
                          </Link>
                        </div>
                      </div>
                    )}

                    {item.donation_status !== "active" &&
                      !isOwner &&
                      userRequest?.status !== "approved" &&
                      userRequest?.status !== "pending" && (
                        <div
                          className={`p-4 lg:p-6 rounded-xl border text-center ${
                            item.donation_status === "requested"
                              ? "bg-yellow-50 border-yellow-200"
                              : "bg-gray-50 border-gray-200"
                          }`}>
                          {item.donation_status === "requested" ? (
                            <>
                              <svg
                                className="w-12 h-12 mx-auto mb-3 text-yellow-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                              <div>
                                <p className="text-yellow-700 font-semibold text-base lg:text-lg mb-2">
                                  Sedang Diproses
                                </p>
                                <p className="text-yellow-600 text-sm lg:text-base">
                                  Barang ini sedang diminta oleh pengguna lain
                                </p>
                              </div>
                            </>
                          ) : (
                            <>
                              <svg
                                className="w-12 h-12 mx-auto mb-3 text-green-600"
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
                              <div>
                                <p className="text-gray-700 font-semibold text-base lg:text-lg mb-2">
                                  Barang Sudah Diambil
                                </p>
                                <p className="text-gray-600 text-sm lg:text-base">
                                  Barang ini sudah diserahkan kepada penerima
                                </p>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                  </div>
                </div>
              </div>
            </div>

            {donorInfo && !isOwner && (
              <div className="border-t border-gray-200 bg-gradient-to-r from-green-50 to-blue-50 p-4 lg:p-8">
                <div className="w-full">
                  <h3 className="text-lg lg:text-xl font-bold text-gray-900 mb-4 lg:mb-6">
                    Tentang Donatur
                  </h3>
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 lg:gap-6">
                    <Link
                      to={`/user/${donorInfo.id}`}
                      className="flex items-center space-x-3 lg:space-x-4 hover:bg-white/50 rounded-xl p-2 lg:p-3 transition-all duration-300 group flex-1 min-w-0 w-full md:w-auto">
                      <div className="relative shrink-0">
                        <div className="w-16 h-16 lg:w-20 lg:h-20 xl:w-24 xl:h-24 rounded-full overflow-hidden border-4 border-white shadow-md group-hover:scale-105 transition-transform">
                          {donorInfo.avatar ? (
                            <img
                              src={donorInfo.avatar}
                              alt={
                                donorInfo.fullname ||
                                donorInfo.username ||
                                "Avatar"
                              }
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = "none";
                                e.target.nextElementSibling.style.display =
                                  "flex";
                              }}
                            />
                          ) : null}
                          <div
                            className={`w-full h-full ${
                              donorInfo.avatar ? "hidden" : "flex"
                            } bg-green-500 items-center justify-center text-white font-semibold text-xl lg:text-2xl`}
                            style={{
                              display: donorInfo.avatar ? "none" : "flex",
                            }}>
                            {(donorInfo.fullname ||
                              donorInfo.username ||
                              "U")[0].toUpperCase()}
                          </div>
                        </div>
                        <div className="absolute bottom-0 right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                          <svg
                            className="w-3 h-3 text-white"
                            fill="currentColor"
                            viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="text-base lg:text-lg xl:text-xl font-bold text-gray-900 group-hover:text-green-600 transition-colors truncate">
                          {donorInfo.fullname || "Anonymous User"}
                        </h4>
                        <p className="text-gray-600 text-sm truncate">
                          @{donorInfo.username || "anonymous"}
                        </p>

                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex items-center shrink-0">
                            <svg
                              className={`w-4 h-4 fill-current ${donorInfo.total_reviews > 0 ? "text-yellow-400" : "text-gray-300"}`}
                              viewBox="0 0 20 20">
                              <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                            </svg>
                            <span className="ml-1 font-semibold text-xs lg:text-sm">
                              {donorInfo.total_reviews > 0
                                ? donorInfo.rating.toFixed(1)
                                : "0.0"}
                            </span>
                          </div>
                          <span className="text-gray-400 shrink-0">•</span>
                          <span className="text-xs lg:text-sm text-gray-600 truncate">
                            {donorInfo.location || "Jakarta"}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mt-1">
                          Bergabung{" "}
                          {new Date(
                            donorInfo.join_date || item.created_at,
                          ).getFullYear()}
                        </p>
                      </div>
                    </Link>

                    <div className="flex items-center space-x-6 lg:space-x-8 shrink-0 justify-center md:justify-end w-full md:w-auto">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1">
                          <svg
                            className="w-5 h-5 text-green-600"
                            fill="currentColor"
                            viewBox="0 0 20 20">
                            <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                          </svg>
                          <div className="text-2xl lg:text-3xl font-black text-slate-800 tracking-tight">
                            {donorInfo.total_donations || 0}
                          </div>
                        </div>
                        <div className="text-xs font-semibold text-slate-500 mt-1 bg-white/50 border border-slate-200 px-2 py-0.5 rounded-full">
                          Total Donasi
                        </div>
                      </div>

                      <div className="flex flex-col items-center justify-center">
                        <div className="flex items-center gap-1.5">
                          <svg
                            className={`w-5 h-5 lg:w-6 lg:h-6 ${donorInfo.total_reviews > 0 ? "text-amber-400" : "text-gray-300"} drop-shadow-sm`}
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          <span className="text-2xl lg:text-3xl font-black text-slate-800 tracking-tight">
                            {donorInfo.total_reviews > 0
                              ? donorInfo.rating.toFixed(1)
                              : "0.0"}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-slate-500 mt-1 bg-white/50 border border-slate-200 px-2 py-0.5 rounded-full">
                          {donorInfo.total_reviews > 0
                            ? `dari ${donorInfo.total_reviews} ulasan`
                            : "Belum ada ulasan"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-row md:flex-col gap-2 items-center md:items-end shrink-0 justify-center w-full md:w-auto mt-2 md:mt-0">
                      <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full whitespace-nowrap">
                        Verified
                      </span>
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full whitespace-nowrap">
                        Trusted
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {relatedItems.length > 0 && (
            <div className="mt-12">
              <h3 className="text-xl lg:text-2xl font-bold text-gray-900 mb-6 px-2">
                Barang Sejenis
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
                {relatedItems.map((item) => {
                  const isDisabled = item.donation_status !== "active";
                  const statusInfo = {
                    active: {
                      label: "Tersedia",
                      color: "bg-green-500 text-white",
                    },
                    requested: {
                      label: "Sedang Diproses",
                      color: "bg-yellow-500 text-white",
                    },
                    completed: {
                      label: "Sudah Diambil",
                      color: "bg-gray-500 text-white",
                    },
                    default: {
                      label: "Tidak Tersedia",
                      color: "bg-gray-500 text-white",
                    },
                  };
                  const currentStatus =
                    statusInfo[item.donation_status] || statusInfo.default;

                  let imageUrl = "/images/placeholder.png";
                  if (item.images && item.images.length > 0) {
                    const img = item.images[0];
                    imageUrl = img.startsWith("http")
                      ? img
                      : img.startsWith("/uploads/")
                        ? `${API_BASE_URL}${img}`
                        : `${API_BASE_URL}/uploads/items/${img}`;
                  }

                  return (
                    <Link
                      to={`/item/${item.id}`}
                      key={item.id}
                      className={`group bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:border-green-300 flex flex-col cursor-pointer ${
                        isDisabled ? "opacity-75" : ""
                      }`}>
                      <div className="w-full h-48 bg-slate-300 relative overflow-hidden">
                        <div className="absolute top-2 right-2 z-10">
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${currentStatus.color}`}>
                            {currentStatus.label}
                          </span>
                        </div>
                        <img
                          src={imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          onError={(e) => {
                            e.target.src = "/images/placeholder.png";
                          }}
                        />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-slate-900 mb-2 text-lg leading-tight group-hover:text-green-600 transition-colors line-clamp-2">
                            {item.title}
                          </h4>
                          <div className="flex items-start text-sm text-slate-600 mb-2">
                            <svg
                              className="w-4 h-4 mr-1 mt-0.5 flex-shrink-0"
                              fill="currentColor"
                              viewBox="0 0 20 20">
                              <path
                                fillRule="evenodd"
                                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span className="truncate">
                              {item.location || "Jakarta"}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200">
                          <span className="px-2 py-1 bg-lime-400 text-black text-xs font-medium rounded-full capitalize">
                            {item.condition_item || "Baik"}
                          </span>
                          <div className="flex items-center text-sm font-medium text-green-600 opacity-0 group-hover:opacity-100 transition-opacity">
                            Detail
                            <svg
                              className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform"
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
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {imageModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
          onClick={closeImageModal}>
          <div
            className="relative flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}>
            <div className="relative inline-block">
              <img
                ref={modalImageRef}
                src={
                  item.images[currentImageIndex].startsWith("http")
                    ? item.images[currentImageIndex]
                    : item.images[currentImageIndex].startsWith("/uploads/")
                      ? `${API_BASE_URL}${item.images[currentImageIndex]}`
                      : `${API_BASE_URL}/uploads/items/${item.images[currentImageIndex]}`
                }
                alt={item.title}
                className="max-w-[80vw] max-h-[85vh] object-contain transition-transform duration-300 ease-out rounded-lg"
                style={{
                  cursor: modalZoomLevel === 1 ? "zoom-in" : "zoom-out",
                  transform: `scale(${modalZoomLevel})`,
                  transformOrigin: modalTransformOrigin,
                }}
                onClick={handleModalImageClick}
                onMouseMove={handleModalMouseMove}
                draggable={false}
              />

              {item.images.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex((prev) =>
                        prev === 0 ? item.images.length - 1 : prev - 1,
                      );
                      setModalZoomLevel(1);
                      setModalTransformOrigin("center center");
                    }}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white bg-black/40 border border-white/20 rounded-full w-10 h-10 flex items-center justify-center backdrop-blur-sm">
                    <svg
                      className="w-6 h-6"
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
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex((prev) =>
                        prev === item.images.length - 1 ? 0 : prev + 1,
                      );
                      setModalZoomLevel(1);
                      setModalTransformOrigin("center center");
                    }}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white bg-black/40 border border-white/20 rounded-full w-10 h-10 flex items-center justify-center backdrop-blur-sm">
                    <svg
                      className="w-6 h-6"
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
                  </button>
                </>
              )}

              <div className="absolute -bottom-16 left-0 w-full text-white text-center">
                <p className="text-sm font-medium">
                  {currentImageIndex + 1} / {item.images.length}
                </p>
                <p className="text-xs opacity-60 mt-1">
                  Klik untuk zoom • Scroll untuk geser
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, loading: false })}
        onConfirm={handleDelete}
        itemName={item?.title}
        loading={deleteModal.loading}
      />

      <NotificationModal
        isOpen={notification.isOpen}
        onClose={closeNotification}
        type={notification.type}
        title={notification.title}
        message={notification.message}
      />
    </div>
  );
}

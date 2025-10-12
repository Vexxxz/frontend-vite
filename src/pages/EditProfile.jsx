import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../hooks/useAuth";
import { Link } from "react-router-dom";
import ProfileLayout from "../components/ProfileLayouts";
import NotificationModal from "../components/NotificationModal";
import AvatarEditor from "react-avatar-editor";

export default function EditProfile() {
  const { user, updateProfile } = useAuth();
  const [profileData, setProfileData] = useState({
    username: "",
    email: "",
    phone: "",
    address: "",
    bio: "",
  });
  const [loading, setLoading] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [hasAvatarChanged, setHasAvatarChanged] = useState(false);
  const [isButtonHovered, setIsButtonHovered] = useState(false);
  const [notification, setNotification] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
    autoClose: true,
    autoCloseDelay: 3000,
  });
  const [showCropModal, setShowCropModal] = useState(false);
  const [tempImage, setTempImage] = useState(null);
  const [cropScale, setCropScale] = useState(1);
  const editorRef = useRef(null);

  useEffect(() => {
    if (user) {
      setProfileData({
        username: user.username || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        bio: user.bio || "",
      });
      setAvatarPreview(user.avatar || null);
    }
  }, [user]);

  const usernameValid = profileData.username.length >= 4;
  const phoneValid =
    profileData.phone === "" || /^[0-9]{10,15}$/.test(profileData.phone);
  const addressValid = profileData.address.length >= 5;
  const bioValid = profileData.bio.length <= 500;
  const hasChanged =
    profileData.username !== (user?.username || "") ||
    profileData.phone !== (user?.phone || "") ||
    profileData.address !== (user?.address || "") ||
    profileData.bio !== (user?.bio || "") ||
    hasAvatarChanged;

  const buttonEnabled =
    hasChanged &&
    usernameValid &&
    phoneValid &&
    addressValid &&
    bioValid &&
    !loading;

  const showNotification = (
    type,
    title,
    message,
    autoClose = true,
    delay = 3000
  ) => {
    setNotification({
      isOpen: true,
      type,
      title,
      message,
      autoClose,
      autoCloseDelay: delay,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!usernameValid) {
      showNotification(
        "error",
        "Username Tidak Valid",
        "Username minimal 4 karakter."
      );
      return;
    }

    if (!phoneValid) {
      showNotification(
        "error",
        "Nomor HP Tidak Valid",
        "Nomor HP harus 10-15 digit angka."
      );
      return;
    }

    if (!addressValid) {
      showNotification(
        "error",
        "Alamat Tidak Valid",
        "Alamat minimal 5 karakter."
      );
      return;
    }

    if (!bioValid) {
      showNotification(
        "error",
        "Bio Terlalu Panjang",
        "Bio maksimal 500 karakter."
      );
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("username", profileData.username);
      formData.append("phone", profileData.phone);
      formData.append("address", profileData.address);
      formData.append("bio", profileData.bio);

      if (hasAvatarChanged && avatar) {
        formData.append("avatar", avatar);
      }

      const result = await updateProfile(formData);

      if (result.success) {
        setProfileData({
          username: result.user.username,
          email: result.user.email,
          phone: result.user.phone,
          address: result.user.address,
          bio: result.user.bio || "",
        });

        setAvatar(null);
        setHasAvatarChanged(false);

        if (hasAvatarChanged && result.user.avatar) {
          setAvatarPreview(result.user.avatar);
        }

        showNotification("success", "Berhasil!", "Profil berhasil diperbarui.");
      } else {
        showNotification(
          "error",
          "Gagal Memperbarui Profil",
          result.error || "Terjadi kesalahan.",
          true,
          4000
        );
      }
    } catch {
      showNotification(
        "error",
        "Kesalahan",
        "Terjadi kesalahan saat memperbarui profil.",
        true,
        4000
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showNotification(
          "error",
          "Ukuran File Terlalu Besar",
          "Ukuran file harus kurang dari 5MB.",
          true,
          4000
        );
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        setTempImage(e.target.result);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropSave = () => {
    if (editorRef.current) {
      const canvas = editorRef.current.getImageScaledToCanvas();
      canvas.toBlob((blob) => {
        const file = new File([blob], "avatar.png", { type: "image/png" });
        setAvatar(file);
        setAvatarPreview(canvas.toDataURL());
        setHasAvatarChanged(true);
        setShowCropModal(false);
        setCropScale(1);
      });
    }
  };

  const handleCropCancel = () => {
    setShowCropModal(false);
    setTempImage(null);
    setCropScale(1);
  };

  const closeNotification = () => {
    setNotification((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <ProfileLayout title="Edit Profil">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-end mb-6">
          <Link
            to={`/user/${user?.id}`}
            className="group inline-flex items-center px-5 py-2.5 bg-white text-slate-700 rounded-xl hover:bg-green-50 transition-all duration-300 ease-out font-medium shadow-sm border border-slate-200 hover:border-green-300 hover:shadow-md transform hover:-translate-y-0.5">
            <svg
              className="w-4 h-4 mr-2 transition-colors duration-300 ease-out group-hover:text-green-600"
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
            <span className="transition-colors duration-300 ease-out group-hover:text-green-700">
              Lihat Profil Publik
            </span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            <div className="text-center">
              <div className="inline-block relative">
                <div className="relative w-40 h-40 mx-auto mb-6">
                  <div
                    className={`w-40 h-40 rounded-3xl overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center ring-4 shadow-2xl transition-all duration-300 ${
                      isButtonHovered
                        ? "ring-green-300 scale-105"
                        : "ring-green-200"
                    }`}>
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt="Avatar preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-5xl font-bold text-slate-600">
                        {user?.username?.charAt(0)?.toUpperCase() || "U"}
                      </span>
                    )}
                  </div>

                  <div
                    className={`absolute inset-0 bg-black/40 rounded-3xl flex items-center justify-center transition-all duration-300 ${
                      isButtonHovered ? "opacity-100" : "opacity-0"
                    }`}>
                    <svg
                      className="w-12 h-12 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                </div>

                <label
                  className="cursor-pointer bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-3 rounded-2xl hover:from-green-700 hover:to-emerald-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 inline-flex items-center"
                  onMouseEnter={() => setIsButtonHovered(true)}
                  onMouseLeave={() => setIsButtonHovered(false)}>
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleAvatarChange}
                  />
                  Unggah Foto
                </label>

                <div className="mt-4 space-y-2">
                  <p className="text-sm text-slate-500">
                    JPG, PNG maksimal 5MB
                  </p>
                  {hasAvatarChanged && (
                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-green-50 text-green-700 text-sm font-medium border border-green-200">
                      <svg
                        className="w-4 h-4 mr-2"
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
                      Avatar baru dipilih
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800 mb-3">
                  Nama Pengguna
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="username"
                    value={profileData.username}
                    onChange={handleChange}
                    className={`w-full px-4 py-4 border-2 rounded-2xl focus:outline-none transition-all duration-200 text-slate-900 font-medium ${
                      profileData.username.length > 0 && !usernameValid
                        ? "border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                        : "border-slate-300 focus:border-green-500 focus:ring-4 focus:ring-green-100"
                    }`}
                    placeholder="Masukkan nama pengguna"
                  />
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    {profileData.username.length >= 4 ? (
                      <svg
                        className="w-5 h-5 text-green-500"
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
                    ) : profileData.username.length > 0 ? (
                      <svg
                        className="w-5 h-5 text-red-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    ) : null}
                  </div>
                </div>
                {profileData.username.length > 0 &&
                  profileData.username.length < 4 && (
                    <p className="text-red-500 text-sm font-medium bg-red-50 px-3 py-2 rounded-lg border border-red-200">
                      Username minimal 4 karakter
                    </p>
                  )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-800 mb-3">
                  Nomor HP
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleChange}
                    className={`w-full px-4 py-4 border-2 rounded-2xl focus:outline-none transition-all duration-200 text-slate-900 font-medium ${
                      profileData.phone && !phoneValid
                        ? "border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                        : "border-slate-300 focus:border-green-500 focus:ring-4 focus:ring-green-100"
                    }`}
                    placeholder="Masukkan nomor HP"
                  />
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    {phoneValid && profileData.phone ? (
                      <svg
                        className="w-5 h-5 text-green-500"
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
                    ) : profileData.phone && !phoneValid ? (
                      <svg
                        className="w-5 h-5 text-red-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    ) : null}
                  </div>
                </div>
                {profileData.phone && !phoneValid && (
                  <p className="text-red-500 text-sm font-medium bg-red-50 px-3 py-2 rounded-lg border border-red-200">
                    Nomor HP harus 10-15 digit angka
                  </p>
                )}
              </div>

              <div className="lg:col-span-2 space-y-2">
                <label className="block text-sm font-bold text-slate-800 mb-3">
                  Email
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={profileData.email}
                    disabled
                    className="w-full px-4 py-4 border-2 border-slate-200 rounded-2xl bg-slate-50 text-slate-500 cursor-not-allowed font-medium"
                    placeholder="Email"
                  />
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    <svg
                      className="w-5 h-5 text-slate-400"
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
                </div>
                <p className="text-slate-500 text-sm bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                  Email tidak dapat diubah untuk alasan keamanan
                </p>
              </div>

              <div className="lg:col-span-2 space-y-2">
                <label className="block text-sm font-bold text-slate-800 mb-3">
                  Alamat Lengkap
                </label>
                <div className="relative">
                  <textarea
                    name="address"
                    value={profileData.address}
                    onChange={handleChange}
                    rows="4"
                    className={`w-full px-4 py-4 border-2 rounded-2xl focus:outline-none transition-all duration-200 text-slate-900 font-medium resize-none ${
                      profileData.address && !addressValid
                        ? "border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                        : "border-slate-300 focus:border-green-500 focus:ring-4 focus:ring-green-100"
                    }`}
                    placeholder="Masukkan alamat lengkap Anda..."
                  />
                  <div className="absolute right-4 top-4">
                    {addressValid ? (
                      <svg
                        className="w-5 h-5 text-green-500"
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
                    ) : profileData.address && !addressValid ? (
                      <svg
                        className="w-5 h-5 text-red-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    ) : null}
                  </div>
                </div>
                {profileData.address && !addressValid && (
                  <p className="text-red-500 text-sm font-medium bg-red-50 px-3 py-2 rounded-lg border border-red-200">
                    Alamat minimal 5 karakter
                  </p>
                )}
              </div>

              <div className="lg:col-span-2 space-y-2">
                <label className="block text-sm font-bold text-slate-800 mb-3">
                  Bio
                  <span className="text-slate-500 font-normal text-xs ml-2">
                    ({profileData.bio.length}/500 karakter)
                  </span>
                </label>
                <div className="relative">
                  <textarea
                    name="bio"
                    value={profileData.bio}
                    onChange={handleChange}
                    rows="4"
                    maxLength="500"
                    className={`w-full px-4 py-4 border-2 rounded-2xl focus:outline-none transition-all duration-200 text-slate-900 font-medium resize-none ${
                      !bioValid
                        ? "border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                        : "border-slate-300 focus:border-green-500 focus:ring-4 focus:ring-green-100"
                    }`}
                    placeholder="Ceritakan sedikit tentang Anda..."
                  />
                  <div className="absolute right-4 top-4">
                    {bioValid && profileData.bio.length > 0 ? (
                      <svg
                        className="w-5 h-5 text-green-500"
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
                    ) : !bioValid ? (
                      <svg
                        className="w-5 h-5 text-red-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    ) : null}
                  </div>
                </div>
                {!bioValid && (
                  <p className="text-red-500 text-sm font-medium bg-red-50 px-3 py-2 rounded-lg border border-red-200">
                    Bio maksimal 500 karakter
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-4 pt-8 border-t border-slate-200">
              <button
                type="button"
                className="px-8 py-4 rounded-2xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all duration-200 border border-slate-300 hover:border-slate-400 cursor-pointer"
                onClick={() => window.history.back()}>
                Batal
              </button>

              <button
                type="submit"
                disabled={!buttonEnabled}
                className={`px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 inline-flex items-center ${
                  buttonEnabled
                    ? "bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 cursor-pointer"
                    : "bg-slate-300 text-slate-500 cursor-not-allowed shadow-none transform-none"
                }`}>
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Simpan Perubahan
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="mt-8 bg-gradient-to-r from-green-50 to-emerald-50 rounded-3xl p-6 border border-green-200">
          <h3 className="text-lg font-bold text-green-800 mb-4 flex items-center">
            <svg
              className="w-6 h-6 mr-2"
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
            Tips Profil
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-green-700">
            <div className="flex items-start">
              <svg
                className="w-5 h-5 mr-2 mt-0.5 text-green-600"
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
              <span>
                Gunakan foto profil yang jelas untuk membangun kepercayaan
              </span>
            </div>
            <div className="flex items-start">
              <svg
                className="w-5 h-5 mr-2 mt-0.5 text-green-600"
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
              <span>Tulis bio yang menarik untuk memperkenalkan diri Anda</span>
            </div>
          </div>
        </div>
      </div>

      {showCropModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-slate-800 mb-6 text-center">
              Atur Foto Profil
            </h3>
            <div className="flex justify-center mb-6">
              <AvatarEditor
                ref={editorRef}
                image={tempImage}
                width={200}
                height={200}
                border={50}
                borderRadius={100}
                color={[0, 0, 0, 0.6]}
                scale={cropScale}
                rotate={0}
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                Zoom
              </label>
              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={cropScale}
                onChange={(e) => setCropScale(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-green-600"
              />
            </div>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={handleCropCancel}
                className="flex-1 px-6 py-3 rounded-2xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all duration-200 border border-slate-300 hover:border-slate-400 cursor-pointer">
                Batal
              </button>
              <button
                type="button"
                onClick={handleCropSave}
                className="flex-1 px-6 py-3 rounded-2xl font-semibold bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl cursor-pointer">
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      <NotificationModal
        isOpen={notification.isOpen}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={closeNotification}
        autoClose={notification.autoClose}
        autoCloseDelay={notification.autoCloseDelay}
      />
    </ProfileLayout>
  );
}

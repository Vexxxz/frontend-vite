import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import NotificationModal from "../components/NotificationModal";
import axios from "axios";

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function CreateItems() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category_id: "",
    condition_item: "baik",
    donaturNotes: "",
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  const [notification, setNotification] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
    autoClose: true,
  });

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get("/api/categories");
      setCategories(
        data.categories || [
          { id: 1, name: "Elektronik" },
          { id: 2, name: "Pakaian" },
          { id: 3, name: "Buku" },
          { id: 4, name: "Perabotan" },
          { id: 5, name: "Peralatan" },
        ],
      );
    } catch {
      setCategories([
        { id: 1, name: "Elektronik" },
        { id: 2, name: "Pakaian" },
        { id: 3, name: "Buku" },
        { id: 4, name: "Perabotan" },
        { id: 5, name: "Peralatan" },
      ]);
    }
  };

  const showNotification = (
    type,
    title,
    message,
    autoClose = true,
    delay = 4000,
  ) => {
    setNotification({ isOpen: true, type, title, message, autoClose, delay });
  };

  const closeNotification = () => {
    setNotification((prev) => ({ ...prev, isOpen: false }));
  };

  const validateField = (name, value) => {
    let error = "";
    switch (name) {
      case "title":
        if (!value) {
          error = "Nama barang wajib diisi";
        } else if (value.length < 3) {
          error = "Nama barang minimal 3 karakter";
        } else if (value.length > 100) {
          error = "Nama barang maksimal 100 karakter";
        }
        break;
      case "description":
        if (!value) {
          error = "Deskripsi wajib diisi";
        } else if (value.length < 10) {
          error = "Deskripsi minimal 10 karakter";
        } else if (value.length > 500) {
          error = "Deskripsi maksimal 500 karakter";
        }
        break;
      case "category_id":
        if (!value) {
          error = "Silakan pilih kategori";
        }
        break;
      case "donaturNotes":
        if (value && value.length > 200) {
          error = "Catatan maksimal 200 karakter";
        }
        break;
      default:
        break;
    }
    return error;
  };

  const validateForm = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      if (key !== "donaturNotes") {
        const error = validateField(key, formData[key]);
        if (error) {
          newErrors[key] = error;
        }
      }
    });

    if (!agreed) {
      newErrors.agreed = "Anda harus menyetujui syarat dan ketentuan";
    }
    if (selectedImages.length === 0) {
      newErrors.images = "Minimal 1 foto barang harus diunggah";
    }
    setErrors(newErrors);
    setTouched(
      Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {
        agreed: true,
        images: true,
      }),
    );

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showNotification(
        "error",
        "Validasi Gagal",
        "Silakan perbaiki isian formulir sebelum mengirim.",
        false,
      );
      return;
    }

    showNotification(
      "loading",
      "Menambahkan Barang...",
      "Mohon tunggu, barang Anda sedang diproses.",
      false,
    );

    setLoading(true);
    try {
      const submitData = new FormData();
      submitData.append("title", formData.title);
      submitData.append("description", formData.description);
      submitData.append("category_id", formData.category_id);
      submitData.append("condition_item", formData.condition_item);
      submitData.append("donaturNotes", formData.donaturNotes);

      selectedImages.forEach((file) => {
        submitData.append("images", file);
      });

      const { data } = await axios.post("/api/items", submitData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (data.success) {
        showNotification(
          "success",
          "Barang Berhasil Ditambahkan!",
          `"${formData.title}" telah ditambahkan ke daftar donasi Anda dan kini tersedia untuk diminta orang lain.`,
          false,
        );

        setFormData({
          title: "",
          description: "",
          category_id: "",
          condition_item: "baik",
          donaturNotes: "",
        });
        setSelectedImages([]);
        setImagePreviews([]);
        setAgreed(false);
        setErrors({});
        setTouched({});
      } else {
        showNotification(
          "error",
          "Gagal Menambah Barang",
          data.error || data.message || "Gagal menambah barang",
          false,
        );
        setErrors({ submit: data.error || data.message });
      }
    } catch (error) {
      let errorTitle = "Koneksi Gagal";
      let errorMessage =
        "Gagal terhubung ke server. Silakan cek koneksi internet Anda dan coba lagi.";

      if (error.response) {
        const { status, data } = error.response;
        switch (status) {
          case 401:
            errorTitle = "Autentikasi Gagal";
            errorMessage = "Sesi Anda telah berakhir. Silakan login kembali.";
            break;
          case 403:
            errorTitle = "Akses Ditolak";
            errorMessage =
              "Anda tidak memiliki izin untuk menambah barang. Silakan hubungi admin.";
            break;
          case 500:
            errorTitle = "Kesalahan Server";
            errorMessage =
              "Koneksi ke database gagal. Silakan coba lagi nanti.";
            break;
          case 400:
            errorTitle = "Validasi Gagal";
            errorMessage = data.error || "Silakan periksa kembali isian Anda.";
            break;
          default:
            errorMessage = data.error || data.message || errorMessage;
            break;
        }
      }

      showNotification("error", errorTitle, errorMessage, false);
      setErrors({ submit: "Kesalahan jaringan. Silakan coba lagi." });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }

    if (touched[name]) {
      const error = validateField(name, value);
      setErrors({
        ...errors,
        [name]: error,
      });
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched({
      ...touched,
      [name]: true,
    });

    const error = validateField(name, value);
    setErrors({
      ...errors,
      [name]: error,
    });
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragActive(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files);
    handleMultipleImageUpload(files);
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    handleMultipleImageUpload(files);
  };

  const handleMultipleImageUpload = (files) => {
    let validFiles = [];
    let errorMsg = "";

    if (files.length + selectedImages.length > MAX_IMAGES) {
      showNotification(
        "error",
        "Maksimal 5 Foto",
        "Anda hanya bisa mengunggah maksimal 5 foto.",
        true,
        3000,
      );
      return;
    }

    files.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        errorMsg = "File bukan gambar: " + file.name;
        return;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        errorMsg = "Ukuran file terlalu besar: " + file.name;
        return;
      }
      validFiles.push(file);
    });

    if (errorMsg) {
      showNotification("error", "Upload Gagal", errorMsg, true, 3000);
      return;
    }

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });

    setSelectedImages((prev) => [...prev, ...validFiles]);
  };

  const removeImage = (idx) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const getInputClassName = (fieldName) => {
    const baseClass =
      "w-full h-12 sm:h-14 px-4 bg-slate-50 border rounded-xl text-sm sm:text-base text-slate-800 transition-all duration-300 outline-none placeholder:text-slate-400";
    if (errors[fieldName] && touched[fieldName]) {
      return `${baseClass} border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-4 focus:ring-red-500/10`;
    }
    if (touched[fieldName] && !errors[fieldName] && formData[fieldName]) {
      return `${baseClass} border-emerald-300 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10`;
    }
    return `${baseClass} border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 hover:border-slate-300`;
  };

  const getTextareaClassName = (fieldName) => {
    const baseClass =
      "w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm sm:text-base text-slate-800 transition-all duration-300 outline-none placeholder:text-slate-400 resize-none";
    if (errors[fieldName] && touched[fieldName]) {
      return `${baseClass} border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-4 focus:ring-red-500/10`;
    }
    if (touched[fieldName] && !errors[fieldName] && formData[fieldName]) {
      return `${baseClass} border-emerald-300 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10`;
    }
    return `${baseClass} border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 hover:border-slate-300`;
  };

  const getDropAreaClassName = () => {
    const baseClass =
      "relative border-2 border-dashed rounded-2xl p-6 sm:p-8 text-center transition-all duration-300 cursor-pointer group flex flex-col items-center justify-center min-h-[160px] sm:min-h-[200px]";

    if (dragActive) {
      return `${baseClass} border-emerald-500 bg-emerald-50 scale-[1.02] shadow-lg shadow-emerald-500/10`;
    }
    if (selectedImages.length > 0) {
      return `${baseClass} border-emerald-300 bg-emerald-50/30 hover:bg-emerald-50/60 hover:border-emerald-400`;
    }
    if (errors.images) {
      return `${baseClass} border-red-400 bg-red-50/30`;
    }
    return `${baseClass} border-slate-300 hover:border-emerald-400 hover:bg-slate-50`;
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center bg-white p-8 sm:p-10 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 max-w-md w-full">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-6 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
            <svg
              className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-500"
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
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
            Akses Terkunci
          </h2>
          <p className="text-sm sm:text-base text-slate-500 mb-8 font-medium">
            Anda harus masuk terlebih dahulu untuk dapat menambahkan barang
            donasi baru.
          </p>
          <button
            onClick={() => navigate("/sign-in")}
            className="w-full h-12 sm:h-14 bg-slate-900 text-white rounded-xl font-bold hover:bg-emerald-600 transition-colors shadow-md hover:shadow-lg active:scale-[0.98]">
            Masuk Sekarang
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-12 px-4 sm:px-6 lg:px-8 font-sans text-slate-900">
      <NotificationModal
        isOpen={notification.isOpen}
        onClose={closeNotification}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        autoClose={notification.autoClose}
        autoCloseDelay={notification.delay}
      />

      <div className="max-w-6xl mx-auto">
        <div className="mb-8 sm:mb-12 text-center sm:text-left">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Tambah Barang Baru
          </h1>
          <p className="text-sm sm:text-base text-slate-500 font-medium">
            Bagikan barang yang tidak terpakai kepada mereka yang membutuhkan.
          </p>
        </div>

        <div className="bg-white rounded-[2rem] sm:rounded-[2.5rem] shadow-xl shadow-slate-200/40 p-5 sm:p-8 lg:p-12 border border-slate-100">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold mb-1">
                    Informasi Barang
                  </h3>
                  <p className="text-sm sm:text-base text-slate-500 font-medium mb-6">
                    Detail dasar tentang barang Anda
                  </p>

                  <div className="space-y-5 sm:space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Nama Barang <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getInputClassName("title")}
                        placeholder="Contoh: Sepatu Sneakers Pria"
                        required
                      />
                      {errors.title && touched.title && (
                        <p className="mt-2 text-xs sm:text-sm text-red-500 font-semibold">
                          {errors.title}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Kategori <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="category_id"
                        value={formData.category_id}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getInputClassName("category_id")}
                        required>
                        <option value="" disabled>
                          Pilih Kategori
                        </option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      {errors.category_id && touched.category_id && (
                        <p className="mt-2 text-xs sm:text-sm text-red-500 font-semibold">
                          {errors.category_id}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Foto Barang{" "}
                        <span className="text-slate-400 font-medium">
                          (Maks. 5)
                        </span>{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="space-y-4">
                        <div
                          className={getDropAreaClassName()}
                          onDragEnter={handleDragEnter}
                          onDragLeave={handleDragLeave}
                          onDragOver={handleDragOver}
                          onDrop={handleDrop}>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          />

                          {selectedImages.length > 0 ? (
                            <div className="flex flex-wrap gap-3 sm:gap-4 justify-center relative z-20 pointer-events-none">
                              {imagePreviews.map((src, idx) => (
                                <div
                                  key={idx}
                                  className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-slate-200 shadow-sm group pointer-events-auto">
                                  <img
                                    src={src}
                                    alt={`Preview ${idx + 1}`}
                                    className="w-full h-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      removeImage(idx);
                                    }}
                                    className="absolute top-1 right-1 bg-red-500/90 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                                    title="Hapus">
                                    ✕
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="space-y-3 pointer-events-none">
                              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto transition-colors">
                                <svg
                                  className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-500"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                                  />
                                </svg>
                              </div>
                              <div>
                                <p className="font-semibold text-slate-700 text-sm sm:text-base">
                                  Tarik dan lepas foto di sini
                                </p>
                                <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                                  atau{" "}
                                  <span className="text-emerald-600 font-semibold">
                                    telusuri file
                                  </span>
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-400 mt-2 font-medium">
                                  PNG, JPG • Maks 5MB per foto
                                </p>
                              </div>
                            </div>
                          )}
                        </div>

                        {errors.images && (
                          <div className="flex items-center mt-2 bg-red-50 p-3 rounded-lg border border-red-100">
                            <svg
                              className="w-4 h-4 text-red-500 mr-2 shrink-0"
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
                            <p className="text-xs sm:text-sm text-red-600 font-semibold">
                              {errors.images}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Kondisi Barang <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="condition_item"
                        value={formData.condition_item}
                        onChange={handleChange}
                        className={getInputClassName("condition_item").replace(
                          "border-red-300",
                          "border-slate-200",
                        )}>
                        <option value="baru">Seperti Baru</option>
                        <option value="baik">Kondisi Baik</option>
                        <option value="layak">Layak Pakai</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold mb-1">
                    Detail Tambahan
                  </h3>
                  <p className="text-sm sm:text-base text-slate-500 font-medium mb-6">
                    Informasi tambahan tentang barang Anda
                  </p>

                  <div className="space-y-5 sm:space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Catatan Donatur{" "}
                        <span className="text-slate-400 font-medium">
                          (Opsional)
                        </span>
                      </label>
                      <input
                        type="text"
                        name="donaturNotes"
                        value={formData.donaturNotes}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getInputClassName("donaturNotes")}
                        placeholder="Contoh: Hanya bisa diambil akhir pekan"
                      />
                      {errors.donaturNotes && touched.donaturNotes && (
                        <p className="mt-2 text-xs sm:text-sm text-red-500 font-semibold">
                          {errors.donaturNotes}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Deskripsi Barang <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        rows={6}
                        className={getTextareaClassName("description")}
                        placeholder="Jelaskan kondisi, ukuran, alasan donasi..."
                        required
                      />
                      <div className="flex justify-between items-center mt-2">
                        {errors.description && touched.description ? (
                          <p className="text-xs sm:text-sm text-red-500 font-semibold">
                            {errors.description}
                          </p>
                        ) : (
                          <p className="text-xs sm:text-sm text-slate-400 font-medium">
                            Minimal 10 karakter
                          </p>
                        )}
                        <p
                          className={`text-xs sm:text-sm font-semibold ${formData.description.length > 500 ? "text-red-500" : "text-slate-400"}`}>
                          {formData.description.length}/500
                        </p>
                      </div>
                    </div>

                    <div className="pt-6 sm:pt-8 mt-6 sm:mt-8 border-t border-slate-100">
                      <label className="flex items-start gap-3 cursor-pointer group mb-6">
                        <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                          <input
                            type="checkbox"
                            id="terms"
                            checked={agreed}
                            onChange={(e) => {
                              setAgreed(e.target.checked);
                              if (errors.agreed) {
                                setErrors({ ...errors, agreed: "" });
                              }
                            }}
                            className="peer appearance-none w-5 h-5 border-2 border-slate-300 rounded-lg checked:bg-emerald-500 checked:border-emerald-500 transition-all cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-500/20"
                            required
                          />
                          <svg
                            className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none"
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
                        <span className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed select-none">
                          Saya menyetujui{" "}
                          <Link
                            to="/terms"
                            className="text-emerald-600 font-bold hover:text-emerald-700 hover:underline">
                            Syarat & Ketentuan
                          </Link>{" "}
                          dan memastikan barang ini milik saya.
                        </span>
                      </label>
                      {errors.agreed && (
                        <p className="text-xs sm:text-sm text-red-500 font-semibold mb-4 ml-8">
                          {errors.agreed}
                        </p>
                      )}

                      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                        <button
                          type="button"
                          onClick={() => navigate(-1)}
                          className="cursor-pointer w-full sm:w-1/3 h-12 sm:h-14 bg-white border-2 border-slate-200 text-slate-600 rounded-xl sm:rounded-2xl font-bold hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-[0.98]">
                          Batal
                        </button>
                        <button
                          type="submit"
                          disabled={loading || !agreed}
                          className="cursor-pointer w-full sm:w-2/3 h-12 sm:h-14 bg-slate-900 text-white rounded-xl sm:rounded-2xl font-bold hover:bg-emerald-500 transition-all shadow-md shadow-slate-900/10 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] flex items-center justify-center">
                          {loading ? (
                            <div className="flex items-center space-x-2">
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
                                  strokeWidth="4"></circle>
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              <span>Menyimpan...</span>
                            </div>
                          ) : (
                            "Tambah Barang"
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

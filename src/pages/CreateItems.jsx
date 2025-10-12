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
        ]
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
    delay = 4000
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
      })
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
        false
      );
      return;
    }

    showNotification(
      "loading",
      "Menambahkan Barang...",
      "Mohon tunggu, barang Anda sedang diproses.",
      false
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
          false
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
          false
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
        3000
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
    const baseClass = "w-full h-14 px-4 text-sm transition-all";
    if (errors[fieldName] && touched[fieldName]) {
      return `${baseClass} input-error`;
    }
    if (touched[fieldName] && !errors[fieldName] && formData[fieldName]) {
      return `${baseClass} input-success`;
    }
    return `${baseClass} input-standard`;
  };

  const getTextareaClassName = (fieldName) => {
    const baseClass = "w-full px-4 py-3 text-sm transition-all resize-none";
    if (errors[fieldName] && touched[fieldName]) {
      return `${baseClass} input-error`;
    }
    if (touched[fieldName] && !errors[fieldName] && formData[fieldName]) {
      return `${baseClass} input-success`;
    }
    return `${baseClass} input-standard`;
  };

  const getDropAreaClassName = () => {
    const baseClass =
      "relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer group";

    if (dragActive) {
      return `${baseClass} border-green-500 bg-green-50 scale-105 shadow-lg`;
    }

    if (selectedImages.length > 0) {
      return `${baseClass} border-green-500 bg-green-50 hover:bg-green-100`;
    }

    if (errors.images) {
      return `${baseClass} border-red-500 bg-red-50`;
    }

    return `${baseClass} border-gray-400 hover:border-green-500 hover:bg-green-50 hover:scale-105 hover:shadow-lg`;
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-200 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Silakan masuk
          </h2>
          <p className="text-gray-600 mb-6">
            Anda harus login untuk menambah barang.
          </p>
          <button
            onClick={() => navigate("/sign-in")}
            className="px-6 py-3 bg-green-700 text-white rounded-lg hover:bg-green-800 transition-colors cursor-pointer">
            Masuk
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-200 py-8">
      <NotificationModal
        isOpen={notification.isOpen}
        onClose={closeNotification}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        autoClose={notification.autoClose}
        autoCloseDelay={notification.delay}
      />

      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-black mb-4">
            Tambah Barang Baru
          </h1>
          <p className="text-gray-600 text-lg">
            Bagikan barang yang tidak terpakai kepada mereka yang membutuhkan
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div className="border-b border-gray-200 pb-4">
                  <h3 className="text-2xl font-semibold text-black">
                    Informasi Barang
                  </h3>
                  <p className="text-gray-600 mt-2">
                    Detail dasar tentang barang Anda
                  </p>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-lg font-medium text-black mb-3 required-label">
                      Nama Barang
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={getInputClassName("title")}
                      placeholder="Masukkan nama barang"
                      required
                    />
                    {errors.title && touched.title && (
                      <p className="mt-2 text-sm text-red-600 font-medium">
                        {errors.title}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-lg font-medium text-black mb-3 required-label">
                      Kategori
                    </label>
                    <select
                      name="category_id"
                      value={formData.category_id}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={getInputClassName("category_id")}
                      required>
                      <option value="">Pilih Kategori</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    {errors.category_id && touched.category_id && (
                      <p className="mt-2 text-sm text-red-600 font-medium">
                        {errors.category_id}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-lg font-medium text-black mb-3 transition-all duration-300">
                      Foto Barang (maksimal 5)
                    </label>
                    <div className="space-y-3">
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
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />

                        {selectedImages.length > 0 ? (
                          <div className="flex flex-wrap gap-4 justify-center mt-4">
                            {imagePreviews.map((src, idx) => (
                              <div
                                key={idx}
                                className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-green-300">
                                <img
                                  src={src}
                                  alt={`Preview ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeImage(idx)}
                                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs cursor-pointer"
                                  title="Hapus">
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mx-auto group-hover:bg-blue-200 transition-colors">
                              <svg
                                className="w-8 h-8 text-blue-600"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800 text-sm">
                                Seret dan lepas foto di sini
                              </p>
                              <p className="text-xs text-gray-500 mt-2">
                                atau{" "}
                                <span className="text-green-600 font-medium">
                                  telusuri file
                                </span>
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                PNG, JPG • Maksimal 5MB per foto
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {errors.images && (
                        <div className="flex items-center mt-2">
                          <svg
                            className="w-4 h-4 text-red-500 mr-2"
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
                          <p className="text-sm text-red-600 font-medium">
                            {errors.images}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-lg font-medium text-black mb-3 required-label">
                      Kondisi Barang
                    </label>
                    <select
                      name="condition_item"
                      value={formData.condition_item}
                      onChange={handleChange}
                      className="w-full h-14 px-4 input-standard">
                      <option value="baru">Seperti Baru</option>
                      <option value="baik">Baik</option>
                      <option value="layak">Layak Pakai</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div className="border-b border-gray-200 pb-4">
                  <h3 className="text-2xl font-semibold text-black">
                    Detail Tambahan
                  </h3>
                  <p className="text-gray-600 mt-2">
                    Informasi tambahan tentang barang Anda
                  </p>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-lg font-medium text-black mb-3">
                      Catatan Donatur
                    </label>
                    <input
                      type="text"
                      name="donaturNotes"
                      value={formData.donaturNotes}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={getInputClassName("donaturNotes")}
                      placeholder="Catatan atau instruksi khusus dari donatur"
                    />
                    {errors.donaturNotes && touched.donaturNotes && (
                      <p className="mt-2 text-sm text-red-600 font-medium">
                        {errors.donaturNotes}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-lg font-medium text-black mb-3 required-label">
                      Deskripsi Barang
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      rows={8}
                      className={getTextareaClassName("description")}
                      placeholder="Jelaskan barang Anda secara detail. Sertakan ukuran, warna, kondisi, dan informasi relevan lainnya..."
                      required
                    />
                    <div className="flex justify-between items-center mt-2">
                      {errors.description && touched.description ? (
                        <p className="text-sm text-red-600 font-medium">
                          {errors.description}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-500">
                          Minimal 10 karakter
                        </p>
                      )}
                      <p className="text-sm text-gray-400">
                        {formData.description.length}/500
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6 pt-6 border-t border-gray-200">
                    <div className="flex items-start space-x-3">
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
                        className="w-5 h-5 text-green-700 border-gray-300 rounded focus:ring-green-700 mt-1"
                        required
                      />
                      <label
                        htmlFor="terms"
                        className="text-sm text-gray-700 leading-relaxed required-label">
                        Saya menyetujui{" "}
                        <Link
                          to="/terms"
                          className="text-green-700 hover:underline">
                          Syarat & Ketentuan RESHARE
                        </Link>{" "}
                        dan memastikan barang ini adalah milik saya untuk
                        didonasikan
                      </label>
                    </div>
                    {errors.agreed && (
                      <p className="text-sm text-red-600 font-medium">
                        {errors.agreed}
                      </p>
                    )}
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="flex-1 h-14 px-6 bg-gray-100 border-2 border-green-700 text-green-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors cursor-pointer">
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={loading || !agreed}
                        className="flex-1 h-14 px-6 bg-green-700 text-white rounded-xl font-semibold hover:bg-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer">
                        {loading ? (
                          <div className="flex items-center justify-center space-x-3">
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Menambah Barang...</span>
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
          </form>
        </div>
      </div>
    </div>
  );
}

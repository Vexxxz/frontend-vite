import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import NotificationModal from "../components/NotificationModal";
import axios from "axios";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

export default function EditItems() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category_id: "",
    condition_item: "baik",
    donaturNotes: "",
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [notification, setNotification] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
    autoClose: true,
    delay: 4000,
  });

  const showNotification = useCallback(
    (type, title, message, autoClose = true, delay = 4000) => {
      setNotification({ isOpen: true, type, title, message, autoClose, delay });
    },
    [],
  );

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await axios.get("/api/categories");
      setCategories(data.categories || []);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      setCategories([
        { id: 1, name: "Elektronik" },
        { id: 2, name: "Pakaian" },
        { id: 3, name: "Buku" },
        { id: 4, name: "Perabotan" },
        { id: 5, name: "Peralatan" },
      ]);
    }
  }, []);

  const fetchItem = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`/api/items/${id}`);
      const itemData = data.item || data;
      if (!itemData) throw new Error("Item not found");

      setFormData({
        title: itemData.title || "",
        description: itemData.description || "",
        category_id: itemData.category_id || "",
        condition_item: itemData.condition_item || "baik",
        donaturNotes: itemData.donatur_notes || "",
      });

      if (itemData.images?.length > 0) {
        const imageArray = Array.isArray(itemData.images)
          ? itemData.images
          : JSON.parse(itemData.images);
        const rawPath = imageArray[0];
        const cleanPath = rawPath.replace(/^\/+/, "");
        setImagePreview(
          cleanPath.startsWith("uploads/")
            ? `/${cleanPath}`
            : `/uploads/items/${cleanPath}`,
        );
      }
    } catch {
      showNotification(
        "error",
        "Barang tidak ditemukan",
        "Akses ditolak atau item tidak ada.",
        true,
        3000,
      );
      setTimeout(() => navigate("/my-donations", { replace: true }), 3000);
    } finally {
      setLoading(false);
    }
  }, [id, navigate, showNotification]);

  useEffect(() => {
    if (!user) {
      navigate("/sign-in", { replace: true });
      return;
    }
    fetchCategories();
    fetchItem();
  }, [user, navigate, fetchCategories, fetchItem]);

  const closeNotification = () => {
    setNotification((prev) => ({ ...prev, isOpen: false }));
  };

  const validateField = (name, value) => {
    switch (name) {
      case "title":
        if (!value?.trim()) return "Nama barang wajib diisi";
        if (value.length < 3) return "Nama barang minimal 3 karakter";
        if (value.length > 100) return "Nama barang maksimal 100 karakter";
        break;
      case "description":
        if (!value?.trim()) return "Deskripsi wajib diisi";
        if (value.length < 10) return "Deskripsi minimal 10 karakter";
        if (value.length > 500) return "Deskripsi maksimal 500 karakter";
        break;
      case "category_id":
        if (!value) return "Silakan pilih kategori";
        break;
      case "donaturNotes":
        if (value && value.length > 200) return "Catatan maksimal 200 karakter";
        break;
      default:
        break;
    }
    return "";
  };

  const validateForm = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      if (key !== "donaturNotes") {
        const error = validateField(key, formData[key]);
        if (error) newErrors[key] = error;
      }
    });

    setErrors(newErrors);
    setTouched(
      Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {}),
    );

    return Object.keys(newErrors).length === 0;
  };

  const sanitizeFileName = (fileName) => {
    return fileName
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/\.+/g, ".")
      .substring(0, 255);
  };

  const validateImageFile = (file) => {
    if (!file) return "File tidak valid";

    if (file.size > MAX_FILE_SIZE) {
      return "Ukuran file maksimal 5MB";
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return "Format file tidak didukung. Gunakan JPG, PNG, atau WebP";
    }

    const fileExt = file.name
      .toLowerCase()
      .substring(file.name.lastIndexOf("."));
    if (!ALLOWED_EXTENSIONS.includes(fileExt)) {
      return "Ekstensi file tidak valid";
    }

    return null;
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
      "Menyimpan Perubahan...",
      "Mohon tunggu, perubahan barang sedang diproses.",
      false,
    );

    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append("title", formData.title.trim());
      submitData.append("description", formData.description.trim());
      submitData.append("category_id", formData.category_id);
      submitData.append("condition_item", formData.condition_item);
      submitData.append("donaturNotes", formData.donaturNotes.trim());

      if (selectedImage) {
        const validationError = validateImageFile(selectedImage);
        if (validationError) {
          throw new Error(validationError);
        }
        submitData.append("images", selectedImage);
      }

      const { data } = await axios.put(`/api/items/${id}`, submitData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 30000,
      });

      if (data.success) {
        showNotification(
          "success",
          "Barang berhasil diperbarui!",
          "Perubahan barang berhasil disimpan.",
          false,
        );
        setTimeout(() => navigate("/my-donations", { replace: true }), 2000);
      } else {
        throw new Error(
          data.error || data.message || "Gagal memperbarui barang",
        );
      }
    } catch (error) {
      console.error("Submit error:", error);

      let errorTitle = "Koneksi Gagal";
      let errorMessage =
        "Gagal terhubung ke server. Silakan cek koneksi internet Anda.";

      if (error.response) {
        const { status, data } = error.response;
        switch (status) {
          case 401:
            errorTitle = "Autentikasi Gagal";
            errorMessage = "Sesi Anda telah berakhir. Silakan login kembali.";
            setTimeout(() => navigate("/sign-in", { replace: true }), 2000);
            break;
          case 403:
            errorTitle = "Akses Ditolak";
            errorMessage =
              "Anda tidak memiliki izin untuk mengedit barang ini.";
            break;
          case 413:
            errorTitle = "File Terlalu Besar";
            errorMessage = "Ukuran file melebihi batas maksimum server.";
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
      } else if (error.message) {
        errorMessage = error.message;
      }

      showNotification("error", errorTitle, errorMessage, false);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));

    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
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

    const files = e.dataTransfer.files;
    if (files?.length > 0) {
      handleImageUpload(files[0]);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
  };

  const handleImageUpload = (file) => {
    const validationError = validateImageFile(file);
    if (validationError) {
      showNotification("error", "Upload Gagal", validationError, true, 3000);
      return;
    }

    const sanitizedFileName = sanitizeFileName(file.name);
    const sanitizedFile = new File([file], sanitizedFileName, {
      type: file.type,
    });

    setSelectedImage(sanitizedFile);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.onerror = () => {
      showNotification(
        "error",
        "Gagal Membaca File",
        "Terjadi kesalahan saat membaca file gambar.",
        true,
        3000,
      );
    };
    reader.readAsDataURL(sanitizedFile);

    if (errors.image) {
      setErrors((prev) => ({ ...prev, image: "" }));
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (errors.image) {
      setErrors((prev) => ({ ...prev, image: "" }));
    }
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
    if (imagePreview) {
      return `${baseClass} border-green-500 bg-green-50 hover:bg-green-100`;
    }
    if (errors.image) {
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
            Anda harus login untuk mengedit barang.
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
          <h1 className="text-4xl font-bold text-black mb-4">Edit Barang</h1>
          <p className="text-gray-600 text-lg">
            Perbarui detail barang donasi Anda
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
                      maxLength="100"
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
                      Foto Barang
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
                          accept={ALLOWED_IMAGE_TYPES.join(",")}
                          onChange={handleImageChange}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />

                        {imagePreview ? (
                          <div className="space-y-4">
                            <div className="relative mx-auto w-24 h-24 rounded-lg overflow-hidden border-2 border-green-300">
                              <img
                                src={imagePreview}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-green-700 text-sm">
                                ✓ Foto berhasil diunggah
                              </p>
                              {selectedImage && (
                                <>
                                  <p className="text-xs text-gray-500 mt-1">
                                    {selectedImage.name}
                                  </p>
                                  <p className="text-xs text-blue-600 mt-1">
                                    Ukuran:{" "}
                                    {(selectedImage.size / 1024 / 1024).toFixed(
                                      2,
                                    )}{" "}
                                    MB
                                  </p>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={removeImage}
                                className="mt-2 px-4 py-1 bg-red-100 text-red-700 rounded-lg text-xs hover:bg-red-200 transition-colors cursor-pointer">
                                Hapus
                              </button>
                            </div>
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
                                JPG, PNG, WebP • Maksimal 5MB
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {errors.image && (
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
                            {errors.image}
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
                      maxLength="200"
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
                      maxLength="500"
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
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => navigate(-1)}
                        disabled={loading}
                        className="flex-1 h-14 px-6 bg-gray-100 border-2 border-green-700 text-green-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 h-14 px-6 bg-green-700 text-white rounded-xl font-semibold hover:bg-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer">
                        {loading ? (
                          <div className="flex items-center justify-center space-x-3">
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Menyimpan Perubahan...</span>
                          </div>
                        ) : (
                          "Simpan Perubahan"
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

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";
import AddressPicker from "../components/AddressPicker";
import LocationPicker from "../components/LocationPicker";

const ErrorMessage = ({ error }) => {
  if (!error) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.95 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="flex items-center mt-2 sm:mt-3 p-3 sm:p-4 bg-gradient-to-r from-red-50 to-rose-50 rounded-lg sm:rounded-2xl border-l-4 border-red-400 shadow-sm hover:shadow-md transition-shadow duration-200">
        <motion.div
          initial={{ rotate: 0 }}
          animate={{ rotate: [0, -10, 10, -10, 0] }}
          transition={{ duration: 0.5 }}
          className="flex-shrink-0 mr-3">
          <div className="w-5 h-5 sm:w-6 sm:h-6 bg-red-100 rounded-full flex items-center justify-center">
            <svg
              className="w-3 h-3 sm:w-4 sm:h-4 text-red-500"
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
          </div>
        </motion.div>
        <div className="flex-1">
          <p className="text-xs sm:text-sm font-medium text-red-700 leading-relaxed">
            {error}
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

const RESHARE = () => {
  return (
    <div className="py-4 sm:py-6 lg:py-8 px-6 sm:px-6 lg:px-12 bg-white/60 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border-b border-slate-200/50 sm:border-none sticky top-0 z-50 sm:static">
      <div className="max-w-7xl mx-auto flex justify-start">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}>
          <Link
            to={"/"}
            className="text-3xl font-black text-slate-950 tracking-tighter cursor-pointer hover:opacity-80 transition-opacity">
            RESHARE<span className="text-emerald-500">.</span>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default function Register() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    dateOfBirth: "",
    gender: "male",
    fullname: "",
    identityNumber: "",
    address: "",
    latitude: null,
    longitude: null,
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [dragStates, setDragStates] = useState({ ktp: false, selfie: false });
  const [uploadedFiles, setUploadedFiles] = useState({
    ktp: null,
    selfie: null,
  });
  const [uploadPreviews, setUploadPreviews] = useState({
    ktp: null,
    selfie: null,
  });
  const [uploadProgress, setUploadProgress] = useState({ ktp: 0, selfie: 0 });
  const [isUploading, setIsUploading] = useState({ ktp: false, selfie: false });
  const [showErrors, setShowErrors] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const validateField = (name, value) => {
    switch (name) {
      case "email":
        if (!value) return "Email wajib diisi";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return "Masukkan alamat email yang valid";
        return "";
      case "password":
        if (!value) return "Password wajib diisi";
        if (value.length < 6) return "Password minimal 6 karakter";
        return "";
      case "confirmPassword":
        if (!value) return "Konfirmasi password wajib diisi";
        if (value !== formData.password) return "Password tidak cocok";
        return "";
      case "fullname":
        if (!value) return "Nama lengkap wajib diisi";
        if (value.length < 2) return "Nama minimal 2 karakter";
        return "";
      case "identityNumber":
        if (!value) return "Nomor identitas wajib diisi";
        if (!/^\d{16}$/.test(value)) return "Nomor identitas harus 16 digit";
        return "";
      case "dateOfBirth":
        return !value ? "Tanggal lahir wajib diisi" : "";
      case "address":
        if (!value) return "Alamat wajib diisi";
        if (value.length < 10) return "Masukkan alamat lengkap";
        return "";
      default:
        return "";
    }
  };

  const compressImage = (file, maxWidth = 800, quality = 0.8) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
          const newWidth = img.width * ratio;
          const newHeight = img.height * ratio;
          canvas.width = newWidth;
          canvas.height = newHeight;
          ctx.drawImage(img, 0, 0, newWidth, newHeight);
          canvas.toBlob(
            (blob) => {
              URL.revokeObjectURL(objectUrl);
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: "image/jpeg",
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              } else reject(new Error("Canvas to Blob failed"));
            },
            "image/jpeg",
            quality,
          );
        } catch (error) {
          URL.revokeObjectURL(objectUrl);
          reject(error);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Image load error"));
      };
      img.src = objectUrl;
    });
  };

  const validateForm = () => {
    const newErrors = {};
    const errorFields = [];
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        errorFields.push(key);
      }
    });
    if (!uploadedFiles.ktp) {
      newErrors.ktp = "File KTP wajib diunggah";
      errorFields.push("ktp");
    }
    if (!uploadedFiles.selfie) {
      newErrors.selfie = "File selfie wajib diunggah";
      errorFields.push("selfie");
    }
    setErrors(newErrors);
    setTouched(
      Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {}),
    );
    setShowErrors(true);
    if (errorFields.length > 0)
      errorFields.forEach((field, index) =>
        setTimeout(() => showErrorShake(field), index * 30),
      );
    setTimeout(() => setShowErrors(false), 3000);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isUploading.ktp || isUploading.selfie) {
      toast.error("Mohon tunggu proses upload gambar selesai");
      return;
    }
    if (!validateForm()) return;
    if (!agreed) {
      toast.error("Mohon setujui Syarat & Ketentuan");
      return;
    }
    setLoading(true);
    try {
      const result = await register({
        ...formData,
        ktpFile: uploadedFiles.ktp,
        selfieFile: uploadedFiles.selfie,
      });
      if (result?.success) {
        if (result?.needsVerification) {
          toast.success("Registrasi berhasil! Silakan verifikasi email Anda.");
          navigate(`/verify-email?email=${encodeURIComponent(formData.email)}`);
        } else {
          toast.success("Registrasi berhasil! Silakan lanjutkan verifikasi.");
          navigate("/dashboard");
        }
      } else {
        if (result?.field) {
          setErrors((prev) => ({ ...prev, [result.field]: result.error }));
          showErrorShake(result.field);
          toast.error(result.error);
        } else {
          toast.error(result.error || "Registrasi gagal");
        }
      }
    } catch (e) {
      toast.error("Registrasi gagal. Silakan coba lagi.", e);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: "" });
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors({ ...errors, [name]: error });
      if (error) showErrorShake(name);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched({ ...touched, [name]: true });
    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
    if (error) showErrorShake(name);
  };

  const handleAddressChange = (address, coords) => {
    setFormData((prev) => ({
      ...prev,
      address,
      ...(coords
        ? { latitude: parseFloat(coords[0]), longitude: parseFloat(coords[1]) }
        : {}),
    }));
  };

  const handleLocationChange = (coords) => {
    setFormData((prev) => ({
      ...prev,
      latitude: parseFloat(coords[0]),
      longitude: parseFloat(coords[1]),
    }));
  };

  const handleDragEnter = (e, fileType) => {
    e.preventDefault();
    e.stopPropagation();
    setDragStates((prev) => ({ ...prev, [fileType]: true }));
  };
  const handleDragLeave = (e, fileType) => {
    e.preventDefault();
    e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget))
      setDragStates((prev) => ({ ...prev, [fileType]: false }));
  };
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e, fileType) => {
    e.preventDefault();
    e.stopPropagation();
    setDragStates((prev) => ({ ...prev, [fileType]: false }));
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFileUpload(files[0], fileType);
  };
  const handleFileClick = (e, fileType) => {
    const files = e.target.files;
    if (files.length > 0) handleFileUpload(files[0], fileType);
  };

  const validateFile = (file) => {
    const maxSize = 5 * 1024 * 1024;
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
    if (!allowedTypes.includes(file.type))
      return "Hanya file JPG, JPEG, dan PNG yang diperbolehkan";
    if (file.size > maxSize) return "Ukuran file maksimal 5MB";
    return null;
  };

  const handleFileUpload = async (file, fileType) => {
    const error = validateFile(file);
    if (error) {
      setErrors((prev) => ({ ...prev, [fileType]: error }));
      showErrorShake(fileType);
      return;
    }
    setIsUploading((prev) => ({ ...prev, [fileType]: true }));
    setUploadProgress((prev) => ({ ...prev, [fileType]: 0 }));
    setErrors((prev) => ({ ...prev, [fileType]: "" }));
    try {
      const compressedFile = await compressImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadPreviews((prev) => ({ ...prev, [fileType]: e.target.result }));
      };
      reader.readAsDataURL(compressedFile);
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          const newProgress = Math.min(prev[fileType] + 10, 100);
          if (newProgress === 100) {
            clearInterval(progressInterval);
            setIsUploading((prevUploading) => ({
              ...prevUploading,
              [fileType]: false,
            }));
            setUploadedFiles((prevFiles) => ({
              ...prevFiles,
              [fileType]: compressedFile,
            }));
          }
          return { ...prev, [fileType]: newProgress };
        });
      }, 100);
    } catch (e) {
      console.error("Upload error:", e);
      setErrors((prev) => ({ ...prev, [fileType]: "Gagal memproses gambar" }));
      setIsUploading((prev) => ({ ...prev, [fileType]: false }));
    }
  };

  const removeFile = (fileType) => {
    setUploadedFiles((prev) => ({ ...prev, [fileType]: null }));
    setUploadPreviews((prev) => ({ ...prev, [fileType]: null }));
    setUploadProgress((prev) => ({ ...prev, [fileType]: 0 }));
    setIsUploading((prev) => ({ ...prev, [fileType]: false }));
  };
  const showErrorShake = (fieldName) => {
    const field =
      document.querySelector(`[name="${fieldName}"]`) ||
      document.querySelector(`[data-field="${fieldName}"]`);
    if (field) {
      field.style.animation = "shake 0.3s ease-in-out";
      setTimeout(() => {
        field.style.animation = "";
      }, 300);
    }
  };
  const getInputClassName = (fieldName) => {
    const baseClass =
      "w-full h-12 sm:h-16 px-4 sm:px-6 text-sm sm:text-base rounded-xl sm:rounded-2xl border-2 transition-[border-color,background-color,transform,box-shadow] duration-300 ease-out transform focus:outline-none transition-delay-0";
    if (errors[fieldName] && (touched[fieldName] || showErrors))
      return `${baseClass} border-red-400 bg-red-50 text-red-900 placeholder-red-400 focus:ring-4 focus:ring-red-100 focus:border-red-500 animate-shake`;
    if (touched[fieldName] && !errors[fieldName] && formData[fieldName])
      return `${baseClass} border-green-400 bg-green-50 text-green-900 focus:ring-4 focus:ring-green-100 focus:border-green-500 hover:shadow-lg hover:scale-[1.02] focus:scale-[1.02]`;
    return `${baseClass} border-slate-300 bg-white text-slate-900 placeholder-slate-400 hover:border-green-400 focus:border-green-500 focus:ring-4 focus:ring-green-100 hover:shadow-lg hover:scale-[1.02] focus:scale-[1.02]`;
  };
  const getDropAreaClassName = (fileType) => {
    const baseClass =
      "relative border-2 border-dashed rounded-xl sm:rounded-3xl p-5 sm:p-8 text-center transition-all duration-300 ease-out cursor-pointer group";
    if (dragStates[fileType])
      return `${baseClass} border-green-400 bg-gradient-to-br from-green-50 to-emerald-50 scale-[1.02] shadow-2xl shadow-green-500/20`;
    if (uploadedFiles[fileType])
      return `${baseClass} border-green-400 bg-gradient-to-br from-green-50 to-emerald-50 hover:shadow-xl hover:shadow-green-500/10`;
    if (errors[fileType])
      return `${baseClass} border-red-400 bg-red-50 animate-shake`;
    return `${baseClass} border-slate-300 hover:border-green-400 hover:bg-gradient-to-br hover:from-green-50 hover:to-emerald-50 hover:scale-[1.02] hover:shadow-xl hover:shadow-green-500/10`;
  };

  const renderFileUpload = (fileType, label, icon) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-2 sm:space-y-4">
      <label className="block text-sm sm:text-lg font-semibold text-slate-800 transition-all duration-300">
        {label} <span className="text-red-500">*</span>
      </label>
      <div
        className={getDropAreaClassName(fileType)}
        onDragEnter={(e) => handleDragEnter(e, fileType)}
        onDragLeave={(e) => handleDragLeave(e, fileType)}
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, fileType)}
        data-field={fileType}>
        <input
          type="file"
          accept="image/*"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={(e) => handleFileClick(e, fileType)}
        />
        {isUploading[fileType] ? (
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="space-y-3 sm:space-y-4">
            <div className="w-14 h-14 sm:w-20 sm:h-20 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto">
              <div className="w-6 h-6 sm:w-8 sm:h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div>
              <p className="font-semibold text-slate-800 text-xs sm:text-base">
                Memproses & Mengunggah...
              </p>
              <div className="w-28 sm:w-40 bg-slate-200 rounded-full h-2 sm:h-3 mx-auto mt-2 sm:mt-3">
                <motion.div
                  className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 sm:h-3 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress[fileType]}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <p className="text-[10px] sm:text-sm text-slate-600 mt-1 sm:mt-2 font-medium">
                {uploadProgress[fileType]}%
              </p>
            </div>
          </motion.div>
        ) : uploadedFiles[fileType] ? (
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="space-y-3 sm:space-y-4">
            {uploadPreviews[fileType] && (
              <div className="relative mx-auto w-20 h-20 sm:w-28 sm:h-28 rounded-xl sm:rounded-2xl overflow-hidden border-4 border-green-300 shadow-lg">
                <img
                  src={uploadPreviews[fileType]}
                  alt={`${label} preview`}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div>
              <p className="font-semibold text-green-600 text-xs sm:text-base flex items-center justify-center">
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2"
                  fill="currentColor"
                  viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                {label} Diunggah
              </p>
              <p className="text-[10px] sm:text-sm text-slate-600 mt-1 sm:mt-2 font-medium truncate px-2 sm:px-4">
                {uploadedFiles[fileType].name}
              </p>
              <p className="text-[10px] sm:text-sm text-green-600 mt-0.5 sm:mt-1 font-semibold">
                Ukuran:{" "}
                {(uploadedFiles[fileType].size / 1024 / 1024).toFixed(2)}MB
              </p>
              <button
                type="button"
                onClick={() => removeFile(fileType)}
                className="mt-2 sm:mt-3 px-4 sm:px-6 py-2 bg-red-100 text-red-600 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold hover:bg-red-200 transition-all duration-300 ease-out hover:scale-105">
                Hapus File
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="space-y-2 sm:space-y-4">
            <div className="w-14 h-14 sm:w-20 sm:h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto transition-all duration-300 group-hover:from-green-100 group-hover:to-emerald-100">
              {icon}
            </div>
            <div>
              <p className="font-semibold text-slate-800 text-xs sm:text-base">
                Letakkan {label.toLowerCase()} Anda di sini
              </p>
              <p className="text-[11px] sm:text-sm text-slate-500 mt-1 sm:mt-2">
                atau{" "}
                <span className="text-green-600 font-semibold">pilih file</span>
              </p>
              <p className="text-[10px] sm:text-xs text-slate-400 mt-1 sm:mt-2">
                PNG, JPG • Max 5MB • Otomatis dikompres
              </p>
            </div>
          </motion.div>
        )}
      </div>
      <ErrorMessage error={errors[fileType]} fieldName={fileType} />
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-green-50">
      <RESHARE />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-left sm:text-center mb-6 sm:mb-16 mt-2 sm:mt-0 px-2 sm:px-0">
          <h2 className="text-3xl sm:text-5xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2 sm:mb-6">
            Daftar
          </h2>
          <p className="text-slate-600 text-sm sm:text-xl max-w-2xl sm:mx-auto leading-relaxed">
            Bergabunglah dengan RESHARE dan mulai membuat perubahan melalui
            berbagi
          </p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-8 lg:p-12 shadow-xl sm:shadow-2xl shadow-slate-900/10 max-w-6xl mx-auto border border-white/50">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="space-y-6 lg:space-y-10">
                <div className="border-b border-slate-200 pb-3 sm:pb-6">
                  <h3 className="text-xl sm:text-3xl font-bold text-slate-800 mb-1 sm:mb-3">
                    Informasi Pribadi
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-lg">
                    Ceritakan tentang diri Anda
                  </p>
                </div>
                <div className="space-y-5 sm:space-y-8">
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="group">
                    <label className="block text-sm sm:text-lg font-semibold text-slate-800 mb-2 sm:mb-4">
                      Alamat Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={getInputClassName("email")}
                      placeholder="Masukkan alamat email Anda"
                      required
                    />
                    <ErrorMessage
                      error={touched.email || showErrors ? errors.email : null}
                      fieldName="email"
                    />
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="group">
                    <label className="block text-sm sm:text-lg font-semibold text-slate-800 mb-2 sm:mb-4">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`${getInputClassName("password")} pr-12 sm:pr-16`}
                        placeholder="Buat password yang kuat"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-4 sm:right-5 flex items-center text-slate-400 hover:text-green-500 transition-colors duration-300 ease-out">
                        {showPassword ? (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-5 h-5"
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
                        )}
                      </button>
                    </div>
                    <ErrorMessage
                      error={
                        touched.password || showErrors ? errors.password : null
                      }
                      fieldName="password"
                    />
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="group">
                    <label className="block text-sm sm:text-lg font-semibold text-slate-800 mb-2 sm:mb-4">
                      Konfirmasi Password{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`${getInputClassName("confirmPassword")} pr-12 sm:pr-16`}
                        placeholder="Konfirmasi password Anda"
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute inset-y-0 right-4 sm:right-5 flex items-center text-slate-400 hover:text-green-500 transition-colors duration-300 ease-out">
                        {showConfirmPassword ? (
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                            />
                          </svg>
                        ) : (
                          <svg
                            className="w-5 h-5"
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
                        )}
                      </button>
                    </div>
                    <ErrorMessage
                      error={
                        touched.confirmPassword || showErrors
                          ? errors.confirmPassword
                          : null
                      }
                      fieldName="confirmPassword"
                    />
                  </motion.div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-8">
                    <motion.div
                      whileHover={{ y: -2 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="group">
                      <label className="block text-sm sm:text-lg font-semibold text-slate-800 mb-2 sm:mb-4">
                        Tanggal Lahir <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={getInputClassName("dateOfBirth")}
                        required
                      />
                      <ErrorMessage
                        error={
                          touched.dateOfBirth || showErrors
                            ? errors.dateOfBirth
                            : null
                        }
                        fieldName="dateOfBirth"
                      />
                    </motion.div>
                    <motion.div
                      whileHover={{ y: -2 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="group">
                      <label className="block text-sm sm:text-lg font-semibold text-slate-800 mb-2 sm:mb-4">
                        Jenis Kelamin <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        className={getInputClassName("gender")}>
                        <option value="male">Laki-laki</option>
                        <option value="female">Perempuan</option>
                      </select>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="space-y-6 lg:space-y-10">
                <div className="border-b border-slate-200 pb-3 sm:pb-6">
                  <h3 className="text-xl sm:text-3xl font-bold text-slate-800 mb-1 sm:mb-3">
                    Kontak & Verifikasi
                  </h3>
                  <p className="text-slate-600 text-sm sm:text-lg">
                    Detail tambahan dan dokumen
                  </p>
                </div>
                <div className="space-y-5 sm:space-y-8">
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="group">
                    <label className="block text-sm sm:text-lg font-semibold text-slate-800 mb-2 sm:mb-4">
                      Nama Lengkap <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="fullname"
                      value={formData.fullname}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={getInputClassName("fullname")}
                      placeholder="Masukkan nama lengkap Anda"
                      required
                    />
                    <ErrorMessage
                      error={
                        touched.fullname || showErrors ? errors.fullname : null
                      }
                      fieldName="fullname"
                    />
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="group">
                    <label className="block text-sm sm:text-lg font-semibold text-slate-800 mb-2 sm:mb-4">
                      Nomor Identitas (NIK){" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="identityNumber"
                      value={formData.identityNumber}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={getInputClassName("identityNumber")}
                      placeholder="16 digit nomor NIK"
                      maxLength="16"
                      required
                    />
                    <ErrorMessage
                      error={
                        touched.identityNumber || showErrors
                          ? errors.identityNumber
                          : null
                      }
                      fieldName="identityNumber"
                    />
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="group">
                    <label className="block text-sm sm:text-lg font-semibold text-slate-800 mb-2 sm:mb-4">
                      Alamat <span className="text-red-500">*</span>
                    </label>
                    <AddressPicker
                      value={formData.address}
                      onChange={handleAddressChange}
                    />
                    <ErrorMessage
                      error={
                        touched.address || showErrors ? errors.address : null
                      }
                      fieldName="address"
                    />
                  </motion.div>
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="group">
                    <LocationPicker
                      value={
                        formData.latitude && formData.longitude
                          ? [formData.latitude, formData.longitude]
                          : null
                      }
                      onChange={handleLocationChange}
                      label="Pin Lokasi Akurat (Peta)"
                    />
                  </motion.div>
                  <div className="space-y-5 sm:space-y-8 pt-3 sm:pt-6">
                    <div className="border-b border-slate-200 pb-2 sm:pb-4">
                      <h4 className="text-base sm:text-xl font-bold text-slate-800 mb-1 sm:mb-2">
                        Upload Dokumen
                      </h4>
                      <p className="text-xs sm:text-base text-slate-600">
                        Upload dokumen identitas Anda untuk verifikasi
                      </p>
                    </div>
                    {renderFileUpload(
                      "ktp",
                      "KTP (Kartu Tanda Penduduk)",
                      <svg
                        className="w-6 h-6 sm:w-10 sm:h-10 text-green-600 transition-colors duration-300 group-hover:text-green-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>,
                    )}
                    {renderFileUpload(
                      "selfie",
                      "Selfie dengan KTP",
                      <svg
                        className="w-6 h-6 sm:w-10 sm:h-10 text-emerald-600 transition-colors duration-300 group-hover:text-emerald-500"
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
                      </svg>,
                    )}
                  </div>
                </div>
              </motion.div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="mt-10 sm:mt-20 pt-6 sm:pt-12 border-t border-slate-200">
              <div className="max-w-lg mx-auto space-y-6 sm:space-y-10">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="flex items-start space-x-3 sm:space-x-4 p-4 sm:p-6 bg-gradient-to-r from-slate-50 to-green-50 rounded-xl sm:rounded-2xl border border-slate-200">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 border-2 border-slate-300 rounded sm:rounded-lg focus:ring-green-500 focus:ring-2 mt-0.5 sm:mt-1 flex-shrink-0"
                    required
                  />
                  <label
                    htmlFor="terms"
                    className="text-xs sm:text-base text-slate-700 leading-relaxed font-medium">
                    Saya menyetujui{" "}
                    <Link
                      to="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-500 hover:text-green-700 font-semibold underline decoration-2 underline-offset-2 transition-colors duration-200">
                      Syarat & Ketentuan
                    </Link>{" "}
                    dan{" "}
                    <Link
                      to="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-500 hover:text-green-700 font-semibold underline decoration-2 underline-offset-2 transition-colors duration-200">
                      Kebijakan Privasi
                    </Link>{" "}
                    RESHARE
                  </label>
                </motion.div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  disabled={
                    loading || !agreed || isUploading.ktp || isUploading.selfie
                  }
                  className="w-full cursor-pointer h-12 sm:h-16 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-xl sm:rounded-2xl shadow-xl shadow-green-500/25 hover:shadow-2xl hover:shadow-green-500/40 transition-[transform,box-shadow] duration-300 ease-out disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-lg">
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2 sm:space-x-3">
                      <div className="w-5 h-5 sm:w-6 sm:h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Membuat Akun...</span>
                    </div>
                  ) : (
                    <span className="flex items-center justify-center space-x-2 sm:space-x-3">
                      <span>Buat Akun</span>
                      <svg
                        className="w-4 h-4 sm:w-6 sm:h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </span>
                  )}
                </motion.button>
                <p className="text-center text-slate-600 text-sm sm:text-lg">
                  Sudah punya akun?{" "}
                  <Link
                    to="/sign-in"
                    className="font-semibold text-green-600 hover:text-emerald-600 underline decoration-2 underline-offset-2 transition-all duration-200 hover:scale-105 inline-block">
                    Masuk di sini
                  </Link>
                </p>
              </div>
            </motion.div>
          </form>
        </motion.div>
      </div>
      <style jsx>{`
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-5px);
          }
          75% {
            transform: translateX(5px);
          }
        }
      `}</style>
    </div>
  );
}

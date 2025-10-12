import React, { useState } from "react";

const UserAvatar = ({ user, size = "md", className = "", onClick }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  const sizeClasses = {
    xs: "w-6 h-6 text-xs",
    sm: "w-8 h-8 text-sm",
    md: "w-10 h-10 text-base",
    lg: "w-12 h-12 text-lg",
    xl: "w-16 h-16 text-xl",
    "2xl": "w-20 h-20 text-2xl",
    "3xl": "w-24 h-24 text-3xl",
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };

  const handleImageError = () => {
    setImageLoading(false);
    setImageError(true);
  };

  const handleImageLoadStart = () => {
    setImageLoading(true);
    setImageError(false);
  };

  const shouldShowAvatar = user?.avatar && !imageError;

  if (shouldShowAvatar) {
    return (
      <div className={`relative ${sizeClasses[size]} ${className}`}>
        {imageLoading && (
          <div
            className={`${sizeClasses[size]} bg-gray-200 rounded-full flex items-center justify-center absolute inset-0 z-10`}>
            <div className="w-1/3 h-1/3 border-2 border-gray-400 border-t-green-700 rounded-full animate-spin"></div>
          </div>
        )}
        <img
          src={user.avatar}
          alt={user.username || user.full_name || "User"}
          className={`${
            sizeClasses[size]
          } rounded-full object-cover transition-opacity duration-200 cursor-pointer hover:opacity-80 ${
            imageLoading ? "opacity-0" : "opacity-100"
          }`}
          onLoad={handleImageLoad}
          onError={handleImageError}
          onLoadStart={handleImageLoadStart}
          onClick={onClick}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} bg-gradient-to-br from-green-600 to-green-800 rounded-full flex items-center justify-center text-white font-bold shadow-sm cursor-pointer hover:from-green-700 hover:to-green-900 transition-all duration-200 ${className}`}
      onClick={onClick}
      title={user?.username || user?.full_name || "User"}>
      {user ? (
        <span className="select-none">
          {getInitials(user.full_name || user.username)}
        </span>
      ) : (
        <svg className="w-1/2 h-1/2" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
        </svg>
      )}
    </div>
  );
};

export default UserAvatar;

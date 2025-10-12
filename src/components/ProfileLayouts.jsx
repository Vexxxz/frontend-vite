import React from "react";
import { Link, useLocation } from "react-router-dom";

const ProfileLayout = ({ children, title }) => {
  const location = useLocation();

  const navigationItems = [
    {
      path: "/edit-profile",
      label: "Edit Profil",
      icon: (
        <svg
          className="w-7 h-7"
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
    {
      path: "/my-donations",
      label: "Donasi Saya",
      icon: (
        <svg
          className="w-7 h-7"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
          />
        </svg>
      ),
    },
    {
      path: "/approvals",
      label: "Permintaan Masuk",
      icon: (
        <svg
          className="w-7 h-7"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-2.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 009.586 13H7"
          />
        </svg>
      ),
    },
    {
      path: "/history",
      label: "Riwayat",
      icon: (
        <svg
          className="w-7 h-7"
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
      ),
    },
  ];

  return (
    <div className="w-full bg-gray-100 min-h-screen py-8 pb-32">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="w-full lg:w-72 bg-white/50 rounded-2xl lg:rounded-l-2xl lg:rounded-r-none shadow-md">
            <div className="p-6 lg:p-8">
              <nav className="space-y-2 lg:space-y-4">
                {navigationItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center text-lg lg:text-xl font-medium py-2 lg:py-3 px-3 lg:px-4 border-l-4 transition-colors whitespace-nowrap rounded-r-lg ${
                      location.pathname === item.path
                        ? "text-green-700 border-green-700 bg-gray-200/50"
                        : "text-black border-transparent hover:border-green-700 hover:bg-gray-100/30"
                    }`}>
                    <span className="mr-3 flex-shrink-0">{item.icon}</span>
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </aside>

          <main className="flex-1 bg-white rounded-2xl lg:rounded-r-2xl lg:rounded-l-none shadow-md min-h-[calc(100vh-200px)]">
            <div className="p-6 lg:p-8 pb-24">
              {title && (
                <h2 className="text-2xl lg:text-4xl tracking-wider font-semibold text-black mb-6 lg:mb-8">
                  {title}
                </h2>
              )}
              <div className="w-full">{children}</div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ProfileLayout;

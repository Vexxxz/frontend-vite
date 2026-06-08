import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

export default function ProfileLayout({ children, title }) {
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
    <div className="w-full bg-gray-100 min-h-screen py-8 pb-32 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col lg:flex-row gap-6 relative">
          <aside className="w-full lg:w-72 bg-white/50 rounded-2xl lg:rounded-l-2xl lg:rounded-r-none shadow-md h-fit">
            <div className="p-6 lg:p-8">
              <nav className="space-y-2 lg:space-y-4">
                {navigationItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center text-lg lg:text-xl font-medium py-2 lg:py-3 px-3 lg:px-4 border-l-4 transition-all duration-300 ease-in-out whitespace-nowrap rounded-r-lg ${
                      location.pathname === item.path
                        ? "text-green-700 border-green-700 bg-gray-200/50 shadow-sm"
                        : "text-black border-transparent hover:border-green-500 hover:bg-gray-100/60 hover:text-green-700 hover:translate-x-2"
                    }`}>
                    <span
                      className={`mr-3 shrink-0 transition-transform duration-300 ${
                        location.pathname === item.path ? "scale-110" : ""
                      }`}>
                      {item.icon}
                    </span>
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </aside>

          <main className="flex-1 bg-white rounded-2xl lg:rounded-r-2xl lg:rounded-l-none shadow-md min-h-[calc(100vh-200px)]">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="p-6 lg:p-8 pb-24">
              {title && (
                <h2 className="text-2xl lg:text-4xl tracking-wider font-semibold text-black mb-6 lg:mb-8">
                  {title}
                </h2>
              )}
              <div className="w-full">{children}</div>
            </motion.div>
          </main>
        </motion.div>
      </div>
    </div>
  );
}

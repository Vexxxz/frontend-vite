import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-green-800 via-emerald-900 to-green-700 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-black/10"></div>
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>

      <div className="relative max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
          <div className="lg:col-span-1 space-y-6">
            <div>
              <h2 className="text-5xl font-extrabold tracking-wide mb-6 bg-gradient-to-r from-green-200 to-emerald-200 bg-clip-text text-transparent">
                RESHARE
              </h2>
              <div className="w-16 h-1 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full mb-6"></div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-bold text-green-200">Tentang Kami</h3>
              <p className="text-green-100 leading-relaxed">
                Reshare adalah platform komunitas yang didedikasikan untuk
                mempromosikan keberlanjutan melalui berbagi. Kami percaya pada
                kekuatan memberi dan menciptakan koneksi yang bermakna sambil
                mengurangi limbah dan mendorong tanggung jawab lingkungan.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center text-green-300 hover:text-green-100 font-semibold transition-colors group">
                Pelajari Lebih Lanjut Tentang Misi Kami
                <svg
                  className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform"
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
              </Link>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <h3 className="text-xl font-bold text-green-200 mb-6">
              Halaman Penting
            </h3>
            <nav className="space-y-4">
              <Link
                to="/privacy"
                className="block text-lg font-semibold text-green-100 hover:text-white hover:bg-green-700/30 px-3 py-2 rounded-lg transition-all duration-200 group">
                <span className="flex items-center">
                  Kebijakan Privasi
                  <svg
                    className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transform translate-x-[-4px] group-hover:translate-x-0 transition-all duration-200"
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
                </span>
              </Link>
              <Link
                to="/terms"
                className="block text-lg font-semibold text-green-100 hover:text-white hover:bg-green-700/30 px-3 py-2 rounded-lg transition-all duration-200 group">
                <span className="flex items-center">
                  Syarat & Ketentuan
                  <svg
                    className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transform translate-x-[-4px] group-hover:translate-x-0 transition-all duration-200"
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
                </span>
              </Link>
            </nav>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <h3 className="text-xl font-bold text-green-200 mb-6">
              Ikuti Kami
            </h3>

            <div className="flex space-x-4 mb-8">
              <a
                href="https://twitter.com/reshareapp"
                target="_blank"
                rel="noopener noreferrer"
                className="group w-12 h-12 bg-green-700/50 backdrop-blur-sm rounded-2xl flex items-center justify-center hover:bg-green-600/70 transition-all duration-300 hover:scale-110 hover:shadow-lg">
                <svg
                  className="w-6 h-6 text-green-100 group-hover:text-white transition-colors"
                  viewBox="0 0 24 24"
                  fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              <a
                href="mailto:contact@reshare.com"
                className="group w-12 h-12 bg-green-700/50 backdrop-blur-sm rounded-2xl flex items-center justify-center hover:bg-green-600/70 transition-all duration-300 hover:scale-110 hover:shadow-lg">
                <svg
                  className="w-6 h-6 text-green-100 group-hover:text-white transition-colors"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </a>

              <a
                href="https://instagram.com/reshareapp"
                target="_blank"
                rel="noopener noreferrer"
                className="group w-12 h-12 bg-green-700/50 backdrop-blur-sm rounded-2xl flex items-center justify-center hover:bg-green-600/70 transition-all duration-300 hover:scale-110 hover:shadow-lg">
                <svg
                  className="w-6 h-6 text-green-100 group-hover:text-white transition-colors"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor">
                  <rect
                    x="2"
                    y="2"
                    width="20"
                    height="20"
                    rx="5"
                    ry="5"
                    strokeWidth={2}></rect>
                  <path
                    d="m16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"
                    strokeWidth={2}></path>
                  <line
                    x1="17.5"
                    y1="6.5"
                    x2="17.51"
                    y2="6.5"
                    strokeWidth={2}></line>
                </svg>
              </a>
            </div>

            <div className="space-y-3">
              <div className="flex items-center text-green-200">
                <svg
                  className="w-5 h-5 mr-3 text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <span className="text-sm font-medium">contact@reshare.com</span>
              </div>

              <div className="flex items-center text-green-200">
                <svg
                  className="w-5 h-5 mr-3 text-green-400"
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
                <span className="text-sm font-medium">
                  Membangun komunitas berkelanjutan
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-green-700/50 bg-green-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-green-300 text-sm font-medium">
              © 2025 Reshare. Semua Hak Dilindungi
            </p>
            <div className="flex items-center space-x-2 text-green-400">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <span className="text-sm font-medium">
                Dibuat dengan cinta untuk komunitas
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

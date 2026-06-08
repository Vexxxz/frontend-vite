import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-slate-950 relative overflow-hidden border-t border-slate-900">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-200 h-100 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}></div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
          <div className="lg:col-span-5 pr-0 lg:pr-12">
            <Link
              to="/"
              className="inline-block text-3xl font-black text-white tracking-tighter mb-8">
              RESHARE<span className="text-emerald-500">.</span>
            </Link>
            <h3 className="text-lg font-bold text-white mb-4">Tentang Kami</h3>
            <p className="text-slate-400 leading-relaxed text-sm mb-6">
              Reshare adalah platform komunitas yang didedikasikan untuk
              mempromosikan keberlanjutan melalui berbagi. Kami percaya pada
              kekuatan memberi dan menciptakan koneksi yang bermakna sambil
              mengurangi limbah dan mendorong tanggung jawab lingkungan.
            </p>
            <Link
              to="/about"
              className="group inline-flex items-center text-sm font-bold text-emerald-500 hover:text-emerald-400 transition-colors">
              Pelajari Lebih Lanjut Tentang Misi Kami
              <svg
                className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </Link>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-lg font-bold text-white mb-6">
              Halaman Penting
            </h3>
            <nav className="flex flex-col space-y-4">
              <Link
                to="/privacy"
                className="text-sm font-medium text-slate-400 hover:text-emerald-400 transition-colors inline-flex items-center group">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-700 mr-3 group-hover:bg-emerald-500 transition-colors"></span>
                Kebijakan Privasi
              </Link>
              <Link
                to="/terms"
                className="text-sm font-medium text-slate-400 hover:text-emerald-400 transition-colors inline-flex items-center group">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-700 mr-3 group-hover:bg-emerald-500 transition-colors"></span>
                Syarat & Ketentuan
              </Link>
            </nav>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-lg font-bold text-white mb-6">Ikuti Kami</h3>
            <div className="flex items-center space-x-4 mb-8">
              <a
                href="https://twitter.com/reshareapp"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all duration-300 hover:-translate-y-1">
                <svg
                  className="w-4 h-4"
                  fill="currentColor"
                  viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="mailto:contact@reshare.com"
                className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all duration-300 hover:-translate-y-1">
                <svg
                  className="w-5 h-5"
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
              </a>
              <a
                href="https://instagram.com/reshareapp"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all duration-300 hover:-translate-y-1">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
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

            <div className="space-y-4">
              <div className="flex items-start text-slate-400 text-sm">
                <svg
                  className="w-5 h-5 mr-3 text-emerald-500 shrink-0"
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
                <span>contact@reshare.com</span>
              </div>
              <div className="flex items-start text-slate-400 text-sm">
                <svg
                  className="w-5 h-5 mr-3 text-emerald-500 shrink-0"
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
                <span>Membangun komunitas berkelanjutan</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/60 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm font-medium">
            © 2026 Reshare. Semua Hak Dilindungi
          </p>
          <div className="flex items-center text-slate-400 text-sm font-medium">
            <svg
              className="w-4 h-4 text-emerald-500 mr-2"
              fill="currentColor"
              viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            Dibuat dengan cinta untuk komunitas
          </div>
        </div>
      </div>
    </footer>
  );
}

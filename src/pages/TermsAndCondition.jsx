import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const TermsAndConditions = () => {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Syarat dan Ketentuan
            </h1>
            <p className="text-lg text-gray-600">
              Terakhir diperbarui: Januari 2025
            </p>
          </div>

          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                1. Penerimaan Syarat
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Dengan mengakses dan menggunakan platform RESHARE, Anda menerima
                dan setuju untuk terikat oleh syarat dan ketentuan dalam
                perjanjian ini. Jika Anda tidak setuju dengan ketentuan di atas,
                mohon untuk tidak menggunakan layanan ini.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                2. Gambaran Platform
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                RESHARE adalah platform donasi berbasis web yang menghubungkan
                donatur dan penerima barang bekas melalui sistem pencocokan
                berdasarkan lokasi dan kategori barang. Platform kami
                memfasilitasi redistribusi barang bekas berkualitas untuk
                mengurangi limbah dan mendukung berbagi komunitas.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                3. Tanggung Jawab Pengguna
              </h2>
              <div className="bg-green-50 border-l-4 border-[#16610e] p-6 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">
                  Untuk Donatur:
                </h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>
                    Pastikan semua barang yang didonasikan dalam kondisi baik
                    dan dapat digunakan
                  </li>
                  <li>Berikan deskripsi dan foto barang yang akurat</li>
                  <li>Tanggapi permintaan penerima dengan segera</li>
                  <li>Selesaikan transaksi donasi tepat waktu</li>
                </ul>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-6 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">
                  Untuk Penerima:
                </h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Minta barang yang benar-benar Anda butuhkan</li>
                  <li>Perlakukan barang donasi dengan hati-hati dan hormat</li>
                  <li>
                    Koordinasikan pengaturan pengambilan dengan bertanggung
                    jawab
                  </li>
                  <li>Berikan umpan balik dan penilaian yang jujur</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                4. Verifikasi Akun
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Semua pengguna harus menyelesaikan verifikasi akun sebelum
                berpartisipasi dalam donasi. Ini termasuk:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-6">
                <li>Verifikasi email yang valid</li>
                <li>Pengiriman dokumen identitas</li>
                <li>Verifikasi nomor telepon</li>
                <li>Unggah foto profil</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                5. Barang yang Dilarang
              </h2>
              <div className="bg-red-50 border-l-4 border-red-500 p-6">
                <p className="text-gray-700 leading-relaxed mb-4">
                  Barang-barang berikut dilarang keras di platform kami:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Zat atau barang ilegal</li>
                  <li>Senjata atau bahan berbahaya</li>
                  <li>Makanan atau obat-obatan kadaluarsa</li>
                  <li>Elektronik yang rusak atau tidak aman</li>
                  <li>Barang dengan penarikan keselamatan</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                6. Batasan Platform
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                RESHARE hanya berfungsi sebagai platform fasilitator. Kami
                tidak:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-6">
                <li>Mengambil kepemilikan barang yang didonasikan</li>
                <li>Menjamin kualitas atau kondisi barang</li>
                <li>Menangani transportasi fisik barang</li>
                <li>Menyelesaikan perselisihan antar pengguna</li>
                <li>Menyediakan asuransi untuk barang yang didonasikan</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                7. Privasi dan Perlindungan Data
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Privasi Anda penting bagi kami. Silakan tinjau Kebijakan Privasi
                kami untuk memahami bagaimana kami mengumpulkan, menggunakan,
                dan melindungi informasi pribadi Anda saat menggunakan platform
                kami.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                8. Modifikasi Syarat
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                RESHARE berhak untuk memodifikasi syarat ini kapan saja.
                Pengguna akan diberitahu tentang perubahan signifikan melalui
                email atau notifikasi platform. Penggunaan platform yang
                berkelanjutan merupakan penerimaan terhadap syarat yang
                diperbarui.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                9. Informasi Kontak
              </h2>
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 leading-relaxed mb-4">
                  Jika Anda memiliki pertanyaan tentang Syarat dan Ketentuan
                  ini, silakan hubungi kami:
                </p>
                <div className="space-y-2 text-gray-700">
                  <p>
                    <strong>Email:</strong> support@reshare.com
                  </p>
                  <p>
                    <strong>Telepon:</strong> +62 21 1234 5678
                  </p>
                  <p>
                    <strong>Alamat:</strong> Jakarta, Indonesia
                  </p>
                </div>
              </div>
            </section>
          </div>

          <div className="text-center mt-12">
            <Link
              to={user ? "/home" : "/"}
              className="no-underline inline-flex items-center px-8 py-3 bg-[#16610e] text-white rounded-lg font-semibold hover:bg-green-800 transition-colors">
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Kembali
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;

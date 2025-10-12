import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const PrivacyPolicy = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-white rounded-2xl shadow-lg p-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Kebijakan Privasi
            </h1>
            <p className="text-lg text-gray-600">
              Terakhir diperbarui: Januari 2025
            </p>
          </div>

          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                1. Informasi yang Kami Kumpulkan
              </h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                Di RESHARE, kami berkomitmen untuk melindungi privasi Anda dan
                memastikan keamanan informasi pribadi Anda. Kebijakan Privasi
                ini menjelaskan bagaimana kami mengumpulkan, menggunakan, dan
                melindungi data Anda saat menggunakan platform donasi kami.
              </p>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-blue-50 border-l-4 border-blue-500 p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Informasi Pribadi:
                  </h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-2">
                    <li>Nama dan detail kontak</li>
                    <li>Alamat email</li>
                    <li>Nomor telepon</li>
                    <li>Foto profil</li>
                    <li>Dokumen verifikasi identitas</li>
                  </ul>
                </div>

                <div className="bg-green-50 border-l-4 border-[#16610e] p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Informasi Penggunaan:
                  </h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-2">
                    <li>Informasi perangkat dan browser</li>
                    <li>Alamat IP dan data lokasi</li>
                    <li>Aktivitas dan interaksi platform</li>
                    <li>Preferensi barang dan riwayat pencarian</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                2. Bagaimana Kami Menggunakan Informasi Anda
              </h2>
              <div className="space-y-6">
                <div className="bg-orange-50 border-l-4 border-orange-400 p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Operasi Platform:
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    Kami menggunakan informasi Anda untuk memfasilitasi donasi,
                    mencocokkan donatur dengan penerima berdasarkan lokasi dan
                    preferensi, memverifikasi identitas pengguna, dan menjaga
                    keamanan serta fungsionalitas platform.
                  </p>
                </div>

                <div className="bg-purple-50 border-l-4 border-purple-500 p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Komunikasi:
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    Kami mengirim notifikasi platform, pembaruan donasi,
                    peringatan sistem, dan pengumuman penting tentang perubahan
                    kebijakan atau fitur baru.
                  </p>
                </div>

                <div className="bg-gray-50 border-l-4 border-gray-500 p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Peningkatan dan Analitik:
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    Kami menganalisis pola penggunaan untuk meningkatkan
                    pengalaman pengguna, mengembangkan fitur baru, dan
                    mengoptimalkan algoritma pencocokan kami untuk hasil donasi
                    yang lebih baik.
                  </p>
                </div>
              </div>
            </section>
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                3. Berbagi dan Pengungkapan Informasi
              </h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                Kami tidak menjual, memperdagangkan, atau menyewakan informasi
                pribadi Anda kepada pihak ketiga. Namun, kami dapat membagikan
                informasi dalam keadaan terbatas berikut:
              </p>

              <ul className="list-disc list-outside ml-8 space-y-4">
                <li className="text-gray-700 leading-relaxed">
                  <strong className="font-semibold text-gray-900">
                    Dengan Pengguna Lain:
                  </strong>
                  <br />
                  Informasi profil dasar dibagikan untuk memfasilitasi donasi
                  (nama, lokasi umum, rating)
                </li>

                <li className="text-gray-700 leading-relaxed">
                  <strong className="font-semibold text-gray-900">
                    Persyaratan Hukum:
                  </strong>
                  <br />
                  Ketika diwajibkan oleh hukum, proses hukum, atau otoritas
                  pemerintah
                </li>

                <li className="text-gray-700 leading-relaxed">
                  <strong className="font-semibold text-gray-900">
                    Keamanan Platform:
                  </strong>
                  <br />
                  Untuk melindungi hak, properti, dan keselamatan platform serta
                  pengguna kami
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                4. Langkah-langkah Keamanan Data
              </h2>
              <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">
                      Perlindungan Teknis:
                    </h3>
                    <ul className="list-disc list-inside text-gray-700 space-y-2">
                      <li>Enkripsi SSL untuk transmisi data</li>
                      <li>Infrastruktur server yang aman</li>
                      <li>Audit keamanan berkala</li>
                      <li>Kontrol akses dan autentikasi</li>
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">
                      Keamanan Operasional:
                    </h3>
                    <ul className="list-disc list-inside text-gray-700 space-y-2">
                      <li>Pemeriksaan latar belakang karyawan</li>
                      <li>Pemantauan akses data</li>
                      <li>Prosedur respons insiden</li>
                      <li>Sistem backup rutin</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                5. Hak Privasi Anda
              </h2>
              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Anda berhak untuk:
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <ul className="list-disc list-inside text-gray-700 space-y-2">
                        <li>Mengakses data pribadi Anda</li>
                        <li>Memperbaiki informasi yang tidak akurat</li>
                        <li>Menghapus akun dan data Anda</li>
                        <li>Mengekspor data Anda</li>
                      </ul>
                    </div>
                    <div>
                      <ul className="list-disc list-inside text-gray-700 space-y-2">
                        <li>Menolak komunikasi</li>
                        <li>Membatasi pemrosesan data</li>
                        <li>Menolak keputusan otomatis</li>
                        <li>Mengajukan keluhan privasi</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                6. Cookie dan Pelacakan
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Kami menggunakan cookie dan teknologi serupa untuk meningkatkan
                pengalaman Anda, mengingat preferensi Anda, dan menganalisis
                penggunaan platform. Anda dapat mengontrol pengaturan cookie
                melalui preferensi browser Anda.
              </p>

              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <h3 className="font-semibold text-gray-900 mb-3">
                  Jenis Cookie yang Kami Gunakan:
                </h3>
                <div className="space-y-2 text-gray-700">
                  <p>
                    <strong>Esensial:</strong> Diperlukan untuk fungsionalitas
                    platform
                  </p>
                  <p>
                    <strong>Kinerja:</strong> Membantu kami memahami cara Anda
                    menggunakan platform
                  </p>
                  <p>
                    <strong>Fungsional:</strong> Mengingat preferensi dan
                    pengaturan Anda
                  </p>
                  <p>
                    <strong>Analitik:</strong> Memberikan wawasan untuk
                    peningkatan platform
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                7. Privasi Anak
              </h2>
              <div className="bg-red-50 border-l-4 border-red-500 p-6">
                <p className="text- leading-relaxed">
                  RESHARE tidak dimaksudkan untuk anak-anak di bawah 17 tahun.
                  Kami tidak secara sadar mengumpulkan informasi pribadi dari
                  anak-anak di bawah 17 tahun. Jika Anda adalah orang tua atau
                  wali dan percaya bahwa anak Anda telah memberikan informasi
                  pribadi kepada kami, silakan hubungi kami segera.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                8. Pembaruan Kebijakan
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Kami dapat memperbarui Kebijakan Privasi ini secara berkala
                untuk mencerminkan perubahan dalam praktik kami atau hukum yang
                berlaku. Kami akan memberitahu pengguna tentang perubahan
                signifikan melalui email atau notifikasi platform.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                9. Hubungi Kami
              </h2>
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 leading-relaxed mb-6">
                  Kalau masih ada yang bingung soal privacy policy ini, atau ada
                  saran buat kami, jangan sungkan untuk kontak lewat sosial
                  media ya:
                </p>

                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                  <a
                    href="mailto:hello@reshare.com"
                    className="flex items-center gap-3 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors no-underline font-semibold">
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24">
                      <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-.887.729-1.615 1.636-1.615L12 9.552l10.364-5.71A1.636 1.636 0 0 1 24 5.457z" />
                    </svg>
                    Gmail
                  </a>

                  <a
                    href="https://instagram.com/reshare.official"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 px-6 py-3 bg-pink-500 hover:bg-pink-600 text-white rounded-lg transition-colors no-underline font-semibold">
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                    Instagram
                  </a>

                  <a
                    href="https://x.com/reshare_id"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 px-6 py-3 bg-black hover:bg-gray-800 text-white rounded-lg transition-colors no-underline font-semibold">
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    Twitter
                  </a>
                </div>

                <div className="mt-6 text-center">
                  <p className="text-gray-600 text-sm">
                    Follow juga sosial media kami buat update terbaru dan tips
                    donasi! 😊
                  </p>
                  <p className="text-gray-500 text-xs mt-2">
                    Kami usahakan balas pesan dalam 24 jam. Kalau weekend
                    mungkin agak lama tapi pasti dibalas kok!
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
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;

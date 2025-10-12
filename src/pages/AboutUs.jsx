import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const AboutUs = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Tentang RESHARE
            </h1>
            <p className="text-lg text-gray-600">
              Platform Donasi Barang Bekas yang Mudah dan Efisien
            </p>
          </div>

          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-darkgreen mb-4">
                Apa itu RESHARE?
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                RESHARE adalah platform yang memungkinkan setiap individu untuk
                berperan sebagai donatur maupun penerima barang bekas dengan
                cara yang mudah dan aman. Melalui teknologi yang efisien,
                RESHARE memfasilitasi pertukaran barang secara langsung antara
                pengguna berdasarkan kebutuhan dan preferensi mereka tanpa
                melalui perantara atau komunitas khusus.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-darkgreen mb-4">
                Misi Kami
              </h2>
              <div className="bg-green-50 border-l-4 border-darkgreen p-6 mb-6">
                <p className="text-gray-700 leading-relaxed">
                  Menjadi platform terpercaya yang mempermudah proses donasi dan
                  penerimaan barang bekas dengan mengutamakan kemudahan akses,
                  keamanan, dan efisiensi penggunaan sumber daya untuk mendukung
                  gaya hidup yang peduli lingkungan.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-darkgreen mb-4">
                Nilai-Nilai Kami
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center mb-3">
                    <svg
                      className="w-8 h-8 text-darkgreen mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    <h3 className="font-semibold text-gray-900">Keamanan</h3>
                  </div>
                  <p className="text-gray-700">
                    Sistem verifikasi pengguna yang aman untuk memberikan
                    kenyamanan dalam berdonasi.
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center mb-3">
                    <svg
                      className="w-8 h-8 text-darkgreen mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <h3 className="font-semibold text-gray-900">Efisiensi</h3>
                  </div>
                  <p className="text-gray-700">
                    Proses yang cepat dan mudah tanpa prosedur berbelit-belit
                    untuk menghubungkan donatur dan penerima.
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center mb-3">
                    <svg
                      className="w-8 h-8 text-darkgreen mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15" />
                    </svg>
                    <h3 className="font-semibold text-gray-900">
                      Fleksibilitas
                    </h3>
                  </div>
                  <p className="text-gray-700">
                    Setiap pengguna dapat berperan sebagai donatur dan penerima.
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center mb-3">
                    <svg
                      className="w-8 h-8 text-darkgreen mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <path d="M3 12l3-3m0 0l3 3m-3-3v12M3 19h18" />
                      <path d="M12 3l6 4.5-6 4.5-6-4.5L12 3z" />
                    </svg>
                    <h3 className="font-semibold text-gray-900">
                      Peduli Lingkungan
                    </h3>
                  </div>
                  <p className="text-gray-700">
                    Mendukung pengurangan limbah dengan cara memanfaatkan
                    kembali barang bekas yang masih layak pakai.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-darkgreen mb-4">
                Bagaimana RESHARE Bekerja?
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                RESHARE berfungsi seperti marketplace pada umumnya namun khusus
                untuk donasi barang bekas. Kamu bisa mencari barang yang kamu
                butuhkan tanpa dipungut biaya sedikitpun. Kamu dapat dengan
                mudah mencari barang yang kamu butuhkan dan kamu juga dapat
                mengunggah barang yang ingin didonasikan. Platform kami
                menghubungkan kedua pihak secara langsung tanpa melibatkan pihak
                ketiga.
              </p>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-6">
                <h3 className="font-semibold text-gray-900 mb-3">
                  Keunggulan Platform:
                </h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Interface yang user-friendly dan mudah digunakan</li>
                  <li>Sistem pencarian dan filter yang canggih</li>
                  <li>Verifikasi pengguna untuk keamanan dan kepercayaan</li>
                  <li>Notifikasi real-time untuk update donasi</li>
                  <li>Sistem rating dan review untuk transparansi</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-darkgreen mb-4">
                Mengapa Menggunakan RESHARE?
              </h2>
              <div className="grid md:grid-cols-3 gap-6 text-center">
                <div className="bg-green-50 rounded-lg p-6">
                  <div className="flex justify-center mb-4">
                    <svg
                      className="w-12 h-12 text-darkgreen"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <line x1="12" y1="1" x2="12" y2="23" />
                      <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Hemat Biaya
                  </h3>
                  <p className="text-gray-700 text-sm">
                    Dapatkan barang berkualitas tanpa mengeluarkan biaya
                  </p>
                </div>
                <div className="bg-blue-50 rounded-lg p-6">
                  <div className="flex justify-center mb-4">
                    <svg
                      className="w-12 h-12 text-darkgreen"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <polyline points="23 4 23 10 17 10" />
                      <polyline points="1 20 1 14 7 14" />
                      <path d="M3.51 9a9 9 0 0114.85-3.36L23 10m-1 4a9 9 0 01-14.85 3.36L1 14" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Ramah Lingkungan
                  </h3>
                  <p className="text-gray-700 text-sm">
                    Kurangi limbah dengan memberikan kehidupan kedua pada barang
                  </p>
                </div>
                <div className="bg-yellow-50 rounded-lg p-6">
                  <div className="flex justify-center mb-4">
                    <svg
                      className="w-12 h-12 text-darkgreen"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round">
                      <path d="M3 12l2-2 4 4 7-7 3 3-7 7-3-3-4 4-2-2" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Saling Membantu
                  </h3>
                  <p className="text-gray-700 text-sm">
                    Bantu sesama dengan barang yang sudah tidak terpakai
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-darkgreen mb-4">
                Hubungi Kami
              </h2>
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 leading-relaxed mb-4">
                  Jika Anda memiliki pertanyaan, saran, atau memerlukan bantuan
                  dalam menggunakan platform RESHARE, jangan ragu untuk
                  menghubungi tim support kami:
                </p>
                <div className="space-y-2 text-gray-700">
                  <p>
                    <strong>Email:</strong>{" "}
                    <a
                      href="mailto:support@reshare.com"
                      className="text-darkgreen hover:underline">
                      support@reshare.com
                    </a>
                  </p>
                  <p>
                    <strong>WhatsApp:</strong>{" "}
                    <a
                      href="https://wa.me/6281234567890"
                      className="text-darkgreen hover:underline"
                      target="_blank"
                      rel="noopener noreferrer">
                      +62 812-3456-7890
                    </a>
                  </p>
                </div>
              </div>
            </section>
          </div>

          <div className="text-center mt-12">
            <Link
              to={user ? "/home" : "/"}
              className="no-underline inline-flex items-center px-8 py-3 bg-darkgreen text-white rounded-lg font-semibold hover:bg-green-800 transition-colors">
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

export default AboutUs;

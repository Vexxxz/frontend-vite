import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function AboutUs() {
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
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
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
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                Misi Kami
              </h2>
              <div className="bg-green-50 border-l-4 border-[#16610e] p-6 mb-6">
                <p className="text-gray-700 leading-relaxed">
                  Menjadi platform terpercaya yang mempermudah proses donasi dan
                  penerimaan barang bekas dengan mengutamakan kemudahan akses,
                  keamanan, dan efisiensi penggunaan sumber daya untuk mendukung
                  gaya hidup yang peduli lingkungan.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                Nilai-Nilai Kami
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center mb-3">
                    <svg
                      className="w-6 h-6 text-[#16610e] mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                    <h3 className="font-semibold text-gray-900">Keamanan</h3>
                  </div>
                  <p className="text-gray-700 text-sm">
                    Sistem verifikasi pengguna yang aman untuk memberikan
                    kenyamanan dalam berdonasi.
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center mb-3">
                    <svg
                      className="w-6 h-6 text-[#16610e] mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                    <h3 className="font-semibold text-gray-900">Efisiensi</h3>
                  </div>
                  <p className="text-gray-700 text-sm">
                    Proses yang cepat dan mudah tanpa prosedur berbelit-belit
                    untuk menghubungkan donatur dan penerima.
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center mb-3">
                    <svg
                      className="w-6 h-6 text-[#16610e] mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15"
                      />
                    </svg>
                    <h3 className="font-semibold text-gray-900">
                      Fleksibilitas
                    </h3>
                  </div>
                  <p className="text-gray-700 text-sm">
                    Setiap pengguna dapat berperan sebagai donatur dan penerima.
                  </p>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <div className="flex items-center mb-3">
                    <svg
                      className="w-6 h-6 text-[#16610e] mr-3"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      strokeWidth="2">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 15.5c0-2.17-1.33-4.04-3.23-4.78C18.66 9.69 19 8.37 19 7a5 5 0 00-10 0c0 1.37.34 2.69.87 3.72C7.94 11.46 6 13.33 6 15.5M12 18v2m0 0l-2-2m2 2l2-2"
                      />
                    </svg>
                    <h3 className="font-semibold text-gray-900">
                      Peduli Lingkungan
                    </h3>
                  </div>
                  <p className="text-gray-700 text-sm">
                    Mendukung pengurangan limbah dengan cara memanfaatkan
                    kembali barang bekas.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                Bagaimana RESHARE Bekerja?
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                RESHARE berfungsi seperti marketplace pada umumnya namun khusus
                untuk donasi barang bekas. Kamu bisa mencari barang yang kamu
                butuhkan tanpa dipungut biaya sedikitpun. Platform kami
                menghubungkan kedua pihak secara langsung tanpa melibatkan pihak
                ketiga.
              </p>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-6">
                <h3 className="font-semibold text-gray-900 mb-3">
                  Keunggulan Platform:
                </h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Interface yang user-friendly</li>
                  <li>Sistem pencarian dan filter yang canggih</li>
                  <li>Verifikasi pengguna untuk kepercayaan</li>
                  <li>Notifikasi real-time</li>
                  <li>Sistem rating dan review</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                Hubungi Kami
              </h2>
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 leading-relaxed mb-4">
                  Jika Anda memiliki pertanyaan, saran, atau memerlukan bantuan,
                  jangan ragu untuk menghubungi kami:
                </p>

                <div className="space-y-2 text-gray-700">
                  <p>
                    <strong>Email:</strong>{" "}
                    <a
                      href="mailto:support@reshare.com"
                      className="text-[#16610e] hover:underline">
                      support@reshare.com
                    </a>
                  </p>
                  <p>
                    <strong>WhatsApp:</strong>{" "}
                    <a
                      href="https://wa.me/6281234567890"
                      className="text-[#16610e] hover:underline"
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
              className="inline-flex items-center px-8 py-3 bg-[#16610e] text-white rounded-lg font-semibold 
              hover:bg-[#124d0b] hover:shadow-lg hover:scale-105 active:scale-95 
              transition-all duration-200 cursor-pointer">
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
}

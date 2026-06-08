import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function TermsAndConditions() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Ketentuan Penggunaan
            </h1>
            <p className="text-lg text-gray-600">
              Terakhir diperbarui: Januari 2026
            </p>
          </div>

          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                1. Persetujuan Pengguna
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Dengan menggunakan layanan RESHARE, kamu dianggap sudah mengerti
                dan setuju dengan ketentuan yang kita buat di sini. Kalau dirasa
                ada poin yang nggak sesuai dengan keinginan kamu, kami mohon
                pengertiannya untuk tidak melanjutkan penggunaan layanan kami.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                2. Tentang RESHARE
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                RESHARE adalah wadah untuk kamu yang mau berbagi barang. Kami
                berfungsi sebagai jembatan yang mempertemukan para donatur
                dengan penerima yang membutuhkan. Fokus utama kami adalah
                membantu barang-barang layak pakai berpindah tangan dan
                bermanfaat kembali, bukan cuma jadi sampah.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                3. Tanggung Jawab Bersama
              </h2>

              <div className="bg-green-50 border-l-4 border-[#16610e] p-6 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">
                  Untuk Donatur:
                </h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>
                    Pastikan barang yang ingin didonasikan masih layak pakai.
                  </li>
                  <li>
                    Kasih deskripsi dan foto barang yang jujur/apa adanya.
                  </li>
                  <li>
                    Usahakan buat fast respon kalau ada yang tanya-tanya barang
                    kamu.
                  </li>
                  <li>Selesaikan proses serah terima donasi dengan lancar.</li>
                </ul>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-6 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">
                  Untuk Penerima:
                </h3>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>
                    Mohon minta barang hanya kalau benar-benar dibutuhkan.
                  </li>
                  <li>
                    Hargai barang donasi yang diberikan dengan cara merawatnya
                    dengan baik.
                  </li>
                  <li>
                    Tolong koordinasikan pengambilan barang dengan tanggung
                    jawab.
                  </li>
                  <li>
                    Berikan apresiasi atau penilaian yang jujur kepada donatur.
                  </li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                4. Verifikasi Akun
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Supaya komunitas kita tetap aman, kami perlu memastikan siapa
                saja yang bergabung. Jadi, semua pengguna wajib melakukan
                verifikasi akun dulu, seperti:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-6">
                <li>Konfirmasi alamat email.</li>
                <li>Lampirkan data identitas diri.</li>
                <li>Verifikasi nomor telepon yang aktif.</li>
                <li>Pasang foto profil yang jelas.</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                5. Barang yang Dilarang
              </h2>
              <div className="bg-red-50 border-l-4 border-red-500 p-6">
                <p className="text-gray-700 leading-relaxed mb-4">
                  Demi kenyamanan dan keselamatan, barang-barang ini tidak boleh
                  dibagikan di RESHARE:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Barang atau zat yang melanggar hukum.</li>
                  <li>Senjata atau bahan berbahaya.</li>
                  <li>
                    Makanan atau obat-obatan yang sudah lewat masa berlakunya.
                  </li>
                  <li>Barang elektronik yang rusak dan berisiko.</li>
                  <li>
                    Barang yang sudah pernah ditarik dari pasar karena bahaya.
                  </li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                6. Batasan Layanan
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Sebagai pengingat, RESHARE adalah platform pendukung. Kami tidak
                terlibat secara langsung dalam hal-hal berikut:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-6">
                <li>Tidak mengambil hak kepemilikan barang.</li>
                <li>Tidak bisa menjamin kualitas barang secara fisik.</li>
                <li>Tidak ikut campur dalam urusan transportasi barang.</li>
                <li>
                  Tidak menjadi pihak ketiga dalam perselisihan antar pengguna.
                </li>
                <li>
                  Tidak menyediakan asuransi atas barang yang didonasikan.
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                7. Privasi dan Data Pribadi
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Privasi kamu sangat kami jaga. Kamu bisa melihat Kebijakan
                Privasi kami untuk tahu lebih lanjut bagaimana kami menyimpan
                dan mengelola data kamu.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                8. Perubahan Ketentuan
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Ketentuan ini bisa kami perbarui sewaktu-waktu. Kalau ada
                perubahan penting, akan kami beri tahu lewat email atau
                notifikasi. Kalau kamu tetap memakai RESHARE setelah ada update,
                berarti kamu setuju dengan aturan yang terbaru.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                9. Butuh Bantuan?
              </h2>
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 leading-relaxed mb-4">
                  Kalau ada yang mau ditanyakan terkait ketentuan ini, silakan
                  hubungi tim kami di:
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
              className="inline-flex items-center px-8 py-3 bg-[#16610e] text-white rounded-lg font-semibold hover:bg-[#124d0b] hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer no-underline">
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

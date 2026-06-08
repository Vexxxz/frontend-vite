import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function PrivacyPolicy() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-8">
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
                1. Data apa saja yang kita simpan?
              </h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                Di RESHARE, keamanan data kamu itu prioritas kami. Kebijakan ini
                dibuat supaya kamu tahu gimana cara kami mengumpulkan, memakai,
                dan menjaga informasi pribadi kamu selama kamu pakai layanan
                kami.
              </p>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-blue-50 border-l-4 border-blue-500 p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Data Pribadi:
                  </h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-2">
                    <li>Nama dan kontak yang bisa dihubungi</li>
                    <li>Alamat email</li>
                    <li>Nomor telepon</li>
                    <li>Foto profil kamu</li>
                    <li>Dokumen buat verifikasi identitas</li>
                  </ul>
                </div>

                <div className="bg-green-50 border-l-4 border-[#16610e] p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Data Aktivitas:
                  </h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-2">
                    <li>Jenis perangkat dan browser yang dipakai</li>
                    <li>Lokasi (secara umum) dan alamat IP</li>
                    <li>Apa saja yang kamu lakuin di platform</li>
                    <li>Barang apa saja yang pernah kamu cari</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                2. Buat apa sih data itu dipakai?
              </h2>
              <div className="space-y-6">
                <div className="bg-orange-50 border-l-4 border-orange-400 p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Operasional:
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    Kami pakai data kamu buat lancarin proses donasi, nyari
                    kecocokan antara donatur dan penerima yang lokasinya pas,
                    verifikasi akun, dan pasti buat jaga keamanan platform kita
                    bareng-bareng.
                  </p>
                </div>

                <div className="bg-purple-50 border-l-4 border-purple-500 p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Komunikasi:
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    Kami bakal kirim notifikasi penting, info status donasi,
                    peringatan sistem, atau pengumuman kalau ada update fitur
                    baru yang berguna buat kamu.
                  </p>
                </div>

                <div className="bg-gray-50 border-l-4 border-gray-500 p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Biar makin oke:
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    Data kamu juga kami analisis (tentu anonim ya) biar kami
                    bisa bikin RESHARE lebih nyaman dipakai, fiturnya makin
                    canggih, dan pencocokan donasi jadi makin akurat.
                  </p>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                3. Berbagi informasi
              </h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                Tenang, kami nggak akan jual atau sebarin data pribadi kamu ke
                pihak luar buat komersial. Data cuma kami buka dalam kondisi
                yang benar-benar perlu, seperti:
              </p>

              <ul className="list-disc list-outside ml-8 space-y-4">
                <li className="text-gray-700 leading-relaxed">
                  <strong>Sesama Pengguna:</strong> Data profil dasar (nama,
                  lokasi umum, rating) harus kelihatan biar transaksi donasi
                  jalan.
                </li>
                <li className="text-gray-700 leading-relaxed">
                  <strong>Aturan Hukum:</strong> Kalau memang harus banget
                  sesuai aturan hukum atau diminta sama pihak berwenang.
                </li>
                <li className="text-gray-700 leading-relaxed">
                  <strong>Keamanan:</strong> Kalau ada ancaman atau hal yang
                  membahayakan platform dan komunitas kita.
                </li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                4. Keamanan Data
              </h2>
              <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">
                      Sisi Teknis:
                    </h3>
                    <ul className="list-disc list-inside text-gray-700 space-y-2">
                      <li>Enkripsi SSL biar data aman di jalan</li>
                      <li>Server yang terproteksi</li>
                      <li>Rutin dicek keamanannya</li>
                      <li>Sistem akses yang dibatasi</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">
                      Sisi Operasional:
                    </h3>
                    <ul className="list-disc list-inside text-gray-700 space-y-2">
                      <li>Tim kami diseleksi ketat</li>
                      <li>Data selalu terpantau</li>
                      <li>Sistem backup buat antisipasi</li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                5. Hak kamu sebagai pengguna
              </h2>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3">
                  Kamu berhak untuk:
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <ul className="list-disc list-inside text-gray-700 space-y-2">
                    <li>Lihat data pribadi kamu</li>
                    <li>Benerin info yang salah</li>
                    <li>Minta hapus data/akun</li>
                    <li>Ambil salinan data kamu</li>
                  </ul>
                  <ul className="list-disc list-inside text-gray-700 space-y-2">
                    <li>Berhenti terima notifikasi</li>
                    <li>Batasi cara kami proses data</li>
                    <li>Tolak keputusan otomatis</li>
                    <li>Komplain kalau merasa ada yang salah</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                6. Tentang Cookie
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Kami pakai cookie biar pengalaman kamu makin enak, seperti
                mengingat setelan kamu. Kamu bisa kok atur sendiri pilihan
                cookie ini di browser masing-masing.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                7. Privasi Anak
              </h2>
              <div className="bg-red-50 border-l-4 border-red-500 p-6">
                <p className="text-gray-700 leading-relaxed">
                  RESHARE bukan buat anak di bawah 17 tahun. Jadi, kami sengaja
                  nggak ngambil data dari anak di bawah umur. Kalau kamu orang
                  tua dan merasa ada data anak yang masuk, kabari kami ya, bakal
                  kami hapus.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                8. Perubahan Kebijakan
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Kalau ada update kebijakan, nanti kami kabari lewat
                email/notifikasi. Kalau kamu tetap pakai aplikasi ini, artinya
                kamu udah setuju sama update-an terbarunya.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-[#16610e] mb-4">
                9. Butuh Bantuan?
              </h2>
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-700 leading-relaxed mb-6">
                  Ada yang mau ditanyain soal kebijakan privasi ini? Atau ada
                  saran? Langsung sapa kami di sini:
                </p>

                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                  <a
                    href="mailto:hello@reshare.com"
                    className="flex items-center gap-3 px-6 py-3 bg-red-500 text-white rounded-lg transition-all duration-200 hover:bg-red-600 hover:scale-105 active:scale-95 no-underline font-semibold cursor-pointer">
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
                    className="flex items-center gap-3 px-6 py-3 bg-pink-500 text-white rounded-lg transition-all duration-200 hover:bg-pink-600 hover:scale-105 active:scale-95 no-underline font-semibold cursor-pointer">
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
                    className="flex items-center gap-3 px-6 py-3 bg-black text-white rounded-lg transition-all duration-200 hover:bg-gray-800 hover:scale-105 active:scale-95 no-underline font-semibold cursor-pointer">
                    <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    Twitter
                  </a>
                </div>
              </div>
            </section>
          </div>

          <div className="text-center mt-12">
            <Link
              to={user ? "/home" : "/"}
              className="inline-flex items-center px-8 py-3 bg-[#16610e] text-white rounded-lg font-semibold 
              hover:bg-[#124d0b] hover:shadow-lg hover:scale-105 active:scale-95 
              transition-all duration-200 cursor-pointer no-underline">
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

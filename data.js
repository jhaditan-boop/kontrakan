/*
  ============================================================
  DATA PILIHAN KONTRAKAN / RUMAH
  ============================================================
  CARA MENAMBAH DATA BARU (UNTUK PEMULA):
  1. Taruh foto di dalam folder "assets"
     Contoh nama file: rumah-4-depan.jpg, rumah-4-dalam.jpg
     (Kalau ada video lokal, taruh juga di folder "assets", contoh: rumah-4.mp4)
  2. Salin (copy) SATU blok data di bawah ini, mulai dari tanda { sampai },
  3. Tempel (paste) tepat sebelum tanda ]; di paling bawah file ini.
  4. Pastikan ada tanda koma (,) di antara satu blok dan blok berikutnya.
  5. Ganti isi datanya (nomor, jenis, judul, daerah, harga, foto, dll).
  6. Simpan file ini (tekan Ctrl + S), lalu muat ulang (refresh) halaman di browser.

  ATURAN SINGKAT PENGISIAN:
  - nomor        : angka urut (contoh: 1, 2, 3, 4). Jangan ada nomor yang kembar.
  - jenis        : tulis "kontrakan" atau "rumah" (huruf kecil semua).
  - harga        : ANGKA SAJA tanpa "Rp" dan tanpa titik (contoh: 16500000).
  - periodeHarga : tulis "tahun", "bulan", atau "jual" (untuk properti dijual).
  - kamarTidur   : angka saja (contoh: 2).
  - kamarMandi   : angka saja (contoh: 1).
  - fasilitas    : daftar singkat di dalam tanda petik, dipisahkan koma.
  - status       : pilih salah satu: "Favorit", "Sudah dihubungi", "Sudah survei", atau "" (kosong).
  - whatsapp     : angka saja dengan awalan 62 (ganti angka 0 depan dengan 62).
                   Contoh: 0812-3456-7890 ditulis "6281234567890".
  - mapsUrl      : link lokasi dari Google Maps.
  - foto         : daftar nama file di folder "assets/". Foto pertama jadi foto utama.
  - video        : opsional. Kosongkan "" jika tidak ada video.
                   Bisa diisi satu file/link atau array jika ada beberapa video.
                   Contoh: ["assets/rumah-1.mp4", "assets/rumah-1-lainnya.mp4"].
  ============================================================
*/

const DATA_RUMAH = [
  {
    nomor: 1,
    jenis: "Rumah",
    judul: "Kontrakan Bersih Dekat Araya",
    daerah: "tirtomoyo, Malang",
    harga: 325000000,
    periodeHarga: "tahun",
    jarak: "2 km ke BINUS Malang (sekitar 7 menit naik motor)",
    kamarTidur: 2,
    kamarMandi: 1,
    fasilitas: [
      "Ruang tamu ",
      "Dapur",
      "Teras depan berpagar",
      "Lebih lengkap liat video"
    ],
    
    whatsapp: "-", // Ganti dengan nomor WhatsApp pemilik asli
    mapsUrl: "Tirtomoyo, Kec. Pakis, Kabupaten Malang, Jawa Timur, Indonesia", // Ganti dengan link Google Maps asli
    foto: [
      "",
      ""
    ],
    video: ["assets/rumah_1.mp4", "assets/rumah1_1.mp4"]
  },
  {
    nomor: 2,
    jenis: "rumah",
    judul: "Rumah + Toko Tengah Kota",
    daerah: "Belakang SMPN 20, Kota Malang",
    harga: 650000000,
    periodeHarga: "jual",
    jarak: "7 menit ke Balai Kota · 5 menit ke Stasiun KAI · Jalan kaki ke BPJS & SMPN 20",
    kamarTidur: 2,
    kamarMandi: 1,
    fasilitas: [
      "Toko pracangan (cocok untuk usaha)",
      "Luas tanah 99 m² · Luas bangunan 80 m²",
      "Carport",
      "Lantai 2 khusus jemuran",
      "SHM on hand",
      "Akses mobil simpangan"
    ],
    plus: "Lokasi tengah kota strategis, jalan kaki ke SMPN 20 & kantor BPJS, dekat Balai Kota dan Stasiun KAI. Akses mobil simpangan dan SHM on hand.",
    minus: "Status properti dijual (Rp 650 juta, masih nego pemilik), bukan sewa tahunan.",
    status: "",
    whatsapp: "", // Ganti dengan nomor WhatsApp pemilik asli
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=SMP+Negeri+20+Kota+Malang", // Ganti dengan titik Maps persis rumah
    foto: [
      "assets/rumah2.jpeg",
      "assets/rumah2_1.jpeg",
      "assets/rumah2_2.jpeg",
      "assets/rumah2_3.jpeg",
      "assets/rumah2_4.jpeg",
      "assets/rumah2_5.jpeg",
      "assets/rumah2_6.jpeg",
    ],
    video: ""
  },
  {
    nomor: 3,
    jenis: "kontrakan",
    judul: "Kontrakan",
    daerah: "Blimbing, Malang",
    harga: 13000000,
    periodeHarga: "tahun",
    jarak: "Kurang lebih 15 menit, 7km",
    kamarTidur: 2,
    kamarMandi: 1,
    fasilitas: [
      "kamar tidur 2",
    ],
    plus: "",
    minus: "",
    status: "Favorit",
    whatsapp: "6281200000003", // Ganti dengan nomor WhatsApp pemilik asli
    mapsUrl: "Jl. Ciliwung, Purwantoro, Kec. Blimbing, Kota Malang, Jawa Timur, Indonesia", // Ganti dengan link Google Maps asli
    foto: [
      "assets/kontrak3.jfif"
    ],
    video: "assets/kontrak3_1.mp4"
  },
  {
    nomor: 4,
    jenis: "kontrakan",
    judul: "Kontrakan",
    daerah: "Jl. Bantaran VD Tulusrejo Malang",
    harga: 1000000,
    periodeHarga: "bulan bisa tahun",
    jarak: "Kurang lebih 20 menit, 7,8 km",
    kamarTidur: 2,
    kamarMandi: 1,
    fasilitas: [
      "kamar tidur 2",
      "Kamar mandi",
      "Dapur",
      "Listrik, Air & Wifi (s&k)",
    ],
    plus: "dekat dengan kampus ub, poltek, pasar blimbing dan suhat. (bebas sopan, mahasiswa, pasutri)",
    minus: "",
    status: "Favorit",
    whatsapp: "6281200000003", // Ganti dengan nomor WhatsApp pemilik asli
    mapsUrl: "Jl. Bantaran VD Tulusrejo Malang", // Ganti dengan link Google Maps asli
    foto: [
      ""
    ],
    video: "assets/kontrakan4.mp4"
  }
];

[CARA_PAKAI.md](https://github.com/user-attachments/files/35979883/CARA_PAKAI.md)
# Analisa Formasi SSCASN 2026

## Isi folder

| File | Fungsi |
|---|---|
| `1_export_formasi_sscasn.js` | Script yang dijalankan di Console browser pada halaman Daftar Formasi SSCASN. Mengunduh semua formasi (3 seleksi) jadi satu file JSON. |
| `2_dashboard_formasi.html` | Dashboard analisa: buka di browser, muat file JSON-nya. Berjalan offline, data tidak dikirim ke mana pun. |
| `data/formasi_sscasn_2026-12-07.json` | Data yang sudah diambil pada 7 Des 2026: 30.695 formasi, 151.465 kuota. |

## Cara memperbarui data

1. Buka https://sscasn.bkn.go.id/daftar-formasi, lalu tunggu sampai muncul "Total … formasi".
2. Buka Console dengan F12, atau Cmd+Option+J di Mac.
3. Tempel seluruh isi `1_export_formasi_sscasn.js`, lalu tekan Enter. Kalau Chrome menolak tempel, ketik dulu `allow pasting`.
4. File `formasi_sscasn_<tanggal>.json` akan terunduh. Muat file itu di dashboard.

> API SSCASN menolak akses dari script/bot di luar browser ("bot access not allowed"). Karena itu script ini dijalankan di browser kamu sendiri. Ia memanggil endpoint yang sama dengan yang dipakai halaman Daftar Formasi, sekali per seleksi, dengan jeda antar-request.

## Cara pakai dashboard

1. Di **Pendidikan / jurusan**, ketik nama jurusanmu lalu pilih yang **persis** sama dengan ijazah. Tambahkan juga variasi penulisannya, misalnya `S-1 TEKNIK INFORMATIKA` dan `S-1 INFORMATIKA`. Pencocokannya memakai aturan yang sama dengan situs SSCASN.
2. Isi usia, lalu centang formasi khusus (Papua, Disabilitas, Lulusan Terbaik) hanya jika kamu memenuhi syaratnya.
3. Persempit daftar dengan filter atau dengan mengklik bar grafik (pulau, instansi, jabatan).
4. Urutkan tabel menurut **Skor**, Kuota, atau Jurusan diterima. Klik sebuah baris untuk melihat detail, rincian skor, uraian tugas, dan dokumen persyaratan.
5. Tandai kandidat dengan ★ (shortlist), lalu **Unduh CSV** untuk dibandingkan di Excel atau Sheets.

### Tentang skor peluang

Halaman formasi **tidak memuat jumlah pelamar**, jadi skor (0–100) hanyalah *perkiraan relatif* dari 5 faktor dengan bobot yang bisa diatur:

- **Kuota besar**: makin banyak kebutuhan, makin besar peluangnya.
- **Jurusan spesifik**: makin sedikit jurusan yang diterima, makin sedikit pesaingnya. Formasi "SEMUA JURUSAN" dan "SLTA SEDERAJAT" mendapat nilai 0.
- **Wilayah sepi peminat**: Jawa/DKI dianggap paling ramai, sedangkan Maluku dan Papua paling sepi. Provinsi dideteksi dari teks lokasi. Formasi kantor pusat biasanya "Tidak terdeteksi".
- **Instansi kurang populer**: Kemenkeu, Kemlu, BPK, BPKP, Kejaksaan, MA, BIN, dan BSSN dianggap sangat diminati.
- **Formasi khusus**: pesaingnya lebih sedikit, tapi hanya untuk yang memenuhi syarat.

Skor ini **bukan** probabilitas lulus. Nilai SKD/SKB tetap penentu utama. Kamu hanya bisa memilih **satu** formasi, jadi cek syarat lengkapnya di SSCASN sebelum mendaftar.

## Temuan umum (data 7 Des 2026)

- **3 seleksi**: CASN Nasional 2026 (28.683 formasi / 142.954 kuota), Sekolah Rakyat (1.754 / 8.180), dan Guru Agama Sekolah Rakyat (258 / 331). Formasi Sekolah Rakyat tidak mencantumkan jurusan di data ini.
- **65% formasi Nasional hanya berkuota 1**. Satu orang yang lebih baik dari kamu di formasi itu sudah cukup untuk menggeser kamu, jadi formasi berkuota besar jauh lebih "pemaaf".
- **Kementerian Kehutanan mendominasi** dengan ±70 ribu kuota (49% dari kuota Nasional). Sebagian besar adalah Polisi Kehutanan, berlokasi lintas provinsi per wilayah (Sumatera, Kalimantan, Sulawesi, Maluku-Papua, Jawa-Bali-NT). Setelah itu ada Kemenkes (12,6 rb), Imigrasi & Pemasyarakatan (10,6 rb), Kemendiktisaintek (10,5 rb), dan BPS (7,3 rb).
- **Jurusan dengan kuota terbuka terbesar**: SLTA Sederajat dan SMK Kehutanan, lalu S-1 Hukum/Ilmu Hukum, Ilmu Komunikasi, Pertanian, Sosiologi, dan rumpun Biologi/Perikanan/Kelautan/Kehutanan. Ini karena formasi Polhut menerima puluhan jurusan sekaligus. Kuotanya besar, tetapi pesaingnya juga dari banyak jurusan.
- **Profesi Dokter (±4.700) dan Dokter Gigi (±4.300)** punya kuota besar yang hampir eksklusif, karena formasinya tidak berbagi dengan jurusan lain. Kebanyakan di Puskesmas daerah dan wajib STR.
- Sekitar 37 ribu kuota berlokasi "tidak terdeteksi". Kebanyakan formasi tingkat nasional atau kantor pusat, misalnya UPT Imigrasi 1–3, Wali Asuh/Asrama Kemensos, dan unit Mahkamah Agung. Penempatannya ditentukan instansi.

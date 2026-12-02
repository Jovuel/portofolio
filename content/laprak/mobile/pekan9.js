window.laprakMobileData = window.laprakMobileData || {};
window.laprakMobileData[10] = {
    "pekan": 10,
    "pekannum": 9,
    "tanggal": "2 Desember 2026",
    "title": "Local Storage dan Database pada ResepKu",
    "subject": "Praktikum Aplikasi Mobile",
    "badge": "SharedPreferences & SQLite",
    "icon": "bi-database-fill-check",
    "description": "Menyimpan pengaturan aplikasi (mode gelap dan tampilan grid) secara persisten menggunakan SharedPreferencesAsync, membangun database SQLite dengan sqflite untuk menyimpan resep favorit beserta catatan pribadi, melakukan migrasi skema tabel tanpa menghapus data lama, serta menguji logika penyimpanan secara lokal menggunakan InMemorySharedPreferencesAsync dan sqflite_common_ffi.",
    "github": "https://github.com/Jovuel/2411532014_KelasA_AppMob_ResepKu/tree/pekan9",
    "pendahuluan": "Sampai Modul 8, aplikasi ResepKu sudah terhubung ke REST API DummyJSON sehingga data resep bisa dimuat secara dinamis. Namun, ada satu masalah yang cukup terasa saat aplikasi dipakai sehari-hari: pilihan tampilan grid, mode gelap, serta daftar resep favorit selalu hilang dan kembali ke pengaturan awal setiap kali aplikasi ditutup. Pada praktikum modul ke-9 ini, kita menyelesaikan masalah tersebut dengan menerapkan penyimpanan lokal di perangkat. Pengaturan aplikasi yang ukurannya kecil seperti mode gelap dan tampilan grid disimpan menggunakan SharedPreferencesAsync dalam bentuk pasangan key-value, sementara daftar resep favorit yang struktur datanya lebih kompleks disimpan ke dalam database relasional SQLite menggunakan plugin sqflite. Selain itu, kita juga mempraktikkan cara menambah fitur baru berupa catatan pribadi pada resep favorit melalui mekanisme migrasi versi database (dari versi 1 ke versi 2) agar data lama milik pengguna tidak ikut terhapus. Seluruh lapisan penyimpanan ini juga diuji secara terisolasi lewat unit test dan widget test tanpa harus bergantung pada emulator.",
    "tujuan": [
        "Menyimpan dan membaca pengaturan aplikasi (mode gelap dan tampilan grid) dengan SharedPreferencesAsync.",
        "Membuat tabel SQLite dan menerapkan operasi Create, Read, dan Delete untuk resep favorit.",
        "Menambah operasi Update (catatan pribadi) beserta migrasi tabel dari versi 1 ke versi 2 tanpa menghapus data.",
        "Menguji kode penyimpanan tanpa emulator dengan SharedPreferences di memori dan sqflite_common_ffi."
    ],
    "langkahLangkah": [
        {
            "nomor": 1,
            "deskripsi": "<strong>[Bagian A.1 - Memasang shared_preferences]</strong> Menambahkan plugin <code>shared_preferences</code> ke proyek menggunakan perintah <code>flutter pub add shared_preferences</code>. Karena ini adalah plugin yang memanggil kode native Android, proses hot reload atau hot restart saja tidak cukup (akan memunculkan MissingPluginException), sehingga aplikasi harus dihentikan penuh lalu dijalankan ulang.",
            "gambar": []
        },
        {
            "nomor": 2,
            "deskripsi": "<strong>[Bagian A.2 - Membuat SettingsProvider]</strong> Membuat berkas baru <code>lib/providers/settings_provider.dart</code>. Class <code>SettingsProvider</code> menyimpan nilai <code>_isGrid</code> dan <code>_isDark</code> sebagai cache di memori agar widget bisa membacanya langsung di dalam <code>build()</code> tanpa menunggu proses async. Method <code>load()</code> membaca nilai tersimpan saat aplikasi dibuka, sedangkan <code>setGrid()</code> dan <code>setDark()</code> langsung memanggil <code>notifyListeners()</code> terlebih dahulu sebelum menuliskan nilai ke <code>SharedPreferencesAsync</code>.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-a2-settings-provider.png",
                    "caption": "Kode SettingsProvider pada lib/providers/settings_provider.dart"
                }
            ]
        },
        {
            "nomor": 3,
            "deskripsi": "<strong>[Bagian A.3 - Memuat Pengaturan di main.dart]</strong> Mengubah fungsi <code>main()</code> menjadi <code>async</code> dan memanggil <code>WidgetsFlutterBinding.ensureInitialized()</code> sebelum membaca <code>settings.load()</code>. Dengan cara ini, saat <code>runApp()</code> pertama kali dijalankan, tema gelap atau terang sudah siap sehingga layar tidak sempat berkedip terang terlebih dahulu. File lama <code>theme_provider.dart</code> dihapus karena fungsinya sudah digantikan oleh <code>SettingsProvider</code>.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-a3-main.png",
                    "caption": "Inisialisasi SettingsProvider dan FavoriteDatabase di lib/main.dart"
                }
            ]
        },
        {
            "nomor": 4,
            "deskripsi": "<strong>[Bagian A.4 & A.5 - Integrasi HomePage dan SettingsPage]</strong> Pada <code>home_page.dart</code>, field lokal <code>_isGrid</code> dihapus dan diganti dengan membaca langsung dari <code>context.watch&lt;SettingsProvider&gt;().isGrid</code>. Judul AppBar dibungkus widget <code>Flexible</code> agar tidak mengalami overflow pada layar 360 dp yang kini menampung empat tombol aksi. Pada <code>settings_page.dart</code>, dua <code>SwitchListTile</code> (Mode gelap dan Tampilan grid) dihubungkan langsung ke method <code>setDark</code> dan <code>setGrid</code>.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-a4-home-grid.png",
                    "caption": "Pengaturan Grid via SettingsProvider dan Flexible Title di HomePage"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/code-a5-settings-page.png",
                    "caption": "Halaman Pengaturan pada lib/pages/settings_page.dart"
                }
            ]
        },
        {
            "nomor": 5,
            "deskripsi": "<strong>[CHECKPOINT 1 - Bobot 15%]</strong> Menghentikan aplikasi, menjalankannya ulang, lalu mengaktifkan Mode gelap dan Tampilan grid pada halaman Pengaturan. Setelah aplikasi ditutup paksa dari Recent apps dan dibuka kembali, mode gelap dan tampilan grid dua kolom langsung aktif tanpa kembali ke pengaturan awal. Footer identitas mahasiswa terlihat pada setiap layar.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/checkpoint-1a.png",
                    "caption": "Checkpoint 1: Halaman Pengaturan dengan Mode Gelap dan Tampilan Grid Aktif"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/checkpoint-1b.png",
                    "caption": "Checkpoint 1: Halaman Home dalam Mode Gelap dan Grid Setelah Aplikasi Dibuka Ulang"
                }
            ]
        },
        {
            "nomor": 6,
            "deskripsi": "<strong>[Bagian B.1, B.2, & B.3 - SQLite, Recipe.toJson, dan Model Favorite]</strong> Memasang plugin <code>sqflite</code> dan <code>path</code> melalui <code>flutter pub add sqflite path</code>. Kemudian menambahkan method <code>toJson()</code> pada <code>lib/models/recipe.dart</code> agar objek resep utuh dapat diserialisasi ke teks JSON. Selanjutnya dibuat file <code>lib/models/favorite.dart</code> yang membungkus <code>Recipe</code> dan waktu simpan <code>savedAt</code> (disimpan dalam bentuk integer <code>millisecondsSinceEpoch</code> karena SQLite tidak memiliki tipe data tanggal bawaan).",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-b2-recipe-tojson.png",
                    "caption": "Method toJson() pada lib/models/recipe.dart"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/code-b3-favorite-model.png",
                    "caption": "Model Favorite dengan toMap dan fromMap pada lib/models/favorite.dart"
                }
            ]
        },
        {
            "nomor": 7,
            "deskripsi": "<strong>[Bagian B.4 - FavoriteStore dan FavoriteDatabase]</strong> Membuat kontrak antarmuka <code>FavoriteStore</code> beserta implementasinya <code>FavoriteDatabase</code> di <code>lib/data/favorite_database.dart</code>. Pada versi 1, tabel <code>favorites</code> memiliki kolom <code>id</code> (PRIMARY KEY), <code>name</code>, <code>data</code> (berisi JSON resep lengkap), dan <code>saved_at</code>. Operasi query memakai parameter <code>whereArgs</code> untuk menghindari celah SQL injection dan tanda kutip.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-b4-favorite-db.png",
                    "caption": "Kontrak FavoriteStore dan Implementasi SQLite di FavoriteDatabase"
                }
            ]
        },
        {
            "nomor": 8,
            "deskripsi": "<strong>[Bagian B.5 & B.6 - FavoriteProvider dan Memuat Data di main.dart]</strong> Mengubah <code>FavoriteProvider</code> agar menerima dependensi <code>FavoriteStore</code> melalui konstruktornya. Method <code>load()</code> mengambil seluruh favorit dari database saat aplikasi dibuka, sedangkan <code>toggle()</code> memperbarui list di memori terlebih dahulu lalu menyinkronkannya ke database. Di <code>main.dart</code>, pemuatan awal dijalankan paralel menggunakan <code>Future.wait([settings.load(), favorites.load()])</code>.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-b5-favorite-provider.png",
                    "caption": "FavoriteProvider yang Terhubung ke Kontrak FavoriteStore"
                }
            ]
        },
        {
            "nomor": 9,
            "deskripsi": "<strong>[CHECKPOINT 2 - Bobot 15%]</strong> Menguji persistensi favorit pada SQLite versi 1. Tiga resep ditandai sebagai favorit (badge menjadi 3), lalu aplikasi ditutup penuh dari Recent apps dan dibuka kembali. Saat dibuka, ketiga resep tetap bertanda hati merah dan badge tetap 3. Setelah satu resep dihapus dari halaman Favorit lalu aplikasi dibuka ulang, data yang tersisa tepat dua favorit.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/checkpoint-2a.png",
                    "caption": "Checkpoint 2: Beranda Setelah Aplikasi Dibuka Ulang (Ikon Hati dan Badge Bertahan)"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/checkpoint-2b.png",
                    "caption": "Checkpoint 2: Halaman Favorit Menampilkan Resep yang Tersimpan di SQLite"
                }
            ]
        },
        {
            "nomor": 10,
            "deskripsi": "<strong>[Bagian C.1, C.2, C.3, & C.4 - Catatan Pribadi dan Migrasi ke Versi 2]</strong> Menambahkan field <code>note</code> dan method <code>copyWith</code> pada model <code>Favorite</code>. Pada <code>FavoriteDatabase</code>, nilai <code>_version</code> dinaikkan dari 1 menjadi 2, lalu ditambahkan callback <code>_onUpgrade</code> yang menjalankan perintah SQL <code>ALTER TABLE favorites ADD COLUMN note TEXT NOT NULL DEFAULT ''</code> saat <code>oldVersion &lt; 2</code>. Di <code>FavoritePage</code>, ditambahkan tombol edit catatan yang membuka <code>_NoteDialog</code> serta tetap mempertahankan tampilan <code>ListView.separated</code> dan <code>Dismissible</code> dari Modul 7.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-c4-favorite-page.png",
                    "caption": "Dialog Catatan Pribadi (_NoteDialog) dan Aksi Update di FavoritePage"
                }
            ]
        },
        {
            "nomor": 11,
            "deskripsi": "<strong>[CHECKPOINT 3 - Bobot 15%]</strong> Melakukan migrasi dari versi 1 ke versi 2 tanpa meng-uninstall aplikasi. Saat dibuka ulang, dua favorit lama dari Bagian B tetap utuh dengan keterangan 'Belum ada catatan'. Kemudian catatan pribadi 'Kurangi garam' ditambahkan melalui dialog dan disimpan. Setelah aplikasi ditutup penuh dan dibuka kembali, catatan pribadi tersebut tetap tampil dengan baik.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/checkpoint-3a.jpg",
                    "caption": "Checkpoint 3: Halaman Favorit Setelah Migrasi (Data Lama Tetap Ada)"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/checkpoint-3b.jpg",
                    "caption": "Checkpoint 3: Dialog Input Catatan Pribadi pada Resep Favorit"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/checkpoint-3c.jpg",
                    "caption": "Checkpoint 3: Catatan Tersimpan dan Tetap Tampil Setelah Aplikasi Dibuka Ulang"
                }
            ]
        },
        {
            "nomor": 12,
            "deskripsi": "<strong>[Bagian D.1, D.2, & D.3 - Pengujian Tanpa Emulator]</strong> Memasang paket dev <code>sqflite_common_ffi</code> dan <code>shared_preferences_platform_interface</code> ke <code>dev_dependencies</code>. Membuat <code>MemoryFavoriteStore</code> pada <code>test/fakes.dart</code> sebagai tiruan penyimpanan di memori, lalu memperbaiki <code>test/widget_test.dart</code> dengan menggunakan <code>InMemorySharedPreferencesAsync</code> agar seluruh widget test berjalan cepat tanpa butuh emulator maupun database asli.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-d2-fakes.png",
                    "caption": "Implementasi MemoryFavoriteStore di test/fakes.dart"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/code-d3-widget-test.png",
                    "caption": "Widget Test Menggunakan InMemorySharedPreferencesAsync di test/widget_test.dart"
                }
            ]
        },
        {
            "nomor": 13,
            "deskripsi": "<strong>[Bagian D.4 - Unit Test SettingsProvider & FavoriteDatabase (Bobot 5%)]</strong> Membuat <code>test/settings_provider_test.dart</code> untuk menguji pemuatan nilai default, penyimpanan pengaturan antar sesi, dan pemanggilan listener. Membuat <code>test/favorite_database_test.dart</code> dengan <code>databaseFactoryFfi</code> dan <code>inMemoryDatabasePath</code> untuk menguji CRUD serta simulasi migrasi database dari file versi 1 ke versi 2. Perintah <code>flutter test</code> dijalankan di terminal dan seluruh test lulus 100%.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-d4-unit-test.png",
                    "caption": "Potongan Unit Test Migrasi Database v1 ke v2 di test/favorite_database_test.dart"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/D4_flutter_test.png",
                    "caption": "Output Terminal Perintah flutter test Menunjukkan Semua Pengujian Lulus"
                }
            ]
        }
    ],
    "tabelUji": [
        {
            "nomor": 1,
            "skenario": "Aktifkan mode gelap, tutup dan buka aplikasi",
            "ekspektasi": "Aplikasi langsung tampil gelap, tanpa berkedip terang",
            "sesuai": true,
            "keterangan": "SettingsProvider.load() dipanggil sebelum runApp(), sehingga tema gelap langsung aktif sejak frame pertama."
        },
        {
            "nomor": 2,
            "skenario": "Tekan tombol grid di AppBar, tutup dan buka aplikasi",
            "ekspektasi": "Tampilan grid tetap aktif",
            "sesuai": true,
            "keterangan": "Nilai key is_grid tersimpan di SharedPreferencesAsync dan terbaca ulang menjadi grid 2 kolom."
        },
        {
            "nomor": 3,
            "skenario": "Tandai dua resep, tutup dan buka aplikasi",
            "ekspektasi": "Ikon hati dan badge tetap",
            "sesuai": true,
            "keterangan": "Kedua resep tersimpan di tabel SQLite favorites dan badge AppBar langsung menampilkan angka 2."
        },
        {
            "nomor": 4,
            "skenario": "Tulis catatan pada satu favorit, tutup dan buka aplikasi",
            "ekspektasi": "Catatan tetap ada",
            "sesuai": true,
            "keterangan": "Operasi updateNote berhasil menyimpan teks catatan ke kolom note dan terbaca kembali saat aplikasi dibuka."
        },
        {
            "nomor": 5,
            "skenario": "Buka detail resep dari halaman Favorit",
            "ekspektasi": "Bahan dan langkah memasak tampil lengkap",
            "sesuai": true,
            "keterangan": "Data JSON resep yang tersimpan utuh di kolom data berhasil di-decode untuk menampilkan halaman detail."
        },
        {
            "nomor": 6,
            "skenario": "Hapus favorit dari halaman Detail",
            "ekspektasi": "Hilang juga dari halaman Favorit dan badge berkurang",
            "sesuai": true,
            "keterangan": "Menekan tombol favorit di DetailPage memanggil toggle() yang menghapus baris dari SQLite dan memperbarui UI."
        },
        {
            "nomor": 7,
            "skenario": "Mode pesawat, lalu buka halaman Favorit",
            "ekspektasi": "Favorit tetap tampil (data lokal, tidak butuh internet)",
            "sesuai": true,
            "keterangan": "Seluruh data favorit dan catatannya dimuat dari file SQLite lokal resepku.db tanpa koneksi internet."
        }
    ],
    "tabelUjiGambar": [
        {
            "src": "images/aplikasiMobile/pekan9/ujiskenario_1.jpg",
            "caption": "Skenario 1: Mode Gelap Aktif Seketika Setelah Aplikasi Dibuka Ulang"
        },
        {
            "src": "images/aplikasiMobile/pekan9/ujiskenario_2.jpg",
            "caption": "Skenario 2: Tampilan Grid Dua Kolom Tetap Bertahan Setelah Restart"
        },
        {
            "src": "images/aplikasiMobile/pekan9/ujiskenario_3.jpg",
            "caption": "Skenario 3: Dua Resep Favorit dan Badge Tetap Tersimpan"
        },
        {
            "src": "images/aplikasiMobile/pekan9/ujiskenario_4.jpg",
            "caption": "Skenario 4: Catatan Pribadi pada Favorit Tetap Ada Setelah Aplikasi Dibuka Ulang"
        },
        {
            "src": "images/aplikasiMobile/pekan9/ujiskenario_5.jpg",
            "caption": "Skenario 5: Halaman Detail Dibuka dari Halaman Favorit Menampilkan Bahan dan Langkah Lengkap"
        },
        {
            "src": "images/aplikasiMobile/pekan9/ujiskenario_6.jpg",
            "caption": "Skenario 6: Menghapus Favorit dari Halaman Detail Mengurangi Badge dan Daftar Favorit"
        },
        {
            "src": "images/aplikasiMobile/pekan9/ujiskenario_7.jpg",
            "caption": "Skenario 7: Halaman Favorit Tetap Tampil Normal dalam Mode Pesawat"
        }
    ],
    "pertanyaanAnalisis": [
        {
            "nomor": 1,
            "pertanyaan": "Pengaturan disimpan dengan SharedPreferencesAsync, sedangkan favorit dengan SQLite. Jelaskan alasan pemilihan masing-masing.",
            "jawaban": "SharedPreferencesAsync dipilih untuk pengaturan karena datanya sangat sederhana, hanya berupa pasangan key-value berukuran kecil seperti nilai boolean mode gelap dan tampilan grid, sehingga tidak membutuhkan struktur tabel atau query kompleks. Sebaliknya, data resep favorit memiliki struktur yang jauh lebih kompleks (memuat daftar bahan, langkah memasak, waktu simpan, hingga catatan pribadi) dan jumlah itemnya dapat bertambah banyak, sehingga lebih cocok disimpan di SQLite yang mendukung penyimpanan terstruktur, pengurutan data (ORDER BY), serta pembaruan kolom tertentu secara efisien.",
            "gambar": []
        },
        {
            "nomor": 2,
            "pertanyaan": "Di SettingsProvider.setGrid, notifyListeners dipanggil sebelum await setBool. Apa kelebihan urutan ini, dan apa risikonya jika penulisan ke penyimpanan gagal?",
            "jawaban": "Kelebihan memanggil notifyListeners() sebelum await setBool() adalah antarmuka langsung merespons seketika saat pengguna menekan tombol, sehingga aplikasi terasa cepat dan tidak ada jeda menunggu operasi tulis ke disk selesai. Namun, risikonya adalah jika proses penulisan ke SharedPreferences gagal di tengah jalan, tampilan UI yang terlihat oleh pengguna di memori sementara akan tidak sinkron dengan data yang tersimpan di penyimpanan perangkat, sehingga saat aplikasi dibuka ulang pengaturannya kembali ke nilai lama.",
            "gambar": []
        },
        {
            "nomor": 3,
            "pertanyaan": "Pada Bagian C, apa yang terjadi jika kolom note hanya ditambahkan di onCreate tanpa menaikkan _version? Mengapa tidak cukup meminta pengguna meng-uninstall aplikasi?",
            "jawaban": "Jika kolom note hanya ditambahkan di dalam onCreate tanpa menaikkan _version, maka pada perangkat yang sudah memiliki file database versi 1 sebelumnya, SQLite tidak akan memanggil onCreate maupun onUpgrade, sehingga kolom note tidak pernah dibuat dan operasi updateNote akan mengalami crash dengan error DatabaseException 'no such column: note'. Meminta pengguna meng-uninstall aplikasi jelas bukan solusi yang baik di aplikasi nyata karena tindakan tersebut akan menghapus seluruh file lokal termasuk data resep favorit dan preferensi yang sudah dikumpulkan pengguna.",
            "gambar": []
        },
        {
            "nomor": 4,
            "pertanyaan": "FavoriteProvider menerima FavoriteStore, bukan FavoriteDatabase secara langsung. Jelaskan keuntungannya dengan mengacu pada widget test di Langkah D.3.",
            "jawaban": "Dengan menerima kontrak abstrak FavoriteStore dan bukan kelas konkret FavoriteDatabase, FavoriteProvider tidak terikat secara kaku pada implementasi SQLite asli. Keuntungannya terlihat jelas pada widget test di Langkah D.3: kita dapat menyuntikkan MemoryFavoriteStore yang bekerja murni di memori RAM sebagai pengganti database SQLite, sehingga pengujian widget berjalan sangat cepat dan stabil tanpa memerlukan perangkat Android atau emulator.",
            "gambar": []
        },
        {
            "nomor": 5,
            "pertanyaan": "Skenario 7 tetap berjalan dalam mode pesawat. Bagian aplikasi mana yang tetap berfungsi tanpa internet, dan bagian mana yang tidak? Mengapa?",
            "jawaban": "Dalam mode pesawat, halaman Pengaturan, penyimpanan preferensi tema/grid, halaman Favorit, edit catatan pribadi, dan pembukaan halaman Detail dari dalam halaman Favorit tetap berfungsi normal karena seluruh data tersebut dibaca langsung dari SharedPreferences dan file SQLite lokal resepku.db di perangkat. Sebaliknya, pemuatan daftar resep di halaman Beranda (Home), fitur pencarian resep, dan pengiriman resep baru tidak dapat berfungsi karena fitur-fitur tersebut bergantung pada pemanggilan HTTP ke server REST API dummyjson.com yang membutuhkan koneksi internet.",
            "gambar": []
        }
    ],
    "latihan": [
        {
            "nomor": 1,
            "deskripsi": "<strong>[Latihan 1 (Wajib) - Urutan Favorit yang Tersimpan]</strong><br>Menambahkan pilihan pengurutan daftar favorit berdasarkan 'Terbaru disimpan' atau 'Nama A-Z' yang tetap diingat setelah aplikasi ditutup:<br>1. Membuat enum <code>FavoriteSort { newest, name }</code> dan menambahkan getter, setter, serta key <code>favorite_sort</code> pada <code>SettingsProvider</code>.<br>2. Menyimpan nilai enum sebagai String menggunakan <code>setString(key, value.name)</code> dan membacanya kembali saat <code>load()</code> dengan <code>FavoriteSort.values.asNameMap()[nama] ?? FavoriteSort.newest</code>.<br>3. Menambahkan <code>PopupMenuButton</code> di AppBar <code>FavoritePage</code> yang mengurutkan salinan list <code>[...favorite.items]</code> agar tidak memodifikasi list asli milik provider.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-lat1-sort.png",
                    "caption": "Kode Latihan 1: Enum FavoriteSort dan Penyimpanan Pilihan Urutan di SettingsProvider"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/latihan-1,1.jpg",
                    "caption": "Hasil Latihan 1: Menu Pilihan Urutan Favorit (Terbaru Disimpan / Nama A-Z)"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/latihan-1,2.jpg",
                    "caption": "Hasil Latihan 1: Daftar Favorit Terurut Berdasarkan Nama A-Z dan Tetap Diingat"
                }
            ]
        },
        {
            "nomor": 2,
            "deskripsi": "<strong>[Latihan 2 (Wajib) - Hapus Semua Favorit]</strong><br>Menambahkan menu 'Hapus semua favorit' pada halaman Pengaturan yang menampilkan jumlah favorit tersimpan saat ini:<br>1. Menambahkan method <code>deleteAll()</code> pada kontrak <code>FavoriteStore</code>, <code>FavoriteDatabase</code> (<code>db.delete(_table)</code> tanpa klausa where), dan <code>MemoryFavoriteStore</code>, serta method <code>clear()</code> pada <code>FavoriteProvider</code>.<br>2. Menambahkan <code>ListTile</code> di <code>SettingsPage</code> yang memunculkan <code>AlertDialog</code> konfirmasi sebelum menghapus seluruh data.<br>3. Memeriksa <code>context.mounted</code> setelah setiap proses <code>await</code> sebelum menampilkan <code>SnackBar</code> konfirmasi selesai.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-lat2-clear.png",
                    "caption": "Kode Latihan 2: Method deleteAll() pada FavoriteDatabase dan clear() pada FavoriteProvider"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/latihan-2,1.jpg",
                    "caption": "Hasil Latihan 2: Opsi Hapus Semua Favorit di Halaman Pengaturan dengan Jumlah Item"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/latihan-2,2.jpg",
                    "caption": "Hasil Latihan 2: AlertDialog Konfirmasi Sebelum Menghapus Seluruh Favorit"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/latihan-2,3.jpg",
                    "caption": "Hasil Latihan 2: SnackBar Muncul dan Jumlah Favorit Menjadi 0"
                }
            ]
        },
        {
            "nomor": 3,
            "deskripsi": "<strong>[Latihan 3 (Bonus) - Migrasi ke Versi 3 (cooked_count)]</strong><br>Menambahkan fitur pelacak jumlah berapa kali resep sudah dimasak beserta migrasi skema database versi 3:<br>1. Menaikkan <code>_version</code> menjadi 3 di <code>FavoriteDatabase</code> dan menambahkan blok <code>if (oldVersion &lt; 3)</code> pada <code>_onUpgrade</code> untuk menjalankan <code>ALTER TABLE favorites ADD COLUMN cooked_count INTEGER NOT NULL DEFAULT 0</code> (serta memperbarui <code>onCreate</code>).<br>2. Menambahkan method <code>incrementCooked(int id)</code> yang menggunakan query aman <code>db.rawUpdate('UPDATE favorites SET cooked_count = cooked_count + 1 WHERE id = ?', [id])</code>.<br>3. Menguji migrasi tanpa uninstall sehingga favorit lama tampil dengan keterangan 'Dimasak 0 kali', serta menambahkan unit test khusus untuk <code>incrementCooked</code> yang lulus saat dijalankan dengan <code>flutter test</code>.",
            "gambar": [
                {
                    "src": "images/aplikasiMobile/pekan9/code-lat3-v3.png",
                    "caption": "Kode Latihan 3: Migrasi Versi 3 dan Method incrementCooked di FavoriteDatabase"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/latihan-3,1.jpg",
                    "caption": "Hasil Latihan 3: Favorit Lama Bertahan Setelah Migrasi v3 dengan Status Dimasak 0 Kali"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/latihan-3,2.jpg",
                    "caption": "Hasil Latihan 3: Tombol Sudah Dimasak Menambah Hitungan cooked_count Secara Persisten"
                },
                {
                    "src": "images/aplikasiMobile/pekan9/latihan-3,3.png",
                    "caption": "Hasil Latihan 3: Unit Test Migrasi v3 dan incrementCooked Lulus pada flutter test"
                }
            ]
        }
    ],
    "rubrikPenilaian": [
        {
            "komponen": "Checkpoint 1 (pengaturan tersimpan)",
            "bobot": "15%",
            "kriteria": "Mode gelap dan grid bertahan setelah dibuka ulang; footer identitas mahasiswa terlihat.",
            "status": "Terpenuhi 100%"
        },
        {
            "komponen": "Checkpoint 2 (favorit di SQLite)",
            "bobot": "15%",
            "kriteria": "Favorit dan badge bertahan setelah dibuka ulang; footer identitas terlihat.",
            "status": "Terpenuhi 100%"
        },
        {
            "komponen": "Checkpoint 3 (catatan dan migrasi)",
            "bobot": "15%",
            "kriteria": "Favorit lama bertahan setelah migrasi versi 2; catatan pribadi tersimpan.",
            "status": "Terpenuhi 100%"
        },
        {
            "komponen": "Output flutter test (Langkah D.4)",
            "bobot": "5%",
            "kriteria": "Semua unit test SettingsProvider, FavoriteDatabase, dan widget test lulus.",
            "status": "Terpenuhi 100%"
        },
        {
            "komponen": "Tabel uji Langkah D.5",
            "bobot": "5%",
            "kriteria": "Ketujuh skenario pengujian diuji di emulator dan hasilnya sesuai.",
            "status": "Terpenuhi 100%"
        },
        {
            "komponen": "Pertanyaan analisis",
            "bobot": "15%",
            "kriteria": "Kelima pertanyaan analisis dijawab ringkas dan jelas dengan alasan teknis yang tepat.",
            "status": "Terpenuhi 100%"
        },
        {
            "komponen": "Latihan 1 - urutan favorit",
            "bobot": "15%",
            "kriteria": "Urutan favorit (Terbaru / Nama A-Z) berubah dan tetap diingat setelah dibuka ulang.",
            "status": "Terpenuhi 100%"
        },
        {
            "komponen": "Latihan 2 - hapus semua",
            "bobot": "15%",
            "kriteria": "AlertDialog konfirmasi, penghapusan seluruh favorit dari database, dan SnackBar berjalan baik.",
            "status": "Terpenuhi 100%"
        },
        {
            "komponen": "Latihan 3 (pengayaan)",
            "bobot": "+5%",
            "kriteria": "Migrasi versi 3 tanpa kehilangan data lama dan unit test incrementCooked lulus.",
            "status": "Terpenuhi (+5% Nilai Tambahan)"
        }
    ],
    "kesimpulan": "Praktikum Modul 9 berhasil melengkapi aplikasi ResepKu dengan penyimpanan lokal yang persisten dan terstruktur. Pengaturan antarmuka seperti mode gelap, tampilan grid, dan urutan favorit kini tersimpan ringan melalui SharedPreferencesAsync, sedangkan data resep favorit beserta catatan pribadi dan riwayat memasak tersimpan aman di database SQLite melalui sqflite. Penerapan mekanisme migrasi skema database dari versi 1 ke versi 2 hingga versi 3 membuktikan bahwa penambahan fitur baru pada aplikasi produksi dapat dilakukan tanpa mengorbankan data pengguna yang sudah ada. Selain itu, pemisahan kontrak FavoriteStore memungkinkan pengujian unit test dan widget test dijalankan secara cepat di komputer dengan MemoryFavoriteStore, InMemorySharedPreferencesAsync, dan sqflite_common_ffi tanpa bergantung pada emulator."
};

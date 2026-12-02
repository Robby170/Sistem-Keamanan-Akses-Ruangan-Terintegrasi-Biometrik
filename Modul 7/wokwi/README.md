# Simulasi Wokwi di VS Code

1. Di VS Code pilih File > Open Folder, lalu buka folder proyek ini (folder wokwi, bukan folder induk).
2. Pasang ekstensi PlatformIO IDE dan ekstensi Wokwi Simulator jika belum terpasang.
3. Tunggu PlatformIO menyiapkan toolchain ESP32. Tekan Ctrl+Shift+P, pilih PlatformIO: Build, atau klik ikon Build di status bar. Build harus sukses dan menghasilkan .pio/build/esp32dev/firmware.bin serta firmware.elf.
4. Buka diagram.json, lalu tekan F1 dan pilih Wokwi: Start Simulator. Jika diminta konfigurasi, pilih wokwi.toml di folder proyek ini.
5. Jalankan simulasi dan ubah jarak HC-SR04. Jarak awal disetel 180 cm di diagram.json. Geser nilai saat simulasi untuk mencoba; saat simulator di-restart nilainya kembali ke jarak awal di diagram. Tinggi air dihitung sebagai 250 cm dikurangi jarak sensor-ke-permukaan. Karena itu alarm menyala saat jarak <=100 cm (tinggi air >=150 cm). Buka Serial Monitor Wokwi untuk melihat JSON.

Wokwi memakai wokwi.toml untuk menemukan firmware hasil build dan diagram.json. Simulator tidak mengompilasi source secara otomatis; lakukan Build di PlatformIO terlebih dahulu.

Bagian ini mendemonstrasikan node dan aktuator. Server CoAP, eksperimen tiga protokol, serta emulasi tc netem berjalan di proyek Docker melalui VS Code.

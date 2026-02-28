using VmsBackend.Models.Requests;

namespace VmsBackend.Helpers;

public static class WhatsAppMessageFormatter
{
    public static string FormatVisitorMessage(VisitorDataDto v)
    {
        var dateRange = DateHelper.FormatDateRange(
            v.DateVisitStart is not null ? DateTime.Parse(v.DateVisitStart) : null,
            v.DateVisitEnd is not null ? DateTime.Parse(v.DateVisitEnd) : null);

        var vehicleInfo = !string.IsNullOrEmpty(v.NoPlat)
            ? $"\n🚗 *DATA KENDARAAN*\n🚙 Jenis Kendaraan: {v.JenisKendaraan ?? "-"}\n🔢 Nomor Polisi: {v.NoPlat}\n"
            : "";

        return $"""
            🎫 *VISITOR PASS - PT. Pratama Abadi Industri JX2*

            ✅ *Permintaan Kunjungan Anda Telah Disetujui*

            📋 *DATA PENGUNJUNG*
            🆔 Nomor Kunjungan: {v.Id}
            👤 NIK: {v.Nik}
            👤 Nama: {v.Nama}
            📱 Nomor Telepon: {v.NoTelp}
            🏢 Perusahaan: {v.NamaPerusahaan}
            🏭 Departemen: {v.Department}

            📍 *RINCIAN KUNJUNGAN*
            🗓️ Periode Kunjungan: {dateRange}
            🏷️ Jenis Kunjungan: {v.VisitType ?? "-"}
            👥 Jumlah Pengunjung: {v.TotalVisitorGroup} orang
            🎯 Departemen Tujuan: {v.DeptDituju}
            👤 PIC yang Dituju: {v.PicDituju}
            📝 Keperluan: {v.KeteranganKunjungan}
            {vehicleInfo}
            ⚠️ *INSTRUKSI UNTUK PENGUNJUNG*
            1. Tunjukkan QR Code/Barcode ini kepada petugas keamanan saat tiba di lokasi
            2. Simpan pass ini selama proses kunjungan berlangsung
            3. QR Code juga telah dikirim dalam bentuk gambar
            4. Untuk pertanyaan lebih lanjut, silakan menghubungi pihak Security

            Terima kasih atas kunjungan Anda dan kerja samanya.

            _Pesan otomatis dari Visitor Management System (VMS) JX2_
            _Untuk pertanyaan, hubungi Security: 082128732604_
            """;
    }

    public static string FormatGaNotification(VisitorDataDto v)
    {
        var dateRange = DateHelper.FormatDateRange(
            v.DateVisitStart is not null ? DateTime.Parse(v.DateVisitStart) : null,
            v.DateVisitEnd is not null ? DateTime.Parse(v.DateVisitEnd) : null);

        var vehicleInfo = !string.IsNullOrEmpty(v.NoPlat)
            ? $"\n🚗 *KENDARAAN*\n🚙 Jenis: {v.JenisKendaraan ?? "-"}\n🔢 Plat: {v.NoPlat}\n"
            : "";

        return $"""
            🔔 *NOTIFIKASI KEDATANGAN VISITOR*
            _PT. Pratama Abadi Industri JX2_

            📢 Ada permintaan kunjungan baru yang telah disetujui

            👤 *INFORMASI VISITOR*
            🆔 ID Kunjungan: {v.Id}
            👤 Nama: {v.Nama}
            🏢 Perusahaan: {v.NamaPerusahaan}
            📱 No. Telepon: {v.NoTelp}

            📍 *DETAIL KUNJUNGAN*
            🗓️ Periode: {dateRange}
            🏷️ Jenis: {v.VisitType ?? "-"}
            👥 Jumlah: {v.TotalVisitorGroup} orang
            🎯 Dept. Tujuan: {v.DeptDituju}
            👤 PIC: {v.PicDituju}
            📝 Keperluan: {v.KeteranganKunjungan}
            {vehicleInfo}
            ✅ *STATUS*
            Visitor pass telah dikirim ke nomor {v.NoTelp}

            📌 *TINDAK LANJUT*
            - Pastikan QR code visitor valid saat check-in
            - Catat waktu kedatangan di sistem
            - Hubungi PIC jika diperlukan

            _Pesan otomatis dari VMS JX2_
            """;
    }

    public static string FormatDeptNotification(VisitorDataDto v)
    {
        var dateRange = DateHelper.FormatDateRange(
            v.DateVisitStart is not null ? DateTime.Parse(v.DateVisitStart) : null,
            v.DateVisitEnd is not null ? DateTime.Parse(v.DateVisitEnd) : null);

        var vehicleInfo = !string.IsNullOrEmpty(v.NoPlat)
            ? $"\n🚗 Membawa kendaraan: {v.JenisKendaraan ?? "-"} ({v.NoPlat})\n"
            : "";

        return $"""
            🔔 *PEMBERITAHUAN KUNJUNGAN*
            _Departemen: {v.DeptDituju}_

            👋 Hai, *{v.PicDituju}*

            Ada visitor yang akan berkunjung ke departemen Anda

            👤 *INFORMASI VISITOR*
            👤 Nama: *{v.Nama}*
            🏢 Perusahaan: {v.NamaPerusahaan}
            📱 No. Telepon: {v.NoTelp}

            📅 *JADWAL KUNJUNGAN*
            🗓️ Periode: {dateRange}
            🏷️ Jenis Kunjungan: {v.VisitType ?? "-"}
            👥 Jumlah Pengunjung: {v.TotalVisitorGroup} orang

            📝 *KEPERLUAN*
            {v.KeteranganKunjungan}
            {vehicleInfo}
            ✅ *STATUS*
            Visitor pass telah disetujui dan dikirim ke pengunjung

            ⚠️ *HARAP DIPERHATIKAN*
            - Mohon bersiap menerima visitor sesuai jadwal
            - Jika ada perubahan/pembatalan, segera hubungi Security
            - Pastikan visitor mengikuti protokol keamanan

            🆔 ID Kunjungan: {v.Id}

            _Pesan otomatis dari Visitor Management System (VMS) JX2_
            _Untuk pertanyaan, hubungi Security: 082128732604_
            """;
    }

    public static string FormatItNotification(VisitorDataDto v, string visitorPhone, string dateRangeStr)
    {
        return $"""
            💻 *NOTIFIKASI VISITOR - IT DEPT*

            📋 Info:
            • ID: {v.Id}
            • Nama: {v.Nama ?? "-"}
            • Perusahaan: {v.NamaPerusahaan ?? "-"}
            • Telepon: {visitorPhone}
            • Dept. Tujuan: {v.DeptDituju ?? "-"}

            📅 Periode: {dateRangeStr}

            _Pesan otomatis dari VMS_
            """;
    }
}

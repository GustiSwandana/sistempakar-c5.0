// frontend/src/schema.js
export const SYMPTOMS = [
    { key: "gejala_layar_mati_total", label: "Layar mati total?" },
    { key: "gejala_no_signal", label: "Muncul pesan / kondisi NO SIGNAL?" },
    { key: "gejala_flicker_kedip", label: "Layar flicker / kedip-kedip?" },
    { key: "gejala_brightness_tidak_stabil", label: "Brightness tidak stabil?" },
    { key: "gejala_kolom_mati", label: "Ada kolom mati?" },
    { key: "gejala_warna_tidak_normal", label: "Warna tidak normal?" },
    { key: "gejala_tampilan_acak_mapping", label: "Tampilan acak / mapping salah?" },
    { key: "gejala_sebagian_kabinet_mati", label: "Sebagian kabinet mati?" },

    { key: "indikator_power_menyala", label: "Indikator power menyala?" },
    { key: "controller_terdeteksi_di_software", label: "Controller terdeteksi di software?" },

    { key: "ada_bau_gosong", label: "Ada bau gosong?" },
    { key: "fan_berputar", label: "Kipas (fan) berputar?" },
    { key: "psu_panas_berlebih", label: "PSU panas berlebih?" },

    // (opsional, tapi bagus untuk meningkatkan akurasi rules)
    { key: "kabel_power_longgar", label: "Kabel power longgar?" },
    { key: "kabel_data_longgar", label: "Kabel data longgar?" },
    { key: "setelah_restart_membaik", label: "Setelah restart membaik?" },
    { key: "setelah_reseat_kabel_membaik", label: "Setelah reseat kabel membaik?" },
];

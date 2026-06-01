// main.js - Dijital Mürşid Professional Edition
const app = {
    user: null,
    currentUser: null,
    geminiKey: null,
    selectedCity: "Kocaeli",
    selectedDistrict: "Körfez",
    selectedMezhep: "hanefi",
    prayerTimes: null,
    nextPrayer: null,
    timerInterval: null,
    provincesData: [],
    prayerDateKey: null,
    lastSeenDateKey: null,
    currentLanguage: 'tr',
    PRAYER_API_BASE: 'https://ezanvakti.imsakiyem.com',
    PRAYER_API_TIMEOUT: 3000,
    provinces: [],
    districts: [],
    
    // Firebase Konfigürasyonu (Kullanıcı kendi Firebase config bilgilerini girmeli)
    firebaseConfig: {
        apiKey: 'YOUR_API_KEY',
        authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
        projectId: 'YOUR_PROJECT_ID',
        storageBucket: 'YOUR_PROJECT_ID.appspot.com',
        messagingSenderId: 'YOUR_SENDER_ID',
        appId: 'YOUR_APP_ID'
    },
    
    initFirebase() {
        try {
            firebase.initializeApp(this.firebaseConfig);
            this.auth = firebase.auth();
            this.auth.languageCode = 'tr';
        } catch (error) {
            console.log('Firebase henüz konfigüre edilmedi:', error);
        }
    },
    // API istek yönetimi için yeni değişkenler
    _abortController: null,
    _debounceTimer: null,
    _isLoading: false,
    _prayerFetchId: 0,
    // Ezan sistemi için değişkenler
    _ezanPlayedToday: {},
    _lastPrayerAlerted: null,
    _ezanSoundEnabled: false,
    _ezanAudio: null,
    // Hicri takvim verisi (25 Mayıs 2026 - 31 Aralık 2026)
    _hicriTakvimVerisi: {
        // MAYIS 2026 (25 Mayıs'tan itibaren)
        "2026-05-25": "8 Zilhicce 1447",
        "2026-05-26": "9 Zilhicce 1447 (Kurban Bayramı Arefesi)",
        "2026-05-27": "10 Zilhicce 1447 (Kurban Bayramı 1. Gün)",
        "2026-05-28": "11 Zilhicce 1447 (Kurban Bayramı 2. Gün)",
        "2026-05-29": "12 Zilhicce 1447 (Kurban Bayramı 3. Gün)",
        "2026-05-30": "13 Zilhicce 1447 (Kurban Bayramı 4. Gün)",
        "2026-05-31": "14 Zilhicce 1447",

        // HAZİRAN 2026
        "2026-06-01": "15 Zilhicce 1447", "2026-06-02": "16 Zilhicce 1447", "2026-06-03": "17 Zilhicce 1447",
        "2026-06-04": "18 Zilhicce 1447", "2026-06-05": "19 Zilhicce 1447", "2026-06-06": "20 Zilhicce 1447",
        "2026-06-07": "21 Zilhicce 1447", "2026-06-08": "22 Zilhicce 1447", "2026-06-09": "23 Zilhicce 1447",
        "2026-06-10": "24 Zilhicce 1447", "2026-06-11": "25 Zilhicce 1447", "2026-06-12": "26 Zilhicce 1447",
        "2026-06-13": "27 Zilhicce 1447", "2026-06-14": "28 Zilhicce 1447", "2026-06-15": "29 Zilhicce 1447",
        "2026-06-16": "1 Muharrem 1448 (Hicri Yılbaşı)", "2026-06-17": "2 Muharrem 1448", "2026-06-18": "3 Muharrem 1448",
        "2026-06-19": "4 Muharrem 1448", "2026-06-20": "5 Muharrem 1448", "2026-06-21": "6 Muharrem 1448",
        "2026-06-22": "7 Muharrem 1448", "2026-06-23": "8 Muharrem 1448", "2026-06-24": "9 Muharrem 1448",
        "2026-06-25": "10 Muharrem 1448 (Aşure Günü)", "2026-06-26": "11 Muharrem 1448", "2026-06-27": "12 Muharrem 1448",
        "2026-06-28": "13 Muharrem 1448", "2026-06-29": "14 Muharrem 1448", "2026-06-30": "15 Muharrem 1448",

        // TEMMUZ 2026
        "2026-07-01": "16 Muharrem 1448", "2026-07-02": "17 Muharrem 1448", "2026-07-03": "18 Muharrem 1448",
        "2026-07-04": "19 Muharrem 1448", "2026-07-05": "20 Muharrem 1448", "2026-07-06": "21 Muharrem 1448",
        "2026-07-07": "22 Muharrem 1448", "2026-07-08": "23 Muharrem 1448", "2026-07-09": "24 Muharrem 1448",
        "2026-07-10": "25 Muharrem 1448", "2026-07-11": "26 Muharrem 1448", "2026-07-12": "27 Muharrem 1448",
        "2026-07-13": "28 Muharrem 1448", "2026-07-14": "29 Muharrem 1448", "2026-07-15": "30 Muharrem 1448",
        "2026-07-16": "1 Sefer 1448", "2026-07-17": "2 Sefer 1448", "2026-07-18": "3 Sefer 1448",
        "2026-07-19": "4 Sefer 1448", "2026-07-20": "5 Sefer 1448", "2026-07-21": "6 Sefer 1448",
        "2026-07-22": "7 Sefer 1448", "2026-07-23": "8 Sefer 1448", "2026-07-24": "9 Sefer 1448",
        "2026-07-25": "10 Sefer 1448", "2026-07-26": "11 Sefer 1448", "2026-07-27": "12 Sefer 1448",
        "2026-07-28": "13 Sefer 1448", "2026-07-29": "14 Sefer 1448", "2026-07-30": "15 Sefer 1448",
        "2026-07-31": "16 Sefer 1448",

        // AĞUSTOS 2026
        "2026-08-01": "17 Sefer 1448", "2026-08-02": "18 Sefer 1448", "2026-08-03": "19 Sefer 1448",
        "2026-08-04": "20 Sefer 1448", "2026-08-05": "21 Sefer 1448", "2026-08-06": "22 Sefer 1448",
        "2026-08-07": "23 Sefer 1448", "2026-08-08": "24 Sefer 1448", "2026-08-09": "25 Sefer 1448",
        "2026-08-10": "26 Sefer 1448", "2026-08-11": "27 Sefer 1448", "2026-08-12": "28 Sefer 1448",
        "2026-08-13": "29 Sefer 1448", "2026-08-14": "1 Rebiülevvel 1448", "2026-08-15": "2 Rebiülevvel 1448",
        "2026-08-16": "3 Rebiülevvel 1448", "2026-08-17": "4 Rebiülevvel 1448", "2026-08-18": "5 Rebiülevvel 1448",
        "2026-08-19": "6 Rebiülevvel 1448", "2026-08-20": "7 Rebiülevvel 1448", "2026-08-21": "8 Rebiülevvel 1448",
        "2026-08-22": "9 Rebiülevvel 1448", "2026-08-23": "10 Rebiülevvel 1448 (Mevlid Kandili)", "2026-08-24": "11 Rebiülevvel 1448",
        "2026-08-25": "12 Rebiülevvel 1448", "2026-08-26": "13 Rebiülevvel 1448", "2026-08-27": "14 Rebiülevvel 1448",
        "2026-08-28": "15 Rebiülevvel 1448", "2026-08-29": "16 Rebiülevvel 1448", "2026-08-30": "17 Rebiülevvel 1448",
        "2026-08-31": "18 Rebiülevvel 1448",

        // EYLÜL 2026
        "2026-09-01": "19 Rebiülevvel 1448", "2026-09-02": "20 Rebiülevvel 1448", "2026-09-03": "21 Rebiülevvel 1448",
        "2026-09-04": "22 Rebiülevvel 1448", "2026-09-05": "23 Rebiülevvel 1448", "2026-09-06": "24 Rebiülevvel 1448",
        "2026-09-07": "25 Rebiülevvel 1448", "2026-09-08": "26 Rebiülevvel 1448", "2026-09-09": "27 Rebiülevvel 1448",
        "2026-09-10": "28 Rebiülevvel 1448", "2026-09-11": "29 Rebiülevvel 1448", "2026-09-12": "30 Rebiülevvel 1448",
        "2026-09-13": "1 Rebiülahir 1448", "2026-09-14": "2 Rebiülahir 1448", "2026-09-15": "3 Rebiülahir 1448",
        "2026-09-16": "4 Rebiülahir 1448", "2026-09-17": "5 Rebiülahir 1448", "2026-09-18": "6 Rebiülahir 1448",
        "2026-09-19": "7 Rebiülahir 1448", "2026-09-20": "8 Rebiülahir 1448", "2026-09-21": "9 Rebiülahir 1448",
        "2026-09-22": "10 Rebiülahir 1448", "2026-09-23": "11 Rebiülahir 1448", "2026-09-24": "12 Rebiülahir 1448",
        "2026-09-25": "13 Rebiülahir 1448", "2026-09-26": "14 Rebiülahir 1448", "2026-09-27": "15 Rebiülahir 1448",
        "2026-09-28": "16 Rebiülahir 1448", "2026-09-29": "17 Rebiülahir 1448", "2026-09-30": "18 Rebiülahir 1448",

        // EKİM 2026
        "2026-10-01": "19 Rebiülahir 1448", "2026-10-02": "20 Rebiülahir 1448", "2026-10-03": "21 Rebiülahir 1448",
        "2026-10-04": "22 Rebiülahir 1448", "2026-10-05": "23 Rebiülahir 1448", "2026-10-06": "24 Rebiülahir 1448",
        "2026-10-07": "25 Rebiülahir 1448", "2026-10-08": "26 Rebiülahir 1448", "2026-10-09": "27 Rebiülahir 1448",
        "2026-10-10": "28 Rebiülahir 1448", "2026-10-11": "29 Rebiülahir 1448", "2026-10-12": "1 Cemaziyelevvel 1448",
        "2026-10-13": "2 Cemaziyelevvel 1448", "2026-10-14": "3 Cemaziyelevvel 1448", "2026-10-15": "4 Cemaziyelevvel 1448",
        "2026-10-16": "5 Cemaziyelevvel 1448", "2026-10-17": "6 Cemaziyelevvel 1448", "2026-10-18": "7 Cemaziyelevvel 1448",
        "2026-10-19": "8 Cemaziyelevvel 1448", "2026-10-20": "9 Cemaziyelevvel 1448", "2026-10-21": "10 Cemaziyelevvel 1448",
        "2026-10-22": "11 Cemaziyelevvel 1448", "2026-10-23": "12 Cemaziyelevvel 1448", "2026-10-24": "13 Cemaziyelevvel 1448",
        "2026-10-25": "14 Cemaziyelevvel 1448", "2026-10-26": "15 Cemaziyelevvel 1448", "2026-10-27": "16 Cemaziyelevvel 1448",
        "2026-10-28": "17 Cemaziyelevvel 1448", "2026-10-29": "18 Cemaziyelevvel 1448", "2026-10-30": "19 Cemaziyelevvel 1448",
        "2026-10-31": "20 Cemaziyelevvel 1448",

        // KASIM 2026
        "2026-11-01": "21 Cemaziyelevvel 1448", "2026-11-02": "22 Cemaziyelevvel 1448", "2026-11-03": "23 Cemaziyelevvel 1448",
        "2026-11-04": "24 Cemaziyelevvel 1448", "2026-11-05": "25 Cemaziyelevvel 1448", "2026-11-06": "26 Cemaziyelevvel 1448",
        "2026-11-07": "27 Cemaziyelevvel 1448", "2026-11-08": "28 Cemaziyelevvel 1448", "2026-11-09": "29 Cemaziyelevvel 1448",
        "2026-11-10": "30 Cemaziyelevvel 1448", "2026-11-11": "1 Cemaziyelahir 1448", "2026-11-12": "2 Cemaziyelahir 1448",
        "2026-11-13": "3 Cemaziyelahir 1448", "2026-11-14": "4 Cemaziyelahir 1448", "2026-11-15": "5 Cemaziyelahir 1448",
        "2026-11-16": "6 Cemaziyelahir 1448", "2026-11-17": "7 Cemaziyelahir 1448", "2026-11-18": "8 Cemaziyelahir 1448",
        "2026-11-19": "9 Cemaziyelahir 1448", "2026-11-20": "10 Cemaziyelahir 1448", "2026-11-21": "11 Cemaziyelahir 1448",
        "2026-11-22": "12 Cemaziyelahir 1448", "2026-11-23": "13 Cemaziyelahir 1448", "2026-11-24": "14 Cemaziyelahir 1448",
        "2026-11-25": "15 Cemaziyelahir 1448", "2026-11-26": "16 Cemaziyelahir 1448", "2026-11-27": "17 Cemaziyelahir 1448",
        "2026-11-28": "18 Cemaziyelahir 1448", "2026-11-29": "19 Cemaziyelahir 1448", "2026-11-30": "20 Cemaziyelahir 1448",

        // ARALIK 2026
        "2026-12-01": "21 Cemaziyelahir 1448", "2026-12-02": "22 Cemaziyelahir 1448", "2026-12-03": "23 Cemaziyelahir 1448",
        "2026-12-04": "24 Cemaziyelahir 1448", "2026-12-05": "25 Cemaziyelahir 1448", "2026-12-06": "26 Cemaziyelahir 1448",
        "2026-12-07": "27 Cemaziyelahir 1448", "2026-12-08": "28 Cemaziyelahir 1448", "2026-12-09": "29 Cemaziyelahir 1448",
        "2026-12-10": "1 Recep 1448", "2026-12-11": "2 Recep 1448", "2026-12-12": "3 Recep 1448",
        "2026-12-13": "4 Recep 1448", "2026-12-14": "5 Recep 1448", "2026-12-15": "6 Recep 1448",
        "2026-12-16": "7 Recep 1448", "2026-12-17": "8 Recep 1448", "2026-12-18": "9 Recep 1448",
        "2026-12-19": "10 Recep 1448", "2026-12-20": "11 Recep 1448", "2026-12-21": "12 Recep 1448",
        "2026-12-22": "13 Recep 1448", "2026-12-23": "14 Recep 1448", "2026-12-24": "15 Recep 1448",
        "2026-12-25": "16 Recep 1448", "2026-12-26": "17 Recep 1448", "2026-12-27": "18 Recep 1448",
        "2026-12-28": "19 Recep 1448", "2026-12-29": "20 Recep 1448", "2026-12-30": "21 Recep 1448",
        "2026-12-31": "22 Recep 1448"
    },

    // Dini günler hatırlatıcıları (2027-2032)
    _diniGunlerHatirlatici: {
        "2027-01-23": "Berat Kandili",
        "2027-02-08": "Ramazan Başlangıcı",
        "2027-03-05": "Kadir Gecesi",
        "2027-03-09": "Ramazan Bayramı 1. Gün",
        "2027-03-10": "Ramazan Bayramı 2. Gün",
        "2027-03-11": "Ramazan Bayramı 3. Gün",
        "2027-05-16": "Kurban Bayramı 1. Gün",
        "2027-05-17": "Kurban Bayramı 2. Gün",
        "2027-05-18": "Kurban Bayramı 3. Gün",
        "2027-05-19": "Kurban Bayramı 4. Gün",
        "2027-06-06": "Hicri Yılbaşı (1449)",
        "2027-06-15": "Aşure Günü",
        "2027-08-15": "Mevlid Kandili",
        "2027-11-04": "Regaib Kandili",
        "2027-12-25": "Miraç Kandili",

        "2028-01-12": "Berat Kandili",
        "2028-01-28": "Ramazan Başlangıcı",
        "2028-02-23": "Kadir Gecesi",
        "2028-02-27": "Ramazan Bayramı 1. Gün",
        "2028-02-28": "Ramazan Bayramı 2. Gün",
        "2028-02-29": "Ramazan Bayramı 3. Gün",
        "2028-05-04": "Kurban Bayramı 1. Gün",
        "2028-05-05": "Kurban Bayramı 2. Gün",
        "2028-05-06": "Kurban Bayramı 3. Gün",
        "2028-05-07": "Kurban Bayramı 4. Gün",
        "2028-05-25": "Hicri Yılbaşı (1450)",
        "2028-06-03": "Aşure Günü",
        "2028-08-03": "Mevlid Kandili",
        "2028-10-23": "Regaib Kandili",
        "2028-12-13": "Miraç Kandili",
        "2028-12-31": "Berat Kandili",

        "2029-01-16": "Ramazan Başlangıcı",
        "2029-02-11": "Kadir Gecesi",
        "2029-02-15": "Ramazan Bayramı 1. Gün",
        "2029-02-16": "Ramazan Bayramı 2. Gün",
        "2029-02-17": "Ramazan Bayramı 3. Gün",
        "2029-04-23": "Kurban Bayramı 1. Gün",
        "2029-04-24": "Kurban Bayramı 2. Gün",
        "2029-04-25": "Kurban Bayramı 3. Gün",
        "2029-04-26": "Kurban Bayramı 4. Gün",
        "2029-05-14": "Hicri Yılbaşı (1451)",
        "2029-05-23": "Aşure Günü",
        "2029-07-23": "Mevlid Kandili",
        "2029-10-12": "Regaib Kandili",
        "2029-12-02": "Miraç Kandili",
        "2029-12-20": "Berat Kandili",

        "2030-01-05": "Ramazan Başlangıcı (1. Dönem)",
        "2030-01-31": "Kadir Gecesi",
        "2030-02-04": "Ramazan Bayramı 1. Gün",
        "2030-02-05": "Ramazan Bayramı 2. Gün",
        "2030-02-06": "Ramazan Bayramı 3. Gün",
        "2030-04-12": "Kurban Bayramı 1. Gün",
        "2030-04-13": "Kurban Bayramı 2. Gün",
        "2030-04-14": "Kurban Bayramı 3. Gün",
        "2030-04-15": "Kurban Bayramı 4. Gün",
        "2030-05-03": "Hicri Yılbaşı (1452)",
        "2030-05-12": "Aşure Günü",
        "2030-07-12": "Mevlid Kandili",
        "2030-10-02": "Regaib Kandili",
        "2030-11-21": "Miraç Kandili",
        "2030-12-09": "Berat Kandili",
        "2030-12-26": "Ramazan Başlangıcı (2. Dönem)",

        "2031-01-21": "Kadir Gecesi",
        "2031-01-25": "Ramazan Bayramı 1. Gün",
        "2031-01-26": "Ramazan Bayramı 2. Gün",
        "2031-01-27": "Ramazan Bayramı 3. Gün",
        "2031-04-02": "Kurban Bayramı 1. Gün",
        "2031-04-03": "Kurban Bayramı 2. Gün",
        "2031-04-04": "Kurban Bayramı 3. Gün",
        "2031-04-05": "Kurban Bayramı 4. Gün",
        "2031-04-23": "Hicri Yılbaşı (1453)",
        "2031-05-02": "Aşure Günü",
        "2031-07-01": "Mevlid Kandili",
        "2031-09-19": "Regaib Kandili",
        "2031-11-10": "Miraç Kandili",
        "2031-11-28": "Berat Kandili",
        "2031-11-15": "Ramazan Başlangıcı",

        "2032-01-10": "Kadir Gecesi",
        "2032-01-14": "Ramazan Bayramı 1. Gün",
        "2032-01-15": "Ramazan Bayramı 2. Gün",
        "2032-01-16": "Ramazan Bayramı 3. Gün",
        "2032-03-21": "Kurban Bayramı 1. Gün",
        "2032-03-22": "Kurban Bayramı 2. Gün",
        "2032-03-23": "Kurban Bayramı 3. Gün",
        "2032-03-24": "Kurban Bayramı 4. Gün",
        "2032-04-11": "Hicri Yılbaşı (1454)",
        "2032-04-20": "Aşure Günü",
        "2032-06-19": "Mevlid Kandili",
        "2032-09-08": "Regaib Kandili",
        "2032-10-29": "Miraç Kandili",
        "2032-11-16": "Berat Kandili",
        "2032-12-04": "Ramazan Başlangıcı"
    },

    // Hatırlatıcı notları (localStorage'dan yüklenir)
    _hatirlaticiNotlari: {},

    // Hatırlatıcı not ekleme fonksiyonları
    loadHatirlaticiNotlari() {
        const saved = localStorage.getItem('dm_hatirlatici_notlari');
        if (saved) {
            try {
                this._hatirlaticiNotlari = JSON.parse(saved);
            } catch (e) {
                console.error('Hatırlatıcı notları yüklenirken hata:', e);
                this._hatirlaticiNotlari = {};
            }
        }
    },

    saveHatirlaticiNotlari() {
        localStorage.setItem('dm_hatirlatici_notlari', JSON.stringify(this._hatirlaticiNotlari));
    },

    addHatirlaticiNot(date, note) {
        if (!this._hatirlaticiNotlari[date]) {
            this._hatirlaticiNotlari[date] = [];
        }
        this._hatirlaticiNotlari[date].push({
            id: Date.now(),
            note: note,
            createdAt: new Date().toISOString()
        });
        this.saveHatirlaticiNotlari();
    },

    deleteHatirlaticiNot(date, noteId) {
        if (this._hatirlaticiNotlari[date]) {
            this._hatirlaticiNotlari[date] = this._hatirlaticiNotlari[date].filter(n => n.id !== noteId);
            if (this._hatirlaticiNotlari[date].length === 0) {
                delete this._hatirlaticiNotlari[date];
            }
            this.saveHatirlaticiNotlari();
        }
    },

    getHatirlaticiNotlari(date) {
        return this._hatirlaticiNotlari[date] || [];
    },

    // Normal takvim verisi (2027-2032) - Dinamik olarak oluşturulacak
    _normalTakvimVerisi: null,

    // Normal takvimi oluştur (2027-2032)
    createNormalCalendar(startYear, endYear) {
        const calendar = {};
        const months = [
            'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
            'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
        ];
        const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

        for (let year = startYear; year <= endYear; year++) {
            for (let month = 0; month < 12; month++) {
                const days = (month === 1 && ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)) ? 29 : daysInMonth[month];
                for (let day = 1; day <= days; day++) {
                    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    calendar[dateKey] = {
                        day: day,
                        month: months[month],
                        year: year,
                        isHoliday: false,
                        notes: []
                    };
                }
            }
        }
        return calendar;
    },

    getNormalCalendar() {
        if (!this._normalTakvimVerisi) {
            this._normalTakvimVerisi = this.createNormalCalendar(2027, 2032);
        }
        return this._normalTakvimVerisi;
    },

    showGreenOverlay(show) {
        const overlay = document.getElementById('islami-green-overlay');
        if (overlay) {
            if (show) {
                overlay.classList.add('active');
            } else {
                overlay.classList.remove('active');
            }
        }
    },

    setPresetBg(preset) {
        const presets = {
            'default': 'linear-gradient(135deg,#0f2027,#2c5364)',
            'ayasofya': 'url("https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=1920&q=80")',
            'sultanahmet': 'url("https://images.unsplash.com/photo-1527838832700-5059252407fa?w=1920&q=80")',
            'kabe': 'url("https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Kaaba_at_Masjid_al-Haram_in_2021.jpg/1920px-Kaaba_at_Masjid_al-Haram_in_2021.jpg")',
            'mescidaksa': 'url("https://images.pexels.com/photos/5499816/pexels-photo-5499816.jpeg?auto=compress&cs=tinysrgb&w=1920")',
            'mescidinebevi': 'url("https://img.magnific.com/premium-photo/madinah-masjid-al-nabawi-nabawi-mosque-mosque-prophet-medina_715714-374.jpg?semt=ais_hybrid&w=1920&q=80")',
            'green': 'radial-gradient(ellipse at 20% 30%, #145a32 0%, #0a2f1a 50%), radial-gradient(ellipse at 80% 70%, #1a7a42 0%, #0a2f1a 50%)'
        };

        const bg = presets[preset];
        if (bg) {
            document.body.style.backgroundImage = bg;
            document.documentElement.style.setProperty('--app-bg-image', bg);
            document.documentElement.style.setProperty('--app-bg-size', 'cover');
            document.documentElement.style.setProperty('--app-bg-position', 'center');
            
            // LocalStorage'a kaydet
            localStorage.setItem('dm_custom_bg', bg);
            localStorage.setItem('dm_bg_size', 'cover');
            localStorage.setItem('dm_bg_position', 'center');
            
            // Özel tema resimlerini temizle (hazır tema seçince özel tema devre dışı kalsın)
            localStorage.removeItem('dm_bg_editor_images');
            
            // Yeşil overlay'i gizle (özel arka plan seçince)
            this.showGreenOverlay(false);
        }
    },

    showLoadingState(show) {
        const locationName = document.getElementById('location-name');
        const countdown = document.getElementById('prayer-countdown');
        const nextPrayerName = document.getElementById('next-prayer-name');
        const grid = document.getElementById('prayer-times-grid');

        if (show) {
            if (locationName) locationName.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Yükleniyor...';
            if (countdown) countdown.innerText = '--:--:--';
            if (nextPrayerName) nextPrayerName.innerText = 'Vakit Yükleniyor...';
            if (grid) grid.innerHTML = '<div style="text-align:center; padding:40px; color:var(--text-muted);"><i class="fa-solid fa-spinner fa-spin" style="font-size:24px; margin-bottom:10px;"></i><br>Namaz vakitleri yükleniyor...</div>';
        } else {
            const locEl = document.getElementById('location-name');
            if (locEl && this.selectedCity) {
                locEl.innerText = this.selectedDistrict
                    ? `${this.selectedCity}, ${this.selectedDistrict}`
                    : this.selectedCity;
            }
            if (this.prayerTimes) {
                this.updatePrayerUI();
            }
        }
    },

    showErrorMessage(message) {
        const grid = document.getElementById('prayer-times-grid');
        if (grid) {
            grid.innerHTML = `<div style="text-align:center; padding:40px; color:var(--gold-primary);"><i class="fa-solid fa-triangle-exclamation" style="font-size:24px; margin-bottom:10px;"></i><br>${message}</div>`;
        }
    },

    clearExpiredCache() {
        // Tüm ezan_vakit ile başlayan cache key'lerini kontrol et
        const today = this.getTurkeyNow();
        const todayKey = this.getDateKey(today);

        // Ezan çalma durumunu sıfırla
        this._ezanPlayedToday = {};
        this._lastPrayerAlerted = null;
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('ezan_vakit_')) {
                try {
                    const data = JSON.parse(localStorage.getItem(key));
                    if (data && data[0]) {
                        const cachedDate = data[0].date || data[0].datetime;
                        if (cachedDate) {
                            const cachedDateKey = this.parseApiDateKey(cachedDate) || this.getDateKey(new Date(cachedDate));
                            if (cachedDateKey !== todayKey) {
                                console.log('[Cache Cleanup] Eski cache siliniyor:', key);
                                localStorage.removeItem(key);
                            }
                        }
                    }
                } catch (e) {
                    // Parse hatası olan key'i sil
                    console.log('[Cache Cleanup] Bozuk cache siliniyor:', key);
                    localStorage.removeItem(key);
                }
            }
        }
    },

    playAdhan(prayerName) {
        // Ezan ses dosyaları - her vakit için farklı makam
        const adhanUrls = {
            'İmsak': 'https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/mishary-rashid-alafasy/mishary-rashid-alafasy-adhan-fajr.mp3',
            'Güneş': 'https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/mishary-rashid-alafasy/mishary-rashid-alafasy-adhan-fajr.mp3',
            'Öğle': 'https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/mishary-rashid-alafasy/mishary-rashid-alafasy-adhan-dhuhr.mp3',
            'İkindi': 'https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/mishary-rashid-alafasy/mishary-rashid-alafasy-adhan-asr.mp3',
            'Akşam': 'https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/mishary-rashid-alafasy/mishary-rashid-alafasy-adhan-maghrib.mp3',
            'Yatsı': 'https://media.blubrry.com/muslim_central_quran/podcasts.qurancentral.com/mishary-rashid-alafasy/mishary-rashid-alafasy-adhan-isha.mp3'
        };

        const url = adhanUrls[prayerName];
        if (!url) return;

        try {
            const audio = new Audio(url);
            audio.volume = 0.7;
            audio.play().catch(e => console.log('[Ezan] Çalınamadı:', e.message));
            console.log(`[Ezan] ${prayerName} ezanı çalınıyor`);
        } catch (e) {
            console.error('[Ezan] Hata:', e);
        }
    },

    showPrayerAlert(prayerName) {
        // Ezan çaldığında bildirim göster
        const alertDiv = document.createElement('div');
        alertDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, rgba(212, 175, 55, 0.95), rgba(180, 140, 40, 0.95));
            color: #1a1a1a;
            padding: 20px 30px;
            border-radius: 16px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
            z-index: 10000;
            font-weight: 700;
            font-size: 18px;
            animation: slideIn 0.5s ease-out;
        `;
        alertDiv.innerHTML = `<i class="fa-solid fa-mosque"></i> ${prayerName} Ezanı Okunuyor`;
        document.body.appendChild(alertDiv);

        // 5 saniye sonra kaldır
        setTimeout(() => {
            alertDiv.style.animation = 'slideOut 0.5s ease-in';
            setTimeout(() => alertDiv.remove(), 500);
        }, 5000);

        // Animasyon stilleri
        if (!document.getElementById('adhan-alert-styles')) {
            const style = document.createElement('style');
            style.id = 'adhan-alert-styles';
            style.innerHTML = `
                @keyframes slideIn {
                    from { transform: translateX(400px); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(400px); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    },

    async init() {
        // Load settings
        const savedTheme = localStorage.getItem('islamic_theme') || 'male';
        this.setGender(savedTheme);

        // Overlay'i başlangıçta kapat
        this.showGreenOverlay(false);
        
        // mezhep-select kaldırıldı, eğer varsa yoksay
        const mezhepEl = document.getElementById('mezhep-select');
        if (mezhepEl) mezhepEl.value = this.selectedMezhep;

        this.geminiKey = localStorage.getItem('gemini_api_key');
        
        this.selectedCity = localStorage.getItem('dm_city') || "Kocaeli";
        this.selectedDistrict = localStorage.getItem('dm_dist') || "Körfez";

        const savedBg = localStorage.getItem('dm_custom_bg');
        if (savedBg) document.documentElement.style.setProperty('--app-bg-image', savedBg);
        const savedBgPosition = localStorage.getItem('dm_bg_position');
        if (savedBgPosition) document.documentElement.style.setProperty('--app-bg-position', savedBgPosition);
        const savedBgSize = localStorage.getItem('dm_bg_size');
        if (savedBgSize) document.documentElement.style.setProperty('--app-bg-size', savedBgSize);

        const savedWeatherKey = localStorage.getItem('dm_openweather_key');
        if (savedWeatherKey) {
            const weatherInput = document.getElementById('weather-api-key');
            if (weatherInput) weatherInput.value = savedWeatherKey;
        }

        // Ezan sesi ayarını yükle
        const savedEzanSound = localStorage.getItem('dm_ezan_sound');
        this._ezanSoundEnabled = savedEzanSound !== 'false';
        this.updateEzanSoundButtonUI();

        this.updateDailyContent();
        this.lastSeenDateKey = this.getDateKey(this.getTurkeyNow());
        await this.initLocation();
        
        // Start timers
        this.startPrayerUpdateTimer();
    },

    getTurkeyNow() {
        // Türkiye saati UTC+3, sistem saati yerel ise direkt kullanabiliriz
        // Eğer sistem saati UTC ise +3 saat eklemeliyiz
        const now = new Date();
        const offset = now.getTimezoneOffset(); // dakika cinsinden offset (UTC'den fark)
        // getTimezoneOffset() UTC'den dakika farkını döner, Türkiye UTC+3 ise -180 döner
        // Eğer offset -180 değilse, Türkiye saati için düzeltme yapmalıyız
        if (offset !== -180) {
            // Türkiye UTC+3, offset'i düzelt
            const trOffset = 3 * 60 * 60 * 1000; // +3 saat
            const localOffset = offset * 60 * 1000; // milisaniyeye çevir
            return new Date(now.getTime() - localOffset + trOffset);
        }
        return now;
    },

    getDateKey(d) {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    },

    parseApiDateKey(dateStr) {
        if (!dateStr) return null;
        const str = String(dateStr);
        const isoMatch = str.match(/^(\d{4}-\d{2}-\d{2})/);
        if (isoMatch) return isoMatch[1];
        const d = new Date(str);
        if (Number.isNaN(d.getTime())) return null;
        return this.getDateKey(d);
    },

    normalizeLocationText(text) {
        return (text || '').toLocaleLowerCase('tr-TR').replace(/[\s\-_.]/g, '');
    },

    async fetchWithTimeout(url, options = {}, timeoutMs = 4000) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
        const externalSignal = options.signal;
        if (externalSignal) {
            if (externalSignal.aborted) {
                clearTimeout(timeoutId);
                controller.abort();
            } else {
                externalSignal.addEventListener('abort', () => controller.abort(), { once: true });
            }
        }
        try {
            return await fetch(url, { ...options, signal: controller.signal });
        } finally {
            clearTimeout(timeoutId);
        }
    },

    // ============ LOCATION & PRAYER TIMES ============
    async loadProvincesFromApi() {
        const cacheKey = 'imsakiyem_provinces_v2';
        try {
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (parsed.ts && Date.now() - parsed.ts < 7 * 24 * 60 * 60 * 1000 && Array.isArray(parsed.data) && parsed.data.length) {
                    return parsed.data;
                }
            }
        } catch (_) { /* cache okunamadı */ }

        const res = await this.fetchWithTimeout(
            `${this.PRAYER_API_BASE}/api/locations/states?countryId=2`,
            { cache: 'no-store' },
            this.PRAYER_API_TIMEOUT
        );
        if (!res.ok) throw new Error(`İl listesi alınamadı (${res.status})`);
        const json = await res.json();
        const data = json.data || [];
        if (!data.length) throw new Error('İl listesi boş');
        localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data }));
        return data;
    },

    async loadDistrictsFromApi(stateId) {
        const cacheKey = `imsakiyem_districts_v2_${stateId}`;
        try {
            const cached = localStorage.getItem(cacheKey);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (parsed.ts && Date.now() - parsed.ts < 7 * 24 * 60 * 60 * 1000 && Array.isArray(parsed.data) && parsed.data.length) {
                    return parsed.data;
                }
            }
        } catch (_) { /* cache okunamadı */ }

        const res = await this.fetchWithTimeout(
            `${this.PRAYER_API_BASE}/api/locations/districts?stateId=${encodeURIComponent(stateId)}`,
            { cache: 'no-store' },
            this.PRAYER_API_TIMEOUT
        );
        if (!res.ok) throw new Error(`İlçe listesi alınamadı (${res.status})`);
        const json = await res.json();
        const data = json.data || [];
        if (data.length) {
            localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data }));
        }
        return data;
    },

    async initLocation() {
        const provSelect = document.getElementById('province');
        if (!provSelect) return;
        provSelect.innerHTML = '<option value="">Yükleniyor...</option>';

        try {
            this.provinces = await this.loadProvincesFromApi();
            this.renderProvincesFromApi();

            const savedStateId = localStorage.getItem('dm_state_id');
            const savedDistrictId = localStorage.getItem('dm_district_id');
            const savedProvinceName = localStorage.getItem('dm_province') || localStorage.getItem('dm_city');

            if (savedStateId && this.provinces.some(p => String(p._id) === String(savedStateId))) {
                provSelect.value = savedStateId;
            } else if (savedProvinceName) {
                const target = this.normalizeLocationText(savedProvinceName);
                const found = this.provinces.find(p =>
                    this.normalizeLocationText(p.name) === target ||
                    this.normalizeLocationText(p.name_en) === target
                );
                if (found) provSelect.value = found._id;
            }

            const savedDistrictName = localStorage.getItem('dm_district') || localStorage.getItem('dm_dist');
            await this.updateDistricts(savedDistrictName, savedDistrictId);
        } catch (e) {
            console.error('Konum yükleme hatası (API):', e);
            await this.initLocationFallback();
        }
    },

    renderProvincesFromApi() {
        const provSelect = document.getElementById('province');
        if (!provSelect || !this.provinces?.length) return;
        const sorted = [...this.provinces].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'tr'));
        provSelect.innerHTML = '<option value="">İl Seçiniz</option>' +
            sorted.map(p => `<option value="${p._id}">${p.name}</option>`).join('');
    },

    async initLocationFallback() {
        try {
            if (typeof TURKEY_LOCATIONS !== 'undefined') {
                this.allLocations = TURKEY_LOCATIONS;
            } else {
                const res = await this.fetchWithTimeout('diyanet_locations.json', {}, this.PRAYER_API_TIMEOUT);
                this.allLocations = await res.json();
            }
            this.renderProvinces();

            const savedProvince = localStorage.getItem('dm_province') || localStorage.getItem('dm_city') || 'KOCAELI';
            const savedDistrictId = localStorage.getItem('dm_district_id');
            const savedDistrict = localStorage.getItem('dm_district') || localStorage.getItem('dm_dist') || 'KORFEZ';

            const provinceSelect = document.getElementById('province');
            const targetProvince = this.normalizeLocationText(savedProvince);
            const matchOption = [...provinceSelect.options].find(o =>
                o.value === savedProvince || this.normalizeLocationText(o.value) === targetProvince
            );
            provinceSelect.value = matchOption ? matchOption.value : 'KOCAELI';
            this.selectedCity = provinceSelect.value;
            await this.updateDistrictsLegacy(savedDistrict, savedDistrictId);
        } catch (err) {
            console.error('Konum yedek yükleme hatası:', err);
            this.renderProvincesFallback();
        }
    },

    renderProvinces() {
        const provSelect = document.getElementById('province');
        // Benzersiz illeri al ve sırala
        const provinces = [...new Set(this.allLocations.map(item => item.State))].sort((a,b) => a.localeCompare(b, 'tr'));
        
        provSelect.innerHTML = '<option value="">İl Seçiniz</option>' + 
            provinces.map(p => `<option value="${p}">${p}</option>`).join('');
    },

    renderProvincesFallback() {
        const provSelect = document.getElementById('province');
        const fallback = ["ISTANBUL", "ANKARA", "IZMIR", "BURSA", "ANTALYA", "KONYA", "ADANA", "KOCAELI"];
        provSelect.innerHTML = '<option value="">İl Seçiniz (Yedek)</option>' + 
            fallback.map(p => `<option value="${p}">${p}</option>`).join('');
    },

    async updateDistricts(defaultDistrictName = null, defaultDistrictId = null) {
        const provSelect = document.getElementById('province');
        const distSelect = document.getElementById('district');
        if (!provSelect || !distSelect) return;

        const stateId = provSelect.value;
        if (!stateId) {
            distSelect.innerHTML = '<option value="">İlçe Seçiniz</option>';
            return;
        }

        if (this.provinces?.length && this.provinces.some(p => String(p._id) === String(stateId))) {
            const province = this.provinces.find(p => String(p._id) === String(stateId));
            this.selectedCity = province?.name || '';
            localStorage.setItem('dm_state_id', stateId);
            localStorage.setItem('dm_province', this.selectedCity);
            localStorage.setItem('dm_city', this.selectedCity);

            distSelect.innerHTML = '<option value="">Yükleniyor...</option>';
            try {
                this.districts = await this.loadDistrictsFromApi(stateId);
            } catch (e) {
                console.error('İlçe listesi hatası:', e);
                this.districts = [];
            }

            if (!this.districts.length) {
                distSelect.innerHTML = '<option value="">İlçe bulunamadı</option>';
                return;
            }

            distSelect.innerHTML = [...this.districts]
                .sort((a, b) => (a.name || '').localeCompare(b.name || '', 'tr'))
                .map(d => `<option value="${d._id}">${d.name}</option>`)
                .join('');

            if (defaultDistrictId && this.districts.some(d => String(d._id) === String(defaultDistrictId))) {
                distSelect.value = defaultDistrictId;
            } else if (defaultDistrictName) {
                const target = this.normalizeLocationText(defaultDistrictName);
                const found = this.districts.find(d =>
                    this.normalizeLocationText(d.name) === target ||
                    this.normalizeLocationText(d.name_en) === target
                );
                if (found) distSelect.value = found._id;
            }

            const selected = distSelect.options[distSelect.selectedIndex];
            this.selectedDistrict = selected?.text || '';
            this.selectedDistrictId = distSelect.value || '';
        } else {
            await this.updateDistrictsLegacy(defaultDistrictName, defaultDistrictId);
            return;
        }

        localStorage.setItem('dm_district', this.selectedDistrict);
        localStorage.setItem('dm_dist', this.selectedDistrict);
        localStorage.setItem('dm_district_id', this.selectedDistrictId);

        if (this.selectedDistrictId) {
            if (this._debounceTimer) clearTimeout(this._debounceTimer);
            if (this._abortController) this._abortController.abort();
            this._debounceTimer = setTimeout(() => this.fetchPrayerTimes(), 400);
        }
    },

    async updateDistrictsLegacy(defaultDistrictName = null, defaultDistrictId = null) {
        const province = document.getElementById('province').value;
        const distSelect = document.getElementById('district');
        
        if (!province) {
            distSelect.innerHTML = '<option value="">İlçe Seçiniz</option>';
            return;
        }

        this.selectedCity = province;
        localStorage.setItem('dm_province', province);

        const districts = this.allLocations
            .filter(item => item.State === province)
            .sort((a,b) => a.City.localeCompare(b.City, 'tr'));

        distSelect.innerHTML = districts.map(d => `<option value="${d.CityID}">${d.City}</option>`).join('');
        
        if (defaultDistrictId && districts.some(d => String(d.CityID) === String(defaultDistrictId))) {
            distSelect.value = defaultDistrictId;
        } else if (defaultDistrictName) {
            const target = this.normalizeLocationText(defaultDistrictName);
            const found = districts.find(d => this.normalizeLocationText(d.City) === target);
            if (found) distSelect.value = found.CityID;
        } else if (districts.length > 0) {
            distSelect.value = districts[0].CityID;
        }

        const selected = distSelect.options[distSelect.selectedIndex];
        this.selectedDistrict = selected?.text;
        this.selectedDistrictId = distSelect.value;
        
        localStorage.setItem('dm_district', this.selectedDistrict);
        localStorage.setItem('dm_dist', this.selectedDistrict);
        localStorage.setItem('dm_district_id', this.selectedDistrictId);
        
        // İl seçildiğinde de namaz vakitlerini çek - 400ms debounce ile
        if (this.selectedDistrictId) {
            // Önceki debounce timer'ı iptal et
            if (this._debounceTimer) {
                clearTimeout(this._debounceTimer);
            }
            // Önceki API isteğini iptal et
            if (this._abortController) {
                this._abortController.abort();
            }
            // 400ms sonra yeni istek tetikle
            this._debounceTimer = setTimeout(() => {
                this.fetchPrayerTimes();
            }, 400);
        }
    },

    // İlçe değiştiğinde çağrılan fonksiyon (HTML'den)
    onDistrictChange() {
        const distSelect = document.getElementById('district');
        const selected = distSelect.options[distSelect.selectedIndex];
        this.selectedDistrict = selected?.text;
        this.selectedDistrictId = distSelect.value;
        
        localStorage.setItem('dm_district', this.selectedDistrict);
        localStorage.setItem('dm_district_id', this.selectedDistrictId);
        
        // İlçe seçildiğinde namaz vakitlerini güncelle - 400ms debounce ile
        if (this.selectedDistrictId) {
            // Önceki debounce timer'ı iptal et
            if (this._debounceTimer) {
                clearTimeout(this._debounceTimer);
            }
            // Önceki API isteğini iptal et
            if (this._abortController) {
                this._abortController.abort();
            }
            // 400ms sonra yeni istek tetikle
            this._debounceTimer = setTimeout(() => {
                this.fetchPrayerTimes();
            }, 400);
        }
    },

    async fetchPrayerTimes(retryCount = 0) {
        const districtId = this.selectedDistrictId;
        if (!districtId) {
            this._isLoading = false;
            return;
        }

        const requestId = ++this._prayerFetchId;

        this._isLoading = true;
        this.showLoadingState(true);

        const today = this.getTurkeyNow();
        const dateKey = this.getDateKey(today);
        const cacheKey = `ezan_vakit_${districtId}_${dateKey}`;

        const cachedData = localStorage.getItem(cacheKey);

        if (cachedData && retryCount === 0) {
            try {
                const parsed = JSON.parse(cachedData);
                const cachedDate = parsed[0]?.date || parsed[0]?.datetime;
                const cachedDateKey = this.parseApiDateKey(cachedDate);
                if (cachedDateKey === dateKey) {
                    console.log('[Cache] Güncel cache bulundu, kullanılıyor:', cacheKey);
                    this.applyPrayerData(parsed);
                    this.fetchWeeklyTimes(districtId);
                    this._isLoading = false;
                    this.showLoadingState(false);
                    return;
                }
                localStorage.removeItem(cacheKey);
            } catch (err) {
                console.warn('[Cache] Parse error:', err);
                localStorage.removeItem(cacheKey);
            }
        }

        if (this._abortController) {
            this._abortController.abort();
        }
        this._abortController = new AbortController();
        const signal = this._abortController.signal;

        const MAX_RETRY = 2;
        const retryDelays = [1500, 3000];
        const timeoutMs = this.PRAYER_API_TIMEOUT;

        try {
            const res = await this.fetchWithTimeout(
                `${this.PRAYER_API_BASE}/api/prayer-times/${districtId}/daily`,
                { signal, cache: 'no-store' },
                timeoutMs
            );

            if (requestId !== this._prayerFetchId) return;

            if (!res.ok) {
                if (res.status === 429) {
                    throw new Error("API limiti aşıldı (429). Lütfen birkaç dakika bekleyin.");
                } else if (res.status >= 500) {
                    throw new Error(`Sunucu hatası (${res.status}). Lütfen daha sonra tekrar deneyin.`);
                } else {
                    throw new Error(`HTTP ${res.status}`);
                }
            }

            const response = await res.json();
            const data = response.data || response;
            
            if (data && data.length > 0) {
                localStorage.setItem(cacheKey, JSON.stringify(data));
                this.applyPrayerData(data);
                this._isLoading = false;
                this.showLoadingState(false);
                this.fetchWeeklyTimes(districtId);
            } else {
                throw new Error("Vakitler bulunamadı");
            }
        } catch (e) { 
            if (requestId !== this._prayerFetchId) return;

            this._isLoading = false;
            this.showLoadingState(false);

            if (e.name === 'AbortError') {
                console.log('[API] İstek iptal edildi veya zaman aşımına uğradı');
                if (retryCount < MAX_RETRY - 1) {
                    setTimeout(() => this.fetchPrayerTimes(retryCount + 1), retryDelays[retryCount]);
                } else {
                    this.showErrorMessage('Namaz vakitleri yüklenemedi. Lütfen il/ilçe seçip tekrar deneyin.');
                }
                return;
            }

            console.error('[API] Hata:', e.message);
            this.showErrorMessage(e.message || "Namaz vakitleri yüklenirken bir hata oluştu.");

            if (retryCount < MAX_RETRY - 1) {
                setTimeout(() => this.fetchPrayerTimes(retryCount + 1), retryDelays[retryCount]);
            }
        }
    },

    applyPrayerData(data) {
        const now = this.getTurkeyNow();
        const todayKey = this.getDateKey(now);
        const record = data.find(r => this.parseApiDateKey(r.date || r.datetime) === todayKey) || data[0];
        if (!record) return;

        const cleanTime = (t) => {
            const str = String(t).trim();
            const match = str.match(/\d{1,2}:\d{2}/);
            return match ? match[0] : '--:--';
        };

        const times = record.times || record;
        this.prayerTimes = {
            Imsak: cleanTime(times.imsak),
            Sunrise: cleanTime(times.gunes),
            Dhuhr: cleanTime(times.ogle),
            Asr: cleanTime(times.ikindi),
            Maghrib: cleanTime(times.aksam),
            Isha: cleanTime(times.yatsi)
        };
        
        this.updatePrayerUI();
        this.startCountdown();
        this.checkKeraha();
        
        const locEl = document.getElementById('location-name');
        if (locEl) locEl.innerText = `${this.selectedCity}, ${this.selectedDistrict}`;
    },

    getPrayerRecordByDate(dataArray, targetDate) {
        // API'den gelen verilerden belirli bir tarihe ait kaydı bul
        if (!dataArray || !Array.isArray(dataArray) || dataArray.length === 0) {
            return null;
        }
        
        const targetKey = this.getDateKey(targetDate);
        
        // Her kaydı kontrol et ve tarih eşleşmesini bul
        for (const record of dataArray) {
            if (!record) continue;
            
            // Farklı tarih formatlarını destekle
            let recordDate;
            if (record.date) {
                recordDate = new Date(record.date);
            } else if (record.datetime) {
                recordDate = new Date(record.datetime);
            } else if (record.timestamp) {
                recordDate = new Date(record.timestamp);
            } else {
                continue;
            }
            
            if (isNaN(recordDate.getTime())) continue;
            
            const recordKey = this.getDateKey(recordDate);
            if (recordKey === targetKey) {
                return record;
            }
        }
        
        // Eğer tam eşleşme bulunamazsa, ilk kaydı döndür (fallback)
        return dataArray[0];
    },

    formatDate(dateStr) {
        // API'den gelen tarihi DD.MM.YYYY formatına çevir
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) {
                // Eğer Date parse edilemezse, string olarak kabul et
                return dateStr;
            }
            const day = date.getDate().toString().padStart(2, '0');
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const year = date.getFullYear();
            return `${day}.${month}.${year}`;
        } catch (e) {
            return dateStr;
        }
    },

    isToday(dateStr) {
        try {
            const date = new Date(dateStr);
            const nowTR = this.getTurkeyNow();
            return date.getDate() === nowTR.getDate() && 
                   date.getMonth() === nowTR.getMonth() && 
                   date.getFullYear() === nowTR.getFullYear();
        } catch (e) {
            return false;
        }
    },

    async fetchWeeklyTimes(districtId) {
        if (!districtId) return;
        
        // Tarih bazlı cache key oluştur
        const today = this.getTurkeyNow();
        const dateKey = this.getDateKey(today);
        const cacheKey = `ezan_vakit_weekly_${districtId}_${dateKey}`;

        // Gece 00:00 kontrolü
        const cachedData = localStorage.getItem(cacheKey);
        if (cachedData) {
            try {
                const parsed = JSON.parse(cachedData);
                const cachedDate = parsed[0]?.date || parsed[0]?.datetime;
                if (cachedDate) {
                    const cachedDateKey = this.parseApiDateKey(cachedDate) || this.getDateKey(new Date(cachedDate));
                    if (cachedDateKey === dateKey) {
                        console.log('[Cache Weekly] Güncel cache bulundu');
                        this.applyWeeklyData(parsed);
                        return;
                    } else {
                        console.log('[Cache Weekly] Eski cache temizleniyor');
                        localStorage.removeItem(cacheKey);
                    }
                }
            } catch (e) {
                localStorage.removeItem(cacheKey);
            }
        }

        try {
            const res = await this.fetchWithTimeout(
                `${this.PRAYER_API_BASE}/api/prayer-times/${districtId}/weekly`,
                { cache: 'no-store' },
                this.PRAYER_API_TIMEOUT
            );
            const response = await res.json();
            const data = response.data || response;
            
            if (data && data.length > 0) {
                localStorage.setItem(cacheKey, JSON.stringify(data));
                console.log('[Cache Weekly] Yeni veri cache\'lendi');
                this.applyWeeklyData(data);
            } else {
                const tbody = document.querySelector('#weekly-times-table tbody');
                if (tbody && !tbody.innerHTML) {
                    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:20px;">Haftalık vakitler bulunamadı</td></tr>';
                }
            }
        } catch (e) {
            console.error("Haftalık vakitler hatası:", e);
            const tbody = document.querySelector('#weekly-times-table tbody');
            if (tbody && !tbody.innerHTML) {
                tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:20px;">Haftalık vakitler yüklenirken hata oluştu</td></tr>';
            }
        }
    },

    applyWeeklyData(data) {
        const tbody = document.querySelector('#weekly-times-table tbody');
        if (!tbody) {
            console.error('Haftalık vakitler tablosu bulunamadı');
            return;
        }
        tbody.innerHTML = '';
        
        if (data && data.length > 0) {
            const nowTR = this.getTurkeyNow();
            const todayKey = this.getDateKey(nowTR);
            
            const weekdayTR = {
                1: 'Pzt',
                2: 'Sal',
                3: 'Çar',
                4: 'Per',
                5: 'Cum',
                6: 'Cts',
                0: 'Paz'
            };

            // Geçmiş günleri sil, yarından itibaren gelecek 7 günü sırayla göster
            const upcoming = data
                .map(d => {
                    try {
                        const dateKey = this.parseApiDateKey(d.date || d.datetime);
                        const dateObj = dateKey ? new Date(dateKey + 'T12:00:00') : new Date(d.date);
                        return { day: d, dateObj, dateKey };
                    } catch {
                        return { day: d, dateObj: null, dateKey: null };
                    }
                })
                .filter(x => x.dateObj && !isNaN(x.dateObj.getTime()))
                .filter(x => x.dateKey > todayKey) // Bugünden değil, yarından başla
                .sort((a, b) => a.dateObj - b.dateObj)
                .slice(0, 7);

            upcoming.forEach(({ day, dateKey }) => {
                const times = day.times || day;
                const formattedDate = this.formatDate(day.date);
                const wday = weekdayTR[new Date(day.date).getDay()] || '';

                const row = document.createElement('tr');
                
                if (dateKey === todayKey) {
                    row.style.backgroundColor = 'rgba(212, 175, 55, 0.2)';
                    row.style.fontWeight = 'bold';
                }

                row.innerHTML = `
                    <td>${formattedDate} <br><small>${wday}</small></td>
                    <td>${times.imsak || '--'}</td>
                    <td>${times.gunes || '--'}</td>
                    <td>${times.ogle || '--'}</td>
                    <td>${times.ikindi || '--'}</td>
                    <td>${times.aksam || '--'}</td>
                    <td>${times.yatsi || '--'}</td>
                `;
                tbody.appendChild(row);
            });
        } else {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:20px;">Haftalık vakitler yüklenemedi</td></tr>';
        }
    },

    checkKeraha() {
        const v = this.prayerTimes;
        if (!v) return;
        const now = this.getTurkeyNow();
        const curMin = now.getHours() * 60 + now.getMinutes();

        const toMin = (t) => {
            const [h, m] = t.split(':').map(Number);
            return h * 60 + m;
        };

        const sunrise = toMin(v.Sunrise);
        const dhuhr = toMin(v.Dhuhr);
        const maghrib = toMin(v.Maghrib);

        let msg = "";
        let isDanger = false;

        // Keraha vakitleri (Güneş doğuşu uyarısı kaldırıldı, sadece öğle ve akşam)
        if (curMin >= dhuhr - 45 && curMin < dhuhr) {
            msg = "Şu an Kerahat vaktidir (Güneş tepede). Farz namaz kılınması mekruhtur.";
        } else if (curMin >= maghrib - 45 && curMin < maghrib) {
            msg = "Şu an Kerahat vaktidir (Güneş batıyor). Sadece o günün ikindi namazı kılınabilir.";
            isDanger = true;
        }

        const warnEl = document.getElementById('keraha-warn-container');
        if (msg) {
            if (!warnEl) {
                const div = document.createElement('div');
                div.id = 'keraha-warn-container';
                div.className = `keraha-warning ${isDanger ? 'keraha-danger' : ''}`;
                div.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> <span>${msg}</span>`;
                const target = document.querySelector('.current-prayer');
                if (target) target.appendChild(div);
            } else {
                warnEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> <span>${msg}</span>`;
                warnEl.className = `keraha-warning ${isDanger ? 'keraha-danger' : ''}`;
            }
        } else if (warnEl) {
            warnEl.remove();
        }
    },

    async fetchWeather(lat, lon, label = '') {
        return;
    },

    async fetchWeatherForCity(cityName) {
        return;
    },

    async fetchPrayerTimesFallback() {
        this.showErrorMessage('Namaz vakitleri yüklenemedi. Lütfen il/ilçe seçip tekrar deneyin.');
    },

    updatePrayerUI() {
        if (!this.prayerTimes) return;
        const grid = document.getElementById('prayer-times-grid');
        if (!grid) {
            console.error('Prayer times grid element not found');
            return;
        }
        grid.innerHTML = '';
        const v = this.prayerTimes;
        
        console.log('Raw API verisi:', v);
        
        // Saat formatını temizle (eğer timezone bilgisi varsa kaldır)
        const cleanTime = (t) => {
            if (!t) return '--:--';
            // "04:06 (+03)" gibi formatı "04:06" yap
            return t.replace(/ \(.*?\)/, '').substring(0, 5);
        };
        
        const prayerTranslations = {
            tr: { 'İmsak': 'İmsak', 'Güneş': 'Güneş', 'Öğle': 'Öğle', 'İkindi': 'İkindi', 'Akşam': 'Akşam', 'Yatsı': 'Yatsı' },
            en: { 'İmsak': 'Fajr', 'Güneş': 'Sunrise', 'Öğle': 'Dhuhr', 'İkindi': 'Asr', 'Akşam': 'Maghrib', 'Yatsı': 'Isha' },
            ar: { 'İmsak': 'الفجر', 'Güneş': 'الشروق', 'Öğle': 'الظهر', 'İkindi': 'العصر', 'Akşam': 'المغرب', 'Yatsı': 'العشاء' },
            de: { 'İmsak': 'Morgengebet', 'Güneş': 'Sonnenaufgang', 'Öğle': 'Mittagsgebet', 'İkindi': 'Nachmittag', 'Akşam': 'Abendgebet', 'Yatsı': 'Nachtgebet' },
            fr: { 'İmsak': 'Fajr', 'Güneş': 'Lever du soleil', 'Öğle': 'Dhuhr', 'İkindi': 'Asr', 'Akşam': 'Maghrib', 'Yatsı': 'Isha' },
            es: { 'İmsak': 'Fajr', 'Güneş': 'Amanecer', 'Öğle': 'Dhuhr', 'İkindi': 'Asr', 'Akşam': 'Maghrib', 'Yatsı': 'Isha' },
            ru: { 'İmsak': 'Фаджр', 'Güneş': 'Рассвет', 'Öğle': 'Зухр', 'İkindi': 'Аср', 'Akşam': 'Магриб', 'Yatsı': 'Иша' },
            ur: { 'İmsak': 'فجر', 'Güneş': 'طلوع', 'Öğle': 'ظهر', 'İkindi': 'عصر', 'Akşam': 'مغرب', 'Yatsı': 'عشاء' }
        };
        const langPrayers = prayerTranslations[this.currentLanguage] || prayerTranslations.tr;

        const times = [
            { name: langPrayers['İmsak'], time: cleanTime(v.Imsak), icon: 'fa-cloud-moon' },
            { name: langPrayers['Güneş'], time: cleanTime(v.Sunrise), icon: 'fa-sun' },
            { name: langPrayers['Öğle'], time: cleanTime(v.Dhuhr), icon: 'fa-sun' },
            { name: langPrayers['İkindi'], time: cleanTime(v.Asr), icon: 'fa-sun' },
            { name: langPrayers['Akşam'], time: cleanTime(v.Maghrib), icon: 'fa-cloud-sun' },
            { name: langPrayers['Yatsı'], time: cleanTime(v.Isha), icon: 'fa-moon' }
        ];
        
        console.log('Gösterilecek saatler:', times.map(t => `${t.name}: ${t.time}`));

        let nextFound = false;
        const now = this.getTurkeyNow();
        const curMin = now.getHours() * 60 + now.getMinutes();

        times.forEach(pt => {
            const [h, m] = pt.time.split(':').map(Number);
            const ptMin = h * 60 + m;
            let isActive = false;
            if (!nextFound && ptMin > curMin) {
                isActive = true;
                this.nextPrayer = { name: pt.name, time: pt.time, minutes: ptMin };
                nextFound = true;
            }
            grid.innerHTML += `
                <div class="time-card ${isActive ? 'active' : ''}">
                    <h4>${pt.name}</h4>
                    <div class="time">${pt.time}</div>
                    <i class="fa-solid ${pt.icon}" style="color:var(--text-muted); margin-top:10px; opacity:0.6;"></i>
                </div>`;
        });

        if (!nextFound) {
            this.nextPrayer = { name: 'İmsak', time: times[0].time, minutes: (parseInt(times[0].time.split(':')[0]) + 24) * 60 + parseInt(times[0].time.split(':')[1]) };
            if (grid.children[0]) grid.children[0].classList.add('active');
        }

        const curIdx = times.findIndex(t => t.name === this.nextPrayer.name);
        const currentName = curIdx === 0 ? "Yatsı" : times[curIdx-1].name;
        const nextPrayerNameEl = document.getElementById('next-prayer-name');
        if (nextPrayerNameEl) {
            nextPrayerNameEl.innerHTML = `${this.nextPrayer.name} Vaktine <span style="font-size:0.6em; opacity:0.7;">(${currentName} Çıkışına)</span> Kalan`;
        }
    },

    // ============ WEATHER ============
    async fetchWeather(lat, lon, label = '') {
        // Hava durumu tamamen kaldırıldı.
        return;
    },

    // ============ DAILY CONTENT & MENU ============
    updateDailyContent() {
        const nowTR = this.getTurkeyNow();
        const day = nowTR.getDate();
        
        const dateEl = document.getElementById('current-date');
        if (dateEl) {
            const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
            const days = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
            dateEl.innerText = `${day} ${months[nowTR.getMonth()]} ${nowTR.getFullYear()}, ${days[nowTR.getDay()]}`;
        }

        const hicriDateEl = document.getElementById('hicri-date');
        if (hicriDateEl) {
            const dateKey = this.getDateKey(nowTR);
            const hicriDate = this._hicriTakvimVerisi[dateKey];
            hicriDateEl.innerText = hicriDate || '';
        }

        const ayetEl = document.getElementById('daily-ayet');
        const hadisEl = document.getElementById('daily-hadis');
        const duaEl = document.getElementById('daily-dua');

        if (typeof data === 'undefined' || !data.dailyAyahs) {
            if (ayetEl) ayetEl.innerHTML = '<span style="color:var(--text-muted);">İçerik yüklenemedi.</span>';
            if (hadisEl) hadisEl.innerHTML = '<span style="color:var(--text-muted);">İçerik yüklenemedi.</span>';
            if (duaEl) duaEl.innerHTML = '<span style="color:var(--text-muted);">İçerik yüklenemedi.</span>';
            return;
        }

        const h = data.dailyHadiths[day % data.dailyHadiths.length];
        const a = data.dailyAyahs[day % data.dailyAyahs.length];
        const d = data.dailyDuas[day % data.dailyDuas.length];

        if (ayetEl) ayetEl.innerHTML = `"<span style="color:var(--text-main);">${a.text}</span>"<br><small style="color:var(--gold-primary); font-size:12px; margin-top:8px; display:block;">&#8212; ${a.sura}</small>`;
        if (hadisEl) hadisEl.innerHTML = `"<span style="color:var(--text-main);">${h.text}</span>"<br><small style="color:var(--gold-primary); font-size:12px; margin-top:8px; display:block;">&#8212; ${h.source}</small>`;
        if (duaEl) duaEl.innerHTML = `"<span style="color:var(--text-main);">${d.text}</span>"<br><small style="color:var(--gold-primary); font-size:12px; margin-top:8px; display:block;">&#8212; ${d.source}</small>`;
    },

    showDailyRecipe() {
        const day = new Date().getDate();
        const menu = data.menus[day % data.menus.length];
        const cats = [{k:'soup', l:'Çorba', i:'fa-bowl-food', t:'20-25 dk'}, {k:'meal', l:'Ana Yemek', i:'fa-plate-wheat', t:'40-45 dk'}, {k:'dessert', l:'Tatlı', i:'fa-ice-cream', t:'30-35 dk'}];

        const html = `
            <div style="text-align:center; margin-bottom:20px;">
                <h3 style="color:var(--gold-primary);">Günün İftar Menüsü</h3>
                <p style="font-size:13px; color:var(--text-muted);">Ailenizle bereketli sofralar dileriz.</p>
            </div>
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:20px;">
                ${cats.map((c, idx) => {
                    const item = menu[c.k];
                    const id = `recipe-modal-${idx}`;
                    return `
                        <div class="content-card" style="padding:0; overflow:hidden; border:1px solid var(--glass-border); border-radius:16px;">
                            <div style="height:160px; background:url('${item.img}') center/cover;"></div>
                            <div style="padding:20px; background:var(--card-bg-solid);">
                                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                                    <div style="font-size:12px; font-weight:800; color:var(--gold-primary); text-transform:uppercase;">
                                        <i class="fa-solid ${c.i}"></i> ${c.l}
                                    </div>
                                    <div style="font-size:11px; color:var(--text-muted);"><i class="fa-solid fa-clock"></i> ${c.t}</div>
                                </div>
                                <div style="font-weight:700; font-size:18px; margin-bottom:12px; color:var(--text-main);">${item.name}</div>
                                <button onclick="app.toggleRecipeArea('${id}')" class="btn-text" style="padding:8px 0; font-size:13px; width:100%; border-top:1px dashed rgba(212,175,55,0.3); text-align:left; color:var(--gold-light);">Tarifi ve Malzemeleri Gör <i class="fa-solid fa-chevron-down" style="float:right; margin-top:4px;"></i></button>
                                <div id="${id}" class="recipe-area" style="display:none;">
                                    <div style="background:rgba(212,175,55,0.05); padding:15px; border-radius:8px; margin-top:12px; border-left:3px solid var(--gold-primary);">
                                        <div style="font-weight:bold; font-size:13px; margin-bottom:6px; color:var(--gold-primary);">Malzemeler & Hazırlanışı:</div>
                                        <p style="font-size:13px; color:var(--text-muted); line-height:1.6;">${item.recipe}</p>
                                    </div>
                                </div>
                            </div>
                        </div>`;
                }).join('')}
            </div>
            <div style="margin-top:30px; padding:20px; text-align:center; background:linear-gradient(135deg, rgba(15,23,20,0.8), rgba(20,35,30,0.8)); border:1px solid rgba(212,175,55,0.4); border-radius:16px;">
                <i class="fa-solid fa-hands-praying" style="font-size:24px; color:var(--gold-primary); margin-bottom:10px;"></i>
                <h4 style="color:var(--gold-primary); margin-bottom:8px;">Sofra Duası</h4>
                <p style="font-size:14px; font-style:italic; color:var(--text-main); line-height:1.8;">"Bizi yediren, içiren ve Müslümanlardan kılan Allah'a hamdolsun. Allah'ım! Bu yemeği bize bereketli kıl ve bize bundan daha hayırlısını yedir." (Amin)</p>
            </div>`;
        this.showContentModal("Günün Menüsü", html);
    },

    toggleRecipeArea(id) {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('active');
    },

    // ============ CORE UTILS ============
    startCountdown() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
            const nowTR = this.getTurkeyNow();
            const todayKey = this.getDateKey(nowTR);
            if (todayKey !== this.lastSeenDateKey) {
                this.lastSeenDateKey = todayKey;
                this.updateDailyContent();
                this.fetchPrayerTimes();
                return;
            }

            // Türkiye saatine göre geri sayım
            const nowLocal = this.getTurkeyNow();
            const curSec = nowLocal.getHours() * 3600 + nowLocal.getMinutes() * 60 + nowLocal.getSeconds();
            let diff = this.nextPrayer.minutes * 60 - curSec;
            if (diff < 0) diff = 0;
            const h = Math.floor(diff / 3600).toString().padStart(2, '0');
            const m = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
            const s = (diff % 60).toString().padStart(2, '0');
            const cd = document.getElementById('prayer-countdown');
            if (cd) cd.innerText = `${h}:${m}:${s}`;

            // Ezan zamanı kontrolü
            this.checkAdhanTime();
            
            // Gece ışıklandırması (Akşam - Güneş arası)
            if (this.prayerTimes && this.prayerTimes.Maghrib && this.prayerTimes.Sunrise) {
                const [mh, mm] = this.prayerTimes.Maghrib.split(':').map(Number);
                const [sh, sm] = this.prayerTimes.Sunrise.split(':').map(Number);
                const maghribSec = mh * 3600 + mm * 60;
                const sunriseSec = sh * 3600 + sm * 60;
                
                let isNight = (curSec >= maghribSec || curSec < sunriseSec);
                if (isNight) {
                    document.body.classList.add('night-mode');
                } else {
                    document.body.classList.remove('night-mode');
                }
            }

            if (diff === 0) this.fetchPrayerTimes();
        }, 1000);
    },

    startPrayerUpdateTimer() {
        const onDayChange = () => {
            const nowTR = this.getTurkeyNow();
            const key = this.getDateKey(nowTR);
            if (this.lastSeenDateKey && key === this.lastSeenDateKey) return;
            console.log('[Türkiye Gece Yarısı]', `${this.lastSeenDateKey} → ${key}`);
            this.lastSeenDateKey = key;
            
            // Gece 00:00'da eski cache'leri temizle
            this.clearExpiredCache();
            
            this.updateDailyContent();
            this.fetchPrayerTimes();
        };

        // Türkiye saatine göre bir sonraki 00:00:02'ye timeout kur
        const scheduleMidnightTick = () => {
            const nowTR = this.getTurkeyNow();  // UTC+3 anı
            // Türkiye saatine göre gece yarısına kalan saniyeyi hesapla
            const trHour = nowTR.getHours();
            const trMin = nowTR.getMinutes();
            const trSec = nowTR.getSeconds();
            const secsUntilMidnightTR = (24 * 3600) - (trHour * 3600 + trMin * 60 + trSec) + 2;
            const ms = Math.max(1000, secsUntilMidnightTR * 1000);
            console.log('[Gece Yarısı Timer] Kalan:', Math.round(ms/1000), 'saniye (TR saatine göre)');
            setTimeout(() => {
                onDayChange();
                scheduleMidnightTick();
            }, ms);
        };

        scheduleMidnightTick();

        // Her 30 saniyede tarayıcı uyku/arka plan durumlarına karşı koruma
        setInterval(() => {
            const key = this.getDateKey(this.getTurkeyNow());
            if (this.lastSeenDateKey && key !== this.lastSeenDateKey) {
                console.log('[Periyodik Kontrol] Türkiye tarihi değişti, güncelleniyor...');
                onDayChange();
            }
        }, 30000);
    },

    setGender(gender) {
        document.documentElement.setAttribute('data-theme', gender);
        localStorage.setItem('islamic_theme', gender);
        document.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
        const btn = document.getElementById(`gender-${gender}`);
        if (btn) btn.classList.add('active');
    },

    setMezhep(val) {
        this.selectedMezhep = val;
        localStorage.setItem('dm_mezhep', val);
        alert(`${val.toUpperCase()} Mezhebi Ayarlandı.`);
    },

    setPresetBg(type) {
        const backgrounds = {
            default:      { css: "linear-gradient(135deg, rgba(15,32,39,0.98) 0%, rgba(10,25,50,0.98) 50%, rgba(12,20,40,0.98) 100%)" },
            klasik:       { css: "radial-gradient(ellipse at 20% 30%, #1a3a6c 0%, #0a1929 40%), radial-gradient(ellipse at 80% 70%, #1e3f6e 0%, #0a1929 40%), linear-gradient(135deg, #0a1929 0%, #1a3a5c 50%, #0d2840 100%)" },
            green:        { css: "radial-gradient(ellipse at 20% 30%, #145a32 0%, #0a2f1a 40%), radial-gradient(ellipse at 80% 70%, #1a7a42 0%, #0a2f1a 40%), linear-gradient(135deg, #0a2f1a 0%, #145a32 50%, #0d3d24 100%)" },
            ayasofya:     { css: "url('https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=1920&q=85')" },
            sultanahmet:  { css: "url('https://images.unsplash.com/photo-1527838832700-5059252407fa?auto=format&fit=crop&w=1920&q=85')" },
            kabe:         { css: "url('https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Kaaba_at_Masjid_al-Haram_in_2021.jpg/1920px-Kaaba_at_Masjid_al-Haram_in_2021.jpg')" },
            mescidaksa:   { css: "url('https://images.pexels.com/photos/5499816/pexels-photo-5499816.jpeg?cs=srgb&dl=pexels-marija-rusaka-3629008-5499816.jpg&fm=jpg')" },
            mescidinebevi:{ css: "url('https://img.magnific.com/premium-photo/madinah-masjid-al-nabawi-nabawi-mosque-mosque-prophet-medina_715714-374.jpg?semt=ais_hybrid&w=1920&q=80')" }
        };
        const bg = backgrounds[type] || backgrounds.default;
        document.body.style.backgroundImage = bg.css;
        document.documentElement.style.setProperty('--app-bg-image', bg.css);
        localStorage.setItem('dm_custom_bg', bg.css);
        localStorage.setItem('dm_bg_type', type);
        document.querySelectorAll('.preset-bg-btn').forEach(b => b.classList.remove('active'));
        const activeBtn = document.querySelector(`.preset-bg-btn[onclick*="'${type}'"]`);
        if (activeBtn) activeBtn.classList.add('active');
    },

    setBg(type) {
        const backgrounds = {
            default: "url('../assets - Kopya/bg_male.png')",
            flag: "url('https://images.unsplash.com/photo-1483721310020-03333e577078?auto=format&fit=crop&w=1600&q=80')",
            mosque: "url('https://images.unsplash.com/photo-1502139214982-8b7302e6221f?auto=format&fit=crop&w=1600&q=80')",
            provinces: "url('https://images.unsplash.com/photo-1516796187068-3f16d4a2f1d1?auto=format&fit=crop&w=1600&q=80')",
            floral: "url('../assets - Kopya/bg_female.png')"
        };
        const url = backgrounds[type] || backgrounds.default;
        document.documentElement.style.setProperty('--app-bg-image', url);
        localStorage.setItem('dm_custom_bg', url);
    },

    setBgPosition(pos) {
        document.documentElement.style.setProperty('--app-bg-position', pos);
        localStorage.setItem('dm_bg_position', pos);
    },

    setBgSize(size) {
        document.documentElement.style.setProperty('--app-bg-size', size);
        localStorage.setItem('dm_bg_size', size);
    },

    async useCurrentLocation() {
        if (!navigator.geolocation) {
            alert('Tarayıcınız konumu desteklemiyor.');
            return;
        }

        const handlePosition = async (pos) => {
            const { latitude: lat, longitude: lon } = pos.coords;
            try {
                const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&language=tr&count=1`);
                const geoData = await geoRes.json();
                const location = geoData.address;
                if (location) {
                    const city = location.admin1 || location.city || location.county || this.selectedCity;
                    const district = location.admin2 || location.suburb || location.city || this.selectedDistrict;
                    if (city) {
                        this.selectedCity = city;
                        this.selectedDistrict = district || city;
                        localStorage.setItem('dm_city', this.selectedCity);
                        localStorage.setItem('dm_dist', this.selectedDistrict);
                        document.getElementById('location-name').innerText = `${this.selectedCity}, ${this.selectedDistrict}`;
                    }
                    this.fetchPrayerTimes();
                }
            } catch (e) {
                console.error('Konum bilgisi alınırken hata:', e);
                alert('Konum bilgisi alınamadı. Lütfen daha sonra tekrar deneyin.');
            }
        };

        navigator.geolocation.getCurrentPosition(handlePosition, (err) => {
            console.warn('Konum izni reddedildi veya hata oluştu', err);
            alert('Konum izni gerekli. Lütfen tarayıcı ayarlarından izin verin.');
        }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
    },

    handleBgUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const url = event.target.result;
            document.body.style.backgroundImage = `url('${url}')`;
            document.documentElement.style.setProperty('--app-bg-image', `url('${url}')`);
            localStorage.setItem('dm_custom_bg', `url('${url}')`);
        };
        reader.readAsDataURL(file);
    },

    // Çoklu arka plan yükleme
    handleMultiBgUpload(e) {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        const gallery = document.getElementById('user-bg-gallery');
        const controls = document.getElementById('user-bg-controls');
        if (controls) controls.style.display = 'block';
        // Galeriyi temizle
        if (gallery) gallery.innerHTML = '';
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const url = ev.target.result;
                const thumb = document.createElement('div');
                thumb.className = 'user-bg-thumb';
                thumb.innerHTML = `<img src="${url}" alt="bg"><button class="remove-bg" onclick="this.parentElement.remove()" title="Kaldır">×</button>`;
                thumb.onclick = (ev) => {
                    if (ev.target.classList.contains('remove-bg')) return;
                    document.querySelectorAll('.user-bg-thumb').forEach(t => t.classList.remove('active'));
                    thumb.classList.add('active');
                    document.body.style.backgroundImage = `url('${url}')`;
                    document.documentElement.style.setProperty('--app-bg-image', `url('${url}')`);
                    localStorage.setItem('dm_custom_bg', `url('${url}')`);
                };
                if (gallery) gallery.appendChild(thumb);
            };
            reader.readAsDataURL(file);
        });
    },

    setBgSizePercent(val) {
        const label = document.getElementById('bg-size-label');
        if (label) label.textContent = val + '%';
        document.documentElement.style.setProperty('--app-bg-size', val + '%');
        localStorage.setItem('dm_bg_size', val + '%');
    },

    // Children Hub
    openChildrenHub() {
        const modal = document.getElementById('children-hub-modal');
        if (modal) modal.classList.remove('hidden');
    },

    openGamesFromHub() {
        const modal = document.getElementById('children-hub-modal');
        if (modal) modal.classList.add('hidden');
        this.openGames();
    },

    setBgUrl(url) {
        if (!url) return;
        const trimmed = url.trim();
        const preview = new Image();
        preview.onload = () => {
            const cssUrl = `url('${trimmed}')`;
            document.documentElement.style.setProperty('--app-bg-image', cssUrl);
            localStorage.setItem('dm_custom_bg', cssUrl);
            document.getElementById('bg-url').value = '';
        };
        preview.onerror = () => {
            alert('Bağlantı geçerli bir görsele yönlendirmiyor. Lütfen farklı bir URL giriniz.');
        };
        preview.src = trimmed;
    },

    saveWeatherApiKey() {
        const input = document.getElementById('weather-api-key');
        if (!input) return;
        const key = input.value.trim();
        if (!key) {
            alert('Lütfen bir OpenWeatherMap API anahtarı girin.');
            return;
        }
        this.weatherApiKey = key;
        localStorage.setItem('dm_openweather_key', key);
        alert('OpenWeatherMap anahtarı kaydedildi. Hava durumu güncelleniyor...');
        if (this.selectedCity) {
            this.fetchWeatherForCity(this.selectedCity);
        }
    },

    // ============ NAVIGATION & MODALS ============
    toggleChatbot() {
        const modal = document.getElementById('chatbot-modal');
        const settings = document.getElementById('settings-modal');
        if (!modal) return;
        modal.classList.toggle('hidden');
        if (settings) settings.classList.add('hidden');
        const setup = document.getElementById('chat-setup');
        const win = document.getElementById('chat-window');
        if (setup) setup.classList.add('hidden');
        if (win) win.classList.remove('hidden');
        this.initCelebiChat();
    },

    initCelebiChat() {
        const messagesContainer = document.getElementById('chat-messages');
        if (!messagesContainer) return;
        const welcome = typeof CELEBI_WELCOME !== 'undefined' ? CELEBI_WELCOME : 'Vakitleriniz hayrolsun canım kardaşım!';
        const saved = JSON.parse(localStorage.getItem('chatMessages') || '[]');
        if (saved.length === 0) {
            messagesContainer.innerHTML = `<div class="message bot">${welcome}</div>`;
        } else {
            this.loadChatMessages();
        }
    },

    sendChatbotMessage() {
        this.sendMessage();
    },

    saveChatApiKey() {
        const key = document.getElementById('chat-apikey-input').value.trim();
        if (key) {
            this.geminiKey = key;
            localStorage.setItem('gemini_api_key', key);
            this.toggleChatbot();
        }
    },

    showContentModal(title, html) {
        document.getElementById('content-modal-title').innerText = title;
        document.getElementById('content-modal-body').innerHTML = html;
        document.getElementById('content-modal').classList.remove('hidden');
    },
    closeContentModal() { document.getElementById('content-modal').classList.add('hidden'); },

    openQuran() { this.toggleScreen('quran-screen'); if (typeof quranApp !== 'undefined') quranApp.init(); },
    closeQuran() { this.toggleScreen('dashboard-screen'); if (typeof quranApp !== 'undefined') quranApp.stopAudio(); },
    openNamazGuide() { this.toggleScreen('namaz-screen'); if (typeof namazApp !== 'undefined') namazApp.init(); },
    closeNamazGuide() { this.toggleScreen('dashboard-screen'); },
    openBiographies() { this.toggleScreen('bio-screen'); this.renderBiographies(); },
    closeBiographies() { this.toggleScreen('dashboard-screen'); },
    openGames() { this.toggleScreen('games-screen'); if (typeof gamesApp !== 'undefined') gamesApp.init(); },
    closeGames() { this.toggleScreen('dashboard-screen'); },
    toggleScreen(id) { document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden')); document.getElementById(id).classList.remove('hidden'); },
    toggleSettings() {
        const modal = document.getElementById('settings-modal');
        if (modal) modal.classList.toggle('hidden');
    },
    
    openQibla() {
        const modal = document.getElementById('qibla-modal');
        if (!modal) return;
        modal.classList.remove('hidden');
        const overlay = document.getElementById('qibla-overlay');
        if (overlay) overlay.style.display = 'flex';
        const needle = document.getElementById('qibla-needle');
        if (needle) needle.style.transform = `rotate(0deg)`;
        const text = document.getElementById('qibla-text');
        if (text) text.innerText = 'Kıble Yönü Bekleniyor...';
    },
    closeQibla() {
        const modal = document.getElementById('qibla-modal');
        if (modal) modal.classList.add('hidden');
        // Tüm orientation listener'ları temizle
        if (this._qiblaOrientHandler) {
            window.removeEventListener('deviceorientation', this._qiblaOrientHandler, true);
            this._qiblaOrientHandler = null;
        }
    },

    async startQiblaCompass() {
        const needle = document.getElementById('pusula-igne');
        const text = document.getElementById('qibla-text');
        const overlay = document.getElementById('qibla-overlay');
        
        if (!text) return;

        // Önceki listener'ı temizle
        if (this._qiblaOrientHandler) {
            window.removeEventListener('deviceorientation', this._qiblaOrientHandler, true);
            this._qiblaOrientHandler = null;
        }

        const hasOrientAPI = !!window.DeviceOrientationEvent;

        // Jiroskop desteği kontrolü
        if (!hasOrientAPI) {
            if (overlay) overlay.style.display = 'none';
            text.innerHTML = '<span style="color:#e53935;font-size:14px; font-weight:600;">Bu özellik bu cihazda jiroskop bulunmadığından kullanılamamaktadır!</span>';
            return;
        }

        // iOS 13+ izin kontrolü
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
            try {
                const perm = await DeviceOrientationEvent.requestPermission();
                if (perm !== 'granted') {
                    if (overlay) overlay.style.display = 'none';
                    text.innerHTML = '<span style="color:#e53935;font-size:14px; font-weight:600;">Jiroskop/Pusula izni reddedildi. Kıble pusulası kullanılamaz.</span>';
                    return;
                }
            } catch (e) {
                if (overlay) overlay.style.display = 'none';
                text.innerHTML = '<span style="color:#e53935;font-size:14px; font-weight:600;">Cihazınızda jiroskop erişimi sağlanamadı. Lütfen ayarlardan izin verin veya HTTP yerine HTTPS kullanın.</span>';
                return;
            }
        }

        // Türkiye için sabit Kıble açısı: 143 derece
        const qiblaDir = 143;

        if (overlay) overlay.style.display = 'none';
        text.innerHTML = `<strong style="font-size:20px;">Kıble Açısı: ${qiblaDir}°</strong><br><small style="color:var(--text-muted);">Kuzeyden saat yönünde</small>`;

        // Pusula takip başlat
        let hasReceivedOrientation = false;

        this._qiblaOrientHandler = (e) => {
            const alpha = e.alpha;
            if (alpha === null || alpha === undefined) return;
            hasReceivedOrientation = true;
            
            // iOS'ta webkitCompassHeading, Android'te alpha kullan
            const compassHeading = (e.webkitCompassHeading !== undefined && e.webkitCompassHeading !== null)
                ? e.webkitCompassHeading
                : (360 - alpha);
            
            // Kıble Açısı - Cihaz Açısı formülü
            const rotation = qiblaDir - compassHeading;
            
            if (needle) {
                needle.style.transform = `rotate(${rotation}deg)`;
                
                // Kıble'ye yaklaştığında (+-5 derece) yeşil parlama efekti
                const diff = Math.abs(rotation % 360);
                const normalizedDiff = diff > 180 ? 360 - diff : diff;
                
                if (normalizedDiff <= 5) {
                    needle.style.boxShadow = '0 0 20px 10px rgba(76, 175, 80, 0.8), 2px 2px 8px rgba(0,0,0,0.4)';
                } else {
                    needle.style.boxShadow = '2px 2px 8px rgba(0,0,0,0.4)';
                }
            }
        };

        window.addEventListener('deviceorientation', this._qiblaOrientHandler, true);

        // 3 saniye sonra veri gelmediyse: cihaz desteklemiyor
        setTimeout(() => {
            if (!hasReceivedOrientation) {
                window.removeEventListener('deviceorientation', this._qiblaOrientHandler, true);
                this._qiblaOrientHandler = null;
                text.innerHTML = `<strong style="font-size:20px;">Kıble Açısı: ${qiblaDir}°</strong><br><br><span style="color:#e53935;font-size:13px;">Cihazınız bu özelliği desteklememektedir. Lütfen jiroskopa sahip bir cihazla deneyin.</span>`;
                if (needle) needle.style.transform = `rotate(${qiblaDir}deg)`;
            }
        }, 3000);
    },

    renderBiographies() {
        const container = document.getElementById('bio-content-body');
        if (!container) return;
        
        if (!data || !data.bios) {
            container.innerHTML = '<div style="padding:20px; text-align:center;">Veri yüklenemedi. Lütfen sayfayı yenileyin.</div>';
            return;
        }
        
        const prophets = data.bios.prophets || [];
        const scholars = data.bios.scholars || [];
        const caliphs = data.bios.caliphs || [];
        
        const all = [...prophets.map(p=>({...p,t:'Peygamber',c:'#1a73e8'})), ...scholars.map(s=>({...s,t:'Alim',c:'#2e7d32'})), ...caliphs.map(c=>({...c,t:'Halife',c:'#e65100'}))];
        
        if (all.length === 0) {
            container.innerHTML = '<div style="padding:20px; text-align:center;">Henüz biyografi verisi yok.</div>';
            return;
        }
        
        container.innerHTML = `<div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:20px;">${all.map(b=>`
            <div class="content-card" style="border-left:5px solid ${b.c};">
                <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
                    <h3 style="margin:0; color:${b.c};">${b.name}</h3>
                    <span style="font-size:10px; background:${b.c}22; color:${b.c}; padding:4px 8px; border-radius:10px;">${b.t}</span>
                </div>
                <p style="font-size:13px; line-height:1.6; color:#545454;">${b.desc}</p>
            </div>`).join('')}</div>`;
    },



    renderHistoricalPlaces(city, district, coords = null) {
        const districtKey = district && data.historicalPlaces[district] ? district : null;
        const cityKey = city && data.historicalPlaces[city] ? city : null;
        const places = districtKey ? data.historicalPlaces[districtKey] : (cityKey ? data.historicalPlaces[cityKey] : []);
        const title = `${city}${district ? ' / ' + district : ''} Tarihi Mekanları`;

        if (places.length === 0) {
            const query = encodeURIComponent(`Tarihi Mekanlar ${city} ${district || ''}`);
            this.showContentModal(title, `
                <div style="text-align:center; padding:40px;">
                    <i class="fa-solid fa-map-location-dot" style="font-size:48px; color:var(--text-muted); margin-bottom:15px;"></i>
                    <h3 style="color:var(--text-muted); margin-bottom:10px;">Veritabanında kayıtlı mekan bulunamadı</h3>
                    <p style="font-size:13px; color:var(--text-muted); margin-bottom:20px;">Ancak Google Haritalar üzerinden bölgedeki tarihi mekanları keşfedebilirsiniz.</p>
                    <a href="https://www.google.com/maps/search/${query}" target="_blank" style="display:inline-block; padding:12px 24px; background:var(--gold-primary); color:#1a1a1a; text-decoration:none; font-weight:bold; border-radius:12px;">
                        <i class="fa-brands fa-google"></i> Google Maps'te Ara
                    </a>
                </div>
            `);
            return;
        }

        const html = `
            <div style="text-align:center; margin-bottom:20px;">
                <h3 style="color:var(--gold-primary); font-family:'Playfair Display',serif;">${title}</h3>
                <p style="font-size:14px; color:var(--text-muted); max-width:760px; margin:0 auto;">
                    Konumunuza en yakın tarihi mekanlar listelendi. Her bir mekan kısa tarihçe, önem ve ziyaret önerisi içerir.
                </p>
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:18px;">
                ${places.map((p, index) => `
                <div class="content-card" style="border-left:4px solid var(--gold-primary);">
                    <img src="https://source.unsplash.com/featured/400x240?mosque,history,${encodeURIComponent(p.name)}" alt="${p.name}" style="width:100%; height:180px; object-fit:cover; border-radius:12px; margin-bottom:12px;">
                    <div style="font-weight:700; color:var(--gold-primary); margin-bottom:8px;">${index + 1}. ${p.name}</div>
                    <p style="font-size:13px; line-height:1.8; color:var(--text-muted);">${p.desc}</p>
                    <div style="font-size:12px; color:var(--text-muted); margin-top:12px;">${coords ? 'Konumunuza göre sıralandı.' : 'Seçime göre listelendi.'}</div>
                </div>`).join('')}
            </div>`;
        this.showContentModal(title, html);
    },



    async openTafsir() {
        this.tafsirLang = 'tr';
        const suraOptions = Array.from({ length: 114 }, (_, i) =>
            `<option value="${i + 1}">${i + 1}. ${SURA_NAMES_TR[i + 1]}</option>`
        ).join('');

        const content = `
            <div style="text-align:center; margin-bottom:30px;">
                <h2 style="color:var(--gold-primary);">Kur'an Tefsiri & Meali</h2>
                <p style="color:var(--text-muted);">Çok dilli mealler (CORS engelsiz)</p>
            </div>
            
            <div style="display:flex; gap:15px; margin-bottom:30px; flex-wrap:wrap; justify-content:center; background:rgba(255,255,255,0.03); padding:20px; border-radius:15px;">
                <div style="flex:1; min-width:200px;">
                    <label style="display:block; font-size:12px; color:var(--gold-primary); margin-bottom:5px; font-weight:bold;">Sure Seçin:</label>
                    <select id="tafsir-sura-select" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--glass-border); background:var(--card-bg-solid); color:var(--text-main);">
                        ${suraOptions}
                    </select>
                </div>
                <div style="flex:1; min-width:200px;">
                    <label style="display:block; font-size:12px; color:var(--gold-primary); margin-bottom:5px; font-weight:bold;">Dil:</label>
                    <select id="tafsir-lang-select" onchange="app.tafsirLang = this.value" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--glass-border); background:var(--card-bg-solid); color:var(--text-main);">
                        <option value="tur-elmalilihamdiya">Türkçe (Elmalılı M. Hamdi Yazır)</option>
                        <option value="eng-yusufaliorig">English (Yusuf Ali)</option>
                        <option value="fra-rashidmaash">Français (Rashid Maash)</option>
                        <option value="spa-juliocortes">Español (Julio Cortes)</option>
                        <option value="rus-abuadel">Русский (Abu Adel)</option>
                        <option value="deu-asfbubenheimand">Deutsch (Bubenheim)</option>
                        <option value="jpn-ryoichimita">日本語 (Ryoichi Mita)</option>
                        <option value="zho-majian1">中文 (Ma Jian)</option>
                    </select>
                </div>
                <div style="display:flex; align-items:flex-end;">
                    <button onclick="app.loadTafsirForSura(document.getElementById('tafsir-sura-select').value)" class="btn-primary" style="padding:10px 25px;">Yükle</button>
                </div>
            </div>

            <div id="tafsir-list" style="max-height:500px; overflow-y:auto; padding-right:10px;">
                <div style="text-align:center; padding:50px; color:var(--text-muted);">
                    <i class="fa-solid fa-book-open" style="font-size:48px; opacity:0.2; margin-bottom:15px;"></i>
                    <p>Lütfen bir sure seçip "Yükle" butonuna basınız.</p>
                </div>
            </div>
        `;
        this.showContentModal("Kur'an Tefsiri & Meali", content);
    },

    async loadTafsirForSura(sura) {
        const list = document.getElementById('tafsir-list');
        const langSelect = document.getElementById('tafsir-lang-select');
        const edition = langSelect ? langSelect.value : 'tur-elmalilihamdiya';
        const langName = langSelect ? langSelect.options[langSelect.selectedIndex].text : 'Türkçe';

        if (!list) return;

        list.innerHTML = `
            <div style="text-align:center; padding:50px;">
                <i class="fa-solid fa-spinner fa-spin" style="font-size:32px; color:var(--gold-primary);"></i>
                <p style="margin-top:15px;">${langName} Meali yükleniyor...</p>
            </div>`;

        try {
            // JSdelivr Quran API v1, chapter specific json
            const url = `https://cdn.jsdelivr.net/npm/@fawazahmed0/quran-api@1/editions/${edition}/${sura}.json`;
            const res = await fetch(url);
            
            if (!res.ok) {
                throw new Error(`API hatası: ${res.status}`);
            }
            
            const data = await res.json();
            
            if (data.chapter && data.chapter.length > 0) {
                let html = `
                    <div style="margin-bottom:20px; padding:15px; background:rgba(212,175,55,0.1); border-radius:10px; border-left:4px solid var(--gold-primary);">
                        <h3 style="color:var(--gold-primary); margin:0;">${SURA_NAMES_TR[sura]} Suresi — ${langName}</h3>
                    </div>
                `;
                
                // Tefsir/mealleri 3-5 saniyelik boşluklarla (bot sanmasınlar diye) sayfa sayfa göster
                // Bütün ayetleri bir kerede göstermek yerine, grup grup yavaş yavaş gösterir
                for (let i = 0; i < data.chapter.length; i++) {
                    const item = data.chapter[i];
                    const cleanText = item.text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
                    html += `
                        <div class="content-card" style="margin-bottom:20px; background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.05);">
                            <div style="font-size:11px; font-weight:bold; color:var(--gold-primary); margin-bottom:10px; text-transform:uppercase; letter-spacing:1px;">Ayet: ${sura}:${item.verse}</div>
                            <div style="font-size:15px; line-height:1.7; color:var(--text-main);">${cleanText}</div>
                        </div>
                    `;
                    
                    // Her 10 ayette bir 3-5 saniye bekle
                    if ((i + 1) % 10 === 0 && i < data.chapter.length - 1) {
                        list.innerHTML = html;
                        // Bot sanmasınlar diye 3 ile 5 saniye arasında bekle
                        await new Promise(resolve => setTimeout(resolve, 3000 + Math.random() * 2000));
                    }
                }
                
                list.innerHTML = html;
            } else {
                list.innerHTML = `<div style="text-align:center; padding:40px; color:#e53935;">Bu sure için meal bulunamadı.</div>`;
            }
        } catch (e) {
            console.error("Meal yükleme hatası:", e);
            list.innerHTML = `<div style="text-align:center; padding:40px; color:#e53935;">Veri yüklenirken bir hata oluştu: ${e.message}</div>`;
        }
    },

    showBabyNames() {
        const girls = data.babyNames.girls.map(b => `<div style="padding:8px; border-bottom:1px solid var(--glass-border);"><strong style="color:var(--gold-primary);">${b.name}</strong><p style="font-size:12px; color:var(--text-muted); margin-top:4px;">${b.desc}</p></div>`).join('');
        const boys = data.babyNames.boys.map(b => `<div style="padding:8px; border-bottom:1px solid var(--glass-border);"><strong style="color:var(--gold-primary);">${b.name}</strong><p style="font-size:12px; color:var(--text-muted); margin-top:4px;">${b.desc}</p></div>`).join('');
        const bad = (data.babyNames.bad || []).map(b => `<div style="padding:8px; border-bottom:1px solid rgba(229,57,53,0.3);"><strong style="color:#e53935;">${b.name}</strong><p style="font-size:12px; color:var(--text-muted); margin-top:4px;">${b.desc}</p></div>`).join('');
        this.showContentModal('Çocuk İsimleri', `
            <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:20px;">
                <div><h3 style="color:var(--gold-primary); margin-bottom:10px;"><i class="fa-solid fa-venus"></i> Kız İsimleri</h3>${girls}</div>
                <div><h3 style="color:var(--gold-primary); margin-bottom:10px;"><i class="fa-solid fa-mars"></i> Erkek İsimleri</h3>${boys}</div>
            </div>
            <div style="margin-top:30px;">
                <h3 style="color:#e53935; margin-bottom:10px;"><i class="fa-solid fa-triangle-exclamation"></i> Konulmaması Gereken İsimler</h3>
                <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:20px;">
                    ${bad}
                </div>
            </div>
        `);
    },

    showRadios() {
        const radios = [
            { name: "TRT Radyo Haber", desc: "7/24 Haber ve Güncel Konular", url: "https://radiostream.rrtrt.com.tr/radyohaber.m3u8", icon: "fa-broadcast-tower" },
            { name: "TRT Radyo 1", desc: "Haber ve Kültür", url: "https://radiostream.rrtrt.com.tr/radyo1.m3u8", icon: "fa-broadcast-tower" },
            { name: "Diyanet Radyo", desc: "Dini sohbetler ve programlar", url: "https://radyo.diyanet.gov.tr:8443/diyanetradyo", icon: "fa-radio" },
            { name: "Diyanet Kur'an Radyo", desc: "7/24 Kur'an Tilaveti ve Meali", url: "https://radyo.diyanet.gov.tr:8443/kuranradyo", icon: "fa-book-quran" },
            { name: "Diyanet Risalet Radyo", desc: "Siyer ve Hadis programları", url: "https://radyo.diyanet.gov.tr:8443/risaletradyo", icon: "fa-mosque" },
            { name: "Mekke Canlı", desc: "Kabe'den canlı yayın", url: "https://radyo.diyanet.gov.tr:8443/mekkecanal", icon: "fa-kaaba" }
        ];
        
        const html = `
            <div style="text-align:center; margin-bottom:25px;">
                <h3 style="color:var(--primary-color);">Dini Radyolar</h3>
                <p style="font-size:13px; color:#666;">7/24 Kesintisiz Yayınlar</p>
            </div>
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:16px;">
                ${radios.map((r, i) => `
                    <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(212,175,55,0.2); border-radius:12px; padding:16px; display:flex; align-items:center; gap:16px;">
                        <div style="width:48px; height:48px; border-radius:50%; background:linear-gradient(135deg,#d4af37,#f0d878); display:flex; justify-content:center; align-items:center; color:#1a1a1a; font-size:20px;">
                            <i class="fa-solid ${r.icon}"></i>
                        </div>
                        <div style="flex:1;">
                            <h4 style="color:var(--text-main); margin-bottom:4px; font-size:15px;">${r.name}</h4>
                            <div style="color:var(--text-muted); font-size:12px;">${r.desc}</div>
                        </div>
                        <button onclick="app.playRadio('${r.url}', 'radio-icon-${i}')" class="btn-icon" style="background:rgba(212,175,55,0.1); border:1px solid var(--gold-primary); color:var(--gold-primary); width:40px; height:40px;">
                            <i class="fa-solid fa-play" id="radio-icon-${i}"></i>
                        </button>
                    </div>
                `).join('')}
            </div>
            <audio id="global-radio-player" style="display:none;"></audio>
        `;
        this.showContentModal("Dini Radyolar", html);
    },

    playRadio(url, iconId) {
        let player = document.getElementById('global-radio-player');
        if (!player) {
            // Create player if it doesn't exist
            player = document.createElement('audio');
            player.id = 'global-radio-player';
            player.style.display = 'none';
            document.body.appendChild(player);
        }
        
        // Reset all icons
        document.querySelectorAll('[id^="radio-icon-"]').forEach(el => el.className = 'fa-solid fa-play');
        const currentIcon = document.getElementById(iconId);

        if (this.currentRadioUrl === url && !player.paused) {
            player.pause();
            if (currentIcon) currentIcon.className = 'fa-solid fa-play';
        } else {
            player.src = url;
            player.play().then(() => {
                this.currentRadioUrl = url;
                if (currentIcon) currentIcon.className = 'fa-solid fa-stop';
            }).catch(e => {
                console.error("Radyo oynatma hatası:", e);
                alert("Yayın şu an alınamıyor. Lütfen daha sonra tekrar deneyin.");
                if (currentIcon) currentIcon.className = 'fa-solid fa-play';
            });
        }
    },

    showLibrary() {
        // Gutendex API ile İslami kitapları çek
        this.showGreenOverlay(true);
        libraryApp.fetchIslamicBooks();
    },

    // ============ NAVIGATION ============
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
        const screen = document.getElementById(screenId);
        if (screen) screen.classList.remove('hidden');
        window.scrollTo(0, 0);
    },

    // ============ USER AUTH ============
    currentUser: null,
    currentLanguage: 'tr',

    // ============ LANGUAGE ============
    translations: {
        tr: {
            'app_name': 'Mürşid-i Dijital',
            'welcome': 'İslami rehberinize hoş geldiniz',
            'username': 'Kullanıcı Adı',
            'password': 'Şifre',
            'login': 'Giriş Yap',
            'register': 'Kayıt Ol',
            'no_account': 'Hesabınız yok mu?',
            'has_account': 'Zaten hesabınız var mı?',
            'email': 'E-posta',
            'prayer_times': 'Namaz Vakitleri',
            'daily_verse': 'Günün Âyeti',
            'daily_hadith': 'Günün Hadisi',
            'daily_dua': 'Günün Duası',
            'quran': 'Kuran-ı Kerim',
            'biographies': 'Peygamberler & Alimler',
            'chatbot': 'Çelebi Asistan',
            'forum': 'İslami Forum',
            'settings': 'İslami Menü',
            'word_meaning': 'Kelime Anlamı',
            'weekly_prayer_times': 'Haftalık Namaz Vakitleri',
            'date': 'Tarih',
            'imsak': 'İmsak',
            'gunes': 'Güneş',
            'ogle': 'Öğle',
            'ikindi': 'İkindi',
            'aksam': 'Akşam',
            'yatsi': 'Yatsı',
            'quran_kerim': 'Kur\'an-ı Kerîm',
            'hadis_sherif': 'Hadis-i Şerif',
            'oz_dua': 'Öz Dua',
            'sura_sec': 'Sure Seç',
            'meal_oku': 'Meali Oku',
            'git': 'Git',
            'onceki': 'Önceki',
            'sonraki': 'Sonraki',
            'islami_menu': 'İslami Menü',
            'kuran_tefsiri': 'Kuran Tefsiri',
            'hadis_kutuphanesi': 'Hadis Kütüphanesi',
            'dua_kutuphanesi': 'Dua Kütüphanesi',
            'onemli_dini_gunler': 'Önemli Dini Günler',
            'islami_takvim': 'İslami Takvim',
            'en_yakin_cami': 'En Yakın Cami',
            'tarihi_mekanlar': 'Tarihi Mekanlar',
            'cocuk_isimleri': 'Çocuk İsimleri',
            'kible_pusulasi': 'Kıble Pusulası',
            'zikirmatik': 'Zikirmatik',
            'zikir_not_defteri': 'Zikir Not Defteri',
            'hazir_arka_planlar': 'Hazır Arka Planlar',
            'klasik_mavi': 'Klasik Mavi',
            'ayasofya': 'Ayasofya',
            'sultanahmet': 'Sultanahmet',
            'mescid_i_aksa': 'Mescid-i Aksâ',
            'mescid_i_nebevi': 'Mescid-i Nebevî',
            'islami_yesil': 'İslami Yeşil',
            'ozel_tema': 'Özel Tema (Hüsn-ü Hatıra)'
        },
        en: {
            'app_name': 'Digital Guide',
            'welcome': 'Welcome to your Islamic guide',
            'username': 'Username',
            'password': 'Password',
            'login': 'Login',
            'register': 'Register',
            'no_account': 'Don\'t have an account?',
            'has_account': 'Already have an account?',
            'email': 'Email',
            'prayer_times': 'Prayer Times',
            'daily_verse': 'Verse of the Day',
            'daily_hadith': 'Hadith of the Day',
            'daily_dua': 'Dua of the Day',
            'quran': 'Quran',
            'biographies': 'Prophets & Scholars',
            'chatbot': 'Celebi Assistant',
            'forum': 'Islamic Forum',
            'settings': 'Islamic Menu',
            'word_meaning': 'Word Meaning',
            'weekly_prayer_times': 'Weekly Prayer Times',
            'date': 'Date',
            'imsak': 'Fajr',
            'gunes': 'Sunrise',
            'ogle': 'Dhuhr',
            'ikindi': 'Asr',
            'aksam': 'Maghrib',
            'yatsi': 'Isha',
            'quran_kerim': 'Quran',
            'hadis_sherif': 'Hadith',
            'oz_dua': 'Personal Dua',
            'sura_sec': 'Select Surah',
            'meal_oku': 'Read Translation',
            'git': 'Go',
            'onceki': 'Previous',
            'sonraki': 'Next',
            'islami_menu': 'Islamic Menu',
            'kuran_tefsiri': 'Quran Tafsir',
            'hadis_kutuphanesi': 'Hadith Library',
            'dua_kutuphanesi': 'Dua Library',
            'onemli_dini_gunler': 'Important Religious Days',
            'islami_takvim': 'Islamic Calendar',
            'en_yakin_cami': 'Nearest Mosque',
            'tarihi_mekanlar': 'Historical Places',
            'cocuk_isimleri': 'Baby Names',
            'kible_pusulasi': 'Qibla Compass',
            'zikirmatik': 'Dhikr Counter',
            'zikir_not_defteri': 'Dhikr Notebook',
            'hazir_arka_planlar': 'Preset Backgrounds',
            'klasik_mavi': 'Classic Blue',
            'ayasofya': 'Hagia Sophia',
            'sultanahmet': 'Sultan Ahmed',
            'mescid_i_aksa': 'Al-Aqsa Mosque',
            'mescid_i_nebevi': 'Prophet\'s Mosque',
            'islami_yesil': 'Islamic Green',
            'ozel_tema': 'Custom Theme (Hüsn-ü Hatıra)'
        },
        ar: {
            'app_name': 'الدليل الرقمي',
            'welcome': 'مرحباً بك في دليلك الإسلامي',
            'username': 'اسم المستخدم',
            'password': 'كلمة المرور',
            'login': 'تسجيل الدخول',
            'register': 'التسجيل',
            'no_account': 'ليس لديك حساب؟',
            'has_account': 'لديك حساب بالفعل؟',
            'email': 'البريد الإلكتروني',
            'prayer_times': 'أوقات الصلاة',
            'daily_verse': 'آية اليوم',
            'daily_hadith': 'حديث اليوم',
            'daily_dua': 'دعاء اليوم',
            'quran': 'القرآن الكريم',
            'biographies': 'الأنبياء والعلماء',
            'chatbot': 'مساعد جلبي',
            'forum': 'المنتدى الإسلامي',
            'settings': 'القائمة الإسلامية',
            'word_meaning': 'معنى الكلمة',
            'weekly_prayer_times': 'أوقات الصلاة الأسبوعية',
            'date': 'التاريخ',
            'imsak': 'الفجر',
            'gunes': 'الشروق',
            'ogle': 'الظهر',
            'ikindi': 'العصر',
            'aksam': 'المغرب',
            'yatsi': 'العشاء',
            'quran_kerim': 'القرآن الكريم',
            'hadis_sherif': 'الحديث الشريف',
            'oz_dua': 'دعاء شخصي',
            'sura_sec': 'اختر السورة',
            'meal_oku': 'اقرأ الترجمة',
            'git': 'اذهب',
            'onceki': 'السابق',
            'sonraki': 'التالي',
            'islami_menu': 'القائمة الإسلامية',
            'kuran_tefsiri': 'تفسير القرآن',
            'hadis_kutuphanesi': 'مكتبة الحديث',
            'dua_kutuphanesi': 'مكتبة الدعاء',
            'onemli_dini_gunler': 'الأيام الدينية المهمة',
            'islami_takvim': 'التقويم الإسلامي',
            'en_yakin_cami': 'أقرب مسجد',
            'tarihi_mekanlar': 'الأماكن التاريخية',
            'cocuk_isimleri': 'أسماء الأطفال',
            'kible_pusulasi': 'بوصلة القبلة',
            'zikirmatik': 'عداد الذكر',
            'zikir_not_defteri': 'دفتر الذكر',
            'hazir_arka_planlar': 'الخلفيات الجاهزة',
            'klasik_mavi': 'الأزرق الكلاسيكي',
            'ayasofya': 'آيا صوفيا',
            'sultanahmet': 'السلطان أحمد',
            'mescid_i_aksa': 'المسجد الأقصى',
            'mescid_i_nebevi': 'المسجد النبوي',
            'islami_yesil': 'الأخضر الإسلامي',
            'ozel_tema': 'موضوع مخصص (حسن الخط)'
        },
        de: {
            'app_name': 'Digitaler Führer',
            'welcome': 'Willkommen bei Ihrem islamischen Führer',
            'username': 'Benutzername',
            'password': 'Passwort',
            'login': 'Anmelden',
            'register': 'Registrieren',
            'no_account': 'Haben Sie kein Konto?',
            'has_account': 'Haben Sie bereits ein Konto?',
            'email': 'E-Mail',
            'prayer_times': 'Gebetszeiten',
            'daily_verse': 'Vers des Tages',
            'daily_hadith': 'Hadith des Tages',
            'daily_dua': 'Dua des Tages',
            'quran': 'Koran',
            'biographies': 'Propheten & Gelehrte',
            'chatbot': 'Celebi Assistent',
            'forum': 'Islamisches Forum',
            'settings': 'Islamisches Menü',
            'word_meaning': 'Wortbedeutung',
            'weekly_prayer_times': 'Wöchentliche Gebetszeiten',
            'date': 'Datum',
            'imsak': 'Fajr',
            'gunes': 'Sonnenaufgang',
            'ogle': 'Dhuhr',
            'ikindi': 'Asr',
            'aksam': 'Maghrib',
            'yatsi': 'Isha',
            'quran_kerim': 'Koran',
            'hadis_sherif': 'Hadith',
            'oz_dua': 'Persönliches Dua',
            'sura_sec': 'Sure auswählen',
            'meal_oku': 'Übersetzung lesen',
            'git': 'Los',
            'onceki': 'Vorherige',
            'sonraki': 'Nächste',
            'islami_menu': 'Islamisches Menü',
            'kuran_tefsiri': 'Koran-Tafsir',
            'hadis_kutuphanesi': 'Hadith-Bibliothek',
            'dua_kutuphanesi': 'Dua-Bibliothek',
            'onemli_dini_gunler': 'Wichtige religiöse Tage',
            'islami_takvim': 'Islamischer Kalender',
            'en_yakin_cami': 'Nächste Moschee',
            'tarihi_mekanlar': 'Historische Orte',
            'cocuk_isimleri': 'Babynamen',
            'kible_pusulasi': 'Qibla-Kompass',
            'zikirmatik': 'Dhikr-Zähler',
            'zikir_not_defteri': 'Dhikr-Notizbuch',
            'hazir_arka_planlar': 'Voreingestellte Hintergründe',
            'klasik_mavi': 'Klassisches Blau',
            'ayasofya': 'Hagia Sophia',
            'sultanahmet': 'Sultan Ahmed',
            'mescid_i_aksa': 'Al-Aqsa-Moschee',
            'mescid_i_nebevi': 'Prophetenmoschee',
            'islami_yesil': 'Islamisches Grün',
            'ozel_tema': 'Benutzerdefiniertes Thema'
        },
        fr: {
            'app_name': 'Guide Numérique',
            'welcome': 'Bienvenue dans votre guide islamique',
            'username': 'Nom d\'utilisateur',
            'password': 'Mot de passe',
            'login': 'Connexion',
            'register': 'S\'inscrire',
            'no_account': 'Vous n\'avez pas de compte?',
            'has_account': 'Vous avez déjà un compte?',
            'email': 'E-mail',
            'prayer_times': 'Horaires de prière',
            'daily_verse': 'Verset du jour',
            'daily_hadith': 'Hadith du jour',
            'daily_dua': 'Dua du jour',
            'quran': 'Coran',
            'biographies': 'Prophètes & Savants',
            'chatbot': 'Assistant Celebi',
            'forum': 'Forum Islamique',
            'settings': 'Menu Islamique',
            'word_meaning': 'Signification du mot',
            'weekly_prayer_times': 'Horaires de prière hebdomadaires',
            'date': 'Date',
            'imsak': 'Fajr',
            'gunes': 'Lever du soleil',
            'ogle': 'Dhuhr',
            'ikindi': 'Asr',
            'aksam': 'Maghrib',
            'yatsi': 'Isha',
            'quran_kerim': 'Coran',
            'hadis_sherif': 'Hadith',
            'oz_dua': 'Dua personnel',
            'sura_sec': 'Sélectionner Sourate',
            'meal_oku': 'Lire la traduction',
            'git': 'Aller',
            'onceki': 'Précédent',
            'sonraki': 'Suivant',
            'islami_menu': 'Menu Islamique',
            'kuran_tefsiri': 'Tafsir du Coran',
            'hadis_kutuphanesi': 'Bibliothèque de Hadith',
            'dua_kutuphanesi': 'Bibliothèque de Dua',
            'onemli_dini_gunler': 'Jours religieux importants',
            'islami_takvim': 'Calendrier Islamique',
            'en_yakin_cami': 'Mosquée la plus proche',
            'tarihi_mekanlar': 'Lieux historiques',
            'cocuk_isimleri': 'Noms de bébé',
            'kible_pusulasi': 'Boussole Qibla',
            'zikirmatik': 'Compteur Dhikr',
            'zikir_not_defteri': 'Carnet Dhikr',
            'hazir_arka_planlar': 'Arrière-plans prédéfinis',
            'klasik_mavi': 'Bleu classique',
            'ayasofya': 'Sainte-Sophie',
            'sultanahmet': 'Sultan Ahmed',
            'mescid_i_aksa': 'Mosquée Al-Aqsa',
            'mescid_i_nebevi': 'Mosquée du Prophète',
            'islami_yesil': 'Vert islamique',
            'ozel_tema': 'Thème personnalisé'
        },
        es: {
            'app_name': 'Guía Digital',
            'welcome': 'Bienvenido a tu guía islámica',
            'username': 'Nombre de usuario',
            'password': 'Contraseña',
            'login': 'Iniciar sesión',
            'register': 'Registrarse',
            'no_account': '¿No tienes cuenta?',
            'has_account': '¿Ya tienes cuenta?',
            'email': 'Correo electrónico',
            'prayer_times': 'Horarios de oración',
            'daily_verse': 'Versículo del día',
            'daily_hadith': 'Hadith del día',
            'daily_dua': 'Dua del día',
            'quran': 'Corán',
            'biographies': 'Profetas & Eruditos',
            'chatbot': 'Asistente Celebi',
            'forum': 'Foro Islámico',
            'settings': 'Menú Islámico',
            'word_meaning': 'Significado de palabra',
            'weekly_prayer_times': 'Horarios de oración semanales',
            'date': 'Fecha',
            'imsak': 'Fajr',
            'gunes': 'Amanecer',
            'ogle': 'Dhuhr',
            'ikindi': 'Asr',
            'aksam': 'Maghrib',
            'yatsi': 'Isha',
            'quran_kerim': 'Corán',
            'hadis_sherif': 'Hadith',
            'oz_dua': 'Dua personal',
            'sura_sec': 'Seleccionar Sura',
            'meal_oku': 'Leer traducción',
            'git': 'Ir',
            'onceki': 'Anterior',
            'sonraki': 'Siguiente',
            'islami_menu': 'Menú Islámico',
            'kuran_tefsiri': 'Tafsir del Corán',
            'hadis_kutuphanesi': 'Biblioteca de Hadith',
            'dua_kutuphanesi': 'Biblioteca de Dua',
            'onemli_dini_gunler': 'Días religiosos importantes',
            'islami_takvim': 'Calendario Islámico',
            'en_yakin_cami': 'Mezquita más cercana',
            'tarihi_mekanlar': 'Lugares históricos',
            'cocuk_isimleri': 'Nombres de bebé',
            'kible_pusulasi': 'Brújula Qibla',
            'zikirmatik': 'Contador Dhikr',
            'zikir_not_defteri': 'Cuaderno Dhikr',
            'hazir_arka_planlar': 'Fondos predefinidos',
            'klasik_mavi': 'Azul clásico',
            'ayasofya': 'Santa Sofía',
            'sultanahmet': 'Sultán Ahmed',
            'mescid_i_aksa': 'Mezquita Al-Aqsa',
            'mescid_i_nebevi': 'Mezquita del Profeta',
            'islami_yesil': 'Verde islámico',
            'ozel_tema': 'Tema personalizado'
        },
        ru: {
            'app_name': 'Цифровой гид',
            'welcome': 'Добро пожаловать в ваш исламский гид',
            'username': 'Имя пользователя',
            'password': 'Пароль',
            'login': 'Войти',
            'register': 'Регистрация',
            'no_account': 'У вас нет аккаунта?',
            'has_account': 'У вас уже есть аккаунт?',
            'email': 'Электронная почта',
            'prayer_times': 'Время молитвы',
            'daily_verse': 'Аят дня',
            'daily_hadith': 'Хадис дня',
            'daily_dua': 'Дуа дня',
            'quran': 'Коран',
            'biographies': 'Пророки & Ученые',
            'chatbot': 'Ассистент Челеби',
            'forum': 'Исламский форум',
            'settings': 'Исламское меню',
            'word_meaning': 'Значение слова',
            'weekly_prayer_times': 'Еженедельное время молитвы',
            'date': 'Дата',
            'imsak': 'Фаджр',
            'gunes': 'Восход',
            'ogle': 'Зухр',
            'ikindi': 'Аср',
            'aksam': 'Магриб',
            'yatsi': 'Иша',
            'quran_kerim': 'Коран',
            'hadis_sherif': 'Хадис',
            'oz_dua': 'Личное дуа',
            'sura_sec': 'Выбрать суру',
            'meal_oku': 'Читать перевод',
            'git': 'Перейти',
            'onceki': 'Предыдущий',
            'sonraki': 'Следующий',
            'islami_menu': 'Исламское меню',
            'kuran_tefsiri': 'Тафсир Корана',
            'hadis_kutuphanesi': 'Библиотека хадисов',
            'dua_kutuphanesi': 'Библиотека дуа',
            'onemli_dini_gunler': 'Важные религиозные дни',
            'islami_takvim': 'Исламский календарь',
            'en_yakin_cami': 'Ближайшая мечеть',
            'tarihi_mekanlar': 'Исторические места',
            'cocuk_isimleri': 'Имена детей',
            'kible_pusulasi': 'Компас Кибла',
            'zikirmatik': 'Счетчик зикра',
            'zikir_not_defteri': 'Блокнот зикра',
            'hazir_arka_planlar': 'Предустановленные фоны',
            'klasik_mavi': 'Классический синий',
            'ayasofya': 'Айя-София',
            'sultanahmet': 'Султан Ахмед',
            'mescid_i_aksa': 'Мечеть Аль-Акса',
            'mescid_i_nebevi': 'Мечеть Пророка',
            'islami_yesil': 'Исламский зеленый',
            'ozel_tema': 'Пользовательская тема'
        },
        ur: {
            'app_name': 'ڈیجیٹل گائیڈ',
            'welcome': 'اپنے اسلامی گائیڈ میں خوش آمدید',
            'username': 'صارف کا نام',
            'password': 'پاس ورڈ',
            'login': 'لاگ ان',
            'register': 'رجسٹر',
            'no_account': 'اکاؤنٹ نہیں ہے؟',
            'has_account': 'پہلے سے اکاؤنٹ ہے؟',
            'email': 'ای میل',
            'prayer_times': 'نماز کے اوقات',
            'daily_verse': 'آیت دن',
            'daily_hadith': 'حدیث دن',
            'daily_dua': 'دعا دن',
            'quran': 'قرآن',
            'biographies': 'نبی اور علما',
            'chatbot': 'چلبی اسسٹنٹ',
            'forum': 'اسلامی فورم',
            'settings': 'اسلامی مینو',
            'word_meaning': 'لفظ کا مطلب',
            'weekly_prayer_times': 'ہفتہ وار نماز کے اوقات',
            'date': 'تاریخ',
            'imsak': 'فجر',
            'gunes': 'طلوع آفتاب',
            'ogle': 'ظهر',
            'ikindi': 'عصر',
            'aksam': 'مغرب',
            'yatsi': 'عشاء',
            'quran_kerim': 'قرآن کریم',
            'hadis_sherif': 'حدیث شریف',
            'oz_dua': 'ذاتی دعا',
            'sura_sec': 'سورہ منتخب کریں',
            'meal_oku': 'ترجمہ پڑھیں',
            'git': 'جائیں',
            'onceki': 'پچھلا',
            'sonraki': 'اگلا',
            'islami_menu': 'اسلامی مینو',
            'kuran_tefsiri': 'قرآن تفسیر',
            'hadis_kutuphanesi': 'حدیث لائبریری',
            'dua_kutuphanesi': 'دعا لائبریری',
            'onemli_dini_gunler': 'اہم مذہبی دن',
            'islami_takvim': 'اسلامی تقویم',
            'en_yakin_cami': 'قریب ترین مسجد',
            'tarihi_mekanlar': 'تاریخی مقامات',
            'cocuk_isimleri': 'بچوں کے نام',
            'kible_pusulasi': 'قبلہ کمپاس',
            'zikirmatik': 'ذکر کاؤنٹر',
            'zikir_not_defteri': 'ذکر نوٹ بک',
            'hazir_arka_planlar': 'پری سیٹ بیک گراؤنڈ',
            'klasik_mavi': 'کلاسیک نیلا',
            'ayasofya': 'آیا صوفیا',
            'sultanahmet': 'سلطان احمد',
            'mescid_i_aksa': 'مسجد اقصیٰ',
            'mescid_i_nebevi': 'مسجد نبوی',
            'islami_yesil': 'اسلامی سبز',
            'ozel_tema': 'کسٹم تھیم'
        }
    },

    changeLanguage(lang) {
        this.currentLanguage = lang;
        localStorage.setItem('dm_language', lang);
        this.updateUIText();
        // Dil değişince namaz vakitlerini ve günlük içeriği güncelle
        this.updateDailyContent();
        if (this.prayerTimes) this.fetchPrayerTimes();
    },

    updateUIText() {
        const t = this.translations[this.currentLanguage];
        
        // Login screen
        const logoLarge = document.querySelector('.logo-large');
        if (logoLarge) logoLarge.innerHTML = `<i class="fa-solid fa-moon"></i> ${t.app_name}`;
        
        const welcomeText = document.querySelector('#login-screen p');
        if (welcomeText) welcomeText.textContent = t.welcome;
        
        // Labels
        const usernameLabels = document.querySelectorAll('label');
        usernameLabels.forEach(label => {
            if (label.textContent.includes('Kullanıcı Adı') || label.textContent.includes('Username') || label.textContent.includes('اسم المستخدم')) {
                label.textContent = t.username;
            } else if (label.textContent.includes('Şifre') || label.textContent.includes('Password') || label.textContent.includes('كلمة المرور')) {
                label.textContent = t.password;
            } else if (label.textContent.includes('E-posta') || label.textContent.includes('Email') || label.textContent.includes('البريد الإلكتروني')) {
                label.textContent = t.email;
            }
        });
        
        // Buttons
        const loginBtn = document.querySelector('#login-form button');
        if (loginBtn) loginBtn.textContent = t.login;
        
        const registerBtn = document.querySelector('#register-form button');
        if (registerBtn) registerBtn.textContent = t.register;
        
        // Links
        const noAccount = document.querySelector('#login-form p');
        if (noAccount) {
            noAccount.innerHTML = `${t.no_account} <a href="#" onclick="app.showRegister()" style="color:var(--gold-primary);">${t.register}</a>`;
        }
        
        const hasAccount = document.querySelector('#register-form p');
        if (hasAccount) {
            hasAccount.innerHTML = `${t.has_account} <a href="#" onclick="app.showLogin()" style="color:var(--gold-primary);">${t.login}</a>`;
        }

        // Dashboard elements
        this.updateDashboardText();
    },

    updateDashboardText() {
        const t = this.translations[this.currentLanguage];
        
        // Namaz vakitleri başlığı - konum adını koruyarak güncelle
        const locationName = document.getElementById('location-name');
        // location-name'i değiştirme, başlık değil konum gösteriyor

        // Namaz vakitleri isimlerini çevir
        const prayerTranslations = {
            tr: { 'İmsak': 'İmsak', 'Güneş': 'Güneş', 'Öğle': 'Öğle', 'İkindi': 'İkindi', 'Akşam': 'Akşam', 'Yatsı': 'Yatsı' },
            en: { 'İmsak': 'Fajr', 'Güneş': 'Sunrise', 'Öğle': 'Dhuhr', 'İkindi': 'Asr', 'Akşam': 'Maghrib', 'Yatsı': 'Isha' },
            ar: { 'İmsak': 'الفجر', 'Güneş': 'الشروق', 'Öğle': 'الظهر', 'İkindi': 'العصر', 'Akşam': 'المغرب', 'Yatsı': 'العشاء' },
            de: { 'İmsak': 'Morgengebet', 'Güneş': 'Sonnenaufgang', 'Öğle': 'Mittagsgebet', 'İkindi': 'Nachmittag', 'Akşam': 'Abendgebet', 'Yatsı': 'Nachtgebet' },
            fr: { 'İmsak': 'Fajr', 'Güneş': 'Lever du soleil', 'Öğle': 'Dhuhr', 'İkindi': 'Asr', 'Akşam': 'Maghrib', 'Yatsı': 'Isha' },
            es: { 'İmsak': 'Fajr', 'Güneş': 'Amanecer', 'Öğle': 'Dhuhr', 'İkindi': 'Asr', 'Akşam': 'Maghrib', 'Yatsı': 'Isha' },
            ru: { 'İmsak': 'Фаджр', 'Güneş': 'Рассвет', 'Öğle': 'Зухр', 'İkindi': 'Аср', 'Akşam': 'Магриб', 'Yatsı': 'Иша' },
            ur: { 'İmsak': 'فجر', 'Güneş': 'طلوع', 'Öğle': 'ظهر', 'İkindi': 'عصر', 'Akşam': 'مغرب', 'Yatsı': 'عشاء' }
        };
        
        const langPrayers = prayerTranslations[this.currentLanguage] || prayerTranslations.tr;
        
        // Namaz vakitleri kutucuklarını güncelle
        const timeCards = document.querySelectorAll('.time-card');
        timeCards.forEach(card => {
            const h4 = card.querySelector('h4');
            if (h4) {
                // İngilizce veya diğer dilden Türkçe isim bul
                const trNames = ['İmsak', 'Güneş', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];
                const currentText = h4.textContent.trim();
                // Herhangi bir dildeki eşleşme ara
                for (const [trName, translated] of Object.entries(langPrayers)) {
                    // Mevcut metni Türkçe listede ya da çeviride bul
                    const allLangNames = Object.values(prayerTranslations).map(lang => lang[trName]);
                    if (currentText === trName || allLangNames.includes(currentText)) {
                        h4.textContent = translated;
                        break;
                    }
                }
            }
        });
        
        // Haftalık namaz vakitleri tablosu başlıklarını çevir
        const weeklyTableHead = document.querySelector('#weekly-times-table thead tr');
        if (weeklyTableHead) {
            const headers = weeklyTableHead.querySelectorAll('th');
            if (headers.length >= 7) {
                headers[0].textContent = t.date;
                headers[1].textContent = t.imsak;
                headers[2].textContent = t.gunes;
                headers[3].textContent = t.ogle;
                headers[4].textContent = t.ikindi;
                headers[5].textContent = t.aksam;
                headers[6].textContent = t.yatsi;
            }
        }

        // Haftalık namaz vakitleri başlığını çevir
        const weeklyTitle = document.querySelector('.weekly-times-container h3');
        if (weeklyTitle) weeklyTitle.textContent = t.weekly_prayer_times;
        
        // Günlük içerik başlıklarını çevir
        const contentTitles = {
            tr: { 'ayet': 'Günün Âyeti', 'hadis': 'Günün Hadisi', 'dua': 'Günün Duası' },
            en: { 'ayet': 'Verse of the Day', 'hadis': 'Hadith of the Day', 'dua': 'Dua of the Day' },
            ar: { 'ayet': 'آية اليوم', 'hadis': 'حديث اليوم', 'dua': 'دعاء اليوم' },
            de: { 'ayet': 'Vers des Tages', 'hadis': 'Hadith des Tages', 'dua': 'Dua des Tages' },
            fr: { 'ayet': 'Verset du jour', 'hadis': 'Hadith du jour', 'dua': 'Dua du jour' },
            es: { 'ayet': 'Versículo del día', 'hadis': 'Hadith del día', 'dua': 'Dua del día' },
            ru: { 'ayet': 'Аят дня', 'hadis': 'Хадис дня', 'dua': 'Дуа дня' },
            ur: { 'ayet': 'آیت دن', 'hadis': 'حدیث دن', 'dua': 'دعا دن' }
        };
        
        const langTitles = contentTitles[this.currentLanguage] || contentTitles.tr;
        
        // Ayet kartı başlığı
        const ayetCard = document.querySelector('.daily-card-ayet h3');
        if (ayetCard) {
            ayetCard.innerHTML = `<i class="fa-solid fa-book-open"></i> ${langTitles.ayet}`;
        }
        // Hadis kartı başlığı
        const hadisCard = document.querySelector('.daily-card-hadis h3');
        if (hadisCard) {
            hadisCard.innerHTML = `<i class="fa-solid fa-comment-dots"></i> ${langTitles.hadis}`;
        }
        // Dua kartı başlığı
        const duaCard = document.querySelector('.daily-card-dua h3');
        if (duaCard) {
            duaCard.innerHTML = `<i class="fa-solid fa-hands-praying"></i> ${langTitles.dua}`;
        }

        // Gün isimleri
        const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
        const daysEn = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const daysAr = ['الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
        
        const dateElement = document.getElementById('current-date');
        if (dateElement) {
            let currentText = dateElement.textContent;
            days.forEach((day, i) => {
                if (currentText.includes(day)) {
                    if (this.currentLanguage === 'en') {
                        currentText = currentText.replace(day, daysEn[i]);
                    } else if (this.currentLanguage === 'ar') {
                        currentText = currentText.replace(day, daysAr[i]);
                    }
                }
            });
            dateElement.textContent = currentText;
        }
    },

    googleSignIn() {
        if (!this.auth) {
            alert('Firebase henüz konfigüre edilmedi. Lütfen Firebase config bilgilerini girin.');
            return;
        }

        const provider = new firebase.auth.GoogleAuthProvider();
        this.auth.signInWithPopup(provider)
            .then((result) => {
                const user = result.user;
                const username = user.displayName || user.email.split('@')[0];
                
                // Kullanıcıyı localStorage'a kaydet
                const newUser = {
                    id: user.uid,
                    username: username,
                    email: user.email,
                    password: '',
                    profileImage: user.photoURL || null,
                    backgroundColor: '#000000'
                };
                
                this.currentUser = newUser;
                localStorage.setItem('dm_current_user', JSON.stringify(newUser));
                
                this.restoreDashboardBackground();
                this.showScreen('dashboard-screen');
                this.updateUserProfileDisplay();
                alert('Google ile giriş başarılı!');
            })
            .catch((error) => {
                console.error('Google ile giriş hatası:', error);
                alert('Google ile giriş başarısız: ' + error.message);
            });
    },

    login() {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        if (!username || !password) {
            alert('Lütfen kullanıcı adı ve şifre girin.');
            return;
        }

        // LocalStorage'dan kullanıcıları al
        const users = JSON.parse(localStorage.getItem('dm_users') || '[]');
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            this.currentUser = user;
            localStorage.setItem('dm_current_user', JSON.stringify(user));
            this.updateUserProfileDisplay();
            this.restoreDashboardBackground();
            this.showScreen('dashboard-screen');
        } else {
            alert('Kullanıcı adı veya şifre hatalı.');
        }
    },

    register() {
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;

        if (!username || !email || !password) {
            alert('Lütfen tüm alanları doldurun.');
            return;
        }

        // LocalStorage'dan kullanıcıları al
        const users = JSON.parse(localStorage.getItem('dm_users') || '[]');

        // Kullanıcı adı kontrolü
        if (users.find(u => u.username === username)) {
            alert('Bu kullanıcı adı zaten kullanılıyor.');
            return;
        }

        // Yeni kullanıcı oluştur
        const newUser = {
            id: Date.now(),
            username: username,
            email: email,
            password: password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem('dm_users', JSON.stringify(users));

        alert('Kayıt başarılı! Giriş yapabilirsiniz.');
        this.showLogin();
    },

    showLogin() {
        document.getElementById('login-form').classList.remove('hidden');
        document.getElementById('register-form').classList.add('hidden');
    },

    showRegister() {
        document.getElementById('login-form').classList.add('hidden');
        document.getElementById('register-form').classList.remove('hidden');
    },

    logout() {
        this.currentUser = null;
        localStorage.removeItem('dm_current_user');
        this.showScreen('login-screen');
    },

    updateUserProfileDisplay() {
        const profileDisplay = document.getElementById('user-profile-display');
        if (profileDisplay && this.currentUser) {
            profileDisplay.textContent = this.currentUser.username.charAt(0).toUpperCase();
            profileDisplay.onclick = () => this.logout();
            profileDisplay.title = 'Çıkış yap';
        }
    },

    applyLoginScreenBackground() {
        document.body.style.backgroundImage = 'none';
        document.body.style.backgroundColor = '#043927';
        document.documentElement.style.setProperty('--app-bg-image', 'none');
    },

    restoreDashboardBackground() {
        const savedBg = localStorage.getItem('dm_custom_bg');
        const savedBgColor = localStorage.getItem('dm_background_color');
        if (savedBg) {
            document.documentElement.style.setProperty('--app-bg-image', savedBg);
            document.body.style.backgroundImage = savedBg;
        } else if (savedBgColor) {
            this.changeBackgroundColor(savedBgColor);
        }
    },

    checkLogin() {
        // Firebase'i başlat
        this.initFirebase();
        
        // Kayıtlı kullanıcıları sil
        localStorage.removeItem('dm_users');
        localStorage.removeItem('dm_current_user');
        
        const savedLang = localStorage.getItem('dm_language');
        if (savedLang) {
            this.currentLanguage = savedLang;
            document.getElementById('language-selector').value = savedLang;
        }

        this.applyLoginScreenBackground();
        this.showScreen('login-screen');
        this.updateUIText();
    },

    // ============ CHATBOT ============
    islamicQA: {
        "namaz nasıl kılınır": "Namaz, İslam'ın beş şartından biridir. Namaz kılarken önce abdest alınır, ardından kıbleye dönülür. Namaz 5 vakit (sabah, öğle, ikindi, akşam, yatsı) kılınır. Her namazda rekât sayısı farklıdır. Namazın farz, sünnet ve nafile kısımları vardır.",
        "abdest nasıl alınır": "Abdest almak için önce 'Bismillah' denir. Eller bileklere kadar yıkanır, ağız çalkalanır, burun temizlenir, yüz yıkanır, kollar dirseklere kadar yıkanır, baş mesh edilir, kulaklar ve ensenin bir kısmı mesh edilir, ayaklar bileklere kadar yıkanır.",
        "oruç nasıl tutulur": "Oruç, imsak vaktinden (sabah namazı vaktinden) iftar vaktine (akşam namazı vaktine) kadar yemek, içmek ve cinsel ilişkiden uzak durmaktır. Ramazan ayında oruç tutmak müslümanlar için farzdır.",
        "hicri takvim nedir": "Hicri takvim, Hz. Muhammed'in (s.a.v.) Mekke'den Medine'ye hicret ettiği yıl (622) başlayan İslami takvimdir. Hicri takvimde bir yıl 12 aydan oluşur ve ay takvimine göre hesaplanır.",
        "kuran nedir": "Kur'an-ı Kerim, Allah'ın Hz. Muhammed'e (s.a.v.) vahyettiği kutsal kitaptır. 114 sure ve 6666 ayetten oluşur. İslam'ın temel kaynağıdır.",
        "hadis nedir": "Hadis, Hz. Muhammed'in (s.a.v.) sözleri, eylemleri ve onayladığı davranışlardır. Hadisler, İslam'ın ikinci temel kaynağıdır.",
        "zekat nedir": "Zekat, İslam'ın beş şartından biridir. Belirli bir miktarda malın, yılda bir kez fakirlere verilmesidir. Zekat, malın %2.5'i kadar olabilir.",
        "hac nedir": "Hac, İslam'ın beş şartından biridir. Mekke'de belirli günlerde yapılan ibadettir. Hac, maddi ve bedeni gücü olan her müslüman için ömürde bir kez farzdır.",
        "kible nedir": "Kıble, müslümanların namaz kılarken yöneldikleri yerdir. Kıble, Mekke'deki Kabe'dir. Namaz kılmak için kıbleye dönmek farzdır.",
        "tesbih nedir": "Tasbih, Allah'ı zikretmek için kullanılan bir araçtır. En yaygın tesbih 33 tane tanedir. Namaz tesbihi 33 Subhanallah, 33 Elhamdulillah, 34 Allahuekber çekilir."
    },

    async sendMessage() {
        const input = document.getElementById('chat-input');
        const messagesContainer = document.getElementById('chat-messages');
        if (!input || !messagesContainer) return;
        const message = input.value.trim();
        
        if (!message) return;
        
        this.addChatbotMessage(message, 'user');
        input.value = '';
        
        const loadingId = this.addChatbotMessage('Çelebi düşünüyor... 🌙', 'bot', true);
        
        const delay = 3000 + Math.random() * 2000;
        await new Promise(resolve => setTimeout(resolve, delay));
        
        this.removeChatbotMessage(loadingId);
        
        let answer;
        if (typeof findCelebiAnswer === 'function') {
            answer = findCelebiAnswer(message);
            const fallback = typeof CELEBI_FALLBACK !== 'undefined'
                ? CELEBI_FALLBACK
                : 'Bu kelamınızı tam idrak edemedim evladım, lütfedip biraz daha açık zikreder misiniz?';
            if (answer === fallback) {
                answer = this.getDiyanetAnswer(message);
            }
        } else {
            answer = this.getDiyanetAnswer(message);
        }
        this.addChatbotMessage(answer, 'bot');
    },

    addChatbotMessage(text, sender, isLoading = false) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageId = 'msg_' + Date.now();
        
        const messageDiv = document.createElement('div');
        messageDiv.id = messageId;
        messageDiv.className = 'message ' + sender;
        
        if (isLoading) {
            messageDiv.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> ' + text;
        } else {
            messageDiv.textContent = text;
        }
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Mesajı localStorage'a kaydet
        this.saveChatMessage(text, sender);
        
        return messageId;
    },

    saveChatMessage(text, sender) {
        const messages = JSON.parse(localStorage.getItem('chatMessages') || '[]');
        messages.push({ text, sender, timestamp: Date.now() });
        localStorage.setItem('chatMessages', JSON.stringify(messages));
    },

    loadChatMessages() {
        const messages = JSON.parse(localStorage.getItem('chatMessages') || '[]');
        const messagesContainer = document.getElementById('chat-messages');
        if (!messagesContainer) return;
        
        const welcome = typeof CELEBI_WELCOME !== 'undefined' ? CELEBI_WELCOME : 'Vakitleriniz hayrolsun canım kardaşım!';
        messagesContainer.innerHTML = `<div class="message bot">${welcome}</div>`;
        
        messages.forEach(msg => {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message ' + msg.sender;
            messageDiv.textContent = msg.text;
            messagesContainer.appendChild(messageDiv);
        });
        
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    },

    clearChatMessages() {
        localStorage.removeItem('chatMessages');
        const messagesContainer = document.getElementById('chat-messages');
        if (messagesContainer) {
            const welcome = typeof CELEBI_WELCOME !== 'undefined' ? CELEBI_WELCOME : 'Vakitleriniz hayrolsun canım kardaşım!';
            messagesContainer.innerHTML = `<div class="message bot">${welcome}</div>`;
        }
    },

    removeChatbotMessage(messageId) {
        const messageDiv = document.getElementById(messageId);
        if (messageDiv) {
            messageDiv.remove();
        }
    },

    normalizeText(text) {
        return text.toLowerCase().trim()
            .replace(/\s+/g, '')
            .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
            .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
            .replace(/İ/g, 'i').replace(/Ş/g, 's').replace(/Ğ/g, 'g')
            .replace(/Ü/g, 'u').replace(/Ö/g, 'o').replace(/Ç/g, 'c');
    },

    getDiyanetAnswer(question) {
        const q = this.normalizeText(question);
        
        // Geniş Q&A veritabanı (Diyanet kaynaklı)
        const qa = [
            {
                keys: ['namaz', 'nasil kilinir', 'kac rekat', 'farz namaz'],
                answer: '🕌 **Namaz Hakkında (Diyanet)**\n\nNamaz, İslam\'ın beş şartından biridir. Günde 5 vakit kılınır:\n• **Sabah:** 2 sünnet + 2 farz\n• **Öğle:** 4 sünnet + 4 farz + 2 sünnet\n• **İkindi:** 4 sünnet + 4 farz\n• **Akşam:** 3 farz + 2 sünnet\n• **Yatsı:** 4 sünnet + 4 farz + 2 sünnet + 3 vitir\n\nDiyanet İşleri Başkanlığı rehberine göre namaz kılarken kıbleye dönülerek ve abdestli olunarak kılınır.'
            },
            {
                keys: ['abdest', 'abdest nasil'],
                answer: '💧 **Abdest Alma (Diyanet)**\n\nAbdest alınırken sırayla:\n1. Niyet edilir ve Besmele çekilir\n2. İki el bileğe kadar 3 kere yıkanır\n3. Ağız 3 kere çalkalanır\n4. Burun 3 kere temizlenir\n5. Yüz 3 kere yıkanır\n6. Kollar dirseğe kadar 3 kere yıkanır\n7. Baş mesh edilir\n8. Kulaklar ve ense mesh edilir\n9. Ayaklar bileklere kadar 3 kere yıkanır\n\nDiyanet\'e göre abdesti bozan durumlar: Tuvalet, gaz çıkarma, uyku, bayılma.'
            },
            {
                keys: ['oruc', 'oruc nasil', 'iftar', 'imsak', 'ramazan'],
                answer: '🌙 **Oruç Tutma (Diyanet)**\n\nRamazan ayında oruç tutmak Müslümanlar için farzdır. İmsak vaktinden iftar vaktine kadar:\n• Yemek ve içmekten uzak durulur\n• Cinsel ilişkiden kaçınılır\n• Oruç niyet edilir\n\nDiyanet\'e göre orucu bozan durumlar: Kasıtlı yemek, içmek, cinsel ilişki. Kazaen yenilirse oruç bozulmaz.'
            },
            {
                keys: ['zekat', 'zekat nedir', 'ne kadar zekat'],
                answer: '💰 **Zekat (Diyanet)**\n\nZekat, İslam\'ın beş şartından biridir. Nisap miktarına ulaşan Müslümanlar mallarının %2.5\'ini yılda bir kez fakirlere vermekle yükümlüdür.\n\nDiyanet\'e göre nisap: 80.18 gram altın veya buğday ya da gümüş değeri kadar mala sahip olmak.'
            },
            {
                keys: ['hac', 'hac nedir', 'umre', 'kabe', 'mekke'],
                answer: '🕋 **Hac (Diyanet)**\n\nHac, İslam\'ın beş şartından biridir. Maddi ve bedeni güce sahip Müslümanlar için ömrüde bir kez farzdır.\n\nHac vakti: Zilhicce ayının 8-13. günleri.\nHac şartları: Müslüman, akıllı, ergin, hür, mali ve bedeni güçlü olmak.\n\nDiyanet İşleri Başkanlığı, her yıl hacı adayları için rehber hizmet sunmaktadır.'
            },
            {
                keys: ['kuran', 'kurani kerim', 'sure', 'ayet'],
                answer: '📖 **Kur\'an-ı Kerim (Diyanet)**\n\nKur\'an-ı Kerim, Allah\'u Teâlâ tarafından Hz. Muhammed\'e (s.a.v) vahiy yoluyla indirilen kutsal kitaptır.\n\n• 114 sure içerir\n• Yaklaşık 6236 ayet bulunur\n• Arapça olarak nazil olmuştur\n\nDiyanet İşleri Başkanlığı, Kur\'an-ı Kerim\'in Türkçe mealini resmi sitesinde yayınlamaktadır.'
            },
            {
                keys: ['hadis', 'sünnet', 'peygamber', 'hz muhammed'],
                answer: '📜 **Hadis ve Sünnet (Diyanet)**\n\nHadis, Hz. Muhammed\'in (s.a.v) sözleri, eylemleri ve onayladığı davranışlardır. İslam\'ın ikinci temel kaynağıdır.\n\nÖnemli hadis kitapları:\n• Buhari\n• Müslim\n• Ebu Davud\n• Tirmizi\n\nDiyanet İşleri, hadis literatürünü ve şerh kitaplarını yayınlamaktadır.'
            },
            {
                keys: ['kible', 'kıble', 'kabe yonu', 'mekke yonu'],
                answer: '🧭 **Kıble (Diyanet)**\n\nKıble, Müslümanların namaz kılarken yöneldikleri Kabe\'nin bulunduğu yöndür.\n\nTürkiye\'den Kıble yönü yaklaşık güney-güneydogudur. Kesin kıble yönü için pusula kullanabilir veya uygulamamızdaki Kıble Pusulası özelliğini kullanabilirsiniz.'
            },
            {
                keys: ['tesbih', 'zikir', 'subhanallah', 'allahuekber', 'elhamdulillah'],
                answer: '📿 **Zikir ve Tesbih (Diyanet)**\n\nNamaz sonrası tesbih çekmek sünnettir:\n• 33 kez **Subhanallah** (Allah\'a hamd olsun)\n• 33 kez **Elhamdülillah** (Tüm şükrüler Allah\'a)\n• 34 kez **Allahuekber** (Allah en büyüktür)\n\nDiyanet\'e göre zikir, kalbin Allah\'la bağlantısını güçlendirir ve mümini huzura kavuşturur.'
            },
            {
                keys: ['fetva', 'helal', 'haram', 'caiz', 'gunah'],
                answer: '📑 **Fetva (Diyanet)**\n\nDinî konularda fetva almak için:\n• Diyanet İşleri Başkanlığı Fetva Hizmetleri: **kurul.diyanet.gov.tr**\n• ALO 190 hattı\n\nDiyanet, fard, vacip, sünnet, mubah, mekruh ve haram konularında Türkiye Müslümanlarına rehberlik yapmaktadır.'
            },
            {
                keys: ['cenaze', 'cenaze namazi', 'defin'],
                answer: '🪦 **Cenaze Namazı (Diyanet)**\n\nCenaze namazı vefat eden Müslüman için kılınan bir namaz türüdür. Farz-ı kifayedir (topluluktan birinin kılması yeterlidir).\n\n• Kıbleye dönülerek kılınır\n• 4 tekbir alınır\n• Rükü ve secde yoktur\n\nDiyanet, cenaze işlemleri için 7/24 hizmet sunmaktadır.'
            },
            {
                keys: ['sadaka', 'hayir', 'infak'],
                answer: '💚 **Sadaka ve İnfak (Diyanet)**\n\nSadaka, Allah rızası için verilen yardımdır. Diyanet\'e göre:\n• Her iyilik sadakadır\n• Mal, zaman ya da bilgi olabilir\n• Güzelce gülümsemek bile sadakadır\n\n"Her Müslüman\'a sadaka vermek gerekir" (Buhari)'
            },
            {
                keys: ['dua', 'dua nasil yapilir', 'kabul dua'],
                answer: '🙏 **Dua (Diyanet)**\n\nDua, kul ile Allah arasındaki manası özel bağlantıdır. Diyanet\'e göre duanın kabulünü kolaylaştıran haller:\n• Abdestli olmak\n• Kıbleye dönmek\n• Ellerini açmak\n• Allah\'a hamd ve salâvat ile başlamak\n• Israr ve yürekten yalvarmak\n\nDiyanet\'e göre en faziletli dualar Kur\'an\'da geçen dualardır.'
            },
            {
                keys: ['nikah', 'evlilik', 'evlenmek'],
                answer: '💍 **Nikah (Diyanet)**\n\nNikah, İslam\'a göre bir erkekle bir kadın arasındaki meşru birlikteliktir.\n\nDiyanet\'e göre nikahın şartları:\n• Tarafların rızası\n• Tanıkların bulunması\n• Mehrin belirlenmesi\n• Veli izninin alınması\n\nDiyanet, resmi nikahın yanı sıra dini nikahın da yapılmasını tavsiye eder.'
            },
            // --- 1-30: SURELERİN ANLAMLARI, ÖZETLERİ VE TEFSİRLERİ ---
            {
                keys: ["fatiha", "fatiha suresi", "fatiha tefsiri"],
                answer: "Fâtiha Suresi, Kur'an'ın ilk suresidir ve 'Başlangıç' anlamına gelir. Toplam 7 ayettir. Bu sure, İslam inancının bir özeti niteliğindedir; Allah'ın birliğini, Rahman ve Rahim oluşunu, hesap gününün tek hakimi olduğunu anlatır ve sadece O'na kulluk edip O'ndan yardım dileyeceğimizi vurgular."
            },
            {
                keys: ["bakara", "bakara suresi", "bakara tefsiri", "en uzun sure"],
                answer: "Bakara Suresi, 286 ayetle Kur'an-ı Kerim'in en uzun suresidir. İçerisinde inanç, ahlak, ibadet (namaz, oruç, hac, zekat) ve aile/toplum hukuku gibi çok geniş konuları barındırır. Ayrıca İslam dünyasında çok önemli bir yere sahip olan 'Ayete'l-Kürsi' de bu surenin 255. ayetidir."
            },
            {
                keys: ["al-i imran", "ali imran", "al i imran"],
                answer: "Âl-i İmrân Suresi, 200 ayettir. İmran ailesi (Hz. Meryem ve Hz. İsa'nın soyu) ekseninde Hristiyanlık inancının kritiği yapılır. Tevhid inancı pekiştirilir ve Uhud Savaşı'ndan kesitler sunarak Müslümanların askeri, ahlaki ve toplumsal disiplini nasıl sağlaması gerektiği anlatılır."
            },
            {
                keys: ["nisa", "nisa suresi", "kadin haklari"],
                answer: "Nisâ Suresi, 176 ayettir. Ağırlıklı olarak kadın hakları, yetimlerin korunması, miras hukuku ve aile hayatının düzenlenmesi gibi hukuki konuları işler. Toplumsal adaletin sağlanması ve haksız kazançtan uzak durulması gerektiği kesin hükümlerle belirtilir."
            },
            {
                keys: ["maide", "maide suresi", "helal haram"],
                answer: "Mâide Suresi, 120 ayettir. Dini hükümlerin, helal ve haram yiyeceklerin, abdest ve boy abdesti gibi ibadet temizliklerinin sınırlarını çizer. Verilen sözlerin tutulması (ahitler) ve adaletle hükmetme konuları vurgulanır. Dinin kemale erdirildiği bu surede bildirilir."
            },
            {
                keys: ["enam", "enam suresi"],
                answer: "En'âm Suresi, 165 ayettir. İnanç esasları, Allah'ın varlığı, birliği ve kainattaki tecellileri üzerinde durur. Müşriklerin batıl inançları ve hayvanlarla ilgili uydurdukları haramlar çürütülür. Hz. İbrahim'in yıldızlara, aya ve güneşe bakarak Allah'ın birliğini bulma arayışı kıssalaştırılır."
            },
            {
                keys: ["araf", "araf suresi"],
                answer: "A'râf Suresi, 206 ayettir. Cennet ve cehennem arasında kalan 'A'râf' ehlinden bahseder. Hz. Âdem ve İblis'in kıssası üzerinden insanın kibirle olan imtihanı anlatılır. Nuh, Hud, Salih, Lut, Şuayb ve özellikle Hz. Musa'nın Firavun'la olan mücadelesi geniş yer tutar."
            },
            {
                keys: ["enfal", "enfal suresi", "ganimet"],
                answer: "Enfâl Suresi, Bedir Savaşı sonrasında inen 75 ayetlik bir suredir. Ganimetlerin (enfâl) nasıl bölüştürüleceğini, savaş hukukunu ve askeri stratejileri düzenler. Müminlerin Allah'a tevekkül etmeleri, birlik olmaları ve düşman karşısında sebat göstermeleri gerektiği anlatılır."
            },
            {
                keys: ["tevbe", "tevbe suresi", "besmelesiz sure"],
                answer: "Tevbe Suresi, 129 ayettir. Başında besmele bulunmayan tek suredir. Müşriklerle yapılan antlaşmaların iptali ve Tebük Seferi'ne katılmaktan geri kalan münafıkların deşifre edilmesi ana konusudur. Tövbe kapısının samimi müminler için her zaman açık olduğu vurgulanır."
            },
            {
                keys: ["yunus", "yunus suresi"],
                answer: "Yûnus Suresi, 109 ayettir. Kader, vahiy, peygamberlik ve ahiret inancı işlenir. İnsanların darlıkta Allah'a yalvarıp, bollukta O'nu unutmaları eleştirilir. Hz. Nuh, Hz. Musa ve Yunus peygamberin kıssalarına yer verilerek, helak olan kavimlerin düştüğü hatalara dikkat çekilir."
            },
            {
                keys: ["hud", "hud suresi", "dosdogru ol"],
                answer: "Hûd Suresi, 123 ayettir. Peygamberlerin tevhid mücadelesini ve kavimlerinin inatçılığı yüzünden uğradıkları feci akıbetleri (Nuh tufanı, Ad ve Semud kavimlerinin helaki) gözler önüne serer. 'Emrolunduğun gibi dosdoğru ol' ayeti bu surede yer alır."
            },
            {
                keys: ["yusuf", "yusuf suresi", "ahsenul kasas"],
                answer: "Yûsuf Suresi, Kur'an'da 'Ahsenü'l-Kasas' (Kıssaların en güzeli) olarak adlandırılır. Hz. Yusuf'un kardeşleri tarafından kuyuya atılması, köle olarak satılması, iftiraya uğrayıp zindana düşmesi ve sonunda Mısır'a maliye bakanı olması anlatılır. Kıskançlık, sabır, iffet ve affetme temaları işlenir."
            },
            {
                keys: ["rad", "rad suresi"],
                answer: "Ra'd Suresi, 43 ayettir. Kainattaki doğa olayları (gök gürlemesi, şimşek, yağmurlar) üzerinden Allah'ın sonsuz gücü ve ilmi anlatılır. Kalplerin ancak Allah'ı anarak (zikrederek) huzura kavuşacağı gerçeği vurgulanır. Hak ile batılın mücadelesi köpük ile suya benzetilir."
            },
            {
                keys: ["ibrahim", "ibrahim suresi"],
                answer: "İbrâhîm Suresi, 52 ayettir. Kur'an'ın insanlığı karanlıklardan aydınlığa çıkarmak için indirildiği belirtilir. Hz. İbrahim'in Mekke'yi güvenli bir şehir kılması ve soyundan gelenler için yaptığı eşsiz dualar aktarılır. Güzel söz kökü sabit, dalları göğe uzanan güzel bir ağaca benzetilir."
            },
            {
                keys: ["hicr", "hicr suresi"],
                answer: "Hicr Suresi, 99 ayettir. Kur'an'ın Allah tarafından korunduğu ve kıyamete kadar korunacağı ilan edilir. İnsanın çamurdan, cinlerin ise ateşten yaratılış süreci ve İblis'in insana karşı başlattığı ebedi intikam savaşı ele alınır."
            },
            {
                keys: ["nahl", "nahl suresi", "arilar"],
                answer: "Nahl Suresi, 128 ayettir. Adını bal arısından alır. Allah'ın insanlara bahşettiği sayısız nimet (yağmur, evcil hayvanlar, bitkiler, gece ve gündüz) sıralanarak şükretmenin önemi hatırlatılır. Adalet, iyilik ve akrabaya yardım etmeyi emreden meşhur hutbe ayeti bu surededir."
            },
            {
                keys: ["isra", "isra suresi", "gece yolculugu"],
                answer: "İsrâ Suresi, 111 ayettir. Hz. Muhammed'in Mescid-i Haram'dan Mescid-i Aksa'ya yaptığı gece yolculuğu (İsrâ) ile başlar. Anne ve babaya 'öf' bile dememeyi emreden ahlak ilkeleri, israftan kaçınma, haksız yere cana kıymama gibi evrensel insani kuralları içerir."
            },
            {
                keys: ["kehf", "kehf suresi", "ashabi kehf"],
                answer: "Kehf Suresi, inançları uğruna bir mağaraya sığınan ve orada 300 yılı aşkın süre uyutulan gençlerin (Ashâb-ı Kehf) kıssasını anlatır. Ayrıca Hz. Musa ile Hızır'ın ilahi kader yolculuğu ve dünyayı adaletle yöneten Zülkarneyn'in kıssaları da bu surede yer alır."
            },
            {
                keys: ["meryem", "meryem suresi", "hz isa"],
                answer: "Meryem Suresi, Hz. Meryem'in mucizevi bir şekilde, babasız olarak Hz. İsa'yı dünyaya getirişini ve Hz. İsa'nın henüz beşikteyken konuşarak annesini savunmasını anlatır. Ayrıca Hz. Zekeriya, Hz. İbrahim ve Hz. Musa gibi peygamberlerin hayatlarından kesitler sunar."
            },
            {
                keys: ["taha", "taha suresi", "hz omer"],
                answer: "Tâhâ Suresi, 135 ayettir. Hz. Ömer'in İslam'ı seçmesine vesile olan suredir. Hz. Musa'nın Tuva vadisinde ilk vahyi alışı, Firavun'a karşı yumuşak bir dille (kavl-i leyyin) tebliğ yapması ve sihirbazlarla olan büyük karşılaşması muazzam bir edebi dille aktarılır."
            },
            {
                keys: ["enbiya", "enbiya suresi", "peygamberler"],
                answer: "Enbiyâ Suresi, 112 ayettir. Peygamberler suresidir. Hz. İbrahim'in putları baltayla kırması ve Nemrut tarafından ateşe atıldığında ateşin ona serin ve selamet olması anlatılır. Hz. Eyyub'un sabrı, Hz. Yunus'un balığın karnındaki duası ve her canlının ölümü tadacağı gerçeği işlenir."
            },
            {
                keys: ["hac", "hac suresi", "kurban"],
                answer: "Hac Suresi, 78 ayettir. Kıyamet gününün dehşetli sarsıntısıyla başlar. Hac ibadetinin Hz. İbrahim'den beri gelen tarihi, kurban kesmenin arkasındaki asıl amacın et değil takva olduğu anlatılır. Müslümanlara, kendilerine saldırılması durumunda ilk kez savaşma ve kendilerini savunma izni bu surede verilir."
            },
            {
                keys: ["muminun", "muminun suresi"],
                answer: "Mü'minûn Suresi, 118 ayettir. Kurtuluşa eren müminlerin vasıflarını (namazı huşu içinde kılmak, boş işlerden yüz çevirmek, iffetini korumak, emanete sadık kalmak) sıralayarak başlar. İnsanın anne karnındaki biyolojik yaratılış evreleri (nutfe, alaka, mudga) bilimsel bir mucize olarak sunulur."
            },
            {
                keys: ["nur", "nur suresi", "tesettur"],
                answer: "Nûr Suresi, 64 ayettir. Toplumsal ahlak, aile mahremiyeti ve iffet konularını işler. Hz. Aişe'ye atılan iftirayı (İfk hadisesi) kökten temizler. Evlere girerken izin isteme, gözleri haramdan sakınma ve tesettür ayetleri buradadır. Allah'ın göklerin ve yerin 'nuru' olduğunu anlatan meşhur Nur Ayeti yer alır."
            },
            {
                keys: ["furkan", "furkan suresi"],
                answer: "Furkan Suresi, 77 ayettir. Furkan, hak ile batılı ayıran demektir. Kur'an'ın bu özelliğine vurgu yapılır. Peygamberin lüks sarayları olmayan, sokaklarda yürüyen, yemek yiyen normal bir insan olmasını eleştiren inkarcılara cevap verilir. Surenin sonunda 'Rahman'ın kullarının' özellikleri listelenir."
            },
            {
                keys: ["suara", "suara suresi", "sairler"],
                answer: "Şuarâ Suresi, 227 ayettir. Adını 'Şairler'den alır. İnkar eden şairlerin heva ve heves peşinde koştuğu, iman eden şairlerin ise hakikati savunduğu belirtilir. Geçmiş kavimlerin (Musa, İbrahim, Nuh, Hud, Salih, Lut, Şuayb) peygamberlerini yalanlamaları ve uğradıkları yıkımlar anlatılır."
            },
            {
                keys: ["neml", "neml suresi", "karinca"],
                answer: "Neml Suresi, 93 ayettir. Adını 'Karınca'dan alır. Hz. Süleyman'ın ordusuna yol veren karıncanın hikayesi aktarılır. Süleyman peygamberin Hüdhüd kuşu vasıtasıyla Sebe Melikesi Belkıs ile haberleşmesi, onun tahtını göz açıp kapayıncaya kadar getirtmesi ve Belkıs'ın İslam'ı kabul ediş süreci anlatılır."
            },
            {
                keys: ["kasas", "kasas suresi", "karun"],
                answer: "Kasas Suresi, 88 ayettir. Kasas 'hikayeler' demektir. Hz. Musa'nın doğup nehre bırakılmasından, Firavun'un sarayında büyümesine, Medyen'e kaçıp evlenmesine ve peygamber olarak geri dönmesine kadar olan hayat hikayesi en detaylı şekilde burada anlatılır. Ayrıca zenginliğiyle şımarıp batan Karun işlenir."
            },
            {
                keys: ["ankebut", "ankebut suresi", "orumcek"],
                answer: "Ankebût Suresi, 69 ayettir. Adını 'Örümcek'ten alır. Allah'tan başkasını dost ve sığınak edinenlerin durumu, örümceğin rüzgarda hemen yıkılan çürük ağına benzetilir. İnsanın sadece 'İman ettik' demekle bırakılmayacağı, çeşitli zorluk ve imtihanlardan geçirileceği gerçeğiyle açılış yapar."
            },
            {
                keys: ["rum", "rum suresi", "bizans"],
                answer: "Rûm Suresi, 60 ayettir. Büyük bir siyasi mucizeyle başlar. Dönemin iki süper gücünden biri olan Hristiyan Bizans'ın (Rumlar), ateşperest Sasanilere yenilmesinden sonra, Kur'an birkaç yıl içinde Rumların galip geleceğini önceden haber verir ve aynen gerçekleşir."
            },
            {
                keys: ["yasin", "yasin suresi", "kuranin kalbi"],
                answer: "Yâsîn Suresi, Hz. Muhammed (s.a.v.) tarafından 'Kur'an'ın kalbi' olarak nitelendirilmiştir. Mekke döneminde inmiştir ve 83 ayettir. Ana konuları arasında insanın ahlaki sorumlulukları, vahiy, peygamberlik, öldükten sonra dirilme (ba's) ve ahiret hayatı yer alır."
            },
            {
                keys: ["ihlas", "ihlas suresi", "kulhuvallahu"],
                answer: "İhlâs Suresi, İslam'ın en temel inancı olan 'Tevhid'i (Allah'ın birliğini) en kısa ve net şekilde özetleyen suredir. Surede Allah'ın tek olduğu, hiçbir şeye muhtaç olmadığı (Samed), doğurmadığı ve doğurulmadığı, O'nun hiçbir denginin bulunmadığı kesin bir dille belirtilir."
            },
            {
                keys: ["felak", "felak suresi"],
                answer: "Felak Suresi, 5 ayettir. Sabah aydınlığı anlamına gelir. Gece karanlığının şerrinden, büyücülerin ve haset edenlerin kötülüklerinden Allah'a sığınmayı emreder. Nâs suresiyle birlikte 'Muavvizeteyn' (iki sığındırıcı sure) olarak anılır."
            },
            {
                keys: ["nas", "nas suresi"],
                answer: "Nâs Suresi, Kur'an'ın 114. ve son suresidir. 6 ayettir. İnsanların ve cinlerin kalplere verdiği vesveselerden, sinsi kötülüklerden ve şerlerden insanların mutlak hakimi ve Rabbi olan Allah'a sığınmayı öğretir."
            },
            // --- 35-50: GENEL KÜLTÜR VE İSTATİSTİKSEL SORULAR ---
            {
                keys: ["kuran kac ayet", "ayet sayisi", "kuranda kac ayet var"],
                answer: "Kur'an-ı Kerim'de kesin kabul gören ayet sayısı 6236'dır. Halk arasında yaygın olarak bilinen 6666 sayısı ise, bazı uzun ayetlerin bölünerek sayılması veya sure başlarındaki besmelelerin hesaba katılma biçiminden kaynaklanan geleneksel/sembolik bir hesaplamadır."
            },
            {
                keys: ["kac sure var", "sure sayisi", "kuranda kac sure var"],
                answer: "Kur'an-ı Kerim'de toplam 114 sure bulunmaktadır. İlk sure Fâtiha, son sure ise Nâs suresidir."
            },
            {
                keys: ["en kisa sure", "en kisa sure hangisi", "kevser"],
                answer: "Kur'an-ı Kerim'in en kısa suresi, sadece 3 ayetten oluşan Kevser Suresidir."
            },
            {
                keys: ["kac cuz var", "cuz sayisi", "kuran kac cuz"],
                answer: "Kur'an-ı Kerim'de toplam 30 cüz vardır. Okumayı kolaylaştırmak adına her cüz eşit olarak 20 sayfadan oluşacak şekilde bölünmüştür."
            },
            {
                keys: ["ilk inen ayet", "ilk vahiy", "ikra", "oku"],
                answer: "İlk inen ayetler, Alak Suresi'nin ilk 5 ayetidir. Mekke'deki Hira Mağarası'nda indirilen bu vahiy, Cebrail (a.s.) vasıtasıyla Hz. Muhammed'e iletilmiştir ve 'Yaratan Rabbinin adıyla oku!' (İkra') emriyle başlar."
            },
            {
                keys: ["son inen ayet", "son vahiy", "en son inen"],
                answer: "Müfessirlerin genel kabulüne göre kronolojik olarak en son inen ayet, Bakara Suresi'nin 281. ayetidir ('Allah'a döneceğiniz günden sakının...'). Hukuki hüküm içeren son ayet ise Maide Suresi'nin 3. ayetidir ('Bugün sizin için dininizi kemale erdirdim...')."
            },
            {
                keys: ["kuran ne zaman indirildi", "kuran hangi yil", "kuran ne zaman indi"],
                answer: "Kur'an-ı Kerim, Miladi 610 yılının Ramazan ayının Kadir Gecesi'nde indirilmeye başlanmıştır."
            },
            {
                keys: ["kuran kac yilda tamamlandi", "kuran ne kadar surede indi"],
                answer: "Kur'an-ı Kerim'in indiriliş süreci yaklaşık 23 yıl (tam olarak 22 yıl 5 ay) sürmüştür. Bunun 13 yılı Mekke, 10 yılı ise Medine dönemidir."
            },
            {
                keys: ["kuran kimin zamaninda kitap haline getirildi", "kuranı kim kitap yapti", "ebubekir"],
                answer: "Kur'an-ı Kerim, ilk halife Hz. Ebubekir döneminde, Yemame Savaşı'nda birçok hafızın şehit düşmesi üzerine Zeyd bin Sabit başkanlığındaki bir komisyon tarafından toplanarak tek bir kitap (Mushaf) haline getirilmiştir."
            },
            {
                keys: ["kuran kimin zamaninda cogaltildi", "kuranı kim cogaltti", "osman"],
                answer: "Kur'an-ı Kerim, üçüncü halife Hz. Osman döneminde, İslam coğrafyasının genişlemesi ve farklı kıraat tartışmalarının çıkması üzerine Hz. Ebubekir döneminde yazılan orijinal Mushaf esas alınarak çoğaltılmış ve önemli merkezlere gönderilmiştir."
            },
            {
                keys: ["kuran kelime anlami", "kuran ne demek"],
                answer: "Kur'an kelimesi sözlükte 'okumak, toplamak, bir araya getirmek' anlamına gelir. Terim olarak ise Hz. Muhammed'e vahiy yoluyla indirilen, Mushaflarda yazılı olan ve okunmasıyla ibadet edilen Allah'ın kelamıdır."
            },
            {
                keys: ["ilk hafiz kimdir", "ilk hafiz"],
                answer: "İslam tarihindeki ilk hafız, Kur'an ayetlerini iner inmez ezberleyen ve zihnine nakşeden Hz. Muhammed'dir (s.a.v.)."
            },
            {
                keys: ["vahiyleri getiren melek", "vahiy melegi", "cebrail"],
                answer: "Allah ile peygamberler arasında elçilik yapan ve Kur'an ayetlerini Hz. Muhammed'e (s.a.v.) getiren vahiy meleği Cebrail'dir (a.s.). Kur'an'da adı Ruhul-Kudüs ve Ruhul-Emin olarak da geçer."
            },
            {
                keys: ["en uzun ayet", "en uzun ayet hangisi", "mudeyene"],
                answer: "Kur'an-ı Kerim'in en uzun ayeti, Bakara Suresi'nin 282. ayetidir. Bu ayet 'Müdayene (Borçlanma) Ayeti' olarak bilinir ve ticari ilişkileri, borçların nasıl yazılacağını ve şahitlik müessesesini düzenler."
            },
            {
                keys: ["kuranin ilk suresi", "ilk sure hangisi"],
                answer: "Kur'an-ı Kerim'in mushaf sıralamasına göre ilk suresi Fâtiha Suresidir. Ancak kronolojik olarak (iniş sırasına göre) ilk suresi Alak Suresidir."
            },
            {
                keys: ["kuranin son suresi", "son sure hangisi"],
                answer: "Kur'an-ı Kerim'in hem mushaf sıralamasına hem de genel kabule göre son suresi Nâs Suresidir."
            },
            // --- 51-70: KAVRAMSAL VE İLAHİYAT SORULARI ---
            {
                keys: ["tefsir ne demek", "tefsir nedir", "meal tefsir farki"],
                answer: "Meal, Kur'an ayetlerinin kelime kelime veya özet halinde başka bir dile (örneğin Türkçe'ye) aktarılmasıdır. Tefsir ise, ayetlerin iniş sebeplerini (esbab-ı nüzul), dil özelliklerini, dönemin tarihi şartlarını ve derin hukuki/ahlaki anlamlarını detaylıca açıklayan ve yorumlayan bilim dalıdır."
            },
            {
                keys: ["besmelesiz sure", "besmele olmayan sure", "tevbe suresi besmele"],
                answer: "Kur'an-ı Kerim'de başında besmele bulunmayan tek sure Tevbe Suresidir. Bunun temel sebebi, surenin müşriklere karşı sert bir uyarı ve ültimatomla başlaması, dolayısıyla rahmet yardımı ve barış anlamı taşıyan besmelenin bu içeriğe uygun düşmemesidir."
            },
            {
                keys: ["iki besmele", "iki tane besmele olan sure", "neml suresi besmele"],
                answer: "Kur'an-ı Kerim'de iki defa besmele geçen sure Neml Suresidir. Sure hem başında normal besmeleyle başlar, hem de 30. ayetinde Hz. Süleyman'ın Sebe Melikesi Belkıs'a gönderdiği mektuptan bahsedilirken 'İnnehû min Süleymâne ve innehû bismillâhirrahmânirrahîm' şeklinde bir besmele daha içerir."
            },
            {
                keys: ["mekki sure", "medeni sure", "mekki medeni farki"],
                answer: "Hz. Muhammed'in Mekke'den Medine'ye hicretinden önce inen surelere 'Mekki', hicretten sonra inen surelere ise 'Medeni' sureler denir. Mekki sureler daha çok inanç, tevhid ve ahiret konularını işlerken; Medeni sureler hukuk, devlet yönetimi, toplumsal kurallar ve ibadet esaslarını düzenler."
            },
            {
                keys: ["hurufu mukattaa", "kesik harfler", "elif lam mim", "taha"],
                answer: "Hurûf-u Mukattaa (kesik harfler), bazı surelerin başında yer alan 'Elif, Lâm, Mîm', 'Tâ, Hâ', 'Yâ, Sîn' gibi bağımsız harflerdir. Bu harflerin kesin anlamları tam olarak bilinmemekle birlikte, ilahi birer şifre, mucize ve Kur'an'ın edebi eşsizliğinin birer göstergesi kabul edilir."
            },
            {
                keys: ["esbabi nuzul", "inis sebebi", "ayetler neden indi"],
                answer: "Esbâb-ı Nüzûl, 'iniş sebepleri' anlamına gelir. Kur'an ayetlerinin veya surelerinin hangi tarihi olay, soru ya da toplumsal gelişme üzerine indirildiğini inceleyen bilim dalıdır. Ayetlerin doğru yorumlanabilmesi için iniş sebeplerinin bilinmesi çok önemlidir."
            },
            {
                keys: ["tilavet secdesi", "kurandaki secdeler", "secde ayetleri"],
                answer: "Kur'an-ı Kerim'de toplam 14 yerde secde ayeti bulunmaktadır. Bu ayetleri okuyan veya işiten her mükellef Müslümanın, Allah'a saygı ve itaat amacıyla bir defa secde yapması gerekir; buna 'Tilavet Secdesi' denir."
            },
            {
                keys: ["vahiy katipleri", "vahyi kim yazdi"],
                answer: "Hz. Muhammed'e gelen ayetleri onun emriyle yazıya geçiren sahabilere 'Vahiy Katibi' denir. En meşhurları arasında Zeyd bin Sâbit, Hz. Ali, Hz. Osman, Hz. Ebubekir, Hz. Ömer ve Ubey bin Ka'b yer alır."
            },
            {
                keys: ["kuranin isimleri", "kuranin diger adlari"],
                answer: "Kur'an-ı Kerim'in bizzat ayetlerde geçen birçok ismi vardır. En bilinenleri: Furkan (hak ile batılı ayıran), Kitap (yazılmış kelam), Zikir (hatırlatma/öğüt), Nur (aydınlatıcı ışık) ve Şifa (gönüllere şifa veren) isimleridir."
            },
            {
                keys: ["mucize nedir", "kuran mucize mi"],
                answer: "Mucize, peygamberlerin haklılığını kanıtlamak için Allah'ın izniyle gösterdikleri doğaüstü olaylardır. Kur'an-ı Kerim ise Hz. Muhammed'in (s.a.v.) en büyük, kalıcı ve evrensel mucizesidir. Edebi dili, geleceğe ve bilime dair işaretleri ile taklit edilemez bir yapıdadır."
            },
            {
                keys: ["ayet ne demek", "ayet nedir"],
                answer: "Ayet sözlükte 'delil, işaret, nişane' anlamına gelir. Terim olarak ise Kur'an surelerini oluşturan, başı ve sonu belli olan, bir veya birkaç kelimeden ya da harften meydana gelen ilahi cümlelerdir."
            },
            {
                keys: ["sure ne demek", "sure nedir"],
                answer: "Sure sözlükte 'yüksek rütbe, şeref, kale duvarı' anlamına gelir. Terim olarak ise Kur'an-ı Kerim'in ayetlerden oluşan, başı ve sonu belli olan, kendine has isimleri bulunan 114 ana bölümünden her biridir."
            },
            {
                keys: ["cuz ne demek", "cuz nedir"],
                answer: "Cüz sözlükte 'parça, kısım' anlamına gelir. Kur'an-ı Kerim'in okunmasını, ezberlenmesini ve takibini kolaylaştırmak amacıyla her biri 20 sayfadan oluşan 30 eşit bölüme verilen addır."
            },
            {
                keys: ["mushaf ne demek", "mushaf nedir"],
                answer: "Mushaf, iki kapak arasına getirilerek kitap haline getirilmiş Kur'an-ı Kerim sayfalarının tamamına verilen isimdir. İlk olarak Hz. Ebubekir döneminde bir araya getirilen metne bu isim verilmiştir."
            },
            {
                keys: ["kıraat nedir", "kiraat ne demek"],
                answer: "Kıraat, Kur'an-ı Kerim'in kelimelerinin telaffuz biçimlerini, okunuş tarzlarını ve tevatür yoluyla peygamberden gelen farklı fonetik rivayetleri inceleyen ve düzenleyen ilim dalıdır."
            },
            {
                keys: ["muhkem ayet", "muhkem nedir"],
                answer: "Muhkem ayet, manası açık, net, yoruma gerek bırakmayan ve okunduğunda herkes tarafından tek bir anlam çıkarılan net hüküm ayetleridir. İslam hukukunun ve ahlakının temelini oluştururlar."
            },
            {
                keys: ["mutesabih ayet", "mutesabih nedir"],
                answer: "Müteşâbih ayet, derin anlamlar içeren, mecaz, teşbih veya kapalı ifadeler barındıran ve tam manasını bilmek için derin bir ilim veya tefsir bilgisi gerektiren ayetlerdir. Genellikle Allah'ın sıfatları ve ahiret halleriyle ilgilidir."
            },
            {
                keys: ["tevil nedir", "tevil ne demek"],
                answer: "Tevil, birden fazla anlama gelme ihtimali olan bir ayeti veya ifadeyi, Kur'an'ın genel bütünlüğüne, akla ve dil kurallarına uygun olarak bu anlamlardan en doğrusuna yönlendirme ve yorumlama işidir."
            },
            {
                keys: ["nasih mensuh", "nesih nedir"],
                answer: "Nesih, sonraki bir ayetin hükmünün, daha önce inen bir ayetin hükmünü kaldırması veya değiştirmesidir. Hükmü kaldıran ayete 'nâsih', hükmü kaldırılan ayete ise 'mensûh' denir. Bu durum hükümlerin aşamalı olarak inmesiyle ilgilidir."
            },
            {
                keys: ["hafizlik nedir", "hafiz kime denir"],
                answer: "Hafızlık, Kur'an-ı Kerim'in tamamını (114 sure, 30 cüz) kelimesi kelimesine ezberleyip zihninde koruma sanatıdır. Bunu başaran kişilere 'Hafız' unvanı verilir."
            },
            // --- 71-90: KUR'AN'DAKİ PEYGAMBERLER VE KISSALAR ---
            {
                keys: ["hz musa", "musa peygamber", "firavun"],
                answer: "Hz. Musa, Kur'an'da adı en çok geçen peygamberdir. İsrailoğulları'nı Firavun'un zulmünden kurtarmak için görevlendirilmiş, Kızıldeniz'in yarılması ve asasının yılana dönüşmesi gibi büyük mucizeler göstermiştir. Kendisine ilahi kitap olarak Tevrat verilmiştir."
            },
            {
                keys: ["hz ibrahim", "ibrahim peygamber", "putlari kiran peygamber"],
                answer: "Hz. Ibrâhim, tevhid inancının babası olarak bilinir. Putperest kavminin putlarını kırmış, bu yüzden Nemrut tarafından ateşe atılmış ancak ateş Allah'ın emriyle onu yakmamıştır. Kabe'yi oğlu Hz. İsmail ile birlikte inşa etmiştir."
            },
            {
                keys: ["hz nuh", "nuh peygamber", "nuhun gemisi", "tufan"],
                answer: "Hz. Nuh, kavmini 950 yıl boyunca bıkmadan tevhide davet etmiş ancak çok az kişi iman etmiştir. İnkarcıların azgınlığı üzerine Allah'ın emriyle büyük bir gemi inşa etmiş ve inananlarla birlikte her hayvandan birer çifti gemiye alarak büyük tufandan kurtulmuştur."
            },
            {
                keys: ["hz isa", "isa peygamber", "babasiz dogan peygamber"],
                answer: "Hz. İsa, Hz. Meryem'den mucizevi bir şekilde babasız olarak dünyaya gelmiştir. Beşikteyken konuşmuş, Allah'ın izniyle körleri iyileştirmiş ve ölüleri diriltmiştir. Kendisine İncil verilmiş ve Kur'an'a göre çarmıha gerilmemiş, Allah katına yükseltilmiştir."
            },
            {
                keys: ["hz suleyman", "suleyman peygamber", "hayvanlarla konusan"],
                answer: "Hz. Süleyman, hem bir peygamber hem de tüm dünyaya hükmeden çok güçlü bir kraldır. Allah ona rüzgarı kontrol etme, cinlere hükmetme ve hayvanların (özellikle karınca ve kuşların) dilini anlama yeteneği ve mucizesi bahşetmiştir."
            },
            {
                keys: ["hz davud", "davud peygamber", "demirleri eriten"],
                answer: "Hz. Davud, İsrailoğulları'na gönderilen hükümdar bir peygamberdir. Calut'u sapan taşıyla öldürmesiyle bilinir. Allah ona demiri elinde balmumu gibi eritip zırh yapma sanatı vermiş ve sesini çok güzel kılmıştır. Kendisine Zebur indirilmiştir."
            },
            {
                keys: ["hz yusuf", "yusuf peygamber", "ruda yorumlayan"],
                answer: "Hz. Yusuf, güzelliği ve rüya tabir etme mucizesiyle bilinir. Kardeşleri tarafından kıskanılıp kuyuya atılmış, köle olarak Mısır'a satılmış, iftiraya uğrayıp zindana düşmüş ancak sabrı sayesinde Mısır'ın maliye ve kıtlık yönetimi bakanı olmuştur."
            },
            {
                keys: ["hz eyyub", "eyyub peygamber", "eyyub sabri"],
                answer: "Hz. Eyyub, İslam literatüründe 'sabır' sembolüdür. Malını, çocuklarını ve sağlığını kaybedip çok ağır bir hastalığa yakalanmasına rağmen hiçbir zaman isyan etmemiş, sürekli şükretmiştir. En sonunda Allah'ın emriyle ayağını yere vurup çıkan şifalı suyla sağlığına geri kavuşmuştur."
            },
            {
                keys: ["hz yunus", "yunus peygamber", "baligin karnindaki peygamber"],
                answer: "Hz. Yunus, Ninova halkına gönderilmiştir. Kavminin inatçılığına kızıp izinsizce şehri terk etmiş, bindiği gemiden denize atılmış ve dev bir balık tarafından yutulmuştur. Balığın karnında yaptığı derin tövbe ('La ilahe illa ente subhaneke...') sayesinde kurtulup karaya çıkarılmıştır."
            },
            {
                keys: ["ulul azm", "ulul azm peygamberler"],
                answer: "Ulul'azm, karşılaştıkları ağır zorluklara karşı en büyük kararlılık, azim ve sabrı gösteren en yüksek mertebeli 5 peygambere verilen unvandır. Bu peygamberler: Hz. Nuh, Hz. İbrahim, Hz. Musa, Hz. İsa ve Hz. Muhammed'dir (s.a.v.)."
            },
            {
                keys: ["ashabi kehf kac kisi", "magara arkadaslari kac kisi"],
                answer: "Kur'an-ı Kerim, Kehf Suresi 22. ayette insanların onların sayısı hakkında 'üçtür, dördüncüleri köpekleridir' veya 'beştir, altıncıları köpekleridir' gibi tahminlerde bulunduğunu belirtir ve net sayıyı sadece Allah'ın bildiğini vurgular."
            },
            {
                keys: ["karun kimdir", "karunun hazineleri"],
                answer: "Karun, Hz. Musa döneminde yaşamış, anahtarlarını bile güçlü bir topluluğun zor taşıdığı muazzam bir zenginliğe ulaşmış biridir. Ancak zenginliğiyle şımarıp, 'bunu kendi ilmimle kazandım' diyerek kibirlendiği için sarayı ve hazineleriyle birlikte yerin dibine batırılmıştır."
            },
            {
                keys: ["lut kavmi", "lut kavmi neden helak oldu"],
                answer: "Lut kavmi, Hz. Lut'un tüm uyarılarına rağmen ahlaksızlıkta direttikleri ve eşcinsellik gibi fıtrata aykırı büyük günahları toplumsal olarak işledikleri için üzerlerine taş yağdırılarak ve şehirlerinin altı üstüne getirilerek helak edilmişlerdir."
            },
            {
                keys: ["ad kavmi", "ad kavmi neden helak oldu", "hud peygamber"],
                answer: "Âd kavmi, Hz. Hud'un gönderildiği, çok güçlü, uzun boylu ve kayalara muazzam saraylar oyan bir kavimdi. Güçlerine güvenip kibirlendikleri ve peygamberi yalanladıkları için dondurucu ve kasıp kavuran şiddetli bir kasırga ile helak edildiler."
            },
            {
                keys: ["semud kavmi", "semud kavmi neden helak oldu", "salih peygamber"],
                answer: "Semud kavmi, Hz. Salih'in peygamberliğini kanıtlamak için kayadan çıkardığı mucizevi deveyi ayaklarını keserek öldürdükleri ve azgınlıkta ısrar ettikleri için korkunç bir ses dalgası (sayha) ve depremle helak olmuşlardır."
            },
            {
                keys: ["habil kabil", "ilk cinayet"],
                answer: "Hz. Âdem'in iki oğludur. Kabil, kıskançlık ve kibir yüzünden kardeşi Hâbil'i öldürerek yeryüzündeki ilk cinayeti işlemiş ve insanlık tarihinin ilk büyük günahını başlatmıştır. Kur'an'da pişmanlık süreci de anlatılır."
            },
            {
                keys: ["talut calut", "talut kimdir"],
                answer: "Talut, İsrailoğulları'na Allah tarafından seçilen cesur bir komutandır. Ordusuyla birlikte zalim kral Calut'a karşı savaşmıştır. Bu savaşta henüz genç bir asker olan Hz. Davud, sapanıyla Calut'u öldürerek zaferin kazanılmasını sağlamıştır."
            },
            {
                keys: ["zulkarneyn kimdir", "zulkarneyn"],
                answer: "Zülkarneyn, Kur'an'da Kehf Suresi'nde bahsi geçen, doğuya ve batıya seferler düzenlemiş adil ve güçlü bir liderdir. Mazlum bir halkı korumak amacıyla, demir kütleleri ve eritilmiş bakır kullanarak Yecüc ve Mecüc kavimlerinin önüne devasa bir set inşa etmiştir."
            },
            {
                keys: ["lokman hekim", "hz lokman"],
                answer: "Hz. Lokman, Kur'an'da oğluna verdiği bilgece ve ahlaki öğütlerle (Allah'a ortak koşmama, namazı kılma, kibirlenmeme, sesini alçaltma) anılan, kendisine derin bir hikmet verilmiş olan şahsiyettir. Peygamber olup olmadığı tartışmalıdır."
            },
            {
                keys: ["ashabi uhdud", "uhdud ne demek"],
                answer: "Uhudud, 'hendekler' anlamına gelir. Ashâb-ı Uhdûd, Hristiyanlığı kabul eden samimi müminleri inançlarından döndürmek için derin hendekler kazıp içini ateşle dolduran ve müminleri diri diri o ateşlerin içine atan zalim bir kral ve ordusudur."
            },
            // --- 91-100: FIKIH VE GÜNLÜK HAYAT AYETLERİ ---
            {
                keys: ["faiz ayeti", "faiz haram mi"],
                answer: "Faiz, Bakara Suresi 275-279. ayetleriyle kesin bir şekilde haram kılınmıştır. Ayette 'Allah alışverişi helal, faizi haram kılmıştır' denmektedir ve faizcilikte ısrar edenlerin Allah ve Resulü ile savaşa girmiş gibi olacakları belirtilir."
            },
            {
                keys: ["alkol haram mi", "icki ayeti", "kumar haram mi"],
                answer: "Alkol, kumar, putlar ve fal okları Maide Suresi 90. ayetiyle kesin olarak yasaklanmıştır: 'Ey iman edenler! İçki, kumar, dikili taşlar, fal okları şeytan işi birer pisliktir; bunlardan kaçının ki kurtuluşa eresiniz.'"
            },
            {
                keys: ["domuz eti neden haram", "domuz eti ayeti"],
                answer: "Domuz eti, Bakara 173 ve Maide 3 gibi birçok ayette kesin olarak haram kılınmıştır. Kur'an domuz etini 'rics' (pislik, sağlığa ve fıtrata zararlı) olarak tanımlar. Ancak hayati tehlike içeren mutlak kıtlık durumlarında ölmeyecek kadar yenmesine izin verilmiştir."
            },
            {
                keys: ["giybet ayeti", "dedikodu haram mi"],
                answer: "Gıybet ve dedikodu Hucurat Suresi 12. ayetiyle çok sert bir şekilde yasaklanmıştır. Ayette gıybet yapmak, 'ölmüş kardeşinin etini yemeye' benzetilerek insanların onur ve haysiyetinin korunması emredilmiştir."
            },
            {
                keys: ["miras ayeti", "miras nasil bolunur"],
                answer: "Miras hukuku Kur'an'da Nisâ Suresi 11 ve 12. ayetlerde çok detaylı bir şekilde bizzat Allah tarafından oranlanmıştır. Erkek ve kadın çocukların, anne-babanın ve eşlerin alacağı paylar hiçbir yoruma yer bırakmayacak şekilde matematiksel olarak açıklanmıştır."
            },
            {
                keys: ["abdest ayeti", "abdest nasil alinir"],
                answer: "Abdestin farzları Maide Suresi 6. ayette net olarak belirtilmiştir: 'Ey iman edenler! Namaza kalkacağınız zaman yüzlerinizi, dirseklere kadar ellerinizi yıkayın; başlarınızı meshedip topuklara kadar ayaklarınızı yıkayın.' Ayette ayrıca teyemmümden de bahsedilir."
            },
            {
                keys: ["yetim mali ayeti", "yetimleri korumak"],
                answer: "Yetim malı yemek Nisâ Suresi 10. ayette çok şiddetli bir dille yasaklanmıştır: 'Yetimlerin mallarını haksız yere yiyenler, ancak karınlarına ateş doldurmuş olurlar ve yakında alevli bir ateşe gireceklerdir.' Kur'an toplumsal adalette yetimleri en öne koyar."
            },
            {
                keys: ["israf ayeti", "israf haram mi"],
                answer: "İsraf, A'râf Suresi 31. ayette ('Yiyin, için fakat israf etmeyin; çünkü Allah israf edenleri sevmez') ve İsrâ Suresi 27. ayette ('İsraf edenler şeytanların kardeşleridir') geçerek kesin bir şekilde yasaklanmış ve denge emredilmiştir."
            },
            {
                keys: ["evlilik ayeti", "nikah nedir"],
                answer: "Evlilik ve aile müessesesi Rum Suresi 21. ayette çok naif bir şekilde açıklanır: 'İçinizden kendileriyle huzura kavuşacağınız eşler yaratıp aranızda sevgi ve merhamet var etmesi, O'nun varlığının delillerindendir.' Kur'an nikahı ağır bir sorumluluk sözleşmesi (misak) sayar."
            },
            {
                keys: ["borclanma ayeti", "ticaret ayeti"],
                answer: "Bakara Suresi 282. ayette ticari hayatın güvenliği için borçların mutlaka yazılması, şahit tutulması ve işlemlerin şeffaf yapılması emredilmiştir. Bu ayet İslam'ın hukuki ve ekonomik ilişkilere verdiği resmiyeti gösterir."
            },
            // --- 101-120: BİLİMSEL İŞARETLER VE EVREN AYETLERİ ---
            {
                keys: ["evrenin genislemesi", "gogun genislemesi", "genisleme ayeti", "zariyat"],
                answer: "Evrenin genişlemesi mucizesi Zâriyât Suresi 47. ayette şöyle geçer: 'Göğü gücümüzle Biz kurduk ve şüphesiz Biz onu genişletmekteyiz.' Bu ayet, 20. yüzyılda Hubble tarafından keşfedilen evrenin sürekli genişlediği bilimsel gerçeğine asırlar öncesinden işaret eder."
            },
            {
                keys: ["big bang", "evrenin yaratilisi", "bing bang ayeti", "enbiya 30"],
                answer: "Evrenin tek bir noktadan ayrılması (Big Bang) Enbiyâ Suresi 30. ayette şöyle ifade edilir: 'İnkar edenler görmediler mi ki gökler ve yer birbiriyle bitişik iken Biz onları ayırdık ve her canlı şeyi sudan yarattık?'"
            },
            {
                keys: ["parmak izi", "parmak izi ayeti", "kiyamet 4"],
                answer: "Parmak izinin eşsizliği Kıyamet Suresi 4. ayette vurgulanır. İnkarcıların 'Öldükten sonra kemiklerimizi kim toplayacak?' sorusuna karşı Allah: 'Evet, bizim onun parmak uçlarını bile aynen eski haline getirmeye gücümüz yeter' buyurarak her insanın parmak ucundaki eşsiz yaratılışa dikkat çeker."
            },
            {
                keys: ["daglarin hareketi", "daglarin gorevi", "levha tektonigi"],
                answer: "Neml Suresi 88. ayette dağların göründüğü gibi sabit olmadığı, bulutlar gibi hareket ettiği (kıtaların kayması) belirtilir. Ayrıca Enbiyâ 31'de dağların yeryüzünün sarsılmasını engelleyen birer kazık (magma tabakasını tutan kökler) olduğu anlatılır."
            },
            {
                keys: ["anne karni", "uc karanlik evre", "zumer 6"],
                answer: "Zümer Suresi 6. ayette bebeğin anne karnındaki gelişimi hakkında 'Sizi annelerinizin karnında, üç karanlık evre içinde, yaratılıştan yaratılışa geçirerek yaratıyor' denir. Bu evreler modern tıptaki batın duvarı, rahim duvarı ve amniyon zarı karanlıkları ile birebir uyuşur."
            },
            {
                keys: ["denizlerin karismamasi", "tatli tuzlu su", "baris bariyeri"],
                answer: "Rahmân Suresi 19-20. ayetlerde ('İki denizi birbirine kavuşmak üzere salıverdi. Aralarında bir engel vardır, birbirine geçip karışmazlar') ve Furkân 53'te tatlı ve tuzlu su kütlelerinin yoğunluk farkı nedeniyle birbirine karışmadığı (yüzey gerilimi) mucizesi anlatılır."
            },
            {
                keys: ["gokyuzu tavan", "korunmus tavan", "enbiya 32"],
                answer: "Enbiyâ Suresi 32. ayette 'Gökyüzünü korunmuş bir tavan kıldık' denmektedir. Bu ayet, dünyayı güneşin zararlı ışınlarından (UV) ve meteorlardan koruyan atmosfer katmanına (ozon tabakası ve manyetosfer) doğrudan işaret eder."
            },
            {
                keys: ["gunes ve ayin yorungesi", "yorunge ayeti", "enbiya 33"],
                answer: "Enbiyâ Suresi 33. ayette 'Geceyi, gündüzü, güneşi ve ayı yaratan O'dur. Her biri bir yörüngede yüzmektedir' denilerek gök cisimlerinin uzay boşluğunda rastgele değil, kusursuz birer yörünge (felek) üzerinde hareket ettiği bildirilir."
            },
            {
                keys: ["ruzgarin asilama blogu", "ruzgarlar asilayici", "hicr 22"],
                answer: "Hicr Suresi 22. ayette 'Biz rüzgarları aşılayıcı olarak gönderdik' denir. Bu ayet, rüzgarların hem bitkilerdeki polenleri taşıyarak bitkisel aşılamayı sağladığını hem de deniz köpüklerinden bulutları oluşturarak yağmur bulutlarını aşıladığını ifade eder."
            },
            {
                keys: ["demirin indirilmesi", "demir mucizesi", "hadid suresi"],
                answer: "Hadid (Demir) Suresi 25. ayette 'Biz demiri de indirdik' ifadesi kullanılır. Modern astronomi, demir madeninin dünyada oluşmadığını, dev yıldızların patlamasıyla (süpernova) uzaydan dünyaya göktaşları vasıtasıyla 'indirildiğini' kanıtlamıştır."
            },
            // --- 111-135: KIYAMET VE AHİRET SAHNELERİ ---
            {
                keys: ["kiyamet sahneleri", "kiyamet günü", "sur borusu"],
                answer: "Kur'an'da kıyamet günü İsrafil'in Sûr'a üflemesiyle başlar. Gök yarılır, güneş dürülür, yıldızlar dökülür, dağlar atılmış renkli yün gibi savrulur ve denizler kaynatılır. O gün tüm insanlar kabirlerinden kalkarak hesap alanına sevk edilir."
            },
            {
                keys: ["mizan nedir", "mizan terazisi", "amellerin tartilmasi"],
                answer: "Mizan, ahirette insanların sevap ve günahlarının, yani dünya amellerinin tam bir adaletle tartılacağı ilahi teraziye verilen addır. Enbiyâ 47'de 'Kıyamet günü doğru teraziler kurarız, kimse en küçük haksızlığa uğramaz' buyrulur."
            },
            {
                keys: ["cennet hayati", "cennet nasil bir yer", "cennet nimetleri"],
                answer: "Cennet, müminlerin sonsuza dek kalacağı huzur yurdudur. İçinden nehirler akan köşkler, altından ve inciden takılar, ipek giysiler, hiçbir gözün görmediği lezzette yiyecekler barındırır. En büyük cennet nimeti ise Allah'ın rızası ve O'nu görmektir (Rü'yetullah)."
            },
            {
                keys: ["cehennem azabi", "cehennem nasil bir yer", "zakkum agaci"],
                answer: "Cehennem, kafirlerin ve günahkarların ceza çekeceği azap yurdudur. Kor ateşler, kaynar sular, irinli içecekler ve yiyenlerin boğazına takılan zakkum ağacı gibi dehşetli azap unsurları içerir. İnkarcılar için orada ebedi kalış vardır."
            },
            {
                keys: ["amel defteri", "kitabini sagdan almak", "kiramen katibin"],
                answer: "Dünyada insanların sağ ve sol omuzlarında bulunan Kirâmen Kâtibîn meleklerinin yazdığı kayıtlar ahirette 'Amel Defteri' olarak kişiye sunulur. Kitabı sağından verilenler kolay bir hesapla cennete giderken, solundan veya arkasından verilenler büyük bir hüsrana uğrar."
            },
            {
                keys: ["hesap gunu organlarin konusmasi", "derilerin sehadeti", "yasin 65"],
                answer: "Yâsîn Suresi 65. ayette ve Fussilet Suresi 20-21. ayetlerinde hesap günü günahkarların ağızlarının mühürleneceği; işledikleri suçları ellerinin, ayaklarının, kulaklarının, gözlerinin ve hatta kendi derilerinin bizzat itiraf ederek şahitlik yapacağı bildirilir."
            },
            {
                keys: ["kevser havuzu", "kevser nedir"],
                answer: "Kevser, sözlükte 'bol nimet' demektir. Terim olarak ise ahirette Hz. Muhammed'e (s.a.v.) mahsus kılınan, sütten beyaz, baldan tatlı ve suyundan bir kez içenin bir daha asla susamayacağı mübarek havuzun/nehir kaynağının adıdır."
            },
            {
                keys: ["siraat koprusu", "sirat nedir"],
                answer: "Sırât, cehennemin üzerine kurulacak olan ve tüm insanların üzerinden geçmek zorunda olduğu hışımlık, adalet ve imtihan köprüsüdür. Müminler amellerinin nuruna göre şimşek gibi hızla geçerken, kafirler ve ameli yetersiz olanlar cehenneme düşerler."
            },
            {
                keys: ["araf ne demek", "araf ehl-i kimdir"],
                answer: "A'râf, cennet ile cehennem arasında bulunan yüksek bir sur veya perdedir. Burada kalacak olanlar, sevapları ile günahları tamamen eşit gelen müminlerdir. Onlar bir süre orada bekledikten sonra Allah'ın rahmetiyle cennete alınacaklardır."
            },
            {
                keys: ["hasir nedir", "mahser alani", "bas ne demek"],
                answer: "Ba's, ölümden sonra İsrafil'in ikinci üfleyişiyle yeniden dirilmeye denir. Haşir ise dirilen tüm canlıların hesap vermek üzere 'Mahşer' adı verilen devasa bir meydanda toplanması hadisesidir."
            },
            // --- 121-151: İMAN, AHLAK VE GÜNLÜK HAYAT AYETLERİ ---
            {
                keys: ["anne babaya uf dememek", "anne baba hakki", "isra 23"],
                answer: "İsrâ Suresi 23. ayette Allah, kendisine ibadetten hemen sonra anne-babaya iyilik yapmayı emreder: 'Eğer onlardan biri ya da her ikisi senin yanında yaşlanırsa, sakın onlara 'öf!' bile deme, onları azarlama; onlara tatlı ve güzel söz söyle.'"
            },
            {
                keys: ["kibir haram mi", "yeryuzunde calimla yurume", "lokman 18"],
                answer: "Kibir, İsrâ 37 ve Lokman 18. ayetlerle kesin olarak yasaklanmıştır: 'Küçümseyerek insanlardan yüz çevirme ve yeryüzünde böbürlenerek yürüme. Zira Allah, kendini beğenen ve övünüp duran kimseleri asla sevmez.'"
            },
            {
                keys: ["adalet ayeti", "emaneti ehline vermek", "nisa 58"],
                answer: "Nisâ Suresi 58. ayette toplumsal düzenin temel iki direği emredilir: 'Şüphesiz Allah size, emanetleri mutlaka ehline vermenizi ve insanlar arasında hükmettiğiniz zaman adaletle hükmetmenizi emreder.'"
            },
            {
                keys: ["borcu ertelemek", "borclunun durumu", "bakara 280"],
                answer: "Bakara Suresi 280. ayette maddi sıkıntı yaşayan borçlulara karşı merhamet emredilir: 'Eğer borçlu darlık içindeyse, ona eli genişleyinceye kadar mühlet verin. Eğer bilirseniz, borcu sadaka olarak bağışlamanız sizin için daha hayırlıdır.'"
            },
            {
                keys: ["casusluk yapmayin", "kusurlari arastirmayin", "hucurat 12"],
                answer: "Hucurat Suresi 12. ayette insanların özel hayatının gizliliği savunulur: 'Ey iman edenler! Zannın çoğundan kaçının... Birbirinizin kusurlarını ve mahremiyetini araştırmayın (casusluk yapmayın), birbirinizin gıybetini yapmayın.'"
            },
            {
                keys: ["iftira atmak", "zina iftirasi", "nur 4"],
                answer: "Nûr Suresi 4. ayette namuslu kadınlara zina iftirası atıp da bunu dört şahitle ispatlayamayan kişilere seksen değnek vurulması ve onların şahitliklerinin ömür boyu asla kabul edilmemesi emredilerek sert bir hukuki koruma getirilmiştir."
            },
            {
                keys: ["can guvenligi", "bir insani oldurmek", "maide 32"],
                answer: "Mâide Suresi 32. ayette insan hayatının kutsallığı evrensel bir ilkeyle açıklanır: 'Kim bir cana kıymayan veya yeryüzünde bozgunculuk çıkarmayan bir kişiyi öldürürse, bütün insanları öldürmüş gibi olur. Kim de bir canı kurtararsa, bütün insanları kurtarmış gibi olur.'"
            },
            {
                keys: ["dinde zorlama yoktur", "dinde zorlama var mi", "bakara 256"],
                answer: "Bakara Suresi 256. ayette inanç özgürlüğü net bir sınırla çizilmiştir: 'Dinde zorlama yoktur. Doğruluk sapıklıktan tamamen ayrılmıştır.' Kimse İslam'ı seçmesi için baskı altına alınamaz, iman kalbi bir tercihtir."
            },
            {
                keys: ["ofkeyi yutmak", "ofkelenince ne yapmali", "ali imran 134"],
                answer: "Âl-i İmrân Suresi 134. ayette takva sahiplerinin ahlakı övülürken 'Onlar bollukta da darlıkta da Allah için harcarlar, öfkelerini yutarlar ve insanları affederler. Allah iyilik edenleri sever' buyrulmaktadır."
            },
            {
                keys: ["yalan sahitlik", "yalan soylemek haram mi", "hac 30"],
                answer: "Hac Suresi 30. ayette '...Putlara tapma pisliğinden kaçının, yalan sözden de kesinlikle kaçının' denilerek yalan söylemek ve mahkemelerde yalan şahitlik yapmak putperestlik pisliğiyle yan yana zikredilerek şiddetle yasaklanmıştır."
            },
            {
                keys: ["lakap takmak", "alay etmek", "hucurat 11"],
                answer: "Hucurat Suresi 11. ayette toplumsal barışı bozan ahlaki zaaflar yasaklanır: 'Ey iman edenler! Bir topluluk diğer bir toplulukla alay etmesin... Birbirinizi ayıplamayın ve birbirinizi kötü lakaplarla çağırmayın.'"
            },
            {
                keys: ["yetim ve yoksulu itip kakmak", "maun suresi"],
                answer: "Maûn Suresi 1-3. ayetlerde dini/hesap gününü yalanlayanın asıl vasfı şöyle açıklanır: 'Dini yalanlayanı gördün mü? İşte o, yetimi itip kakan, yoksulu doyurmaya teşvik etmeyen kimsedir.' Bu ibadetin sosyal hayattan soyutlanamayacağını gösterir."
            },
            {
                keys: ["iyilikte yardimlasin", "kotulukte yardimlasmayin", "maide 2"],
                answer: "Mâide Suresi 2. ayette kolektif ahlakın anayasası verilir: 'İyilik ve takva (Allah'a karşı gelmekten sakınma) üzere yardımlaşın; günah ve düşmanlık üzere ise yardımlaşmayın. Allah'tan korkun.'"
            },
            {
                keys: ["olcek ve terazi", "esnaflik ayeti", "mutaffifin"],
                answer: "Mutaffifîn Suresi 1-3. ayetlerde ticari ahlaksızlık yapanlar uyarılır: 'Ölçüde ve tartıda hile yapanların vay haline! Onlar insanlardan bir şey ölçüp aldıklarında tam alırlar; kendileri onlara ölçtüklerinde ise eksik verirler.'"
            },
            {
                keys: ["sözunde durmak", "ahde vefa", "maide 1"],
                answer: "Mâide Suresi 1. ayet direkt 'Ey iman edilenler! Akitlerinizi (verdiğiniz sözleri ve imzaladığınız sözleşmeleri) yerine getirin' emriyle başlar. İsrâ 34'te de 'Verdiğiniz sözü yerine getirin, çünkü verilen söz sorumluluk gerektirir' denir."
            },
            {
                keys: ["surekli namaz kilan cimriler", "gosteris namazi", "maun 4"],
                answer: "Maûn Suresi 4-6. ayetlerde ibadeti gösteriş için yapanlar sertçe uyarılır: 'Yazıklar olsun o namaz kılanlara ki, onlar namazlarını ciddiyete almazlar (ihmal ederler) ve onlar ibadetleriyle gösteriş yaparlar.'"
            },
            {
                keys: ["selamlasmak", "selam vermek", "nisa 86"],
                answer: "Nisâ Suresi 86. ayette nezaket ve barış kuralı anlatılır: 'Size bir selam verildiği zaman, ondan daha güzeliyle selam verin veya aynıyla karşılık verin. Şüphe yok ki Allah, her şeyin hesabını hakkıyla tutandır.'"
            },
            {
                keys: ["her zorlukla beraber kolaylik", "insirah suresi"],
                answer: "İnşirah Suresi 5 ve 6. ayetlerde sıkıntı çeken müminlerin yüreğine su serpilir: 'Şüphesiz her zorlukla beraber bir kolaylık vardır. Gerçekten, her zorlukla beraber bir kolaylık vardır.' Buradaki dil kuralına göre bir zorluğa karşı iki kolaylık vaat edilmiştir."
            },
            {
                keys: ["allah kimseye tasiyamayacagi", "gucunun yetmedigi yuk", "bakara 286"],
                answer: "Bakara Suresi 286. ayetin başında 'Allah hiçbir kimseye gücünün yeteceğinden fazlasını yüklemez' buyrularak, hayattaki imtihanların ve dini sorumlulukların insanın psikolojik ve biyolojik sınırlarına uygun tasarlandığı bildirilir."
            },
            {
                keys: ["salih amel nedir", "iyi is yapmak"],
                answer: "Salih amel, sadece kuru bir inançla kalmayıp, Allah'ın rızasına uygun olan, topluma ve bireye fayda sağlayan her türlü adil, ahlaki, doğru ve güzel davranışa (namaz, sadaka, dürüstlük, yardımseverlik vb.) verilen genel addır."
            },
            {
                keys: ["takva nedir", "muttaki kime denir"],
                answer: "Takva, sözlükte 'korunmak, sakınmak' demektir. Terim olarak ise Allah'ın sevgisini kaybetme korkusuyla günahlardan titizlikle uzak durmak, O'nun emirlerine sarılmak ve kalbini kötülüklerden korumaktır. Bunu yapanlara 'Muttaki' denir."
            },
            // --- 152-170: KUR'AN'DAKİ DUALAR VE ESMA-ÜL HÜSNA ---
            {
                keys: ["rabbene duasi", "rabbene atina ayeti", "bakara 201"],
                answer: "Bakara Suresi 201. ayette geçen ve namazlarda sıkça okunan en kapsamlı dualardan biridir: 'Rabbimiz! Bize dünyada da güzellik ver, ahirette de güzellik ver ve bizi ateş azabından koru.' Bu dua, İslam'ın dünya ve ahiret dengesini en net özetleyen ayettir."
            },
            {
                keys: ["hz ademin duasi", "ilk tevbe duasi", "araf 23"],
                answer: "Hz. Âdem ve Hz. Havva'nın hatadan sonra yaptıkları ebedi tövbe duası A'râf Suresi 23. ayette geçer: 'Rabbimiz! Biz kendimize zulmettik. Eğer bizi bağışlamaz ve bize merhamet etmezsen mutlaka hüsrana uğrayanlardan oluruz.'"
            },
            {
                keys: ["esmaul husna nedir", "allahin isimleri"],
                answer: "Esma-ül Hüsnâ, 'en güzel isimler' anlamına gelir ve Allah Teâlâ'nın yüce sıfatlarını, fiillerini ve tecellilerini ifade eden 99 mübarek ismidir (Er-Rahmân, El-Melik, El-Kuddûs vb.). Haşr Suresi 24. ayette 'En güzel isimler O'nundur' buyrulur."
            },
            {
                keys: ["ism-i azam nedir", "en buyuk isim"],
                answer: "İsm-i Âzam, Allah'ın 99 ismi arasında yer alan 'en büyük ve en yüce isim' anlamına gelir. Hadislerde bu isimle yapılan duaların mutlaka kabul edileceği bildirilmiştir. Hangi isim olduğu kesin olarak belirtilmemiş; Allah, el-Hayy, el-Kayyûm ve zü'l-Celâli ve'l-İkrâm isimleri üzerinde durulmuştur."
            },
            {
                keys: ["ayetel kursi fazileti", "en buyuk ayet", "bakara 255"],
                answer: "Bakara Suresi 255. ayeti olan Ayete'l-Kürsî, Allah'ın yüce sıfatlarını, birliğini, kainatı nasıl çekip çevirdiğini ve kürsüsünün (ilminin/kudretinin) gökleri ve yeri kapladığını anlatan, Kur'an'ın en faziletli ve koruyucu ayetlerinden biridir."
            },
            {
                keys: ["hasbunallah ve nigmel vekil", "allah bize yeter", "ali imran 173"],
                answer: "Âl-i İmrân Suresi 173. ayette geçer. Uhud Savaşı'nda düşman ordusunun büyüklüğü karşısında müminlerin sarsılmayıp, 'Allah bize yeter, O ne güzel vekildir' diyerek gösterdikleri teslimiyet ve tevekkülün sembolleşmiş ifadesidir."
            },
            {
                keys: ["amenerrasulu nedir", "bakara son iki ayeti"],
                answer: "Bakara Suresinin son iki ayetidir (285-286). İslam'ın inanç esaslarını özetler, müminlerin teslimiyetini ve 'Allah hiçbir nefse gücünün yeteceğinden fazlasını yüklemez' gibi muazzam müjdeleri içeren, yatsı namazlarından sonra okunması sünnet olan ayetlerdir."
            },
            {
                keys: ["lev enzelna nedir", "hasr suresi sonu"],
                answer: "Haşr Suresi'nin son üç ayetidir (22-24). 'Eğer biz bu Kur'an'ı bir dağa indirmeydik, Allah korkusundan onu baş eğmiş, parça parça olmuş görürdün' ifadesiyle başlar ve Allah'ın eşsiz sıfatlarını ile Esma-ül Hüsnâ'sını peş peşe zikreder."
            },
            {
                keys: ["istirci nedir", "inna lillah duasi", "bakara 156"],
                answer: "Bakara Suresi 156. ayette geçen 'İnnâ lillâhi ve innâ ileyhi râciûn' (Şüphesiz biz Allah'a aitiz ve şüphesiz O'na döneceğiz) ifadesini söylemeye İstircâ denir. Müslümanlar bir musibet, ölüm veya kayıpla karşılaştıklarında bu teslimiyet cümlesini okurlar."
            },
            // --- 161-185: TASAVVUFİ VE KALBİ KAVRAMLAR ---
            {
                keys: ["ihsan nedir", "ihsan ne demek"],
                answer: "İhsan, meşhur Cibril hadisinde tanımlandığı üzere: 'Allah'ı görüyormuş gibi ibadet etmektir. Sen O'nu görmesen de O seni görmektedir.' Kulun attığı her adımda ilahi gözetim altında olduğunun bilincinde olmasıdır."
            },
            {
                keys: ["ihlas nedir", "ihlas suresi anlami"],
                answer: "İhlas, ibadetleri, kulluk vazifelerini ve iyi amelleri sadece ve sadece Allah rızasını kazanmak için yapmak, araya hiçbir dünyevi menfaat, gösteriş (riya) veya övgü beklentisi karıştırmamaktır. Kalbin ibadette saf ve katışıksız olmasıdır."
            },
            {
                keys: ["tevekkul nedir", "tevekkul ne demek"],
                answer: "Tevekkül, bir amaca ulaşmak için maddi ve fiili olarak gerekli olan tüm gayreti gösterip, bütün sebeplere sarıldıktan sonra sonucunu Allah'ın takdirine bırakmak, O'na güvenip dayanmaktır. Tedbirsiz tevekkül İslam'a uygun değildir."
            },
            {
                keys: ["husu nedir", "namazda husu", "mu minun 2"],
                answer: "Huşû, kalbin Allah'ın huzurunda olduğunu hissederek derin bir saygı, korku, sevgi ve sükunet içinde olması; bu durumun dış organlara da ciddiyet ve sakinlik olarak yansımasıdır. Mü'minûn Suresi 2. ayette 'Onlar namazlarında huşû içindedirler' buyrulur."
            },
            {
                keys: ["kalb-i selim", "temiz kalp", "suara 89"],
                answer: "Şuarâ Suresi 88-89. ayetlerde ahirette malın ve evladın fayda vermeyeceği, sadece Allah'ın huzuruna 'Kalb-i Selîm' ile çıkanların kurtulacağı belirtilir. Kalb-i Selim; şirkten, şüphelerden, kibirden, kinden ve ahlaki hastalıklardan arınmış, tertemiz kalptir."
            },
            {
                keys: ["nefis mertebeleri", "nefs-i emmare", "nefs-i levvame"],
                answer: "Kur'an'da insanın manevi olgunluğuna göre nefis basamakları zikredilir. Kötülüğü emreden 'Nefs-i Emmâre' (Yusuf 53), kendini kınayan/pişman olan 'Nefs-i Levvâme' (Kıyame 2) ve huzura ermiş olan 'Nefs-i Mutmainne' (Fecr 27) bunların en bilinenleridir."
            },
            {
                keys: ["hidayet nedir", "hidayete ermek"],
                answer: "Hidayet, Allah'ın insanlara doğru yolu göstermesi, kalplerini İslam'a, imana ve hakikate açmasıdır. Kul cüzi iradesiyle hakkı arar ve yönelirse, Allah da külli iradesiyle ona hidayeti nasip eder."
            },
            {
                keys: ["dalalet nedir", "dalalete dusmek"],
                answer: "Dalâlet, hidayetin zıddıdır; doğru yoldan sapmak, batıla inanmak, hakikati terk ederek cehalet, inkarlık ve günah bataklığına saplanıp kalmaktır."
            },
            {
                keys: ["istikamet nedir", "dosdogru olmak", "hud 112"],
                answer: "İstikamet, inançta, sözde, ahlakta ve davranışlarda adaletten ve doğruluktan ayrılmamak, tutarlı bir Müslüman hayatı yaşamaktır. Peygamberimizi ihtiyarlatan Hûd Suresi 112. ayette 'Emrolunduğun gibi dosdoğru ol!' buyrulmuştur."
            },
            {
                keys: ["silay-i rahim", "akraba ziyareti"],
                answer: "Sıla-i rahim, başta anne-baba olmak üzere akrabalık bağlarını korumak, akrabaları ziyaret etmek, maddi ve manevi ihtiyaçlarında yanlarında olmak demektir. Kur'an akrabalık haklarına riayet etmeyi kesin bir dille emreder."
            },
            // --- 171-190: KIYAMET ALAMETLERİ VE GAYB KAVRAMLARI ---
            {
                keys: ["kiyamet alametleri", "kiyamet ne zaman kopacak"],
                answer: "Kıyametin tam vaktini (gaybı) Allah'tan başka hiç kimse bilmez. Ancak Kur'an ve hadislerde bazı işaretler (alametler) verilmiştir. Kur'an'da Ay'ın yarılması (Kamer 1), Yecüc ve Mecüc'ün çıkışı (Enbiya 96) ve Dâbbetü'l-Arz (Neml 82) gibi büyük olaylara işaret edilir."
            },
            {
                keys: ["dabbe tul arz nedir", "yerden cikan canli", "neml 82"],
                answer: "Neml Suresi 82. ayette kıyamete yakın, insanların ayetlere inanmadığı bir dönemde Allah'ın yerden çıkaracağı bildirilen olağanüstü bir varlıktır/canlıdır. İnsanlarla konuşacağı ve mümin ile kafiri ayırt edeceği belirtilir."
            },
            {
                keys: ["yecuc ve mecuc", "yecuc mecuc ayeti"],
                answer: "Enbiyâ 96 ve Kehf 94-99. ayetlerde bahsi geçen, yeryüzünde bozgunculuk yapan, Hz. Zülkarneyn'in yaptırdığı dev seddin arkasında kalan ve kıyamete yakın bu seddi yıkarak her tepeden akın edecek olan sıra dışı iki bozguncu topluluktur."
            },
            {
                keys: ["gayb nedir", "gaybi kim bilir"],
                answer: "Gayb, insan aklı, duyuları veya bilimsel araçlarla bilinemeyen, geleceğe, ahirete, meleklere veya ilahi sırlara ait gizli alemdir. Neml Suresi 65. ayette 'Göklerde ve yerde Allah'tan başka kimse gaybı bilemez' denilerek gayb bilgisinin Allah'a mahsus olduğu vurgulanır."
            },
            {
                keys: ["berzah alemi", "kabir hayati nedir"],
                answer: "Berzah, sözlükte 'iki şey arasındaki perde/engel' demektir. Dini bir terim olarak ise ölümle başlayıp yeniden dirilme günü olan kıyamete (ba's) kadar sürecek olan, ruhların bekletildiği kabir aleminin adıdır."
            },
            {
                keys: ["sidretul munteha", "mirac gecesi", "necm suresi"],
                answer: "Necm Suresi 14-16. ayetlerde geçer. Yaratılmışların ilminin, amelinin ve menzilinin ulaştığı son sınır, nihayet noktasıdır. Hz. Muhammed (s.a.v.) Mi'rac gecesinde bu makama kadar yükselmiş ve ilahi tecellilere şahit olmuştur."
            },
            {
                keys: ["ars nedir", "ars-i ala", "allahin arsi"],
                answer: "Arş, sözlükte 'taht, yüksek makam' demektir. Mecazi olarak Allah'ın bütün kainatı kuşatan, tüm yaratılmışların üzerindeki mutlak egemenlik, azamet ve kudret makamıdır. Mahiyetini insan aklı tam olarak kavrayamaz."
            },
            {
                keys: ["kursi nedir", "kursi ne demek"],
                answer: "Kürsi, Allah'ın ilminin, saltanatının, kudretinin ve hükümranlığının bütün gökleri ve yeri kuşattığını ifade eden ilahi bir kavramdır. Ayete'l-Kürsî'de açıkça zikredilir."
            },
            {
                keys: ["levh-i mahfuz", "kader kitabi", "korunmus levha"],
                answer: "Levh-i Mahfûz, 'korunmuş levha' anlamına gelir. Olmuş ve olacak her şeyin, kader planının, evrendeki tüm olayların ve ilahi kelamın (Kur'an) Allah'ın ilminde saklandığı, üzerinde hiçbir değişiklik yapılamayan manevi tescil kütüğüdür."
            },
            // --- 189-201: SOSYAL AHLAK VE TOPLUMSAL DÜZEN ---
            {
                keys: ["zan nedir", "zannin cogu gunahtir", "hucurat 12"],
                answer: "Zan, kesin bir bilgiye dayanmadan, tahmin ve ihtimallere göre hüküm vermektir. Hucurat Suresi 12. ayette 'Zannın çoğundan kaçının, çünkü zannın bir kısmı günahtır' buyrulmuştur. Özellikle insanlar hakkında kötü düşünmek (sû-i zan) yasaklanmıştır."
            },
            {
                keys: ["selam vermeden eve girmeyin", "evlere giris adabi", "nur 27"],
                answer: "Nûr Suresi 27. ayette konut dokunulmazlığı ve nezaket kuralı şöyle bildirilir: 'Ey iman edenler! Kendi evlerinizden başka evlere, geldiğinizi fark ettirip (izin alıp) ev halkına selam vermeden girmeyin. Bu sizin için daha hayırlıdır.'"
            },
            {
                keys: ["gozleri haramdan saklamak", "harama bakmak", "nur 30"],
                answer: "Nûr Suresi 30 ve 31. ayetlerde hem mümin erkeklere hem de mümin kadınlara harama bakmamaları, gözlerini namuslarını korumak amacıyla meşru olmayan şeylerden çevirmeleri emredilmiştir."
            },
            {
                keys: ["fitne nedir", "fitne cikarmak", "bakara 191"],
                answer: "Fitne; toplumsal huzuru bozmak, insanları birbirine düşürmek, inanç özgürlüğünü kısıtlamak ve kargaşa çıkarmaktır. Bakara Suresi 191. ayette 'Fitne çıkarmak, adam öldürmekten daha beterdir' buyrularak toplumsal anarşiye karşı çok sert bir uyarı yapılmıştır."
            },
            {
                keys: ["salih ruya", "ruya cesitleri kuranda"],
                answer: "Kur'an'da rüyalar önemli bir yer tutar. Hz. Yusuf kıssasında, Hz. İbrahim'in rüyasında ve Mısır hükümdarının rüyasında görüldüğü üzere rüyalar üçe ayrılır: Allah'tan gelen müjdeleyici doğru rüyalar (Sadık/Salih rüya), bilinçaltı rüyalar ve şeytani vesveseler (adğasü ahlam)."
            },
            {
                keys: ["tebzir nedir", "sacip savurmak", "isra 26"],
                answer: "Tebzîr, malı hayırsız, haksız, haram ve faydasız yerlere saçıp savurmaktır. İsrâ Suresi 26 ve 27. ayetlerde malı bu şekilde sorumsuzca harcayanlar uyarılmış ve 'Saçıp savuranlar şeytanların kardeşleridir' denmiştir."
            },
            {
                keys: ["fasigin haberi", "asilsiz haber", "hucurat 6"],
                answer: "Hucurat Suresi 6. ayette modern dünyadaki dezenformasyon ve yalan haber tehlikesine karşı harika bir medya etiği kuralı verilir: 'Ey iman edilenler! Eğer bir fasık size bir haber getirirse, onun doğruluğunu araştırın. Yoksa bilmeden bir topluluğa kötülük edersiniz de sonra yaptığınıza pişman olursunuz.'"
            },
            {
                keys: ["emanete hiyanet", "emanet ayeti"],
                answer: "Emanete sadakat Müslümanlığın en temel şartıdır. Enfâl Suresi 27. ayette 'Ey iman edenler! Allah'a ve Peygamber'e hainlik etmeyin; bile bile kendi emanetlerinize de hıyanet etmeyin' buyrulmaktadır."
            },
            {
                keys: ["haset nedir", "haset etmek", "felak suresi"],
                answer: "Haset, bir başkasındaki nimetin, başarının veya güzelliğin ondan yok olmasını istemek, onu kıskanmaktır. Felâk Suresi'nin son ayetinde 'Kıskandığı vakit kıskancın şerrinden Allah'a sığınırım' denilerek hasedin yıkıcı ruhsal ve toplumsal etkisine dikkat çekilir."
            },
            {
                keys: ["infak nedir", "infak etmek ne demek"],
                answer: "İnfak, Müslüman bir kişinin Allah'ın rızasını kazanmak amacıyla kendi helal servetinden, malından veya ilminden yoksullara, muhtaçlara ve hayır kurumlarına harcama yapması, toplumla paylaşmasıdır."
            },
            {
                keys: ["musaferet nedir", "musafaha etmek"],
                answer: "Müslümanların karşılaştıklarında birbirlerine selam vererek dostluk, sevgi ve samimiyetin bir göstergesi olarak el sıkışmalarına Musâfaha denir. Hadislerde musafaha edenlerin günahlarının döküleceği müjdelenmiştir."
            },
            {
                keys: ["kotulugu iyilikle sav", "iyilikle savmak", "fussilet 34"],
                answer: "Fussilet Suresi 34. ayette muazzam bir iletişim stratejisi sunulur: 'İyilikle kötülük bir olmaz. Sen kötülüğü en güzel olan şeyle sav. O zaman bakarsın ki, seninle arasında düşmanlık bulunan kimse sanki sıcak bir dost oluvermiştir.'"
            }
        ];
        
        // Normallestirilmis soru içinde anahtar kelime ara
        for (const item of qa) {
            for (const key of item.keys) {
                const normalKey = key.toLowerCase()
                    .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
                    .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c');
                if (q.includes(normalKey)) {
                    return item.answer;
                }
            }
        }
        
        return '🌙 Selamünaleyküm! Bu konuda daha detaylı bilgi için Diyanet İşleri Başkanlığı\'nın fetva hizmetine başvurabilirsiniz: **kurul.diyanet.gov.tr**\n\nBana namaz, abdest, oruç, zekat, hac, Kur\'an, hadis, kıble, tesbih, dua, fetva, cenaze, sadaka veya nikah hakkında sorular sorabilirsiniz.';
    },

    getChatbotAnswer(question) {
        if (typeof findCelebiAnswer === 'function') {
            const answer = findCelebiAnswer(question);
            const fallback = typeof CELEBI_FALLBACK !== 'undefined'
                ? CELEBI_FALLBACK
                : 'Bu kelamınızı tam idrak edemedim evladım, lütfedip biraz daha açık zikreder misiniz?';
            if (answer !== fallback) {
                return answer;
            }
        }
        return this.getDiyanetAnswer(question);
    },

    // ============ FORUM ============
    openForum() {
        const modal = document.getElementById('forum-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
        this.loadForumQuestions();
    },

    closeForum() {
        const modal = document.getElementById('forum-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    showNewQuestionForm() {
        const form = document.getElementById('new-question-form');
        if (form) {
            form.classList.remove('hidden');
        }
    },

    hideNewQuestionForm() {
        const form = document.getElementById('new-question-form');
        if (form) {
            form.classList.add('hidden');
        }
    },

    submitForumQuestion() {
        if (!this.currentUser) {
            alert('Soru sormak için giriş yapmalısınız.');
            return;
        }

        const title = document.getElementById('forum-question-title').value;
        const content = document.getElementById('forum-question-content').value;

        if (!title || !content) {
            alert('Lütfen başlık ve içerik girin.');
            return;
        }

        const questions = JSON.parse(localStorage.getItem('dm_forum_questions') || '[]');
        const newQuestion = {
            id: Date.now(),
            title: title,
            content: content,
            author: this.currentUser.username,
            authorId: this.currentUser.id,
            createdAt: new Date().toISOString(),
            answers: []
        };

        questions.unshift(newQuestion);
        localStorage.setItem('dm_forum_questions', JSON.stringify(questions));

        document.getElementById('forum-question-title').value = '';
        document.getElementById('forum-question-content').value = '';
        this.hideNewQuestionForm();
        this.loadForumQuestions();
    },

    loadForumQuestions() {
        const container = document.getElementById('forum-questions');
        if (!container) return;

        const questions = JSON.parse(localStorage.getItem('dm_forum_questions') || '[]');

        if (questions.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--text-muted);">
                    <i class="fa-solid fa-comments" style="font-size: 48px; opacity: 0.2; margin-bottom: 15px;"></i>
                    <p>Henüz soru yok. İlk soruyu siz sorun!</p>
                </div>
            `;
            return;
        }

        let html = '';
        questions.forEach(q => {
            const date = new Date(q.createdAt).toLocaleDateString('tr-TR');
            html += `
                <div class="content-card" style="margin-bottom: 20px; padding: 20px;">
                    <h3 style="color: var(--gold-primary); margin-bottom: 10px;">${q.title}</h3>
                    <p style="color: var(--text-main); margin-bottom: 15px; line-height: 1.6;">${q.content}</p>
                    <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 15px;">
                        <i class="fa-solid fa-user"></i> ${q.author} | <i class="fa-solid fa-calendar"></i> ${date}
                    </div>
                    <div style="margin-bottom: 15px;">
                        <h4 style="color: var(--gold-primary); font-size: 14px; margin-bottom: 10px;">Cevaplar (${q.answers.length})</h4>
                        ${q.answers.length === 0 ? '<p style="color: var(--text-muted); font-size: 13px;">Henüz cevap yok.</p>' : ''}
                        ${q.answers.map(a => `
                            <div style="background: rgba(255,255,255,0.05); padding: 12px; border-radius: 8px; margin-bottom: 10px;">
                                <p style="color: var(--text-main); font-size: 14px; margin-bottom: 8px;">${a.content}</p>
                                <div style="font-size: 11px; color: var(--text-muted);">
                                    <i class="fa-solid fa-user"></i> ${a.author} | <i class="fa-solid fa-calendar"></i> ${new Date(a.createdAt).toLocaleDateString('tr-TR')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <input type="text" id="answer-input-${q.id}" style="flex: 1; padding: 10px; border-radius: 8px; border: 1px solid var(--glass-border); background: rgba(255,255,255,0.05); color: var(--text-main); outline: none;" placeholder="Cevabınızı yazın...">
                        <button onclick="app.submitAnswer(${q.id})" class="btn-primary" style="padding: 10px 20px;">Cevapla</button>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    submitAnswer(questionId) {
        if (!this.currentUser) {
            alert('Cevaplamak için giriş yapmalısınız.');
            return;
        }

        const input = document.getElementById(`answer-input-${questionId}`);
        const content = input.value.trim();

        if (!content) {
            alert('Lütfen cevap girin.');
            return;
        }

        const questions = JSON.parse(localStorage.getItem('dm_forum_questions') || '[]');
        const questionIndex = questions.findIndex(q => q.id === questionId);

        if (questionIndex !== -1) {
            const newAnswer = {
                id: Date.now(),
                content: content,
                author: this.currentUser.username,
                authorId: this.currentUser.id,
                createdAt: new Date().toISOString()
            };

            questions[questionIndex].answers.push(newAnswer);
            localStorage.setItem('dm_forum_questions', JSON.stringify(questions));
            this.loadForumQuestions();
        }
    },

    // ============ USER PROFILE ============
    openUserProfile() {
        if (!this.currentUser) {
            alert('Profil görüntülemek için giriş yapmalısınız.');
            return;
        }

        const modal = document.getElementById('user-profile-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }

        const avatar = document.getElementById('profile-avatar');
        const avatarText = document.getElementById('profile-avatar-text');
        
        if (this.currentUser.profileImage) {
            avatar.style.backgroundImage = `url(${this.currentUser.profileImage})`;
            avatar.style.backgroundSize = 'cover';
            avatar.style.backgroundPosition = 'center';
            avatarText.textContent = '';
        } else {
            avatar.style.backgroundImage = 'none';
            avatarText.textContent = this.currentUser.username.charAt(0).toUpperCase();
        }
        
        document.getElementById('profile-username').textContent = this.currentUser.username;
        document.getElementById('profile-email').textContent = this.currentUser.email;
        document.getElementById('edit-username').value = this.currentUser.username;
        document.getElementById('edit-password').value = '';

        // Arka plan rengini yükle
        const bgColor = this.currentUser.backgroundColor || '#000000';
        document.getElementById('background-color-select').value = bgColor;

        // Avatar'a tıklayınca resim yükleme
        avatar.onclick = () => {
            document.getElementById('profile-image-upload').click();
        };
    },

    changeBackgroundColor(color) {
        document.documentElement.style.setProperty('--bg-color', color);
        
        // Arka plan görselini güncelle
        const darkerColor = this.getDarkerColor(color);
        document.documentElement.style.setProperty('--app-bg-image', `linear-gradient(135deg, ${color}, ${darkerColor})`);
        
        // Arka plan rengini localStorage'a kaydet
        localStorage.setItem('dm_background_color', color);
    },

    getDarkerColor(hex) {
        // Hex rengini daha koyu bir renge dönüştür
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        
        const darkerR = Math.max(0, r - 30);
        const darkerG = Math.max(0, g - 30);
        const darkerB = Math.max(0, b - 30);
        
        return `rgba(${darkerR}, ${darkerG}, ${darkerB}, 0.95)`;
    },

    handleProfileImageUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            const avatar = document.getElementById('profile-avatar');
            const avatarText = document.getElementById('profile-avatar-text');
            
            avatar.style.backgroundImage = `url(${e.target.result})`;
            avatar.style.backgroundSize = 'cover';
            avatar.style.backgroundPosition = 'center';
            avatarText.textContent = '';

            this.currentUser.profileImage = e.target.result;
            localStorage.setItem('dm_current_user', JSON.stringify(this.currentUser));
            
            const users = JSON.parse(localStorage.getItem('dm_users') || '[]');
            const userIndex = users.findIndex(u => u.id === this.currentUser.id);
            if (userIndex !== -1) {
                users[userIndex].profileImage = e.target.result;
                localStorage.setItem('dm_users', JSON.stringify(users));
            }
        };
        reader.readAsDataURL(file);
    },

    closeUserProfile() {
        const modal = document.getElementById('user-profile-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    saveUserProfile() {
        if (!this.currentUser) return;

        const newUsername = document.getElementById('edit-username').value.trim();
        const newPassword = document.getElementById('edit-password').value.trim();
        const backgroundColor = document.getElementById('background-color-select').value;

        if (!newUsername) {
            alert('Kullanıcı adı boş olamaz.');
            return;
        }

        // Kullanıcı adını, şifreyi ve arka plan rengini güncelle
        const users = JSON.parse(localStorage.getItem('dm_users') || '[]');
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);

        if (userIndex !== -1) {
            users[userIndex].username = newUsername;
            if (newPassword) {
                users[userIndex].password = newPassword;
            }
            users[userIndex].backgroundColor = backgroundColor;
            localStorage.setItem('dm_users', JSON.stringify(users));

            this.currentUser.username = newUsername;
            if (newPassword) {
                this.currentUser.password = newPassword;
            }
            this.currentUser.backgroundColor = backgroundColor;
            localStorage.setItem('dm_current_user', JSON.stringify(this.currentUser));

            this.changeBackgroundColor(backgroundColor);
            this.updateUserProfileDisplay();
            document.getElementById('profile-username').textContent = newUsername;
            
            const avatarText = document.getElementById('profile-avatar-text');
            if (!this.currentUser.profileImage) {
                avatarText.textContent = newUsername.charAt(0).toUpperCase();
            }

            alert('Profil güncellendi!');
        }
    },

    // ============ WORD MEANING ============
    wordMeaningLanguage: 'tr',

    openWordMeaning() {
        const modal = document.getElementById('word-meaning-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
        document.getElementById('word-meaning-language').value = this.wordMeaningLanguage;
        this.updateWordMeaningDisplay();
    },

    closeWordMeaning() {
        const modal = document.getElementById('word-meaning-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    updateWordMeaningLanguage(lang) {
        this.wordMeaningLanguage = lang;
        localStorage.setItem('dm_word_meaning_language', lang);
        this.updateWordMeaningDisplay();
    },

    updateWordMeaningDisplay() {
        const content = document.getElementById('word-meaning-content');
        if (!content) return;

        // Kuran sayfasından kelimeleri al ve anlamını göster
        const quranWords = this.getCurrentQuranWords();
        
        if (quranWords.length === 0) {
            content.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 40px;">Kuran-ı Kerim sayfasını açın ve kelimelerin anlamını burada göreceksiniz.</p>`;
            return;
        }

        let html = '';
        quranWords.forEach(word => {
            const meaning = this.getWordMeaning(word, this.wordMeaningLanguage);
            html += `
                <div class="content-card" style="margin-bottom: 15px; padding: 15px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <span style="font-size: 24px; color: var(--gold-primary); font-weight: bold; font-family: 'Amiri', serif;">${word}</span>
                        <span style="font-size: 16px; color: var(--text-main);">${meaning}</span>
                    </div>
                </div>
            `;
        });

        content.innerHTML = html;
    },

    getCurrentQuranWords() {
        // Kuran sayfasındaki kelimeleri al
        const quranScreen = document.getElementById('quran-screen');
        if (!quranScreen || quranScreen.classList.contains('hidden')) {
            return [];
        }

        const verseSpans = quranScreen.querySelectorAll('.quran-verse-span');
        const words = [];
        
        verseSpans.forEach(span => {
            const text = span.textContent.replace(/[٠-٩]/g, match => '٠١٢٣٤٥٦٧٨٩'.indexOf(match)).trim();
            const arabicWords = text.split(' ').filter(w => w.length > 0);
            arabicWords.forEach(word => {
                if (!words.includes(word) && word.length > 1) {
                    words.push(word);
                }
            });
        });

        return words.slice(0, 50); // İlk 50 kelime
    },

    getWordMeaning(word, lang) {
        // Kelime anlamı sözlüğü
        const wordMeanings = {
            'الله': { tr: 'Allah', en: 'Allah', ar: 'الله', de: 'Allah', fr: 'Allah', es: 'Alá', ru: 'Аллах', ur: 'اللہ' },
            'الرحمن': { tr: 'Rahman', en: 'Most Gracious', ar: 'الرحمن', de: 'Allgnädigster', fr: 'Très Miséricordieux', es: 'El Más Misericordioso', ru: 'Милостивейший', ur: 'رحمن' },
            'الرحيم': { tr: 'Rahim', en: 'Most Merciful', ar: 'الرحيم', de: 'Barmherzig', fr: 'Miséricordieux', es: 'Misericordioso', ru: 'Милосердный', ur: 'رحیم' },
            'الحمد': { tr: 'Hamd', en: 'Praise', ar: 'الحمد', de: 'Lob', fr: 'Louange', es: 'Alabanza', ru: 'Хвала', ur: 'حمد' },
            'لله': { tr: 'Allah\'a', en: 'to Allah', ar: 'لله', de: 'Allah', fr: 'à Allah', es: 'a Alá', ru: 'Аллаху', ur: 'اللہ' },
            'رب': { tr: 'Rab', en: 'Lord', ar: 'رب', de: 'Herr', fr: 'Seigneur', es: 'Señor', ru: 'Господь', ur: 'رب' },
            'العالمين': { tr: 'Alemlerin', en: 'of the worlds', ar: 'العالمين', de: 'der Welten', fr: 'des mondes', es: 'de los mundos', ru: 'миров', ur: 'عالمین' },
            'مالك': { tr: 'Malik', en: 'Owner', ar: 'مالك', de: 'Eigentümer', fr: 'Propriétaire', es: 'Propietario', ru: 'Владелец', ur: 'مالک' },
            'يوم': { tr: 'Gün', en: 'Day', ar: 'يوم', de: 'Tag', fr: 'Jour', es: 'Día', ru: 'День', ur: 'دن' },
            'الدين': { tr: 'Din', en: 'Religion', ar: 'الدين', de: 'Religion', fr: 'Religion', es: 'Religión', ru: 'Религия', ur: 'دین' },
            'اهدنا': { tr: 'Bizi hidayet et', en: 'Guide us', ar: 'اهدنا', de: 'Leite uns', fr: 'Guide-nous', es: 'Guíanos', ru: 'Веди нас', ur: 'ہدایت' },
            'الصراط': { tr: 'Sırat', en: 'Path', ar: 'الصراط', de: 'Pfad', fr: 'Chemin', es: 'Camino', ru: 'Путь', ur: 'صراط' },
            'المستقيم': { tr: 'Mustakim', en: 'Straight', ar: 'المستقيم', de: 'Gerade', fr: 'Droit', es: 'Recto', ru: 'Прямой', ur: 'مستقیم' },
            'الذين': { tr: 'Olanlar', en: 'Those who', ar: 'الذين', de: 'Diejenigen', fr: 'Ceux qui', es: 'Aquellos que', ru: 'Те, кто', ur: 'جنہ' },
            'أنعمت': { tr: 'Nimet verdiklerin', en: 'You bestowed favors', ar: 'أنعمت', de: 'Du hast begnadigt', fr: 'Tu as accordé des faveurs', es: 'Has concedido favores', ru: 'Ты даровал блага', ur: 'نعمت' },
            'غير': { tr: 'Değil', en: 'Not', ar: 'غير', de: 'Nicht', fr: 'Pas', es: 'No', ru: 'Не', ur: 'غیر' },
            'المغضوب': { tr: 'Kızgınlık duyulan', en: 'Those who earned anger', ar: 'المغضوب', de: 'Die Zorn verdienten', fr: 'Ceux qui ont mérité la colère', es: 'Aquellos que merecieron ira', ru: 'На кого пал гнев', ur: 'غضب' },
            'الضالين': { tr: 'Sapıklar', en: 'The astray', ar: 'الضالين', de: 'Die Irrenden', fr: 'Les égarés', es: 'Los extraviados', ru: 'Заблудшие', ur: 'ضال' },
            'الكتاب': { tr: 'Kitap', en: 'Book', ar: 'الكتاب', de: 'Buch', fr: 'Livre', es: 'Libro', ru: 'Книга', ur: 'کتاب' },
            'لا': { tr: 'Hayır', en: 'No', ar: 'لا', de: 'Nein', fr: 'Non', es: 'No', ru: 'Нет', ur: 'نہیں' },
            'ريب': { tr: 'Şüphe', en: 'Doubt', ar: 'ريب', de: 'Zweifel', fr: 'Doute', es: 'Duda', ru: 'Сомнение', ur: 'شک' },
            'هدى': { tr: 'Hidayet', en: 'Guidance', ar: 'هدى', de: 'Führung', fr: 'Guidance', es: 'Guía', ru: 'Руководство', ur: 'ہدایت' },
            'الصلاة': { tr: 'Namaz', en: 'Prayer', ar: 'الصلاة', de: 'Gebet', fr: 'Prière', es: 'Oración', ru: 'Намаз', ur: 'نماز' },
            'بالله': { tr: 'Allah\'a', en: 'In Allah', ar: 'بالله', de: 'In Allah', fr: 'En Allah', es: 'En Allah', ru: 'В Аллаха', ur: 'اللہ میں' },
            'الملائكة': { tr: 'Meleklere', en: 'Angels', ar: 'الملائكة', de: 'Engel', fr: 'Anges', es: 'Ángeles', ru: 'Ангелам', ur: 'فرشتوں' },
            'الكتب': { tr: 'Kitaplara', en: 'Books', ar: 'الكتب', de: 'Bücher', fr: 'Livres', es: 'Libros', ru: 'Книгам', ur: 'کتابوں' },
            'الرسل': { tr: 'Peygamberlere', en: 'Messengers', ar: 'الرسل', de: 'Gesandte', fr: 'Messagers', es: 'Mensajeros', ru: 'Посланникам', ur: 'رسولوں' },
            'أحد': { tr: 'Biri', en: 'One', ar: 'أحد', de: 'Einer', fr: 'Un', es: 'Uno', ru: 'Один', ur: 'ایک' },
            'من': { tr: 'Kim', en: 'Who', ar: 'من', de: 'Wer', fr: 'Qui', es: 'Quién', ru: 'Кто', ur: 'کون' },
            'سمعنا': { tr: 'Duyduk', en: 'We heard', ar: 'سمعنا', de: 'Wir hörten', fr: 'Nous entendîmes', es: 'Oímos', ru: 'Мы услышали', ur: 'ہم نے سنا' },
            'وأطعنا': { tr: 'Ve itaat ettik', en: 'And we obeyed', ar: 'وأطعنا', de: 'Und wir gehorchten', fr: 'Et nous avons obéi', es: 'Y obedecimos', ru: 'И мы повиновались', ur: 'اور ہم نے اطاعت کی' },
            'خطايانا': { tr: 'Günahlarımızı', en: 'Our sins', ar: 'خطايانا', de: 'Unsere Sünden', fr: 'Nos péchés', es: 'Nuestros pecados', ru: 'Наши грехи', ur: 'ہماری گناہ' },
            'الجنة': { tr: 'Cennet', en: 'Paradise', ar: 'الجنة', de: 'Paradies', fr: 'Paradis', es: 'Paraíso', ru: 'Рай', ur: 'جنت' },
            'الشجرة': { tr: 'Ağaç', en: 'Tree', ar: 'الشجرة', de: 'Baum', fr: 'Arbre', es: 'Árbol', ru: 'Дерево', ur: 'درخت' },
            'النار': { tr: 'Ateş', en: 'Fire', ar: 'النار', de: 'Feuer', fr: 'Feu', es: 'Fuego', ru: 'Огонь', ur: 'آگ' },
            'خالدون': { tr: 'Ebedi', en: 'Forever', ar: 'خالدون', de: 'Ewig', fr: 'Éternellement', es: 'Eternamente', ru: 'Вечно', ur: 'ہمیشہ' }
        };

        return wordMeanings[word] ? wordMeanings[word][lang] || word : word;
    },

    openQuran() {
        this.showScreen('quran-screen');
        quranApp.init();
    },
    
    // Uygulama açıldığında otomatik Kuran sayfası aç
    autoOpenQuran() {
        this.openQuran();
    },

    closeQuran() {
        this.showScreen('dashboard-screen');
        if (typeof quranApp !== 'undefined') quranApp.stopAudio();
    },

    openMeal(page) {
        const mealScreen = document.getElementById('meal-screen');
        if (mealScreen) {
            mealScreen.style.position = 'fixed';
            mealScreen.style.top = '0';
            mealScreen.style.left = '0';
            mealScreen.style.width = '100%';
            mealScreen.style.height = '100%';
            mealScreen.style.zIndex = '9999';
            mealScreen.style.background = 'radial-gradient(ellipse at 20% 30%, #1a4a3c 0%, #0a2a20 40%), radial-gradient(ellipse at 80% 70%, #1e5a4c 0%, #0a2a20 40%), linear-gradient(135deg, #0a2a20 0%, #1a4a3c 50%, #0d2830 100%)';
        }
        this.showScreen('meal-screen');
        if (typeof mealApp !== 'undefined') mealApp.init(page || 1);
    },

    closeMeal() {
        const mealScreen = document.getElementById('meal-screen');
        if (mealScreen) {
            mealScreen.style.position = '';
            mealScreen.style.top = '';
            mealScreen.style.left = '';
            mealScreen.style.width = '';
            mealScreen.style.height = '';
            mealScreen.style.zIndex = '';
            mealScreen.style.background = '';
        }
        this.showScreen('quran-screen');
        if (typeof mealApp !== 'undefined') mealApp.stopAudio();
    },

    openNamazGuide() {
        this.showScreen('namaz-screen');
        if (typeof namazApp !== 'undefined') namazApp.init();
    },

    closeNamazGuide() {
        this.showScreen('dashboard-screen');
    },

    openBiographies() {
        const bioScreen = document.getElementById('bio-screen');
        if (bioScreen) {
            bioScreen.style.position = 'fixed';
            bioScreen.style.top = '0';
            bioScreen.style.left = '0';
            bioScreen.style.width = '100%';
            bioScreen.style.height = '100%';
            bioScreen.style.zIndex = '9999';
            bioScreen.style.background = 'transparent';
            bioScreen.style.overflowY = 'auto';
        }
        this.showGreenOverlay(true);
        this.showScreen('bio-screen');
        if (typeof bioApp !== 'undefined') bioApp.init();
    },

    closeBiographies() {
        const bioScreen = document.getElementById('bio-screen');
        if (bioScreen) {
            bioScreen.style.position = '';
            bioScreen.style.top = '';
            bioScreen.style.left = '';
            bioScreen.style.width = '';
            bioScreen.style.height = '';
            bioScreen.style.zIndex = '';
            bioScreen.style.background = '';
            bioScreen.style.overflowY = '';
        }
        this.showGreenOverlay(false);
        this.showScreen('dashboard-screen');
    },


    toggleSettings() {
        const modal = document.getElementById('settings-modal');
        if (modal) {
            modal.classList.toggle('hidden');
        }
    },

    showContentModal(title, content) {
        const modal = document.getElementById('content-modal');
        const titleEl = document.getElementById('content-modal-title');
        const bodyEl = document.getElementById('content-modal-body');
        if (modal && titleEl && bodyEl) {
            titleEl.innerText = title;
            bodyEl.innerHTML = content;
            modal.classList.remove('hidden');
            // Modal'ı en üste scroll et
            setTimeout(() => {
                bodyEl.scrollTop = 0;
                modal.scrollTop = 0;
            }, 10);
        }
    },

    closeContentModal() {
        const modal = document.getElementById('content-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    openQibla() {
        const modal = document.getElementById('qibla-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    },

    findNearestMosques() {
        if (!navigator.geolocation) {
            alert("Tarayıcınız konum servislerini desteklemiyor.");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lon = pos.coords.longitude;
                // Google Maps ve Apple Maps linkleri
                const googleMapsUrl = `https://www.google.com/maps/search/Cami/@${lat},${lon},14z`;
                const appleMapsUrl = `https://maps.apple.com/?q=Cami&sll=${lat},${lon}`;
                
                // iOS cihaz kontrolü
                const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
                
                if (isIOS) {
                    // iOS cihazlarda Apple Maps'i aç
                    window.open(appleMapsUrl, '_blank');
                } else {
                    // Diğer cihazlarda Google Maps'i aç
                    window.open(googleMapsUrl, '_blank');
                }
            },
            (err) => {
                alert(`Konum izni reddedildi veya konumunuz alınamadı. Seçtiğiniz konuma (${this.selectedCity}, ${this.selectedDistrict}) göre yakındaki camiler aranıyor...`);
                const googleMapsUrl = `https://www.google.com/maps/search/Cami+${encodeURIComponent(this.selectedCity)}+${encodeURIComponent(this.selectedDistrict)}`;
                const appleMapsUrl = `https://maps.apple.com/?q=Cami+${encodeURIComponent(this.selectedCity)}+${encodeURIComponent(this.selectedDistrict)}`;
                
                // iOS cihaz kontrolü
                const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
                
                if (isIOS) {
                    window.open(appleMapsUrl, '_blank');
                } else {
                    window.open(googleMapsUrl, '_blank');
                }
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    },

    openTafsir() {
        this.tafsirLang = 'tr';
        const suraOptions = Array.from({ length: 114 }, (_, i) =>
            `<option value="${i + 1}">${i + 1}. ${SURA_NAMES_TR[i + 1]}</option>`
        ).join('');

        const content = `
            <div style="text-align:center; margin-bottom:30px;">
                <h2 style="color:var(--gold-primary);">Kur'an Tefsiri</h2>
                <p style="color:var(--text-muted);">Elmalılı M. Hamdi Yazır Tefsiri</p>
            </div>
            
            <div style="display:flex; gap:15px; margin-bottom:30px; flex-wrap:wrap; justify-content:center; background:rgba(255,255,255,0.03); padding:20px; border-radius:15px;">
                <div style="flex:1; min-width:200px;">
                    <label style="display:block; font-size:12px; color:var(--gold-primary); margin-bottom:5px; font-weight:bold;">Sure Seçin:</label>
                    <select id="tafsir-sura-select" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--glass-border); background:var(--card-bg-solid); color:var(--text-main);">
                        ${suraOptions}
                    </select>
                </div>
                <div style="display:flex; align-items:flex-end;">
                    <button onclick="app.loadTafsirForSura(document.getElementById('tafsir-sura-select').value)" class="btn-primary" style="padding:10px 25px;">Yükle</button>
                </div>
            </div>

            <div id="tafsir-list" style="max-height:500px; overflow-y:auto; padding-right:10px;">
                <div style="text-align:center; padding:50px; color:var(--text-muted);">
                    <i class="fa-solid fa-book-open" style="font-size:48px; opacity:0.2; margin-bottom:15px;"></i>
                    <p>Lütfen bir sure seçip "Yükle" butonuna basınız.</p>
                </div>
            </div>
        `;
        this.showContentModal("Kur'an Tefsiri", content);
    },

    showHistoricalPlaces() {
        if (!navigator.geolocation) {
            alert("Tarayıcınız konum servislerini desteklemiyor.");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lon = pos.coords.longitude;
                // Yol tarifi yerine tüm yakın tarihi mekanları harita üzerinde liste halinde sunar
                const mapsUrl = `https://www.google.com/maps/search/Tarihi+Mekanlar/@${lat},${lon},14z`;
                window.open(mapsUrl, '_blank');
            },
            (err) => {
                alert(`Konum izni reddedildi veya konumunuz alınamadı. Seçtiğiniz konuma (${this.selectedCity}, ${this.selectedDistrict}) göre tarihi mekanlar aranıyor...`);
                const mapsUrl = `https://www.google.com/maps/search/Tarihi+Mekanlar+${encodeURIComponent(this.selectedCity)}+${encodeURIComponent(this.selectedDistrict)}`;
                window.open(mapsUrl, '_blank');
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    },

    showBabyNames() {
        const html = `
            <div style="padding:15px;">
                <!-- Konulmaması Gereken İsimler -->
                <div style="margin-bottom:25px;">
                    <h3 style="color:#e53935; margin-bottom:15px; font-size:18px; border-bottom:2px solid #e53935; padding-bottom:8px;">
                        <i class="fa-solid fa-triangle-exclamation"></i> Konulmaması Gereken İsimler
                    </h3>
                    <div style="display:flex; flex-direction:column; gap:12px;">
                        <div class="baby-name-card warning-card" style="padding:15px; background:linear-gradient(135deg, rgba(229,57,53,0.1), rgba(229,57,53,0.05)); border:1px solid rgba(229,57,53,0.3); border-radius:12px; border-left:4px solid #e53935;">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px;">
                                <div>
                                    <strong style="color:#e53935; font-size:16px;">Ehad / Samed / Rahman / Halık / Rezzak / Kuddüs</strong>
                                    <p style="color:var(--text-main); font-size:13px; margin:8px 0 0 0; line-height:1.5;">Sadece Allah'a ait mutlak sıfatlar olduğu için, tek başına insan ismi olarak konulması haram veya mekruhtur. Başına 'Abd' gelmelidir.</p>
                                </div>
                                <span class="warning-badge" style="background:#e53935; color:white; padding:4px 10px; border-radius:20px; font-size:11px; font-weight:600; white-space:nowrap;">UYARI</span>
                            </div>
                        </div>
                        <div class="baby-name-card warning-card" style="padding:15px; background:linear-gradient(135deg, rgba(229,57,53,0.1), rgba(229,57,53,0.05)); border:1px solid rgba(229,57,53,0.3); border-radius:12px; border-left:4px solid #e53935;">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px;">
                                <div>
                                    <strong style="color:#e53935; font-size:16px;">Sanalem</strong>
                                    <p style="color:var(--text-main); font-size:13px; margin:8px 0 0 0; line-height:1.5;">'Alemde yalnız, tek' anlamına gelen, iddialı ve dini hassasiyetlere uymayan bir isimdir.</p>
                                </div>
                                <span class="warning-badge" style="background:#e53935; color:white; padding:4px 10px; border-radius:20px; font-size:11px; font-weight:600; white-space:nowrap;">UYARI</span>
                            </div>
                        </div>
                        <div class="baby-name-card warning-card" style="padding:15px; background:linear-gradient(135deg, rgba(229,57,53,0.1), rgba(229,57,53,0.05)); border:1px solid rgba(229,57,53,0.3); border-radius:12px; border-left:4px solid #e53935;">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px;">
                                <div>
                                    <strong style="color:#e53935; font-size:16px;">Kezban</strong>
                                    <p style="color:var(--text-main); font-size:13px; margin:8px 0 0 0; line-height:1.5;">Farsça kökeninde ev hanımı anlamı taşısa da Arapça kökeninde 'yalancı' anlamına geldiği için dini açıdan uzak durulması önerilir.</p>
                                </div>
                                <span class="warning-badge" style="background:#e53935; color:white; padding:4px 10px; border-radius:20px; font-size:11px; font-weight:600; white-space:nowrap;">UYARI</span>
                            </div>
                        </div>
                        <div class="baby-name-card warning-card" style="padding:15px; background:linear-gradient(135deg, rgba(229,57,53,0.1), rgba(229,57,53,0.05)); border:1px solid rgba(229,57,53,0.3); border-radius:12px; border-left:4px solid #e53935;">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px;">
                                <div>
                                    <strong style="color:#e53935; font-size:16px;">Aleyna</strong>
                                    <p style="color:var(--text-main); font-size:13px; margin:8px 0 0 0; line-height:1.5;">Kur'an-ı Kerim'de sıkça geçer fakat kelime anlamı sadece 'Üzerimize/Bizim üzerimize' demektir. Tek başına bir isim anlamı ifade etmez.</p>
                                </div>
                                <span class="warning-badge" style="background:#e53935; color:white; padding:4px 10px; border-radius:20px; font-size:11px; font-weight:600; white-space:nowrap;">UYARI</span>
                            </div>
                        </div>
                        <div class="baby-name-card warning-card" style="padding:15px; background:linear-gradient(135deg, rgba(229,57,53,0.1), rgba(229,57,53,0.05)); border:1px solid rgba(229,57,53,0.3); border-radius:12px; border-left:4px solid #e53935;">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px;">
                                <div>
                                    <strong style="color:#e53935; font-size:16px;">Sanem</strong>
                                    <p style="color:var(--text-main); font-size:13px; margin:8px 0 0 0; line-height:1.5;">Doğrudan 'Put' anlamına geldiği için İslam inancına göre çocuğa verilmesi kesinlikle caiz değildir.</p>
                                </div>
                                <span class="warning-badge" style="background:#e53935; color:white; padding:4px 10px; border-radius:20px; font-size:11px; font-weight:600; white-space:nowrap;">UYARI</span>
                            </div>
                        </div>
                        <div class="baby-name-card warning-card" style="padding:15px; background:linear-gradient(135deg, rgba(229,57,53,0.1), rgba(229,57,53,0.05)); border:1px solid rgba(229,57,53,0.3); border-radius:12px; border-left:4px solid #e53935;">
                            <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px;">
                                <div>
                                    <strong style="color:#e53935; font-size:16px;">İrem</strong>
                                    <p style="color:var(--text-main); font-size:13px; margin:8px 0 0 0; line-height:1.5;">Allah'ın gazabına uğrayan, sahte ve yapay cennet bahçesini temsil ettiği için konulması hoş karşılanmaz.</p>
                                </div>
                                <span class="warning-badge" style="background:#e53935; color:white; padding:4px 10px; border-radius:20px; font-size:11px; font-weight:600; white-space:nowrap;">UYARI</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Abd ile Kullanılabilecek İsimler -->
                <div style="margin-bottom:25px;">
                    <button id="abd-names-toggle" onclick="app.toggleAbdNames()" style="width:100%; padding:15px; background:linear-gradient(135deg, rgba(212,175,55,0.2), rgba(212,175,55,0.1)); border:2px solid var(--gold-primary); border-radius:12px; color:var(--gold-primary); font-size:15px; font-weight:600; cursor:pointer; transition:all 0.3s ease; display:flex; align-items:center; justify-content:center; gap:10px;">
                        <i class="fa-solid fa-chevron-down" id="abd-chevron" style="transition:transform 0.3s ease;"></i>
                        Abd ile Kullanılabilecek İsimleri Görmek İçin Tıklayınız
                    </button>
                    <div id="abd-names-content" style="display:none; margin-top:15px; padding:15px; background:linear-gradient(135deg, rgba(212,175,55,0.05), rgba(212,175,55,0.02)); border:1px solid rgba(212,175,55,0.2); border-radius:12px; max-height:50vh; overflow-y:auto;">
                        <div style="display:flex; flex-direction:column; gap:10px;">
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdurrahman</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Rahmeti bol olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdürrezzak</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Rızık veren Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdüssamed</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Hiçbir şeye muhtaç olmayan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülkadir</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Sonsuz kudret sahibi olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülkerim</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Çok ikram eden, cömert olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülaziz</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Çok yüce, izzetli olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülhamid</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Övgüye layık olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdullah</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Allah'ın kulu (En faziletli isimlerdendir).</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülgafur</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Günahları çok bağışlayan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülhakim</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Her işi hikmetli olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülhalim</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Çok yumuşak huylu, cezalandırmada acele etmeyen Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülvahid</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Zatı ve sıfatlarında tek olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülmelik</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Mülkün tek sahibi olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülkuddüs</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Hatadan ve noksanlıktan uzak olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdüsselam</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Kullarına selameti ve barışı ulaştıran Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülmümin</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Gönüllere iman ve güven veren Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülmuheymin</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Her şeyi gözetip koruyan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülcebbar</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Dilediğini zorla yaptırmaya muktedir olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülmütekkebir</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Büyüklük ve yücelik sahibi olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülgaffar</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Mağfireti, bağışlaması çok bol olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülkahhar</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Her şeye galip gelen, ezen Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülvehhab</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Karşılıksız nimet ve hibe veren Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülali</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Çok yüce, yüksek olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdüllatif</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Kullarına lütfeden, görünmeyen incelikleri bilen Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülhabir</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Her şeyden haberdar olan Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülbasit</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Rızkı ve ömrü genişleten, ferahlık veren Allah'ın kulu.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Abdülhafız</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Her şeyi koruyan, muhafaza eden Allah'ın kulu.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Popüler İslami İsimler -->
                <div>
                    <h3 style="color:var(--gold-primary); margin-bottom:15px; font-size:18px; border-bottom:2px solid var(--gold-primary); padding-bottom:8px;">
                        <i class="fa-solid fa-star"></i> Popüler İslami İsimler
                    </h3>
                    <!-- Tab Navigation -->
                    <div style="display:flex; gap:10px; margin-bottom:15px; border-bottom:2px solid rgba(212,175,55,0.3);">
                        <button id="tab-erkek" onclick="app.switchBabyNameTab('erkek')" style="flex:1; padding:12px; background:var(--gold-primary); color:#1a1a1a; border:none; border-radius:8px 8px 0 0; font-weight:600; cursor:pointer; transition:all 0.3s ease;">
                            Erkek İsimleri
                        </button>
                        <button id="tab-kiz" onclick="app.switchBabyNameTab('kiz')" style="flex:1; padding:12px; background:transparent; color:var(--text-muted); border:none; border-radius:8px 8px 0 0; font-weight:600; cursor:pointer; transition:all 0.3s ease;">
                            Kız İsimleri
                        </button>
                    </div>
                    <!-- Tab Content -->
                    <div id="baby-names-content" style="max-height:50vh; overflow-y:auto;">
                        <!-- Erkek İsimleri -->
                        <div id="content-erkek" style="display:flex; flex-direction:column; gap:10px;">
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Muhammed</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Çok övülmüş, güzel huylara sahip olan.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Mustafa</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Seçilmiş, seçkin kişi.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Ahmed</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">En çok övülen, takdir edilen.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Yusuf</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Güzelliğiyle bilinen, inleyen veya Hz. Yakub'un oğlu olan peygamber.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Yunus</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Güvercin, deryada Hz. Allah'ı zikreden peygamber.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Ömer</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Yaşayış, canlılık; adaletli olmasıyla bilinen ikinci halife.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Ali</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Yüce, ulu, yüksek mertebeli; dördüncü halife.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Ebubekir</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Devenin ilk yavrusunun babası; sadakatiyle bilinen ilk halife.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Osman</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Güvercin yavrusu, temizlik ve hayâ timsali üçüncü halife.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Hamza</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Aslan, güçlü, heybetli adam; Peygamberimizin şehit amcası.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Enes</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">İnsan, dostluk, cana yakınlık; Peygamberimize uzun yıllar hizmet eden sahabe.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Mus'ab</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Zorluklara göğüs geren, güçlü; İslam'ın ilk öğretmeni olan sahabe.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Taha</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Kur'an-ı Kerim'de bir sure adı, Peygamberimizin isimlerinden biri.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Yasin</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Kur'an-ı Kerim'in kalbi olan sure, 'Ey İnsan' anlamına da gelen hitap.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Furkan</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Doğru ile yanlışı, hak ile batılı ayıran; Kur'an'ın bir diğer adı.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Kerem</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Cömertlik, asalet, büyüklük, lütuf.</p>
                            </div>
                        </div>
                        <!-- Kız İsimleri -->
                        <div id="content-kiz" style="display:none; flex-direction:column; gap:10px;">
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Hatice</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Erken doğan kız çocuğu; Peygamberimizin ilk ve sadık eşi.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Ayşe</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Rahat ve bolluk içinde yaşayan; Peygamberimizin ilmiyle bilinen eşi.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Fatma</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Çocuğunu sütten kesen kadın; Peygamberimizin en sevgili kızı.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Zeyneb</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Babasının süsü, değerli taşlar.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Meryem</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">İbadete düşkün kadın; Hz. İsa'nın iffet timsali annesi.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Amine</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Güvenilir, korkusuz, kalbi emin olan; Peygamberimizin annesi.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Asiye</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Sütun, direk; Firavun'un sarayında imanı seçen asil kadın.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Sara</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Prenses, saf, temiz; Hz. İbrahim'in eşi.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Havva</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Yaşayan, canlı; ilk kadın, insanlığın annesi.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Zümra</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Güzel, ahlaklı, cesur ve zeki kadın.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Zehra</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Çok parlak, beyaz yüzlü, nur yüzlü kadın.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Beyza</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Çok beyaz, lekesiz, günahsız, temiz.</p>
                            </div>
                            <div class="baby-name-item" style="padding:12px; background:rgba(255,255,255,0.03); border-radius:8px; border-left:3px solid var(--gold-primary);">
                                <strong style="color:var(--gold-primary); font-size:15px;">Elif</strong>
                                <p style="color:var(--text-main); font-size:13px; margin:5px 0 0 0;">Dost, tanıdık; dürüstlük ve doğruluğu simgeleyen ilk harf.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        this.showContentModal("Bebek İsimleri ve Anlamları", html);
    },

    toggleAbdNames() {
        const content = document.getElementById('abd-names-content');
        const chevron = document.getElementById('abd-chevron');
        if (content && chevron) {
            if (content.style.display === 'none') {
                content.style.display = 'block';
                chevron.style.transform = 'rotate(180deg)';
            } else {
                content.style.display = 'none';
                chevron.style.transform = 'rotate(0deg)';
            }
        }
    },

    switchBabyNameTab(tab) {
        const tabErkek = document.getElementById('tab-erkek');
        const tabKiz = document.getElementById('tab-kiz');
        const contentErkek = document.getElementById('content-erkek');
        const contentKiz = document.getElementById('content-kiz');
        
        if (tab === 'erkek') {
            tabErkek.style.background = 'var(--gold-primary)';
            tabErkek.style.color = '#1a1a1a';
            tabKiz.style.background = 'transparent';
            tabKiz.style.color = 'var(--text-muted)';
            contentErkek.style.display = 'flex';
            contentKiz.style.display = 'none';
        } else {
            tabKiz.style.background = 'var(--gold-primary)';
            tabKiz.style.color = '#1a1a1a';
            tabErkek.style.background = 'transparent';
            tabErkek.style.color = 'var(--text-muted)';
            contentKiz.style.display = 'flex';
            contentErkek.style.display = 'none';
        }
    },

    openHadithLibrary() {
        const hadiths = data.dailyHadiths || [];
        const html = `
            <div style="padding:10px;">
                <input type="text" id="hadith-search" placeholder="Hadis ara..." style="width:100%; padding:15px; border-radius:12px; border:1px solid var(--border-color); margin-bottom:20px; outline:none; font-family:inherit; background:var(--glass-bg); color:var(--text-main);" onkeyup="
                    const q = this.value.toLocaleLowerCase('tr');
                    document.querySelectorAll('.hadith-card').forEach(el => {
                        const text = el.innerText.toLocaleLowerCase('tr');
                        el.style.display = text.includes(q) ? 'block' : 'none';
                    });
                ">
                <div style="display:flex; flex-direction:column; gap:15px; max-height:60vh; overflow-y:auto; padding-right:5px;">
                    ${hadiths.map(h => `
                        <div class="hadith-card" style="padding:20px; background:linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01)); border:1px solid var(--glass-border); border-radius:12px; border-left:4px solid var(--gold-primary);">
                            <p style="color:var(--text-main); font-size:15px; line-height:1.6; font-style:italic;">"${h.text}"</p>
                            <small style="color:var(--gold-primary); display:block; margin-top:10px;">- ${h.source}</small>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        this.showContentModal("Hadis Kütüphanesi", html);
    },

    openDuaLibrary() {
        const duas = data.dailyDuas || [];
        const html = `
            <div style="padding:10px;">
                <input type="text" id="dua-search" placeholder="Dua ara..." style="width:100%; padding:15px; border-radius:12px; border:1px solid var(--border-color); margin-bottom:20px; outline:none; font-family:inherit; background:var(--glass-bg); color:var(--text-main);" onkeyup="
                    const q = this.value.toLocaleLowerCase('tr');
                    document.querySelectorAll('.dua-card').forEach(el => {
                        const text = el.innerText.toLocaleLowerCase('tr');
                        el.style.display = text.includes(q) ? 'block' : 'none';
                    });
                ">
                <div style="display:flex; flex-direction:column; gap:15px; max-height:60vh; overflow-y:auto; padding-right:5px;">
                    ${duas.map(d => `
                        <div class="dua-card" style="padding:20px; background:linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01)); border:1px solid var(--glass-border); border-radius:12px; border-left:4px solid #4CAF50;">
                            <p style="color:var(--text-main); font-size:15px; line-height:1.6;">"${d.text}"</p>
                            <small style="color:#4CAF50; display:block; margin-top:10px;">- ${d.source}</small>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        this.showContentModal("Dua Kütüphanesi", html);
    },

    // ============ ARKA PLAN EDITÖR ============
    openBgEditor() {
        const modal = document.getElementById('bg-editor-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
        bgEditorApp.init();
    },

    closeBgEditor() {
        const modal = document.getElementById('bg-editor-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    openZikirNotebook() {
        const modal = document.getElementById('zikir-notebook-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
        zikirNotebookApp.loadNotes();
    },

    closeZikirNotebook() {
        const modal = document.getElementById('zikir-notebook-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    // ============ ÖNEMLİ DİNİ GÜNLER ============
    _currentImportantDaysYear: 2026,

    openImportantDays() {
        const modal = document.getElementById('important-days-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
        this.renderImportantDays();
    },

    closeImportantDays() {
        const modal = document.getElementById('important-days-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    renderImportantDays() {
        const container = document.getElementById('important-days-content');
        if (!container) return;

        const year = this._currentImportantDaysYear;
        const importantDays = this.getImportantDaysForYear(year);

        let html = `
            <div style="text-align:center; margin-bottom:30px;">
                <div style="display:flex; justify-content:center; align-items:center; gap:20px; margin-bottom:15px;">
                    <button onclick="app.changeImportantDaysYear(-1)" class="btn-icon" ${year <= 2026 ? 'disabled style="opacity:0.3"' : ''}><i class="fa-solid fa-chevron-left"></i></button>
                    <h3 style="color:var(--gold-primary); margin:0;">${year} Önemli Dini Günler</h3>
                    <button onclick="app.changeImportantDaysYear(1)" class="btn-icon"><i class="fa-solid fa-chevron-right"></i></button>
                </div>
                <p style="font-size:13px; color:var(--text-muted);">İslami takvime göre önemli günler ve kandiller</p>
            </div>
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap:20px;">
        `;

        importantDays.forEach(day => {
            const dateObj = new Date(day.date);
            const formattedDate = dateObj.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
            
            html += `
                <div class="content-card" style="padding:20px; border-left:4px solid var(--gold-primary);">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <h4 style="color:var(--gold-primary); margin:0;">${day.name}</h4>
                        <span style="background:rgba(212,175,55,0.2); color:var(--gold-primary); padding:5px 12px; border-radius:20px; font-size:12px; font-weight:600;">${formattedDate}</span>
                    </div>
                    <p style="font-size:14px; color:var(--text-main); margin:0;">${day.description}</p>
                </div>
            `;
        });

        html += `</div>`;
        container.innerHTML = html;
    },

    changeImportantDaysYear(delta) {
        const newYear = this._currentImportantDaysYear + delta;
        // 2032'den fazla yıl seçimini engelle
        if (newYear > 2032) {
            return; // 2032'den fazla geçiş yapma
        }
        // 2026'dan önce geçiş engelle
        if (newYear < 2026) {
            return;
        }
        this._currentImportantDaysYear = newYear;
        this.renderImportantDays();
    },

    getImportantDaysForYear(year) {
        // 2026-2032 için doğru dini günler
        const importantDaysData = {
            "2026": [
                { name: 'Regaip Kandili', date: '2026-01-26', description: 'Üç ayların başlangıcı' },
                { name: 'Mirac Kandili', date: '2026-02-13', description: 'Peygamberimizin miracı' },
                { name: 'Berat Kandili', date: '2026-03-02', description: 'Günahların affedildiği gece' },
                { name: 'Ramazan Başlangıcı', date: '2026-03-20', description: 'Oruç tutulacak zaman' },
                { name: 'Kadir Gecesi', date: '2026-04-14', description: 'Kur\'an-ı Kerim\'in indirildiği gece' },
                { name: 'Ramazan Bayramı Arefe', date: '2026-04-17', description: 'Bayramdan bir gün önce' },
                { name: 'Ramazan Bayramı 1. Gün', date: '2026-04-18', description: 'Ramazan ayının sonunda kutlanan bayram' },
                { name: 'Ramazan Bayramı 2. Gün', date: '2026-04-19', description: 'Ramazan Bayramı 2. Gün' },
                { name: 'Ramazan Bayramı 3. Gün', date: '2026-04-20', description: 'Ramazan Bayramı 3. Gün' },
                { name: 'Kurban Bayramı Arefe', date: '2026-05-26', description: 'Kurban bayramından bir gün önce' },
                { name: 'Kurban Bayramı 1. Gün', date: '2026-05-27', description: 'Hac mevsiminde kutlanan bayram' },
                { name: 'Kurban Bayramı 2. Gün', date: '2026-05-28', description: 'Kurban Bayramı 2. Gün' },
                { name: 'Kurban Bayramı 3. Gün', date: '2026-05-29', description: 'Kurban Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 4. Gün', date: '2026-05-30', description: 'Kurban Bayramı 4. Gün' },
                { name: 'Hicri Yılbaşı (1 Muharrem 1448)', date: '2026-06-16', description: 'Hicri takvim yeni yıl' },
                { name: 'Aşure Günü', date: '2026-06-25', description: 'Peygamberler günü' },
                { name: 'Mevlid Kandili', date: '2026-08-23', description: 'Peygamberimizin doğumu' }
            ],
            "2027": [
                { name: 'Berat Kandili', date: '2027-01-23', description: 'Günahların affedildiği gece' },
                { name: 'Ramazan Başlangıcı', date: '2027-02-08', description: 'Oruç tutulacak zaman' },
                { name: 'Kadir Gecesi', date: '2027-03-05', description: 'Kur\'an-ı Kerim\'in indirildiği gece' },
                { name: 'Ramazan Bayramı 1. Gün', date: '2027-03-09', description: 'Ramazan ayının sonunda kutlanan bayram' },
                { name: 'Ramazan Bayramı 2. Gün', date: '2027-03-10', description: 'Ramazan Bayramı 2. Gün' },
                { name: 'Ramazan Bayramı 3. Gün', date: '2027-03-11', description: 'Ramazan Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 1. Gün', date: '2027-05-16', description: 'Hac mevsiminde kutlanan bayram' },
                { name: 'Kurban Bayramı 2. Gün', date: '2027-05-17', description: 'Kurban Bayramı 2. Gün' },
                { name: 'Kurban Bayramı 3. Gün', date: '2027-05-18', description: 'Kurban Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 4. Gün', date: '2027-05-19', description: 'Kurban Bayramı 4. Gün' },
                { name: 'Hicri Yılbaşı (1449)', date: '2027-06-06', description: 'Hicri takvim yeni yıl' },
                { name: 'Aşure Günü', date: '2027-06-15', description: 'Peygamberler günü' },
                { name: 'Mevlid Kandili', date: '2027-08-15', description: 'Peygamberimizin doğumu' },
                { name: 'Regaib Kandili', date: '2027-11-04', description: 'Üç ayların başlangıcı' },
                { name: 'Miraç Kandili', date: '2027-12-25', description: 'Peygamberimizin miracı' }
            ],
            "2028": [
                { name: 'Berat Kandili', date: '2028-01-12', description: 'Günahların affedildiği gece' },
                { name: 'Ramazan Başlangıcı', date: '2028-01-28', description: 'Oruç tutulacak zaman' },
                { name: 'Kadir Gecesi', date: '2028-02-23', description: 'Kur\'an-ı Kerim\'in indirildiği gece' },
                { name: 'Ramazan Bayramı 1. Gün', date: '2028-02-27', description: 'Ramazan ayının sonunda kutlanan bayram' },
                { name: 'Ramazan Bayramı 2. Gün', date: '2028-02-28', description: 'Ramazan Bayramı 2. Gün' },
                { name: 'Ramazan Bayramı 3. Gün', date: '2028-02-29', description: 'Ramazan Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 1. Gün', date: '2028-05-04', description: 'Hac mevsiminde kutlanan bayram' },
                { name: 'Kurban Bayramı 2. Gün', date: '2028-05-05', description: 'Kurban Bayramı 2. Gün' },
                { name: 'Kurban Bayramı 3. Gün', date: '2028-05-06', description: 'Kurban Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 4. Gün', date: '2028-05-07', description: 'Kurban Bayramı 4. Gün' },
                { name: 'Hicri Yılbaşı (1450)', date: '2028-05-25', description: 'Hicri takvim yeni yıl' },
                { name: 'Aşure Günü', date: '2028-06-03', description: 'Peygamberler günü' },
                { name: 'Mevlid Kandili', date: '2028-08-03', description: 'Peygamberimizin doğumu' },
                { name: 'Regaib Kandili', date: '2028-10-23', description: 'Üç ayların başlangıcı' },
                { name: 'Miraç Kandili', date: '2028-12-13', description: 'Peygamberimizin miracı' },
                { name: 'Berat Kandili', date: '2028-12-31', description: 'Günahların affedildiği gece' }
            ],
            "2029": [
                { name: 'Ramazan Başlangıcı', date: '2029-01-16', description: 'Oruç tutulacak zaman' },
                { name: 'Kadir Gecesi', date: '2029-02-11', description: 'Kur\'an-ı Kerim\'in indirildiği gece' },
                { name: 'Ramazan Bayramı 1. Gün', date: '2029-02-15', description: 'Ramazan ayının sonunda kutlanan bayram' },
                { name: 'Ramazan Bayramı 2. Gün', date: '2029-02-16', description: 'Ramazan Bayramı 2. Gün' },
                { name: 'Ramazan Bayramı 3. Gün', date: '2029-02-17', description: 'Ramazan Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 1. Gün', date: '2029-04-23', description: 'Hac mevsiminde kutlanan bayram' },
                { name: 'Kurban Bayramı 2. Gün', date: '2029-04-24', description: 'Kurban Bayramı 2. Gün' },
                { name: 'Kurban Bayramı 3. Gün', date: '2029-04-25', description: 'Kurban Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 4. Gün', date: '2029-04-26', description: 'Kurban Bayramı 4. Gün' },
                { name: 'Hicri Yılbaşı (1451)', date: '2029-05-14', description: 'Hicri takvim yeni yıl' },
                { name: 'Aşure Günü', date: '2029-05-23', description: 'Peygamberler günü' },
                { name: 'Mevlid Kandili', date: '2029-07-23', description: 'Peygamberimizin doğumu' },
                { name: 'Regaib Kandili', date: '2029-10-12', description: 'Üç ayların başlangıcı' },
                { name: 'Miraç Kandili', date: '2029-12-02', description: 'Peygamberimizin miracı' },
                { name: 'Berat Kandili', date: '2029-12-20', description: 'Günahların affedildiği gece' }
            ],
            "2030": [
                { name: 'Ramazan Başlangıcı (1. Dönem)', date: '2030-01-05', description: 'Oruç tutulacak zaman' },
                { name: 'Kadir Gecesi', date: '2030-01-31', description: 'Kur\'an-ı Kerim\'in indirildiği gece' },
                { name: 'Ramazan Bayramı 1. Gün', date: '2030-02-04', description: 'Ramazan ayının sonunda kutlanan bayram' },
                { name: 'Ramazan Bayramı 2. Gün', date: '2030-02-05', description: 'Ramazan Bayramı 2. Gün' },
                { name: 'Ramazan Bayramı 3. Gün', date: '2030-02-06', description: 'Ramazan Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 1. Gün', date: '2030-04-12', description: 'Hac mevsiminde kutlanan bayram' },
                { name: 'Kurban Bayramı 2. Gün', date: '2030-04-13', description: 'Kurban Bayramı 2. Gün' },
                { name: 'Kurban Bayramı 3. Gün', date: '2030-04-14', description: 'Kurban Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 4. Gün', date: '2030-04-15', description: 'Kurban Bayramı 4. Gün' },
                { name: 'Hicri Yılbaşı (1452)', date: '2030-05-03', description: 'Hicri takvim yeni yıl' },
                { name: 'Aşure Günü', date: '2030-05-12', description: 'Peygamberler günü' },
                { name: 'Mevlid Kandili', date: '2030-07-12', description: 'Peygamberimizin doğumu' },
                { name: 'Regaib Kandili', date: '2030-10-02', description: 'Üç ayların başlangıcı' },
                { name: 'Miraç Kandili', date: '2030-11-21', description: 'Peygamberimizin miracı' },
                { name: 'Berat Kandili', date: '2030-12-09', description: 'Günahların affedildiği gece' },
                { name: 'Ramazan Başlangıcı (2. Dönem)', date: '2030-12-26', description: 'Oruç tutulacak zaman' }
            ],
            "2031": [
                { name: 'Kadir Gecesi', date: '2031-01-21', description: 'Kur\'an-ı Kerim\'in indirildiği gece' },
                { name: 'Ramazan Bayramı 1. Gün', date: '2031-01-25', description: 'Ramazan ayının sonunda kutlanan bayram' },
                { name: 'Ramazan Bayramı 2. Gün', date: '2031-01-26', description: 'Ramazan Bayramı 2. Gün' },
                { name: 'Ramazan Bayramı 3. Gün', date: '2031-01-27', description: 'Ramazan Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 1. Gün', date: '2031-04-02', description: 'Hac mevsiminde kutlanan bayram' },
                { name: 'Kurban Bayramı 2. Gün', date: '2031-04-03', description: 'Kurban Bayramı 2. Gün' },
                { name: 'Kurban Bayramı 3. Gün', date: '2031-04-04', description: 'Kurban Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 4. Gün', date: '2031-04-05', description: 'Kurban Bayramı 4. Gün' },
                { name: 'Hicri Yılbaşı (1453)', date: '2031-04-23', description: 'Hicri takvim yeni yıl' },
                { name: 'Aşure Günü', date: '2031-05-02', description: 'Peygamberler günü' },
                { name: 'Mevlid Kandili', date: '2031-07-01', description: 'Peygamberimizin doğumu' },
                { name: 'Regaib Kandili', date: '2031-09-19', description: 'Üç ayların başlangıcı' },
                { name: 'Miraç Kandili', date: '2031-11-10', description: 'Peygamberimizin miracı' },
                { name: 'Berat Kandili', date: '2031-11-28', description: 'Günahların affedildiği gece' },
                { name: 'Ramazan Başlangıcı', date: '2031-11-15', description: 'Oruç tutulacak zaman' }
            ],
            "2032": [
                { name: 'Kadir Gecesi', date: '2032-01-10', description: 'Kur\'an-ı Kerim\'in indirildiği gece' },
                { name: 'Ramazan Bayramı 1. Gün', date: '2032-01-14', description: 'Ramazan ayının sonunda kutlanan bayram' },
                { name: 'Ramazan Bayramı 2. Gün', date: '2032-01-15', description: 'Ramazan Bayramı 2. Gün' },
                { name: 'Ramazan Bayramı 3. Gün', date: '2032-01-16', description: 'Ramazan Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 1. Gün', date: '2032-03-21', description: 'Hac mevsiminde kutlanan bayram' },
                { name: 'Kurban Bayramı 2. Gün', date: '2032-03-22', description: 'Kurban Bayramı 2. Gün' },
                { name: 'Kurban Bayramı 3. Gün', date: '2032-03-23', description: 'Kurban Bayramı 3. Gün' },
                { name: 'Kurban Bayramı 4. Gün', date: '2032-03-24', description: 'Kurban Bayramı 4. Gün' },
                { name: 'Hicri Yılbaşı (1454)', date: '2032-04-11', description: 'Hicri takvim yeni yıl' },
                { name: 'Aşure Günü', date: '2032-04-20', description: 'Peygamberler günü' },
                { name: 'Mevlid Kandili', date: '2032-06-19', description: 'Peygamberimizin doğumu' },
                { name: 'Regaib Kandili', date: '2032-09-08', description: 'Üç ayların başlangıcı' },
                { name: 'Miraç Kandili', date: '2032-10-29', description: 'Peygamberimizin miracı' },
                { name: 'Berat Kandili', date: '2032-11-16', description: 'Günahların affedildiği gece' },
                { name: 'Ramazan Başlangıcı', date: '2032-12-04', description: 'Oruç tutulacak zaman' }
            ]
        };

        return importantDaysData[year] || [];
    },

    // ============ İSLAMİ TAKVİM ============
    _calendarYear: null,
    _calendarMonth: null,
    _currentCalendarDateKey: null,

    openCalendar() {
        const modal = document.getElementById('calendar-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
        // Takvimi bugünün tarihi ile başlat
        const now = new Date();
        this._calendarYear = now.getFullYear();
        this._calendarMonth = now.getMonth();
        this.renderCalendar();
    },

    closeCalendar() {
        const modal = document.getElementById('calendar-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    },

    renderCalendar() {
        const container = document.getElementById('calendar-content');
        if (!container) return;

        const now = new Date();
        const currentYear = this._calendarYear || now.getFullYear();
        const currentMonth = this._calendarMonth !== null ? this._calendarMonth : now.getMonth();
        const today = now.getDate();
        const todayYear = now.getFullYear();
        const todayMonth = now.getMonth();

        const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
        const dayNames = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

        // Ayın ilk günü ve toplam gün sayısı
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

        // Önceki/ay sonraki butonları için (2032'den fazla geçiş engelle)
        const canGoNext = currentYear < 2032 || (currentYear === 2032 && currentMonth < 11);
        const canGoPrev = currentYear > 2026 || (currentYear === 2026 && currentMonth > 4);

        let html = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
                <button onclick="app.changeCalendarMonth(-1)" class="btn-icon" ${!canGoPrev ? 'disabled style="opacity:0.3; cursor:not-allowed;"' : ''}><i class="fa-solid fa-chevron-left"></i></button>
                <h3 style="color:var(--gold-primary); margin:0;">${monthNames[currentMonth]} ${currentYear}</h3>
                <button onclick="app.changeCalendarMonth(1)" class="btn-icon" ${!canGoNext ? 'disabled style="opacity:0.3; cursor:not-allowed;"' : ''}><i class="fa-solid fa-chevron-right"></i></button>
            </div>

            <div style="display:grid; grid-template-columns: repeat(7, 1fr); gap:5px; margin-bottom:10px;">
                ${dayNames.map(day => `<div style="text-align:center; font-weight:600; color:var(--gold-primary); padding:10px;">${day}</div>`).join('')}
            </div>

            <div style="display:grid; grid-template-columns: repeat(7, 1fr); gap:5px;">
        `;

        // Boş günler
        for (let i = 0; i < firstDay; i++) {
            html += `<div></div>`;
        }

        // Günler
        for (let day = 1; day <= daysInMonth; day++) {
            const dateKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = day === today && currentMonth === todayMonth && currentYear === todayYear;
            const savedNote = localStorage.getItem(`calendar_note_${dateKey}`);
            const isImportant = localStorage.getItem(`calendar_important_${dateKey}`);

            html += `
                <div onclick="app.openDayNote('${dateKey}')"
                     style="padding:15px; text-align:center; border-radius:8px; cursor:pointer;
                            background:${isToday ? '#e53935' : 'rgba(255,255,255,0.05)'};
                            color:${isToday ? '#ffffff' : 'var(--text-main)'};
                            border:${isImportant ? '2px solid var(--gold-primary)' : '1px solid rgba(255,255,255,0.1)'};
                            position:relative;
                            ${isToday ? 'box-shadow: 0 0 10px rgba(229,57,53,0.5);' : ''}">
                    <div style="font-weight:600;">${day}</div>
                    ${savedNote ? `<div style="font-size:10px; margin-top:5px; opacity:0.7;">📝</div>` : ''}
                    ${isImportant ? `<div style="position:absolute; top:5px; right:5px; font-size:10px;">⭐</div>` : ''}
                </div>
            `;
        }

        html += `</div>
            <div style="margin-top:20px; padding:15px; background:rgba(212,175,55,0.1); border-radius:12px;">
                <h4 style="color:var(--gold-primary); margin:0 0 10px 0;">Nasıl Kullanılır?</h4>
                <ul style="font-size:13px; color:var(--text-main); margin:0; padding-left:20px;">
                    <li>Güne tıklayarak not ekleyebilirsiniz</li>
                    <li>Önemli gün olarak işaretleyebilirsiniz</li>
                    <li>Hatırlatıcı ayarlayabilirsiniz</li>
                    <li>Sol/sağ oklarla aylar arası geçiş yapabilirsiniz</li>
                </ul>
            </div>
        `;

        container.innerHTML = html;
    },

    changeCalendarMonth(delta) {
        if (!this._calendarYear || this._calendarMonth === null) {
            const now = new Date();
            this._calendarYear = now.getFullYear();
            this._calendarMonth = now.getMonth();
        }

        this._calendarMonth += delta;

        // Yıl değişimi kontrolü
        if (this._calendarMonth > 11) {
            this._calendarMonth = 0;
            this._calendarYear++;
        } else if (this._calendarMonth < 0) {
            this._calendarMonth = 11;
            this._calendarYear--;
        }

        // 2032'den fazla geçiş engelle
        if (this._calendarYear > 2032) {
            this._calendarYear = 2032;
            this._calendarMonth = 11;
        }

        // 2026'dan önce geçiş engelle (Mayıs 2026'dan)
        if (this._calendarYear < 2026) {
            this._calendarYear = 2026;
            this._calendarMonth = 4;
        } else if (this._calendarYear === 2026 && this._calendarMonth < 4) {
            this._calendarMonth = 4;
        }

        this.renderCalendar();
    },

    openDayNote(dateKey) {
        this._currentCalendarDateKey = dateKey;
        const modal = document.getElementById('calendar-note-modal');
        const dateDisplay = document.getElementById('calendar-note-date');
        const noteText = document.getElementById('calendar-note-text');
        
        if (modal) {
            modal.classList.remove('hidden');
        }
        
        if (dateDisplay) {
            const [year, month, day] = dateKey.split('-');
            const dateObj = new Date(year, month - 1, day);
            const formattedDate = dateObj.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
            dateDisplay.textContent = formattedDate;
        }
        
        if (noteText) {
            noteText.value = localStorage.getItem(`calendar_note_${dateKey}`) || '';
        }
    },

    closeCalendarNote() {
        const modal = document.getElementById('calendar-note-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        this._currentCalendarDateKey = null;
    },

    saveCalendarNote() {
        if (!this._currentCalendarDateKey) return;
        
        const noteText = document.getElementById('calendar-note-text');
        if (noteText) {
            localStorage.setItem(`calendar_note_${this._currentCalendarDateKey}`, noteText.value);
            this.renderCalendar();
            this.closeCalendarNote();
        }
    },

    deleteCalendarNote() {
        if (!this._currentCalendarDateKey) return;
        
        if (confirm('Bu notu silmek istediğinizden emin misiniz?')) {
            localStorage.removeItem(`calendar_note_${this._currentCalendarDateKey}`);
            this.renderCalendar();
            this.closeCalendarNote();
        }
    },

    // ===== KISSLAR SİSTEMİ =====
    kissalarVerisi: [
        {
            id: 1,
            baslik: "Habil ile Kabil'in Kıssası",
            kategori: "Kıskançlık ve İhlas",
            kissa: "Adem aleyhisselamın iki oğlu Habil ve Kabil Allah'a birer kurban sundular. Habil en güzel koyununu ihlasla sunarken, Kabil tar ürünlerinin en kötülerini gönülsüzce verdi. Allah Habil'inkini kabul etti. Kabil kıskançlık krizine girerek tarihteki ilk cinayeti işledi ve kardeşi Habil'i öldürdü. Sonra pişmanlıkla bir kargadan cesedi gömmeyi öğrendi.",
            ogut: "Kıskançlık kalbi kör eder; amellerin kabulü ise sadece ihlas ve takva ile mümkündür."
        },
        {
            id: 2,
            baslik: "Kuşun Rızkı ve Tevekkül",
            kategori: "Tevekkül",
            kissa: "Hz. Süleyman, denizin dibinde ağzında bir yaprakla duran küçük bir karınca gördü. Karıncaya rızkını sordu. Karınca, 'Yüce Allah, her gün bir kuş vasıtasıyla bana bu yaprağı gönderir, ben de rızkımı yerim. Beni bu derinlikte hiç unutmadı' dedi. En zor anda bile rızkı veren Allah'tır.",
            ogut: "Rızık endişesiyle inancını sarsma, tevekkül et."
        },
        {
            id: 3,
            baslik: "Hz. Ömer ve Mum Hikayesi",
            kategori: "Adalet",
            kissa: "Hz. Ömer halifeyken gece odasında devlet işlerini yürütürken devletin mumunu yakardı. Kendisini ziyarete gelen bir dostuyla şahsi muhabbete başlayacağı zaman devletin mumunu söndürdü ve kendi parasıyla aldığı mumu yaktı. Arkadaşı şaşırınca, 'Şimdi şahsi konuşuyoruz, beytülmalin hakkını yiyemem' dedi.",
            ogut: "Kul hakkı ve adalet, en küçük detayda bile gözetilmelidir."
        },
        {
            id: 4,
            baslik: "İmam-ı Azam ve Kumaşçı",
            kategori: "Dürüstlük",
            kissa: "İmam-ı Azam Ebû Hanîfe, dükkanındaki defolu bir kumaşı satması için çırağına tembihledi ve kusurunu alıcıya söylemesini istedi. Çırak kumaşı kusurunu söylemeden sattı. Bunu öğrenen İmam-ı Azam, o satıştan elde edilen tüm kazancı fakirlere dağıttı ve ticarete leke sürülmesine izin vermedi.",
            ogut: "Hileyle kazanılan malın bereketi olmaz, doğruluk asıldır."
        },
        {
            id: 5,
            baslik: "Yarım Hurma ile Korunmak",
            kategori: "Sadaka",
            kissa: "Peygamber Efendimiz (s.a.v.) ashabına hitap ederken, 'Yarım hurma ile de olsa kendinizi cehennem ateşinden koruyun' buyurdu. Bir fakir geldiğinde verecek hiçbir şeyi olmayan bir sahabe, evindeki tek hurmayı ikiye bölüp yarısını ona verdi. İhlasla verilen az mülk, çok günahtan korur.",
            ogut: "İyiliğin küçüğü olmaz, ihlasla yapılan her sadaka değerlidir."
        },
        {
            id: 6,
            baslik: "Derviş ve Akrep",
            kategori: "Merhamet",
            kissa: "Bir derviş, suda boğulmak üzere olan bir akrebi kurtarmak istedi. Akrebi eline aldığında akrep onu soktu. Derviş acıyla bıraktı ama akrep tekrar boğulma tehlikesi yaşadı. Derviş yeniden uzandı, akrep yine soktu. Görenler 'Neden seni sokana yardım ediyorsun?' dedi. Derviş: 'Onun fıtratı sokmak, benim fıtratım merhamet etmek.'",
            ogut: "Kötülük yapanlar seni kendi merhametinden ve iyiliğinden vazgeçirmesin."
        },
        {
            id: 7,
            baslik: "Hz. Ali'nin Öfkesi",
            kategori: "İhlas",
            kissa: "Hz. Ali bir savaşta düşman savaşçısını yere yıktı ve kılıcını çekti. O esnada düşman Hz. Ali'nin yüzüne tükürdü. Hz. Ali kılıcını indirdi ve adamı serbest bıraktı. Düşman şaşırıp nedenini sorunca, 'Az önce seni Allah rızası için öldürecektim, yüzüme tükürünce öfkelendim. Nefsim karışmasın diye vazgeçtim' dedi.",
            ogut: "Ameller sadece ve sadece Allah rızası için, nefsi karıştırmadan yapılmalıdır."
        },
        {
            id: 8,
            baslik: "Kuyudaki Köpek",
            kategori: "Merhamet",
            kissa: "Gençliğinde günahkar olan bir adam çölde giderken çok susadı. Bir kuyuya inip su içti. Çıktığında susuzluktan toprağı yalayan bir köpek gördü. 'Bu hayvan da benim gibi susamış' diyerek tekrar kuyuya indi, ayakkabısına su doldurup ağzıyla tutarak yukarı çıkardı ve köpeğe içirdi. Allah onun bu merhameti sebebiyle günahlarını bağışladı.",
            ogut: "Allah'ın yarattığı mahlukata merhamet, mağfirete vesiledir."
        },
        {
            id: 9,
            baslik: "İbrahim Ethem'in Sarayı",
            kategori: "Zühd",
            kissa: "Belh hükümdarı İbrahim Ethem sarayındayken damda bir adamın sesini duydu. 'Ne arıyorsun?' dedi. Adam 'Devemi arıyorum' cevabını verdi. İbrahim Ethem 'Sarayın damında deve mi aranır?' deyince, adam 'Ey İbrahim! Sen ipek yataklarda, altın sarayda Allah'ı arıyorsun da damda deve aranmasına mı şaşırıyorsun?' dedi. İbrahim Ethem sarayı terk etti.",
            ogut: "Dünya malı ve lüks, kalbi kör edip hakikati görmeyi zorlaştırabilir."
        },
        {
            id: 10,
            baslik: "Lokman Hekim'in Öğüdü",
            kategori: "Edep",
            kissa: "Lokman Hekim'e 'Bu güzel ahlakı ve edebi kimden öğrendin?' diye sordular. O da 'Edebsizlerden öğrendim. Onların hoşuma gitmeyen, insanları rahatsız eden her davranışından uzak durdum, böylece edebimi korudum' buyurdu.",
            ogut: "Başkalarının kusurlarını görerek kendi ahlakını güzelleştirebilirsin."
        },
        {
            id: 11,
            baslik: "Hz. Musa ve Çoban",
            kategori: "Samimiyet",
            kissa: "Hz. Musa çölde bir çobanın 'Allah'ım neredesin, senin saçlarını tarayayım, çarıklarını dikeyim' diye dua ettiğini gördü ve onu azarladı. Allah, Hz. Musa'ya vahyetti: 'Biz kelimelere değil, kalpteki samimiyete bakarız. Kulumu benden uzaklaştırma.'",
            ogut: "İbadet ve duada şekilden ziyade kalpteki halis samimiyet esastır."
        },
        {
            id: 12,
            baslik: "Kör Adam ve Kandil",
            kategori: "Bilgelik",
            kissa: "Gece vakti elinde kandille yürüyen bir kör gördüler. Dediler ki: 'Sen görmüyorsun, bu kandil senin ne işine yarar?' Kör adam gülümsedi: 'Bu kandil benim önümü aydınlatmak için değil; gözü açık olanlar karanlıkta bana çarpıp beni düşürmesinler diye.'",
            ogut: "İlim ve basiret, sadece kendimizi değil çevremizi de korumak içindir."
        },
        {
            id: 13,
            baslik: "Hasan-ı Basri ve Komşusu",
            kategori: "Ahlak",
            kissa: "Hasan-ı Basri hazretlerinin gayrimüslim bir komşusu vardı. Komşunun tuvalet sızıntısı yıllarca Hasan-ı Basri'nin evine sızdı ama o komşusu mahcup olmasın diye hiç söylemedi, her gün temizledi. Ölüm döşeğindeyken komşusu bunu fark etti ve ağlayarak 'Bunca yıl bu eziyete nasıl katlandın?' diyerek Müslüman oldu.",
            ogut: "Güzel ahlak ve sabır, en büyük tebliğ vasıtasıdır."
        },
        {
            id: 14,
            baslik: "Taif'teki Taşlanma",
            kategori: "Affetmek",
            kissa: "Peygamberimiz (s.a.v.) İslam'ı anlatmak için gittiği Taif'te taşlandı, ayakları kan içinde kaldı. Cebrail gelip 'Dilersen bu kavmi helak edeyim' dedi. Rahmet Peygamberi ise ellerini açtı: 'Hayır, ben helak için değil rahmet için geldim. Allah'ım onlara hidayet ver, çünkü ne yaptıklarını bilmiyorlar' diye dua etti.",
            ogut: "Zulme uğradığında bile beddua yerine hidayet dilemek peygamber ahlakıdır."
        },
        {
            id: 15,
            baslik: "Delik Kova ve Su",
            kategori: "Gıybet",
            kissa: "Bir talebe hocasına gelip 'Çok ibadet ediyorum ama kalbimde huzur bulamıyorum' dedi. Hocası ona delik bir kova verip nehirden su getirmesini istedi. Talebe suyu getirene kadar kova boşaldı. Hocası dedi ki: 'Gıybet ve dedikodu yapmak, salih amelleri bu delik kova gibi sızdırır, tüketir.'",
            ogut: "Dilini gıybetten korumayanın, yaptığı ibadetten hayır görmesi zorlaşır."
        },
        {
            id: 16,
            baslik: "Gemi ve Fırtına",
            kategori: "Şükür",
            kissa: "Büyük bir fırtınada gemideki herkes feryat ederken bir derviş köşede sessizce şükrediyordu. 'Gemi batıyor, neye şükrediyorsun?' dediler. Derviş, 'İsyan edip dilimi kirletmektense, ömrümün son anını da şükür ve zikirle tamamlamak en büyük nimettir' dedi. Fırtına dindi, gemi kurtuldu.",
            ogut: "Zorluk anında sabır ve şükür, selamete çıkan en emniyetli kapıdır."
        },
        {
            id: 17,
            baslik: "Behlül Dânâ'nın Sarayları",
            kategori: "Dünya",
            kissa: "Harun Reşid, nehir kenarında çamurdan küçük evler yapan Behlül Dânâ'yı gördü ve 'Ne yapıyorsun?' dedi. Behlül, 'Cennet köşkleri yapıp satıyorum' dedi. Harun Reşid alay ederek bir tane satın aldı. Gece rüyasında cennette muazzam bir saray gördü. Ertesi gün yine Behlül'e gidip saray istedi. Behlül: 'Dün inanarak aldın, bugün rüyanı görerek istiyorsun. Gayba inanmayana saray yok.'",
            ogut: "Ahiret amelleri dünyada gözle görülmez, sadece halis imanla kazanılır."
        },
        {
            id: 18,
            baslik: "Kibirli Zengin",
            kategori: "Tevazu",
            kissa: "Kibirli bir zengin, üstü başı eski bir dervişi iterek 'Yolumdan çekil fakir!' dedi. Derviş sakince zengine baktı ve 'Ey insanoğlu! Başlangıcın bir damla su, bitişin ise toprağın altında bir ceset. Bu iki çürüme arasında neyin kibrini taşıyorsun?' dedi. Zengin hatasını anlayıp ağladı.",
            ogut: "Mülkün gerçek sahibi Allah'tır, insana yakışan tek şey tevazudur."
        },
        {
            id: 19,
            baslik: "Sadi Şirazi ve Hırsız",
            kategori: "Cömertlik",
            kissa: "Sadi Şirazi'nin evine gece bir hırsız girdi ama çalacak hiçbir şey bulamadı. Hırsızın eli boş döneceğine üzülen Sadi, üzerindeki hırkasını çıkarıp hırsızın önüne fırlattı ve 'Al kardeş, evime kadar gelmişken seni eli boş gönderip misafirperverliğimi bozamam' dedi. Hırsız tövbe edip hırkayı bıraktı.",
            ogut: "Cömertlik ve asalet, düşmanı bile dize getirecek manevi bir güçtür."
        },
        {
            id: 20,
            baslik: "İki Kardeşin Tarlası",
            kategori: "Fedakarlık",
            kissa: "İki kardeş hasat ettikleri buğdayı paylaştılar. Gece olunca evli olan kardeş, 'Abim yalnız, onun masrafı çok olur' diyerek kendi payından gizlice abisinin çuvalına buğday attı. Aynı gece abi de 'Kardeşimin çoluk çocuğu var' diyerek onun çuvalına buğday ekledi. Sabah çuvalların eksilmediğini gördüler. Bereket fedakarlıktadır.",
            ogut: "Kardeşini kendinden önce düşünenin malına Allah bereket verir."
        },
        {
            id: 21,
            baslik: "Büyük Alimin Cevabı",
            kategori: "İlim",
            kissa: "Bir alime kürsüde kırk tane soru sordular. Alim otuz tanesine 'Bilmiyorum' cevabını verdi. Halk 'Sen koca bir alimsin, nasıl bilmezsin?' deyince, Alim gülümsedi: 'Benim bildiklerim benim boyum kadardır, bilmediklerimi ayağımın altına koysam başım göklere değerdi. İlim haddini bilmektir.'",
            ogut: "Gerçek ilim insanı kibirlendirmez, aksine cehaletini gösterip tevazuya ulaştırır."
        },
        {
            id: 22,
            baslik: "Karun'un Hazineleri",
            kategori: "Dünya Hırsı",
            kissa: "Hz. Musa döneminde yaşayan Karun, dünyadaki en büyük zenginliğe sahipti; öyle ki hazinelerinin anahtarlarını güçlü bir topluluk zor taşırdı. Kibirlenip 'Bu serveti kendi ilmimle kazandım' diyerek şımardı ve muhtaçları unuttu. Sonunda Allah onu da tüm servetini de yerin dibine batırdı.",
            ogut: "Zenginlik bir üstünlük değil, hesabı ağır bir imtihandır."
        },
        {
            id: 23,
            baslik: "Ashab-ı Kehf'in Uyanışı",
            kategori: "İman ve Teslimiyet",
            kissa: "Zalim hükümdarın gazabından kaçan bir grup imanlı genç, inançlarını korumak adına bir mağaraya sığındı. Allah onları derin bir uykuya daldırdı ve tam 309 yıl boyunca orada korudu. Uyandıklarında sadece bir gün uyuduklarını sandılar ama dünya tamamen değişmişti.",
            ogut: "Zorluk karşısında inancına sarılanı Allah hiç ummadığı şekilde muhafaza eder."
        },
        {
            id: 24,
            baslik: "Hz. Yusuf'un Kuyudan Saraya Yolculuğu",
            kategori: "Sabır ve İffet",
            kissa: "Hz. Yusuf, kardeşleri tarafından kıskançlıkla kuyuya atıldı, köle olarak satıldı ve iftiraya uğrayarak zindana atıldı. Ancak o her seferinde sabretti ve iffetini korudu. Yıllar sonra zindandan çıkıp Mısır'ın hazine bakanı oldu ve kendisine zulmeden kardeşlerini affetti.",
            ogut: "Sabrın sonu selamettir; şer gibi görünen olayların ardında büyük hayırlar gizlidir."
        },
        {
            id: 25,
            baslik: "Hz. Nuh'un Gemisi",
            kategori: "İtaat ve İbret",
            kissa: "Hz. Nuh, kavmini yüzlerce yıl hak dine davet etti ama onlar alay ettiler. Allah'ın emriyle devasa bir gemi inşa etti ve inananlarla her hayvandan birer çifti gemiye aldı. Tufan koptuğunda inanmayanlar, hatta Nuh'un oğlu bile dağlara sığınmak istedi ama dalgalarda boğuldular.",
            ogut: "Allah'ın emirlerine uymak kurtuluş, nefse ve kibirine güvenmek ise helaktır."
        },
        {
            id: 26,
            baslik: "Hz. Eyüp'ün Sabrı",
            kategori: "Sabır ve Şükür",
            kissa: "Hz. Eyüp çok zengindi ve kalabalık bir ailesi vardı. Allah onu imtihan etti; tüm malını, evlatlarını kaybetti ve amansız bir hastalığa yakalandı. Vücudunda yaralar çıktı ama o bir an bile isyan etmedi, şükre devam etti. Sonunda imtihanı kazandı, Allah ona eski sağlığını ve katkat fazlasını verdi.",
            ogut: "Bela ve musibet anında isyan etmemek, kulun olgunluğunu gösterir."
        },
        {
            id: 27,
            baslik: "Hz. İbrahim'in Ateşe Atılması",
            kategori: "Tevekkül ve Teslimiyet",
            kissa: "Hz. İbrahim putları kırdığı için zalim Nemrut tarafından devasa bir ateşe atıldı. Mancınıkla ateşe fırlatılırken Cebrail gelip yardım isteyip istemediğini sordu. İbrahim 'Allah bana yeter, O ne güzel vekildir' dedi. Ateş, Allah'ın emriyle serin bir gül bahçesine döndü.",
            ogut: "Tam bir teslimiyetle Allah'a güvenen kimseye hiçbir şer zarar veremez."
        },
        {
            id: 28,
            baslik: "Balığın Karnindeki Dua",
            kategori: "Tövbe",
            kissa: "Hz. Yunus, kavminin inanmaması üzerine izinsizce şehri terk etti ve bindiği gemiden denize atılmak zorunda kaldı. Onu dev bir balık yuttu. Karanlıklar içinde 'Senden başka ilah yoktur, seni tenzih ederim, ben zalimlerden oldum' diyerek içtenlikle tövbe etti. Allah duasını kabul edip onu sahile çıkardı.",
            ogut: "En çaresiz anlarda bile samimi bir tövbe dertlerin anahtarıdır."
        },
        {
            id: 29,
            baslik: "Belkıs'ın Tahtı",
            kategori: "Kudret ve İman",
            kissa: "Seba melikesi Belkıs güneşe tapıyordu. Hz. Süleyman onu hak dine davet etti. Belkıs yola çıkmışken, Süleyman aleyhisselamın yanındaki ilim sahibi bir zat, göz açıp kapayıncaya kadar Belkıs'ın devasa tahtını Yemen'den Kudüs'e getirdi. Bu mucizeyi ve ihtişamı gören Belkıs iman etti.",
            ogut: "Maddi güç ve teknoloji ne kadar büyük olursa olsun, ilmin ve manevi kudretin karşısında eğilmeye mahkumdur."
        },
        {
            id: 30,
            baslik: "Hz. Musa ve Hızır'ın Yolculuğu",
            kategori: "Kader ve Hikmet",
            kissa: "Hz. Musa, kendisinden daha ilimli olan Hızır ile yolculuğa çıktı. Hızır bindiği gemiyi deldi, masum bir çocuğu öldürdü ve yıkılmak üzere olan duvarı ördü. Musa bunlara dayanamayıp itiraz etti. Hızır sonunda açıkladı: Gemi zalim kraldan kurtuldu, çocuk ailesini korudu, duvar altındaki yetim definesini sakladı.",
            ogut: "Hayatımızda şer gördüğümüz olayların arkasında bilmediğimiz ilahi bir hikmet vardır."
        },
        {
            id: 31,
            baslik: "Kutsal Emanet ve Yalancı Şahit",
            kategori: "Doğruluk",
            kissa: "Medine'de bir sahabe komşusunun emanet bıraktığı altınları inkar etti. Mahkemeye çıktıklarında yalan yere yemin ederek parayı almadığını söyledi. Eve döndüğünde ani bir hastalığa yakalandı ve tüm malı mülkü yangında kül oldu. Ölmeden önce 'Yalan yeminim yuvamı yıktı' diye itiraf etti.",
            ogut: "Yalan yere yemin etmek dünyada da ahirette de büyük bir hüsran getirir."
        },
        {
            id: 32,
            baslik: "İki Bahçe Sahibinin Sonu",
            kategori: "Şımarıklık",
            kissa: "Kur'an'da anlatılan iki adamdan birinin muazzam üzüm bağları ve bahçeleri vardı. Kibirle fakir arkadaşına 'Ben senden daha zenginim, bu bahçenin yok olacağını hiç sanmam' dedi ve şükretmedi. Gece gelen bir afetle tüm bağları kurudu. Sabah avuçlarını ovuşturarak 'Keşke Rabbime ortak koşmasaydım' dedi.",
            ogut: "Maddi imkanlarla şımarmak ve kalıcı sanmak gafletlerin en büyüğüdür."
        },
        {
            id: 33,
            baslik: "Hendek Savaşı'ndaki Bir Kap Yemek",
            kategori: "Bereket",
            kissa: "Hendek kazılırken sahabe günlerce aç kaldı. Cabir (r.a.) evinde azıcık bir un ve bir oğlak keserek Peygamberimiz'i yemeğe davet etti. Efendimiz tüm hendek ashabını çağırdı. O azıcık yemekten bin kişilik ordu doyasıya yedi ama tenceredeki yemek ve hamur hiç eksilmedi.",
            ogut: "Paylaşılan her şeyde ve Peygamber ahlakının olduğu yerde ilahi bereket vardır."
        },
        {
            id: 34,
            baslik: "Kuşu Dirilten Mucize",
            kategori: "Yakin İman",
            kissa: "Hz. İbrahim kalbinin tamamen mutmain olması için Allah'tan ölüleri nasıl dirilttiğini göstermesini istedi. Allah ona dört kuş almasını, onları parçalayıp farklı dağlara koymasını ve sonra çağırmasını emretti. İbrahim kuşları çağırınca parçalar birleşti ve kuşlar uçarak ona geldi.",
            ogut: "Sorgulamak inançsızlık değil; imanın taklitten tahkike (kesin bilgiye) ulaşma arzusudur."
        },
        {
            id: 35,
            baslik: "Uhud'daki Okçular Tepesi",
            kategori: "İtaat",
            kissa: "Uhud Savaşı'nda Peygamberimiz okçulara 'Biz kazansak da kaybetsek de bu tepeyi terk etmeyin' emrini verdi. Ancak savaşın kazanıldığını düşünen okçuların çoğu ganimet sevdasıyla yerini bıraktı. Arkadan kuşatılan İslam ordusu ağır kayıplar verdi ve savaşın seyri değişti.",
            ogut: "Liderin ve rehberin emirlerine anlık çıkarlar için itaatsizlik etmek felaket getirir."
        },
        {
            id: 36,
            baslik: "Hz. Muhammed ve Ağlayan Deve",
            kategori: "Hayvan Hakları",
            kissa: "Peygamber Efendimiz bir ensarın bahçesine girdiğinde orada zayıflamış, inleyen bir deve gördü. Deve, Efendimiz'i görünce gözlerinden yaşlar akıttı. Efendimiz devenin sahibini bulup uyardı: 'Seni bu hayvana malik kılan Allah'tan korkmuyor musun? O bana senin kendisini aç bıraktığından ve çok yorduğundan şikayet etti.'",
            ogut: "Dilsiz hayvanlara merhamet etmek dinimizin en hassas emirlerindendir."
        },
        {
            id: 37,
            baslik: "Mekke'nin Fethi ve Genel Af",
            kategori: "Bağışlama",
            kissa: "Peygamberimiz yıllarca kendisine işkence eden, Müslümanları şehit eden ve kendisini hicrete zorlayan Mekkelileri fethettiğinde ordusuyla şehre girdi. Güç tamamen elindeyken onlara 'Gidiniz, hepiniz serbestsiniz' buyurarak genel af ilan etti ve intikam almadı.",
            ogut: "Gerçek büyüklük, düşmanına güç yetirebildiğin an onu affedebilmektir."
        },
        {
            id: 38,
            baslik: "Kızını Diri Diri Gömen Sahabe",
            kategori: "Hidayet",
            kissa: "Cahiliye döneminde bir adam küçük kızını çöle götürüp elleriyle toprağa gömmüştü. İslam'la şereflendikten sonra bu günahın acısıyla ağlayarak Peygamberimiz'e geldi. Efendimiz ona 'İslam, geçmişte yapılan tüm günahları siler, tövben halisse sen artık temizsin' buyurarak yüreğine su serpti.",
            ogut: "Allah'ın rahmeti her günahtan büyüktür; hidayet kapısı herkese açıktır."
        },
        {
            id: 39,
            baslik: "Hz. Süleyman ve Karınca Ordusu",
            kategori: "Tevazu",
            kissa: "Hz. Süleyman muazzam ordusuyla bir vadiden geçerken lider karıncanın 'Ey karıncalar! Yuvalarınıza girin, Süleyman ve ordusu farkında olmadan sizi ezmesin' dediğini duydu. Bu söz üzerine Süleyman aleyhisselam tebessüm etti, ordusunu durdurdu ve o küçük canlıları incitmemek için yolunu değiştirdi.",
            ogut: "En yüksek makamdayken bile zayıfları, küçükleri gözetmek adalet gereğidir."
        },
        {
            id: 40,
            baslik: "Hacer Vadisi ve Zemzem",
            kategori: "Sabır",
            kissa: "Hz. İbrahim, eşi Hacer ve bebek yaştaki oğlu İsmail'i ıssız ve susuz Mekke vadisinde bırakıp döndü. Hacer, 'Bizi buraya bırakmanı Allah mı emretti?' dedi. 'Evet' cevabını alınca 'O halde Allah bize yeter' dedi. Safa ve Merve arasında su ararken, bebeğin ayağının dibinden Zemzem suyu fışkırdı.",
            ogut: "Çaresizliğin zirvesinde gelen sabır, ilahi mucizelerin başlangıcıdır."
        },
        {
            id: 41,
            baslik: "Kabe'nin Hakemliği",
            kategori: "Güvenilirlik",
            kissa: "Kabe tamir edilirken Hacerü'l-Esved taşını koyma hususunda kabileler savaşın eşiğine geldi. 'Kapıdan ilk giren hakem olsun' dediler. İçeri genç yaştaki Hz. Muhammed girdi. Herkes 'O Muhammedü'l-Emin'dir, onun adaletine razıyız' dedi. Efendimiz hırkasını serip taşı koydu ve her kabile reisinin tutmasını sağlayarak savaşı önledi.",
            ogut: "Dürüstlük ve güvenilirlik, toplumdaki en büyük krizleri çözen anahtardır."
        },
        {
            id: 42,
            baslik: "Yüzüncü Kişi",
            kategori: "Umut",
            kissa: "Geçmiş ümmetlerde 99 kişiyi öldüren bir adam tövbe etmek istedi. Bir rahibe sordu, rahip 'Senin tövben kabul olmaz' deyince onu da öldürüp 100'e tamamladı. Başka bir alim ise 'Tövbe ile senin arana kim girebilir, salihlerin yurduna git' dedi. Adam yolda vefat etti. Yüreğindeki samimi niyet yüzünden melekler onu affetti.",
            ogut: "Kul ne kadar günahkar olursa olsun, Allah'ın rahmetinden asla umut kesilmez."
        },
        {
            id: 43,
            baslik: "Sürahi ve Ağzı Açık Süt",
            kategori: "Haram Lokma",
            kissa: "Bir derviş talebesine helal lokmanın önemini anlatmak için sürahiye süt doldurdu ve ağzını açık bıraktı. İçeri giren bir yılan süte zehir damlattı. Hoca 'İşte haram lokma da böyledir; süte karışan zehir gibi insanın kalbini ve ibadetlerinin sevabını sinsice yok eder' buyurdu.",
            ogut: "Mideye giren haram, ruhun manevi hayatını zehirler."
        },
        {
            id: 44,
            baslik: "Kuyudaki Taş Yusuf'a Ne Dedi?",
            kategori: "Zikir ve Teselli",
            kissa: "Kardeşleri Yusuf'u kuyuya attıklarında, kuyunun dibindeki bir taş ona dayanak oldu. Yusuf ağlarken taş lisan-ı hal ile dedi ki: 'Ey güzel çocuk! Tasalanma, burası karanlık görünse de seni yaratan Allah seninle beraberdir.' O karanlık kuyu, Yusuf'un peygamberlik makamına ilk basamağı oldu.",
            ogut: "Düştüğün kuyular seni yok etmek için değil, olgunlaştırıp yükseltmek içindir."
        },
        {
            id: 45,
            baslik: "Sultan Mahmud ve Dilekçi",
            kategori: "Edep",
            kissa: "Bir fakir Sultan Mahmud'un huzuruna çıkıp 'Rüyamda Peygamberimiz'i gördüm, sana selamı var, bana 100 altın versin dedi' yalanını söyledi. Sultan 'İspatın var mı?' dedi. Adam 'Her gece ona 100 salavat getirdiğini, dün gece unuttuğunu söyledi' dedi. Sultan ağlayarak altınları verdi çünkü dün gece salavat getirmeyi gerçekten unutmuştu.",
            ogut: "Gizli amellerin ifşası insanı mahcup eder; her halükarda zikre devam edilmelidir."
        },
        {
            id: 46,
            baslik: "Hz. İsa ve Çirkin Köpek Ölüsü",
            kategori: "Güzel Görmek",
            kissa: "Hz. İsa ve havarileri yolda yürürken sokakta kokmuş, dişleri dökülmüş çirkin bir köpek ölüsü gördüler. Havariler 'Ne kadar da iğrenç kokuyor, ne çirkin' diyerek yüzlerini çevirdiler. Hz. İsa ise hayvana baktı ve 'Bakın, dişleri inci gibi ne kadar da beyaz ve parlak' buyurarak her şeyin güzel yönünü görmeyi öğretti.",
            ogut: "Mümin baktığı her şeyde kusur aramaz, güzellikleri ve ibretleri görür."
        },
        {
            id: 47,
            baslik: "Gemideki Delik",
            kategori: "Bana Dokunmayan Yılan",
            kissa: "Peygamberimiz toplum hayatını bir gemiye benzetti: Geminin alt katındakiler 'Yukarı çıkıp su almaktansa tabandan bir delik açalım' derler. Üst kattakiler onlara engel olmazsa gemi batar ve herkes boğulur. Engel olurlarsa herkes kurtulur. Toplumdaki kötülüklere sessiz kalmak herkesi yakar.",
            ogut: "Kötülüğe engel olmak sadece dini değil, toplumsal bir hayatta kalma görevidir."
        },
        {
            id: 48,
            baslik: "Mescitteki Bedevi",
            kategori: "Hoşgörü",
            kissa: "Çölden gelen bir bedevi Medine'de mescidin bir köşesine küçük abdestini bozmaya başladı. Sahabeler öfkeyle kılıçlarına davrandı. Peygamberimiz 'Durun, adamı korkutmayın, işini bitirsin. Sonra oraya bir kova su dökün. Siz zorlaştırıcı değil kolaylaştırıcı olarak gönderildiniz' buyurdu. Bedevi bu şefkatle Müslüman oldu.",
            ogut: "Hatalara öfkeyle değil, cehaleti yok edecek bir şefkat ve eğitimle yaklaşılmalıdır."
        },
        {
            id: 49,
            baslik: "İplikçi Kadının Ahı",
            kategori: "Hakkaniyet",
            kissa: "Pazarda iplik satarak geçinen yaşlı bir kadın, tartıda hile yapan esnafı Allah'a havale etti. Ertesi gün hilekar esnafın tüm dükkanı hırsızlar tarafından talan edildi. Durumu gören bilge bir zat dedi ki: 'Sen insanların üç kuruşluk hakkını çalarken, o mazlumun ahının arşı alaya ulaşıp senin mülkünü yıkacağını hesaba katmadın.'",
            ogut: "Mazlumun ahından ve hakkından sakının, zira onun duasıyla Allah arasında perde yoktur."
        },
        {
            id: 50,
            baslik: "Kuşun Yuvası ve Beytullah",
            kategori: "Emanete Sadakat",
            kissa: "Mekke'de bir kuş Kabe'nin duvarındaki bir oyuğa yuva yapmıştı. Hac döneminde Kabe'yi tamir etmek isteyen işçiler yuvayı bozmak istedi. Dönemin alimi 'Bu kuş Beytullah'a sığınmıştır, onun yuvasını bozmak eve sığınan misafire ihanettir. Tamirat kuşun yavruları uçana kadar ertelensin' dedi ve inşaat durduruldu.",
            ogut: "Kendisine sığınan canlıyı korumak ve merhamet göstermek İslam'ın şanındandır."
        }
    ],

    openKissalar() {
        try {
            const settingsModal = document.getElementById('settings-modal');
            const kissalarModal = document.getElementById('kissalar-modal');
            const grid = document.getElementById('kissalar-grid');

            if (!kissalarModal || !grid) {
                console.error('Kıssalar modal elementleri bulunamadı');
                return;
            }

            if (settingsModal) settingsModal.classList.add('hidden');
            kissalarModal.classList.remove('hidden');
            this.renderKissalar();
        } catch (e) {
            console.error('Kıssalar açma hatası:', e);
            alert('Kıssalar açılırken bir hata oluştu.');
        }
    },

    closeKissalar() {
        const modal = document.getElementById('kissalar-modal');
        if (modal) modal.classList.add('hidden');
    },

    renderKissalar(filterText = '') {
        const grid = document.getElementById('kissalar-grid');
        if (!grid || !Array.isArray(this.kissalarVerisi)) return;
        grid.innerHTML = '';
        
        const filteredKissalar = this.kissalarVerisi.filter(kissa => {
            const searchLower = filterText.toLowerCase();
            return kissa.baslik.toLowerCase().includes(searchLower) || 
                   kissa.kategori.toLowerCase().includes(searchLower) ||
                   kissa.kissa.toLowerCase().includes(searchLower);
        });

        if (!filteredKissalar.length) {
            grid.innerHTML = '<div style="text-align:center;padding:30px;color:var(--text-muted);">Kıssa bulunamadı.</div>';
            return;
        }

        filteredKissalar.forEach(kissa => {
            const card = document.createElement('div');
            card.className = 'content-card';
            card.style.cursor = 'pointer';
            card.style.transition = 'all 0.3s ease';
            card.onclick = () => this.openKissaDetail(kissa.id);
            card.innerHTML = `
                <h3 style="color:var(--gold-primary); margin-bottom:8px; font-size:16px;">${kissa.baslik}</h3>
                <span style="display:inline-block; background:rgba(212,175,55,0.15); color:var(--gold-primary); padding:4px 12px; border-radius:15px; font-size:12px; font-weight:600; margin-bottom:10px;">${kissa.kategori}</span>
                <p style="color:var(--text-muted); font-size:13px; line-height:1.5; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden;">${kissa.kissa}</p>
            `;
            card.onmouseover = () => {
                card.style.transform = 'translateY(-3px)';
                card.style.boxShadow = '0 8px 20px rgba(212,175,55,0.2)';
            };
            card.onmouseout = () => {
                card.style.transform = 'translateY(0)';
                card.style.boxShadow = 'none';
            };
            grid.appendChild(card);
        });
    },

    filterKissalar() {
        const searchInput = document.getElementById('kissa-search');
        this.renderKissalar(searchInput.value);
    },

    openKissaDetail(id) {
        const kissa = this.kissalarVerisi.find(k => k.id === id);
        if (!kissa) return;

        const titleEl = document.getElementById('kissa-detail-title');
        const categoryEl = document.getElementById('kissa-detail-category');
        const storyEl = document.getElementById('kissa-detail-story');
        const lessonEl = document.getElementById('kissa-detail-lesson');
        const listModal = document.getElementById('kissalar-modal');
        const detailModal = document.getElementById('kissa-detail-modal');
        if (!titleEl || !categoryEl || !storyEl || !lessonEl || !detailModal) return;

        titleEl.textContent = kissa.baslik;
        categoryEl.textContent = kissa.kategori;
        storyEl.textContent = kissa.kissa;
        lessonEl.textContent = kissa.ogut;

        if (listModal) listModal.classList.add('hidden');
        detailModal.classList.remove('hidden');
    },

    closeKissaDetail() {
        const listModal = document.getElementById('kissalar-modal');
        const detailModal = document.getElementById('kissa-detail-modal');
        if (detailModal) detailModal.classList.add('hidden');
        if (listModal) listModal.classList.remove('hidden');
    },

    // ===== KİTAPLIK SİSTEMİ =====
    risaleKitaplari: [
        { id: 1, ad: "Sözler", klasor: "01 Sözler" },
        { id: 2, ad: "Mektubat", klasor: "02 Mektubat" },
        { id: 3, ad: "Lem'alar", klasor: "03 Lem'alar" },
        { id: 4, ad: "Şuâlar", klasor: "04 Şuâlar" },
        { id: 5, ad: "Tarihçe-i Hayat", klasor: "05 Tarihçe-i Hayat" },
        { id: 6, ad: "Mesnevî-i Nuriye", klasor: "06 Mesnevî-i Nuriye" },
        { id: 7, ad: "İşaratü'l-i'caz", klasor: "07 İşaratü'l-i'caz" },
        { id: 8, ad: "Sikke-i Tasdik-i Gaybî", klasor: "08 Sikke-i Tasdik-i Gaybî" },
        { id: 9, ad: "Barla Lâhikası", klasor: "09 Barla Lâhikası" },
        { id: 10, ad: "Kastamonu Lâhikası", klasor: "10 Kastamonu Lâhikası" },
        { id: 11, ad: "Emirdağ Lâhikası 1", klasor: "11 Emirdağ Lâhikası 1" },
        { id: 12, ad: "Emirdağ Lâhikası 2", klasor: "12 Emirdağ Lâhikası 2" },
        { id: 13, ad: "Asâ-yı Musa", klasor: "13 Asâ-yı Musa" },
        { id: 14, ad: "Küçük Kitaplar", klasor: "14 Küçük Kitaplar" }
    ],

    mevcutKitap: null,
    mevcutSayfa: 0,
    toplamSayfa: 0,
    sayfaListesi: [],

    openKitaplik() {
        document.getElementById('settings-modal').classList.add('hidden');
        document.getElementById('kitaplik-modal').classList.remove('hidden');
        this.renderKitaplik();
    },

    closeKitaplik() {
        document.getElementById('kitaplik-modal').classList.add('hidden');
    },

    renderKitaplik() {
        const grid = document.getElementById('kitaplik-grid');
        grid.innerHTML = '';

        this.risaleKitaplari.forEach(kitap => {
            const card = document.createElement('div');
            card.className = 'content-card';
            card.style.cursor = 'pointer';
            card.style.transition = 'all 0.3s ease';
            card.onclick = () => this.openKitap(kitap.id);
            card.innerHTML = `
                <h3 style="color:var(--gold-primary); margin-bottom:8px; font-size:16px;">${kitap.ad}</h3>
                <p style="color:var(--text-muted); font-size:13px; line-height:1.5;">Risale-i Nur Külliyatı</p>
            `;
            card.onmouseover = () => {
                card.style.transform = 'translateY(-3px)';
                card.style.boxShadow = '0 8px 20px rgba(212,175,55,0.2)';
            };
            card.onmouseout = () => {
                card.style.transform = 'translateY(0)';
                card.style.boxShadow = 'none';
            };
            grid.appendChild(card);
        });
    },

    async openKitap(id) {
        const kitap = this.risaleKitaplari.find(k => k.id === id);
        if (!kitap) return;

        this.mevcutKitap = kitap;
        this.mevcutSayfa = 0;

        try {
            const response = await fetch(`assets/risale-i-nur/${kitap.klasor}/`);
            if (!response.ok) throw new Error('Kitap klasörü bulunamadı');
            
            const responseText = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(responseText, 'text/html');
            const links = Array.from(doc.querySelectorAll('a'));
            
            this.sayfaListesi = links
                .filter(link => link.href.endsWith('.html'))
                .map(link => link.getAttribute('href'))
                .sort();
            
            this.toplamSayfa = this.sayfaListesi.length;
            
            document.getElementById('kitap-okuma-baslik').textContent = kitap.ad;
            document.getElementById('kitaplik-modal').classList.add('hidden');
            document.getElementById('kitap-okuma-modal').classList.remove('hidden');
            
            this.sayfaYukle(0);
            this.setupSwipe();
        } catch (error) {
            console.error('Kitap yüklenirken hata:', error);
            alert('Kitap yüklenirken bir hata oluştu. Lütfen daha sonra tekrar deneyin.');
        }
    },

    closeKitapOkuma() {
        document.getElementById('kitap-okuma-modal').classList.add('hidden');
        document.getElementById('kitaplik-modal').classList.remove('hidden');
        this.mevcutKitap = null;
        this.mevcutSayfa = 0;
        this.toplamSayfa = 0;
        this.sayfaListesi = [];
    },

    sayfaYukle(index) {
        if (index < 0 || index >= this.toplamSayfa) return;
        
        this.mevcutSayfa = index;
        const sayfaDosyasi = this.sayfaListesi[index];
        const iframe = document.getElementById('kitap-iframe');
        
        iframe.src = `assets/risale-i-nur/${this.mevcutKitap.klasor}/${sayfaDosyasi}`;
        document.getElementById('kitap-sayfa-no').textContent = `Sayfa ${index + 1} / ${this.toplamSayfa}`;
    },

    oncekiSayfa() {
        if (this.mevcutSayfa > 0) {
            this.sayfaYukle(this.mevcutSayfa - 1);
        }
    },

    sonrakiSayfa() {
        if (this.mevcutSayfa < this.toplamSayfa - 1) {
            this.sayfaYukle(this.mevcutSayfa + 1);
        }
    },

    setupSwipe() {
        const container = document.getElementById('kitap-sayfa-container');
        let touchStartX = 0;
        let touchEndX = 0;

        container.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        container.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe();
        }, { passive: true });

        this.handleSwipe = () => {
            const swipeThreshold = 50;
            const diff = touchStartX - touchEndX;

            if (Math.abs(diff) > swipeThreshold) {
                if (diff > 0) {
                    this.sonrakiSayfa();
                } else {
                    this.oncekiSayfa();
                }
            }
        };
    },

    // ============ EZAN SESİ SİSTEMİ ============
    checkAdhanTime() {
        if (!this.prayerTimes) return;

        const nowTR = this.getTurkeyNow();
        const todayKey = this.getDateKey(nowTR);
        const curSec = nowTR.getHours() * 3600 + nowTR.getMinutes() * 60 + nowTR.getSeconds();

        // Ezan sesi ayarını yükle
        const savedEzanSound = localStorage.getItem('dm_ezan_sound');
        this._ezanSoundEnabled = savedEzanSound !== 'false';

        // Ezan sesi aç/kapat kontrolü
        if (!this._ezanSoundEnabled) return;

        const toSec = (t) => {
            const [h, m] = t.split(':').map(Number);
            return h * 3600 + m * 60;
        };

        const times = {
            Imsak: toSec(this.prayerTimes.Imsak),
            Sunrise: toSec(this.prayerTimes.Sunrise),
            Dhuhr: toSec(this.prayerTimes.Dhuhr),
            Asr: toSec(this.prayerTimes.Asr),
            Maghrib: toSec(this.prayerTimes.Maghrib),
            Isha: toSec(this.prayerTimes.Isha)
        };

        // Sabah namazı için güneş saati - 1 saat
        const fajrAdhanTime = times.Sunrise - 3600;
        
        // Diğer namazlar için tam saat (1 saniye sonra)
        const prayerTimesMap = {
            'Dhuhr': times.Dhuhr + 1,
            'Asr': times.Asr + 1,
            'Maghrib': times.Maghrib + 1,
            'Isha': times.Isha + 1
        };

        // Sabah namazı kontrolü
        this.checkAndPlayAdhan('Fajr', fajrAdhanTime, curSec, todayKey);

        // Diğer namazlar kontrolü
        for (const [prayer, time] of Object.entries(prayerTimesMap)) {
            this.checkAndPlayAdhan(prayer, time, curSec, todayKey);
        }
    },

    checkAndPlayAdhan(prayerName, adhanTime, curSec, todayKey) {
        const key = `${todayKey}_${prayerName}`;
        
        // Ezan zaten çalındı mı kontrol et
        if (this._ezanPlayedToday[key]) return;

        // Ezan vakti geldi mi kontrol et (1 saniye tolerans)
        if (curSec >= adhanTime && curSec < adhanTime + 60) {
            this._ezanPlayedToday[key] = true;
            this.playAdhanSound(prayerName);
            this.sendNotification(prayerName);
        }
    },

    async playAdhanSound(prayerName) {
        try {
            // Ezan sesi URL'i (ücretsiz kaynak)
            const ezanAudioUrl = 'https://radyo.diyanet.gov.tr:8443/mekkecanal';
            
            if (!this._ezanAudio) {
                this._ezanAudio = new Audio(ezanAudioUrl);
            } else {
                this._ezanAudio.src = ezanAudioUrl;
            }

            this._ezanAudio.volume = 0.5;
            await this._ezanAudio.play();

            // 30 saniye sonra durdur
            setTimeout(() => {
                if (this._ezanAudio) {
                    this._ezanAudio.pause();
                    this._ezanAudio.currentTime = 0;
                }
            }, 30000);

        } catch (e) {
            console.error('Ezan sesi çalma hatası:', e);
        }
    },

    async sendNotification(prayerName) {
        // Bildirim izni iste
        if ('Notification' in window) {
            if (Notification.permission === 'default') {
                await Notification.requestPermission();
            }

            if (Notification.permission === 'granted') {
                const prayerNamesTR = {
                    'Fajr': 'Sabah',
                    'Dhuhr': 'Öğle',
                    'Asr': 'İkindi',
                    'Maghrib': 'Akşam',
                    'Isha': 'Yatsı'
                };

                new Notification('Ezan Vakti', {
                    body: `${prayerNamesTR[prayerName] || prayerName} namazı vakti geldi. Ezan okunuyor...`,
                    icon: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Kaaba_at_Masjid_al-Haram_in_2021.jpg/1920px-Kaaba_at_Masjid_al-Haram_in_2021.jpg',
                    requireInteraction: true
                });
            }
        }
    },

    toggleEzanSound() {
        this._ezanSoundEnabled = !this._ezanSoundEnabled;
        localStorage.setItem('dm_ezan_sound', this._ezanSoundEnabled);
        this.updateEzanSoundButtonUI();
        
        if (this._ezanSoundEnabled) {
            // Bildirim izni iste
            if ('Notification' in window && Notification.permission === 'default') {
                Notification.requestPermission();
            }
        }
    },

    updateEzanSoundButtonUI() {
        const btn = document.getElementById('ezan-sound-btn');
        if (btn) {
            btn.innerHTML = this._ezanSoundEnabled 
                ? '<i class="fa-solid fa-volume-high"></i>' 
                : '<i class="fa-solid fa-volume-xmark" style="color: #ef5350;"></i>';
            btn.title = this._ezanSoundEnabled ? "Ezan Sesini Kapat" : "Ezan Sesini Aç";
        }
    }

};

// ============ DİJİTAL KÜTÜPHANE APP (GUTENDEX API) ============
const libraryApp = {
    books: [],
    currentBook: null,
    bookPages: [],
    currentPage: 0,
    charsPerPage: 3000, // Her sayfada yaklaşık 3000 karakter

    async fetchIslamicBooks() {
        // Modal'ı aç ve yükleniyor göster
        const modal = document.getElementById('library-modal');
        if (!modal) {
            // Modal yoksa oluştur
            this.createLibraryModal();
        }
        
        const content = document.getElementById('library-content');
        if (content) {
            content.innerHTML = '<div style="text-align:center; padding:40px;"><i class="fa-solid fa-spinner fa-spin" style="font-size:32px; color:var(--gold-primary);"></i><p style="margin-top:15px; color:var(--text-muted);">İslami kaynaklar yükleniyor...</p></div>';
        }

        try {
            // Gutendex API'den İslami kitapları çek
            const response = await fetch('https://gutendex.com/books/?search=islam&languages=en');
            const data = await response.json();
            
            if (data && data.results) {
                this.books = data.results;
                this.renderBooks();
            } else {
                throw new Error('Kitaplar bulunamadı');
            }
        } catch (error) {
            console.error('Kütüphane yükleme hatası:', error);
            if (content) {
                content.innerHTML = `<div style="text-align:center; padding:40px;"><i class="fa-solid fa-exclamation-triangle" style="font-size:32px; color:#e53935;"></i><p style="margin-top:15px; color:var(--text-muted);">Kitaplar yüklenirken hata oluştu: ${error.message}</p></div>`;
            }
        }
    },

    renderBooks() {
        const content = document.getElementById('library-content');
        if (!content) return;

        if (this.books.length === 0) {
            content.innerHTML = '<div style="text-align:center; padding:40px;"><p style="color:var(--text-muted);">Hiç kitap bulunamadı.</p></div>';
            return;
        }

        let html = `
            <div style="padding:20px;">
                <div style="margin-bottom:20px;">
                    <h3 style="color:var(--gold-primary); margin-bottom:10px;">İslami Kaynaklar</h3>
                    <p style="font-size:13px; color:var(--text-muted);">Kamu malı İslami eserler - Gutenberg Projesi</p>
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(280px, 1fr)); gap:16px;">
        `;

        this.books.forEach(book => {
            const authors = book.authors.map(a => a.name).join(', ') || 'Bilinmeyen';
            const coverUrl = book.formats['image/jpeg'] || '';
            
            html += `
                <div style="background:rgba(255,255,255,0.03); border:1px solid rgba(212,175,55,0.2); border-radius:12px; padding:16px; transition:all 0.3s;" onmouseover="this.style.background='rgba(212,175,55,0.05)'" onmouseout="this.style.background='rgba(255,255,255,0.03)'">
                    <div style="display:flex; align-items:center; gap:12px; margin-bottom:12px;">
                        <div style="width:50px; height:70px; border-radius:6px; background:linear-gradient(135deg,#d4af37,#f0d878); display:flex; justify-content:center; align-items:center; color:#1a1a1a; font-size:20px; flex-shrink:0;">
                            ${coverUrl ? `<img src="${coverUrl}" style="width:100%; height:100%; object-fit:cover; border-radius:6px;" alt="${book.title}">` : '<i class="fa-solid fa-book"></i>'}
                        </div>
                        <div style="flex:1; min-width:0;">
                            <h4 style="color:var(--text-main); margin-bottom:4px; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${book.title}</h4>
                            <div style="color:var(--gold-primary); font-size:11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${authors}</div>
                        </div>
                    </div>
                    <div style="color:var(--text-muted); font-size:12px; margin-bottom:12px; line-height:1.4; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${book.subjects ? book.subjects.slice(0, 2).map(s => s.name).join(', ') : 'İslami eser'}</div>
                    <button onclick="libraryApp.openBook('${book.id}')" class="btn-primary" style="width:100%; padding:10px; font-size:13px;">Kitabı Oku</button>
                </div>
            `;
        });

        html += `
                </div>
            </div>
        `;

        content.innerHTML = html;
    },

    async openBook(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (!book) return;

        this.currentBook = book;
        this.currentPage = 0;
        this.bookPages = [];

        // Okuma modal'ını aç
        const readerModal = document.getElementById('library-reader-modal');
        if (readerModal) {
            readerModal.classList.remove('hidden');
            app.showGreenOverlay(true);
        }

        const readerContent = document.getElementById('library-reader-content');
        if (readerContent) {
            readerContent.innerHTML = '<div style="text-align:center; padding:40px;"><i class="fa-solid fa-spinner fa-spin" style="font-size:32px; color:var(--gold-primary);"></i><p style="margin-top:15px; color:var(--text-muted);">Kitap yükleniyor...</p></div>';
        }

        try {
            // Text formatını bul
            const textUrl = book.formats['text/html'] || book.formats['text/plain'] || book.formats['text/plain; charset=utf-8'];
            
            if (!textUrl) {
                throw new Error('Bu kitabın metin formatı bulunamadı');
            }

            // Metni çek
            const response = await fetch(textUrl);
            const text = await response.text();

            // Metni sayfalara böl
            this.bookPages = this.paginateText(text);
            
            // İlk sayfayı göster
            this.renderPage();
        } catch (error) {
            console.error('Kitap yükleme hatası:', error);
            if (readerContent) {
                readerContent.innerHTML = `<div style="text-align:center; padding:40px;"><i class="fa-solid fa-exclamation-triangle" style="font-size:32px; color:#e53935;"></i><p style="margin-top:15px; color:var(--text-muted);">Kitap yüklenirken hata oluştu: ${error.message}</p></div>`;
            }
        }
    },

    paginateText(text) {
        // Metni paragraflara böl
        const paragraphs = text.split(/\n\n+/);
        const pages = [];
        let currentPage = '';

        paragraphs.forEach(paragraph => {
            // Eğer mevcut sayfa + yeni paragraf karakter limitini aşıyorsa yeni sayfa başlat
            if (currentPage.length + paragraph.length > this.charsPerPage && currentPage.length > 0) {
                pages.push(currentPage.trim());
                currentPage = '';
            }
            currentPage += paragraph + '\n\n';
        });

        // Son sayfayı ekle
        if (currentPage.trim()) {
            pages.push(currentPage.trim());
        }

        return pages;
    },

    renderPage() {
        const readerContent = document.getElementById('library-reader-content');
        const pageInfo = document.getElementById('library-reader-page-info');
        const prevBtn = document.getElementById('library-reader-prev');
        const nextBtn = document.getElementById('library-reader-next');

        if (!readerContent) return;

        const pageText = this.bookPages[this.currentPage] || '';
        
        // Metni HTML'e çevir (paragrafları <p> etiketiyle)
        const htmlText = pageText.split('\n\n').map(p => `<p style="line-height:1.8; margin-bottom:16px; text-align:justify;">${p}</p>`).join('');

        readerContent.innerHTML = `
            <div style="padding:30px; max-width:800px; margin:0 auto;">
                <h2 style="color:var(--gold-primary); margin-bottom:20px; text-align:center;">${this.currentBook.title}</h2>
                <div style="background:rgba(255,255,255,0.02); border:1px solid rgba(212,175,55,0.1); border-radius:12px; padding:25px; line-height:1.8; color:var(--text-main); font-size:16px;">
                    ${htmlText}
                </div>
            </div>
        `;

        // Sayfa bilgisi güncelle
        if (pageInfo) {
            pageInfo.textContent = `Sayfa ${this.currentPage + 1} / ${this.bookPages.length}`;
        }

        // Buton durumlarını güncelle
        if (prevBtn) {
            prevBtn.disabled = this.currentPage === 0;
            prevBtn.style.opacity = this.currentPage === 0 ? '0.5' : '1';
        }
        if (nextBtn) {
            nextBtn.disabled = this.currentPage === this.bookPages.length - 1;
            nextBtn.style.opacity = this.currentPage === this.bookPages.length - 1 ? '0.5' : '1';
        }
    },

    prevPage() {
        if (this.currentPage > 0) {
            this.currentPage--;
            this.renderPage();
        }
    },

    nextPage() {
        if (this.currentPage < this.bookPages.length - 1) {
            this.currentPage++;
            this.renderPage();
        }
    },

    closeReader() {
        const readerModal = document.getElementById('library-reader-modal');
        if (readerModal) {
            readerModal.classList.add('hidden');
            app.showGreenOverlay(false);
        }
        this.currentBook = null;
        this.bookPages = [];
        this.currentPage = 0;
    },

    createLibraryModal() {
        // Kütüphane modal'ını oluştur
        const modalHtml = `
            <div id="library-modal" class="modal hidden">
                <div class="modal-content large-content">
                    <div class="modal-header">
                        <h2><i class="fa-solid fa-book-open"></i> Dijital Kütüphane</h2>
                        <button onclick="app.closeLibrary()" class="btn-icon"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                    <div class="modal-body" id="library-content" style="max-height:70vh; overflow-y:auto;"></div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // Okuma modal'ını oluştur
        const readerHtml = `
            <div id="library-reader-modal" class="modal hidden">
                <div class="modal-content large-content">
                    <div class="modal-header">
                        <h2><i class="fa-solid fa-book-open"></i> Kitap Okuma</h2>
                        <button onclick="libraryApp.closeReader()" class="btn-icon"><i class="fa-solid fa-xmark"></i></button>
                    </div>
                    <div class="modal-body" id="library-reader-content" style="max-height:70vh; overflow-y:auto;"></div>
                    <div class="modal-footer" style="display:flex; justify-content:space-between; align-items:center; padding:15px; border-top:1px solid var(--glass-border);">
                        <button onclick="libraryApp.prevPage()" id="library-reader-prev" class="btn-primary" style="padding:10px 20px;"><i class="fa-solid fa-chevron-left"></i> Önceki</button>
                        <span id="library-reader-page-info" style="color:var(--text-muted); font-size:14px;">Sayfa 1 / 1</span>
                        <button onclick="libraryApp.nextPage()" id="library-reader-next" class="btn-primary" style="padding:10px 20px;">Sonraki <i class="fa-solid fa-chevron-right"></i></button>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', readerHtml);
    }
};

// App nesnesine kütüphane kapatma fonksiyonunu ekle
app.closeLibrary = function() {
    const modal = document.getElementById('library-modal');
    if (modal) {
        modal.classList.add('hidden');
        app.showGreenOverlay(false);
    }
};
const zikirNotebookApp = {
    notes: [],

    init() {
        const saved = localStorage.getItem('dm_zikir_notes');
        if (saved) {
            this.notes = JSON.parse(saved);
        }
    },

    saveNote(zikirName, count, target) {
        const now = new Date();
        const note = {
            id: Date.now(),
            zikirName: zikirName,
            count: count,
            target: target,
            date: now.toLocaleDateString('tr-TR'),
            time: now.toLocaleTimeString('tr-TR'),
            timestamp: now.getTime()
        };
        this.notes.unshift(note);
        this.saveToStorage();
    },

    saveToStorage() {
        localStorage.setItem('dm_zikir_notes', JSON.stringify(this.notes));
    },

    loadNotes() {
        this.init();
        const container = document.getElementById('zikir-notebook-content');
        if (!container) return;

        if (this.notes.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--text-muted);">
                    <i class="fa-solid fa-note-sticky" style="font-size: 48px; opacity: 0.2; margin-bottom: 15px;"></i>
                    <p>Henüz kayıtlı zikir notunuz yok.</p>
                    <p style="font-size: 12px; margin-top: 10px;">Zikirlerinizi sıfırladığınızda otomatik olarak buraya kaydedilecek.</p>
                </div>
            `;
            return;
        }

        let html = '';
        this.notes.forEach(note => {
            const targetText = note.target > 0 ? note.target : 'Sınırsız';
            html += `
                <div class="content-card" style="margin-bottom: 15px; padding: 15px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-left: 4px solid var(--gold-primary);">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                        <h4 style="color: var(--gold-primary); margin: 0;">${note.zikirName}</h4>
                        <button onclick="zikirNotebookApp.deleteNote(${note.id})" style="background: none; border: none; color: #e53935; cursor: pointer; padding: 4px;"><i class="fa-solid fa-trash"></i></button>
                    </div>
                    <div style="font-size: 14px; color: var(--text-main); margin-bottom: 5px;">
                        <strong>Sayı:</strong> ${note.count} / ${targetText}
                    </div>
                    <div style="font-size: 12px; color: var(--text-muted);">
                        <i class="fa-solid fa-calendar"></i> ${note.date} | <i class="fa-solid fa-clock"></i> ${note.time}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },

    deleteNote(id) {
        if (confirm('Bu notu silmek istediğinize emin misiniz?')) {
            this.notes = this.notes.filter(note => note.id !== id);
            this.saveToStorage();
            this.loadNotes();
        }
    }
};

// ============ ARKA PLAN EDITÖR APP ============
const bgEditorApp = {
    canvas: null,
    fabricCanvas: null,
    canvasWidth: 600,
    canvasHeight: 400,
    imageCounter: 0, // Her resim için benzersiz ID

    init() {
        this.canvas = document.getElementById('bg-editor-canvas');
        if (!this.canvas) return;

        // Canvas boyutlarını ekran genişliğine göre dinamik ayarla
        const containerWidth = this.canvas.parentElement.clientWidth - 40; // padding
        const maxWidth = Math.min(containerWidth, 600);
        const aspectRatio = 3 / 2;
        
        this.canvasWidth = maxWidth;
        this.canvasHeight = Math.floor(maxWidth / aspectRatio);

        // Canvas boyutlarını ayarla
        this.canvas.width = this.canvasWidth;
        this.canvas.height = this.canvasHeight;

        // Fabric.js canvas'ı başlat - sadece bir kez
        if (typeof fabric !== 'undefined' && !this.fabricCanvas) {
            this.fabricCanvas = new fabric.Canvas('bg-editor-canvas', {
                width: this.canvasWidth,
                height: this.canvasHeight,
                backgroundColor: '#1a1a1a',
                preserveObjectStacking: true,
                selection: true, // Çoklu seçimi etkinleştir
                selectable: true, // Nesnelerin seçilebilir olmasını sağla
                isDrawingMode: false
            });

            // Sol tık olayını engelle - sadece seçim için kullan
            this.fabricCanvas.on('mouse:down', (options) => {
                if (options.button === 3) {
                    // Sağ tık engelle
                    options.e.preventDefault();
                    options.e.stopPropagation();
                    return false;
                }
                // Sol tık için özel bir işlem yapma, fabric.js'in default seçim davranışını kullan
                console.log('Canvas sol tıklandı - loadCurrentBackground çağrılmıyor');
            });

            // Mevcut arka planı SADECE İLK AÇILIŞTA YÜKLE
            // Canvas'a tıklayınca tekrar yüklemeyi engelle
            if (!this._loaded) {
                console.log('İlk açılış - loadCurrentBackground çağrılıyor');
                this.loadCurrentBackground();
                this._loaded = true;
            } else {
                console.log('Canvas zaten yüklendi, tekrar yüklenmiyor');
            }
        } else if (this.fabricCanvas) {
            console.log('Canvas zaten mevcut, yeniden oluşturulmuyor');
        }
    },

    loadCurrentBackground() {
        if (!this.fabricCanvas) return;
        
        console.log('loadCurrentBackground çağrıldı');
        
        // Önce canvas'ı temizle
        this.fabricCanvas.clear();
        this.fabricCanvas.setBackgroundColor('#1a1a1a', this.fabricCanvas.renderAll.bind(this.fabricCanvas));
        
        // Canvas kontrol noktalarını yeniden etkinleştir
        this.fabricCanvas.selection = true;
        
        // LocalStorage'dan kayıtlı resimleri yükle
        const savedImages = localStorage.getItem('dm_bg_editor_images');
        console.log('Kayıtlı resimler:', savedImages);
        
        if (savedImages) {
            try {
                const images = JSON.parse(savedImages);
                console.log('Yüklenecek resim sayısı:', images.length);
                images.forEach(imgData => {
                    fabric.Image.fromURL(imgData.src, (img) => {
                        if (img) {
                            img.set({
                                id: imgData.id,
                                left: imgData.left,
                                top: imgData.top,
                                scaleX: imgData.scaleX,
                                scaleY: imgData.scaleY,
                                originX: imgData.originX || 'left',
                                originY: imgData.originY || 'top',
                                angle: imgData.angle || 0,
                                // Kontrol noktalarını etkinleştir
                                hasControls: true,
                                hasBorders: true,
                                selectable: true,
                                transparentCorners: false,
                                cornerColor: '#d4af37',
                                cornerStrokeColor: '#1a1a1a',
                                borderColor: '#d4af37',
                                cornerSize: 10,
                                padding: 5,
                                // Rotasyon kontrolü
                                hasRotatingPoint: true,
                                rotatingPointOffset: 30,
                                // Tüm kontrol noktalarını etkinleştir
                                lockMovementX: false,
                                lockMovementY: false,
                                lockRotation: false,
                                lockScalingX: false,
                                lockScalingY: false,
                                lockUniScaling: false
                            });
                            
                            // Koordinatları sıfırlayıp yeniden hesapla
                            img.setCoords();
                            
                            this.fabricCanvas.add(img);
                            
                            // Nesneye event listener'ları dinamik olarak bağla
                            img.on('selected', () => {
                                console.log('Resim seçildi - kontrol noktaları aktif');
                                img.setCoords();
                                this.fabricCanvas.renderAll();
                            });
                            
                            img.on('modified', () => {
                                console.log('Resim değiştirildi - localStorage güncelleniyor');
                                img.setCoords();
                                this.saveCanvasImages();
                            });
                        }
                    });
                });
                this.imageCounter = images.length;
                this.fabricCanvas.requestRenderAll();
            } catch (e) {
                console.error('Resimler yüklenirken hata:', e);
            }
        } else {
            console.log('Kayıtlı resim bulunamadı');
        }
    },

    handleImageUpload(event) {
        const files = Array.from(event.target.files);
        if (!files.length || !this.fabricCanvas) return;

        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                fabric.Image.fromURL(e.target.result, (img) => {
                    if (img) {
                        // Her resme benzersiz ID ver
                        this.imageCounter++;
                        
                        // Canvas boyutlarını kontrol et ve gerekirse yeniden ayarla
                        if (!this.canvasWidth || !this.canvasHeight) {
                            this.canvasWidth = this.fabricCanvas.width;
                            this.canvasHeight = this.fabricCanvas.height;
                        }
                        
                        // Resmi canvas genişliğine göre ölçekle - daha büyük başla
                        const maxSize = Math.min(this.canvasWidth, this.canvasHeight) * 0.6; // Canvas boyutunun %60'ı
                        const scale = Math.min(maxSize / img.width, maxSize / img.height);
                        
                        // Canvas kontrol noktalarını yeniden etkinleştir
                        this.fabricCanvas.selection = true;
                        
                        img.set({
                            id: `img_${this.imageCounter}_${Date.now()}`,
                            // Resmi canvas ortasına yerleştir
                            left: this.canvasWidth / 2,
                            top: this.canvasHeight / 2,
                            scaleX: scale,
                            scaleY: scale,
                            originX: 'center',
                            originY: 'center',
                            // Kontrol noktalarını etkinleştir
                            hasControls: true,
                            hasBorders: true,
                            selectable: true,
                            transparentCorners: false,
                            cornerColor: '#d4af37',
                            cornerStrokeColor: '#1a1a1a',
                            borderColor: '#d4af37',
                            cornerSize: 10,
                            padding: 5,
                            // Rotasyon kontrolü
                            hasRotatingPoint: true,
                            rotatingPointOffset: 30,
                            // Tüm kontrol noktalarını etkinleştir
                            lockMovementX: false,
                            lockMovementY: false,
                            lockRotation: false,
                            lockScalingX: false,
                            lockScalingY: false,
                            lockUniScaling: false
                        });
                        
                        // Koordinatları sıfırlayıp yeniden hesapla
                        img.setCoords();
                        
                        this.fabricCanvas.add(img);
                        this.fabricCanvas.setActiveObject(img);
                        
                        // Canvas'ı güncelle ve kontrol noktalarını yeniden bağla
                        this.fabricCanvas.renderAll();
                        
                        // Nesneye event listener'ları dinamik olarak bağla
                        img.on('selected', () => {
                            console.log('Resim seçildi - kontrol noktaları aktif');
                            img.setCoords();
                            this.fabricCanvas.renderAll();
                        });
                        
                        img.on('modified', () => {
                            console.log('Resim değiştirildi - localStorage güncelleniyor');
                            img.setCoords();
                            this.saveCanvasImages();
                        });
                        
                        // Resimleri localStorage'a kaydet
                        this.saveCanvasImages();
                    }
                });
            };
            reader.readAsDataURL(file);
        });

        // Input'u temizle - aynı resmin tekrar yüklenmesini sağlar
        event.target.value = '';
    },

    saveCanvasImages() {
        if (!this.fabricCanvas) return;
        
        const images = [];
        this.fabricCanvas.getObjects().forEach(obj => {
            if (obj.type === 'image') {
                images.push({
                    id: obj.id,
                    src: obj.toDataURL(),
                    left: obj.left,
                    top: obj.top,
                    scaleX: obj.scaleX,
                    scaleY: obj.scaleY
                });
            }
        });
        
        localStorage.setItem('dm_bg_editor_images', JSON.stringify(images));
    },

    deleteSelected() {
        if (!this.fabricCanvas) return;
        
        // Seçili nesneleri al
        const activeObjects = this.fabricCanvas.getActiveObjects();
        
        console.log('Seçili nesneler:', activeObjects);
        
        if (activeObjects && activeObjects.length > 0) {
            // Tüm seçili nesneleri sil
            activeObjects.forEach(obj => {
                this.fabricCanvas.remove(obj);
            });
            this.fabricCanvas.discardActiveObject();
            this.fabricCanvas.requestRenderAll();
            // Canvas seçim özelliklerini yeniden etkinleştir
            this.fabricCanvas.selection = true;
            // Kalan tüm nesnelerin kontrol noktalarını yeniden etkinleştir
            this.fabricCanvas.getObjects().forEach(obj => {
                obj.set({
                    hasControls: true,
                    hasBorders: true,
                    selectable: true,
                    lockMovementX: false,
                    lockMovementY: false,
                    lockRotation: false,
                    lockScalingX: false,
                    lockScalingY: false,
                    lockUniScaling: false
                });
                obj.setCoords();
            });
            this.fabricCanvas.requestRenderAll();
            // LocalStorage'ı güncelle
            this.saveCanvasImages();
        } else {
            // Alternatif: getActiveObject() ile tekli seçimi dene
            const activeObject = this.fabricCanvas.getActiveObject();
            console.log('Tekil seçili nesne:', activeObject);
            
            if (activeObject) {
                this.fabricCanvas.remove(activeObject);
                this.fabricCanvas.discardActiveObject();
                this.fabricCanvas.requestRenderAll();
                // Canvas seçim özelliklerini yeniden etkinleştir
                this.fabricCanvas.selection = true;
                // Kalan tüm nesnelerin kontrol noktalarını yeniden etkinleştir
                this.fabricCanvas.getObjects().forEach(obj => {
                    obj.set({
                        hasControls: true,
                        hasBorders: true,
                        selectable: true,
                        lockMovementX: false,
                        lockMovementY: false,
                        lockRotation: false,
                        lockScalingX: false,
                        lockScalingY: false,
                        lockUniScaling: false
                    });
                    obj.setCoords();
                });
                this.fabricCanvas.requestRenderAll();
                // LocalStorage'ı güncelle
                this.saveCanvasImages();
            } else {
                alert('Lütfen önce silmek istediğiniz resmi seçin.');
            }
        }
    },

    clearCanvas() {
        if (!this.fabricCanvas) return;
        if (confirm('Tüm resimleri temizlemek istediğinize emin misiniz?')) {
            // Tüm nesneleri sil
            this.fabricCanvas.clear();
            this.fabricCanvas.setBackgroundColor('#1a1a1a', this.fabricCanvas.renderAll.bind(this.fabricCanvas));

            // Canvas seçim özelliklerini yeniden etkinleştir
            this.fabricCanvas.selection = true;

            // Image counter'ı sıfırla
            this.imageCounter = 0;

            // LocalStorage'dan resimleri de sil
            localStorage.removeItem('dm_bg_editor_images');
            
            // _loaded flag'ini sıfırla ki modal tekrar açıldığında boş canvas kalsın
            this._loaded = false;
        }
    },

    saveBackground() {
        if (!this.fabricCanvas) return;

        // Canvas'ı data URL'ye çevir
        const dataURL = this.fabricCanvas.toDataURL({
            format: 'png',
            quality: 0.9
        });

        // Arka planı uygula - canvas'ın ortası arka planın tam ortası olacak
        const cssUrl = `url('${dataURL}')`;
        document.body.style.backgroundImage = cssUrl;
        document.documentElement.style.setProperty('--app-bg-image', cssUrl);
        document.documentElement.style.setProperty('--app-bg-size', 'cover');
        document.documentElement.style.setProperty('--app-bg-position', 'center');
        
        // LocalStorage'a kaydet
        localStorage.setItem('dm_custom_bg', cssUrl);
        localStorage.setItem('dm_bg_size', 'cover');
    },
};


window.onload = () => {
    app.checkLogin();
    app.init();
};

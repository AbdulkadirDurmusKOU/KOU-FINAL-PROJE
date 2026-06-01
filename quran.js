// Kuran-ı Kerim - Diyanet Açık Kaynak API Sistemi
// API: acikkaynakkuran-dev.diyanet.gov.tr

const quranApp = {
    currentPage: 1,
    totalPages: 604,
    currentSura: 1,
    currentAya: 1,
    apiKey: '1174|nSFjOVZkRoCuKWGWjBlo6EHq2vSrk9HZJzIn71Qqb8fa8d8d',
    apiBase: 'https://acikkaynakkuran-dev.diyanet.gov.tr/api',

    // Meal dilleri (çift meal desteği)
    leftLang: 'tr',
    rightLang: 'en',

    // Quran.com translation IDs (meal panelleri için)
    translationMap: { 'tr': 77, 'en': 20, 'fr': 31, 'de': 27, 'es': 83, 'ja': 218, 'zh': 109, 'ru': 45 },
    wordLangMap: { 'tr': 'turkish', 'en': 'english', 'fr': 'french', 'de': 'german', 'es': 'spanish', 'ja': 'japanese', 'zh': 'chinese', 'ru': 'russian' },

    // Cache
    pageCache: {},
    translationCache: {},

    // Rate limiting
    lastRequestTime: 0,
    minRequestInterval: 1000, // 1 saniye

    // Ses oynatıcı
    audioObj: null,
    isPlaying: false,
    currentAudioVerseKey: null,

    // Sure başlangıç sayfaları (standart Mushaf numaraları)
    suraStartPages: [
        1, 2, 50, 77, 106, 128, 151, 177, 187, 208,
        221, 235, 249, 255, 262, 267, 282, 293, 305, 312,
        322, 332, 342, 350, 359, 367, 377, 385, 396, 404,
        411, 415, 418, 428, 434, 440, 446, 453, 458, 467,
        477, 483, 489, 496, 499, 502, 507, 511, 515, 518,
        520, 523, 526, 528, 531, 534, 537, 542, 545, 549,
        551, 553, 554, 556, 558, 560, 562, 564, 566, 568,
        570, 572, 574, 575, 577, 578, 580, 582, 583, 585,
        586, 587, 587, 589, 590, 591, 591, 592, 593, 594,
        595, 595, 596, 596, 597, 597, 598, 598, 599, 599,
        600, 600, 601, 601, 601, 602, 602, 602, 603, 603,
        603, 604, 604, 604
    ],

    async init() {
        try {
            // Cache'i temizle
            this.pageCache = {};
            // API key input'u doldur (görünmez - password)
            const keyInput = document.getElementById('quran-api-key-input');
            if (keyInput) {
                const savedKey = localStorage.getItem('dm_quran_api_key');
                if (savedKey) this.apiKey = savedKey;
                keyInput.value = this.apiKey || '';
            }
            await this.renderPage(this.currentPage);
        } catch (error) {
            console.error('Kuran başlatma hatası:', error);
            this.showError('Kuran yüklenemedi: ' + error.message);
        }
    },

    showError(msg) {
        const container = document.getElementById('pdf-canvas-container');
        if (container) {
            container.innerHTML = `<div style="text-align:center;padding:50px;color:#e74c3c;font-family:Poppins,sans-serif;">
                <i class="fa-solid fa-triangle-exclamation" style="font-size:48px;margin-bottom:20px;display:block;"></i>
                <p>${msg}</p>
            </div>`;
        }
    },

    showLoading() {
        const container = document.getElementById('pdf-canvas-container');
        if (container) {
            container.innerHTML = `<div style="text-align:center;padding:80px;color:var(--gold-primary);font-family:Poppins,sans-serif;">
                <i class="fa-solid fa-spinner fa-spin" style="font-size:48px;margin-bottom:20px;display:block;color:var(--gold-primary);"></i>
                <p style="font-size:16px;opacity:0.8;">Sayfa yükleniyor...</p>
            </div>`;
        }
    },

    async fetchPageVerses(pageNum) {
        if (this.pageCache[pageNum]) return this.pageCache[pageNum];

        // Rate limiting
        const now = Date.now();
        const timeSinceLastRequest = now - this.lastRequestTime;
        if (timeSinceLastRequest < this.minRequestInterval) {
            await new Promise(resolve => setTimeout(resolve, this.minRequestInterval - timeSinceLastRequest));
        }
        this.lastRequestTime = Date.now();

        const headers = {
            'Authorization': `Bearer ${this.apiKey}`,
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        };

        // Diyanet API endpoint denemesi sırası
        const endpoints = [
            `${this.apiBase}/pages/${pageNum}/verses`,
            `${this.apiBase}/verses?page=${pageNum}`,
            `${this.apiBase}/verse?page=${pageNum}`,
            `${this.apiBase}/ayetler?sayfa=${pageNum}`,
            `${this.apiBase}/sayfalar/${pageNum}`,
            `${this.apiBase}/sayfalar/${pageNum}/ayetler`,
            `${this.apiBase}/ayetler?page=${pageNum}`
        ];

        for (let i = 0; i < endpoints.length; i++) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 8000);
                const res = await fetch(endpoints[i], { headers, signal: controller.signal });
                clearTimeout(timeoutId);
                if (!res.ok) continue;
                const data = await res.json();
                console.log(`Diyanet API endpoint ${i+1} başarılı (${endpoints[i]}):`, data);
                // Farklı response yapılarını destekle
                let verses = null;
                if (Array.isArray(data)) {
                    verses = data;
                } else if (data.data && Array.isArray(data.data)) {
                    verses = data.data;
                } else if (data.verses && Array.isArray(data.verses)) {
                    verses = data.verses;
                } else if (data.ayetler && Array.isArray(data.ayetler)) {
                    verses = data.ayetler;
                }
                if (verses && verses.length > 0) {
                    this.pageCache[pageNum] = verses;
                    return verses;
                }
            } catch (err) {
                console.warn(`Diyanet API endpoint ${i+1} başarısız (${endpoints[i]}):`, err.message);
            }
        }

        // Tüm Diyanet endpoint'leri başarısız, Quran.com API ile fallback
        console.warn('Tüm Diyanet API endpoint\'leri başarısız. quran.com API kullanılıyor...');
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000);
            const res2 = await fetch(`https://api.quran.com/api/v4/verses/by_page/${pageNum}?language=ar&words=true&word_fields=text_uthmani&per_page=50`, { signal: controller.signal });
            clearTimeout(timeoutId);
            if (res2.ok) {
                const d2 = await res2.json();
                const verses2 = (d2.verses || []).map(v => ({
                    verse_key: v.verse_key,
                    text_uthmani: v.words ? v.words.filter(w => w.char_type_name === 'word').map(w => w.text_uthmani || w.text).join(' ') : (v.text_uthmani || '')
                }));
                if (verses2.length > 0) {
                    this.pageCache[pageNum] = verses2;
                    return verses2;
                }
            }
        } catch (err2) {
            console.error('quran.com API da başarısız:', err2.message);
        }

        return [];
    },

    async renderPage(pageNum) {
        if (pageNum < 1) pageNum = 1;
        if (pageNum > this.totalPages) pageNum = this.totalPages;
        this.currentPage = pageNum;

        document.getElementById('page-number').textContent = `${pageNum} / ${this.totalPages}`;
        const pageInput = document.getElementById('page-input');
        if (pageInput) pageInput.value = pageNum;

        this.showLoading();

        const verses = await this.fetchPageVerses(pageNum);

        const container = document.getElementById('pdf-canvas-container');
        if (!container) return;

        if (!verses || verses.length === 0) {
            container.innerHTML = this.renderEmptyPage(pageNum);
            this.attachSwipeListeners();
            return;
        }

        container.innerHTML = this.buildPageHTML(verses, pageNum);
        this.attachSwipeListeners();
    },

    attachSwipeListeners() {
        const pageEl = document.querySelector('.quran-page-display');
        if (!pageEl) return;

        let touchstartX = 0;
        let touchendX = 0;
        let touchstartY = 0;
        let touchendY = 0;

        pageEl.addEventListener('touchstart', (e) => {
            touchstartX = e.changedTouches[0].screenX;
            touchstartY = e.changedTouches[0].screenY;
        }, { passive: true });

        pageEl.addEventListener('touchend', (e) => {
            touchendX = e.changedTouches[0].screenX;
            touchendY = e.changedTouches[0].screenY;
            handleSwipe();
        }, { passive: true });

        const handleSwipe = () => {
            const diffX = touchendX - touchstartX;
            const diffY = touchendY - touchstartY;

            if (Math.abs(diffX) > 40 && Math.abs(diffY) < 80) {
                if (diffX > 0) {
                    // Swipe Right -> Next Page (kullanıcı isteği)
                    if (this.currentPage < this.totalPages) {
                        pageEl.style.transform = 'translateX(100%)';
                        pageEl.style.opacity = '0';
                        pageEl.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
                        setTimeout(() => {
                            this.nextPage();
                        }, 250);
                    }
                } else {
                    // Swipe Left -> Prev Page (kullanıcı isteği)
                    if (this.currentPage > 1) {
                        pageEl.style.transform = 'translateX(-100%)';
                        pageEl.style.opacity = '0';
                        pageEl.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
                        setTimeout(() => {
                            this.prevPage();
                        }, 250);
                    }
                }
            }
        };
    },

    buildPageHTML(verses, pageNum) {
        const suraNames = ["Fâtiha","Bakara","Âl-i İmrân","Nisâ","Mâide","En'âm","A'râf","Enfâl","Tevbe","Yûnus","Hûd","Yûsuf","Ra'd","İbrâhîm","Hicr","Nahl","İsrâ","Kehf","Meryem","Tâhâ","Enbiyâ","Hac","Mü'minûn","Nûr","Furkân","Şuarâ","Neml","Kasas","Ankebût","Rûm","Lokmân","Secde","Ahzâb","Sebe","Fâtır","Yâsîn","Saffât","Sâd","Zümer","Mü'min","Fussilet","Şûrâ","Zuhruf","Duhân","Câsiye","Ahkâf","Muhammed","Fetih","Hucurât","Kâf","Zâriyât","Tûr","Necm","Kamer","Rahmân","Vâkıa","Hadîd","Mücâdele","Haşr","Mümtehine","Saff","Cum'a","Münâfikûn","Teğâbün","Talâk","Tahrîm","Mülk","Kalem","Hâkka","Me'âric","Nûh","Cin","Müzzemmil","Müddessir","Kıyâmet","İnsân","Mürselât","Nebe","Nâziât","Abese","Tekvîr","İnfitâr","Mutaffifîn","İnşikâk","Burûc","Târık","A'lâ","Gâşiye","Fecr","Beled","Şems","Leyl","Duhâ","İnşirâh","Tîn","Alak","Kadr","Beyyine","Zilzâl","Âdiyât","Kâria","Tekâsür","Asr","Hümeze","Fîl","Kureyş","Mâûn","Kevser","Kâfirûn","Nasr","Mesed","İhlâs","Felak","Nâs"];

        let html = `<div class="quran-page-display">`;
        let isBodyOpen = false;

        verses.forEach(verse => {
            const verseKey = verse.verse_key || `${verse.chapter_number}:${verse.verse_number}`;
            const [suraNum, ayaNum] = verseKey.split(':').map(Number);
            const arabicText = verse.text_uthmani || verse.text || (verse.words ? verse.words.map(w => w.text_uthmani || w.text).join(' ') : '');

            // Eğer ayet surenin ilk ayetiyse (1. ayet), sure başlığı ekle
            if (ayaNum === 1) {
                // Eğer halihazırda açık bir text-body varsa kapat
                if (isBodyOpen) {
                    html += `</div>`;
                    isBodyOpen = false;
                }

                const suraName = suraNames[suraNum - 1] || `Sure ${suraNum}`;
                html += `
                <div class="quran-sura-header">
                    <div class="sura-header-decoration">
                        <div class="sura-header-ornament-left">✦</div>
                        <div class="sura-header-ornament-right">✦</div>
                    </div>
                    <div class="sura-header-name">${suraName} Suresi</div>
                    <div class="sura-header-ar">${this.getSuraArabicName(suraNum)}</div>
                    <div class="sura-header-border"></div>
                    ${suraNum !== 1 && suraNum !== 9 ? '<div class="bismillah-text">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</div>' : ''}
                </div>`;
            }

            // Text-body açık değilse yeni bir kart aç
            if (!isBodyOpen) {
                html += `<div class="quran-text-body" dir="rtl">`;
                isBodyOpen = true;
            }

            html += `
            <span class="quran-verse-span" data-verse-key="${verseKey}" onclick="quranApp.playVerseAudio('${verseKey}')">
                ${arabicText}
                <span class="aya-number-badge">${this.toArabicNum(ayaNum)}</span>
            </span> `;
        });

        // Açık kalan text-body kartını kapat
        if (isBodyOpen) {
            html += `</div>`;
        }

        // Sayfa numarası
        html += `<div class="quran-page-num">${pageNum}</div>`;
        html += `</div>`;
        return html;
    },

    renderEmptyPage(pageNum) {
        return `<div class="quran-page-display">
            <div style="text-align:center;padding:80px;color:var(--gold-primary);opacity:0.6;">
                <i class="fa-solid fa-book-quran" style="font-size:64px;margin-bottom:20px;display:block;"></i>
                <p>Sayfa ${pageNum}</p>
            </div>
            <div class="quran-page-num">${pageNum}</div>
        </div>`;
    },

    getSuraArabicName(num) {
        const names = ["الْفَاتِحَة","الْبَقَرَة","آلِ عِمْرَانَ","النِّسَاء","الْمَائِدَة","الْأَنْعَام","الْأَعْرَاف","الْأَنْفَال","التَّوْبَة","يُونُس","هُود","يُوسُف","الرَّعْد","إِبْرَاهِيم","الْحِجْر","النَّحْل","الْإِسْرَاء","الْكَهْف","مَرْيَم","طَه","الْأَنْبِيَاء","الْحَج","الْمُؤْمِنُون","النُّور","الْفُرْقَان","الشُّعَرَاء","النَّمْل","الْقَصَص","الْعَنْكَبُوت","الرُّوم","لُقْمَان","السَّجْدَة","الْأَحْزَاب","سَبَأ","فَاطِر","يس","الصَّافَّات","ص","الزُّمَر","غَافِر","فُصِّلَتْ","الشُّورَى","الزُّخْرُف","الدُّخَان","الْجَاثِيَة","الْأَحْقَاف","مُحَمَّد","الْفَتْح","الْحُجُرَات","ق","الذَّارِيَات","الطُّور","النَّجْم","الْقَمَر","الرَّحْمَن","الْوَاقِعَة","الْحَدِيد","الْمُجَادَلَة","الْحَشْر","الْمُمْتَحَنَة","الصَّف","الْجُمُعَة","الْمُنَافِقُون","التَّغَابُن","الطَّلَاق","التَّحْرِيم","الْمُلْك","الْقَلَم","الْحَاقَّة","الْمَعَارِج","نُوح","الْجِن","الْمُزَّمِّل","الْمُدَّثِّر","الْقِيَامَة","الْإِنْسَان","الْمُرْسَلَات","النَّبَأ","النَّازِعَات","عَبَسَ","التَّكْوِير","الِانْفِطَار","الْمُطَفِّفِين","الِانْشِقَاق","الْبُرُوج","الطَّارِق","الْأَعْلَى","الْغَاشِيَة","الْفَجْر","الْبَلَد","الشَّمْس","اللَّيْل","الضُّحَى","الشَّرْح","التِّين","الْعَلَق","الْقَدْر","الْبَيِّنَة","الزَّلْزَلَة","الْعَادِيَات","الْقَارِعَة","التَّكَاثُر","الْعَصْر","الْهُمَزَة","الْفِيل","قُرَيْش","الْمَاعُون","الْكَوْثَر","الْكَافِرُون","النَّصْر","الْمَسَد","الْإِخْلَاص","الْفَلَق","النَّاس"];
        return names[num - 1] || '';
    },

    toArabicNum(n) {
        const digits = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
        return String(n).split('').map(d => digits[parseInt(d)] || d).join('');
    },

    // Meal verilerini yükle (Quran.com API)
    async loadTranslations(pageNum) {
        const leftTransId = this.translationMap[this.leftLang] || 77;
        const rightTransId = this.translationMap[this.rightLang] || 20;

        const fetchTrans = async (lang, transId) => {
            const cacheKey = `${pageNum}_${lang}`;
            if (this.translationCache[cacheKey]) return this.translationCache[cacheKey];
            try {
                const wordLang = this.wordLangMap[lang] || 'english';
                const res = await fetch(`https://api.quran.com/api/v4/verses/by_page/${pageNum}?language=${lang}&words=true&word_fields=text_uthmani&word_translation_language=${wordLang}&translations=${transId}&per_page=50`);
                if (!res.ok) throw new Error('API hatası');
                const d = await res.json();
                this.translationCache[cacheKey] = d.verses || [];
                return d.verses || [];
            } catch (e) { return []; }
        };

        const [leftVerses, rightVerses] = await Promise.all([
            fetchTrans(this.leftLang, leftTransId),
            fetchTrans(this.rightLang, rightTransId)
        ]);
        this.renderTranslations(leftVerses, rightVerses);
    },

    renderTranslations(leftVerses, rightVerses) {
        const leftEl = document.getElementById('left-translation');
        const rightEl = document.getElementById('right-translation');

        // Meal açılınca islami koyu premium arka plan uygula
        const mealBg = 'radial-gradient(ellipse at 20% 30%, #1a3a4c 0%, #0a1a20 40%), radial-gradient(ellipse at 80% 70%, #1e4a5c 0%, #0a1a20 40%), linear-gradient(135deg, #0a1a20 0%, #1a3a4c 50%, #0d2830 100%)';
        document.documentElement.style.setProperty('--app-bg-image', mealBg);
        document.body.style.backgroundImage = mealBg;

        if (leftEl) leftEl.innerHTML = leftVerses.map(v => `
            <div class="verse-item" data-verse-key="${v.verse_key}" onclick="quranApp.playVerseAudio('${v.verse_key}')">
                <div class="verse-number">${v.verse_key}</div>
                <div class="verse-text">${v.translations?.[0]?.text?.replace(/<[^>]*>/g,'') || ''}</div>
                <div class="verse-audio-btn"><i class="fa-solid fa-play"></i></div>
            </div>`).join('');
        if (rightEl) rightEl.innerHTML = rightVerses.map(v => `
            <div class="verse-item" data-verse-key="${v.verse_key}" onclick="quranApp.playVerseAudio('${v.verse_key}')">
                <div class="verse-number">${v.verse_key}</div>
                <div class="verse-text">${v.translations?.[0]?.text?.replace(/<[^>]*>/g,'') || ''}</div>
                <div class="verse-audio-btn"><i class="fa-solid fa-play"></i></div>
            </div>`).join('');
    },

    playVerseAudio(verseKey) {
        if (typeof mealApp !== 'undefined') mealApp.stopAudio();
        const [s, a] = verseKey.split(':').map(Number);
        const url = `https://everyayah.com/data/Alafasy_128kbps/${String(s).padStart(3,'0')}${String(a).padStart(3,'0')}.mp3`;
        if (this.audioObj) { this.audioObj.pause(); this.audioObj = null; }
        this.audioObj = new Audio(url);
        this.audioObj.play().catch(e => console.log('Audio autoplay prevented'));
        this.currentAudioVerseKey = verseKey;

        // Highlight
        document.querySelectorAll('.quran-verse-span').forEach(el => el.classList.remove('playing'));
        const target = document.querySelector(`[data-verse-key="${verseKey}"]`);
        if (target) {
            target.classList.add('playing');
            target.scrollIntoView({behavior: 'smooth', block: 'center'});
        }

        this.audioObj.onended = () => {
            const [currentSura, currentAya] = verseKey.split(':').map(Number);
            const currentEl = document.querySelector(`[data-verse-key="${verseKey}"]`);
            if (currentEl && currentEl.nextElementSibling && currentEl.nextElementSibling.classList.contains('quran-verse-span')) {
                const nextKey = currentEl.nextElementSibling.getAttribute('data-verse-key');
                const [nextSura, nextAya] = nextKey.split(':').map(Number);
                if (nextSura !== currentSura) {
                    this.stopAudio();
                    return;
                }
                this.playVerseAudio(nextKey);
            } else {
                // Sonraki sayfaya geç
                this.nextPage().then(() => {
                    setTimeout(() => {
                        const firstVerse = document.querySelector('.quran-verse-span');
                        if (firstVerse) {
                            const nextKey = firstVerse.getAttribute('data-verse-key');
                            const [nextSura, nextAya] = nextKey.split(':').map(Number);
                            if (nextSura !== currentSura) {
                                this.stopAudio();
                                return;
                            }
                            this.playVerseAudio(nextKey);
                        } else {
                            this.stopAudio();
                        }
                    }, 800); // Sayfanın yüklenmesini bekle
                });
            }
        };
    },

    stopAudio() {
        if (this.audioObj) { this.audioObj.pause(); this.audioObj = null; }
        this.currentAudioVerseKey = null;
        document.querySelectorAll('.quran-verse-span').forEach(el => el.classList.remove('playing'));
    },

    setLeftLang(lang) { this.leftLang = lang; this.loadTranslations(this.currentPage); },
    setRightLang(lang) { this.rightLang = lang; this.loadTranslations(this.currentPage); },

    async nextPage() { if (this.currentPage < this.totalPages) return this.renderPage(this.currentPage + 1); },
    async prevPage() { if (this.currentPage > 1) return this.renderPage(this.currentPage - 1); },
    async goToPage(pageNum) { if (pageNum >= 1 && pageNum <= this.totalPages) return this.renderPage(pageNum); },

    toggleLeftTranslation() {
        const panel = document.getElementById('left-panel');
        panel.classList.toggle('hidden');
        if (!panel.classList.contains('hidden')) this.loadTranslations(this.currentPage);
    },
    toggleRightTranslation() {
        const panel = document.getElementById('right-panel');
        panel.classList.toggle('hidden');
        if (!panel.classList.contains('hidden')) this.loadTranslations(this.currentPage);
    },
    updateMobileClasses() {},

    showSuraSelector() {
        const modal = document.getElementById('sura-selector-modal');
        const body = document.getElementById('sura-selector-body');
        const suraNames = ["Fatiha","Bakara","Âl-i İmrân","Nisâ","Mâide","En'âm","A'râf","Enfâl","Tevbe","Yûnus","Hûd","Yûsuf","Ra'd","İbrâhîm","Hicr","Nahl","İsrâ","Kehf","Meryem","Tâhâ","Enbiyâ","Hac","Mü'minûn","Nûr","Furkân","Şuarâ","Neml","Kasas","Ankebût","Rûm","Lokmân","Secde","Ahzâb","Sebe","Fâtır","Yâsîn","Saffât","Sâd","Zümer","Mü'min","Fussilet","Şûrâ","Zuhruf","Duhân","Câsiye","Ahkâf","Muhammed","Fetih","Hucurât","Kâf","Zâriyât","Tûr","Necm","Kamer","Rahmân","Vâkıa","Hadîd","Mücâdele","Haşr","Mümtehine","Saff","Cum'a","Münâfikûn","Teğâbün","Talâk","Tahrîm","Mülk","Kalem","Hâkka","Me'âric","Nûh","Cin","Müzzemmil","Müddessir","Kıyâmet","İnsân","Mürselât","Nebe","Nâziât","Abese","Tekvîr","İnfitâr","Mutaffifîn","İnşikâk","Burûc","Târık","A'lâ","Gâşiye","Fecr","Beled","Şems","Leyl","Duhâ","İnşirâh","Tîn","Alak","Kadr","Beyyine","Zilzâl","Âdiyât","Kâria","Tekâsür","Asr","Hümeze","Fîl","Kureyş","Mâûn","Kevser","Kâfirûn","Nasr","Mesed","İhlâs","Felak","Nâs"];
        body.innerHTML = suraNames.map((name, i) => `
            <button onclick="quranApp.goToSura(${i+1})" style="padding:12px;background:rgba(201,162,39,0.1);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;transition:all 0.2s;text-align:left;color:var(--text-main);font-family:Poppins,sans-serif;">
                <span style="font-weight:700;color:var(--gold-primary);">${i+1}.</span> ${name}
            </button>`).join('');
        modal.classList.remove('hidden');
    },

    goToSura(suraNum) {
        const startPage = this.suraStartPages[suraNum - 1] || 1;
        this.goToPage(startPage);
        document.getElementById('sura-selector-modal').classList.add('hidden');
    },

    // API Key güncelle ve kaydet
    updateApiKey(value) {
        if (!value || !value.trim()) return;
        this.apiKey = value.trim();
        this.pageCache = {}; // Cache'i temizle, yeni key ile yeniden çek
        localStorage.setItem('dm_quran_api_key', this.apiKey);
    },

    // API Key göster / gizle toggle
    toggleApiKeyVisibility() {
        const input = document.getElementById('quran-api-key-input');
        const icon = document.getElementById('quran-eye-icon');
        if (!input || !icon) return;
        if (input.type === 'password') {
            input.type = 'text';
            icon.className = 'fa-solid fa-eye';
        } else {
            input.type = 'password';
            icon.className = 'fa-solid fa-eye-slash';
        }
    }
};

window.addEventListener('DOMContentLoaded', () => { /* Kuran açıldığında init çağrılacak */ });

const mealApp = {
    currentPage: 1,
    totalPages: 604,
    currentLang: 'tr',
    translationMap: { 'tr': 77, 'en': 20, 'fr': 31, 'de': 27, 'es': 83, 'ja': 218, 'zh': 109, 'ru': 45 },
    
    audioObj: null,
    currentAudioVerseKey: null,
    cache: {},

    async init(page = 1) {
        this.currentPage = page;
        const select = document.getElementById('meal-lang-select');
        if (select) this.currentLang = select.value;
        await this.renderPage(this.currentPage);
    },

    setLanguage(lang) {
        this.currentLang = lang;
        this.renderPage(this.currentPage);
    },

    async renderPage(pageNum) {
        if (pageNum < 1) pageNum = 1;
        if (pageNum > this.totalPages) pageNum = this.totalPages;
        this.currentPage = pageNum;
        
        const pageNumEl = document.getElementById('meal-page-number');
        if(pageNumEl) pageNumEl.textContent = `${pageNum} / ${this.totalPages}`;
        
        const pageInput = document.getElementById('meal-page-input');
        if (pageInput) pageInput.value = pageNum;

        const container = document.getElementById('meal-full-content');
        if(!container) return;
        
        container.innerHTML = `<div style="text-align:center;padding:80px;color:var(--gold-primary);"><i class="fa-solid fa-spinner fa-spin" style="font-size:48px; margin-bottom:20px; display:block;"></i><p>Yükleniyor...</p></div>`;

        const transId = this.translationMap[this.currentLang] || 77;
        const cacheKey = `${pageNum}_${this.currentLang}`;
        
        let verses = [];
        if (this.cache[cacheKey]) {
            verses = this.cache[cacheKey];
        } else {
            try {
                const res = await fetch(`https://api.quran.com/api/v4/verses/by_page/${pageNum}?language=${this.currentLang}&translations=${transId}&per_page=50`);
                if (!res.ok) throw new Error('API Error');
                const data = await res.json();
                verses = data.verses || [];
                this.cache[cacheKey] = verses;
            } catch (e) {
                container.innerHTML = `<div style="text-align:center;padding:50px;color:#e74c3c;"><i class="fa-solid fa-triangle-exclamation" style="font-size:48px; margin-bottom:20px; display:block;"></i><p>Meal yüklenemedi.</p></div>`;
                return;
            }
        }

        if (verses.length === 0) {
            container.innerHTML = `<p style="text-align:center; color:var(--text-muted); margin-top:50px;">Sayfa ${pageNum} boş.</p>`;
            return;
        }

        container.innerHTML = verses.map(v => {
            const text = v.translations?.[0]?.text?.replace(/<[^>]*>/g,'') || '';
            return `
            <div class="verse-item meal-verse-item" data-verse-key="${v.verse_key}" style="padding:20px; margin-bottom:15px; background:rgba(255,255,255,0.03); border-left:3px solid var(--gold-primary); border-radius:8px; cursor:pointer; transition:all 0.3s ease;" onclick="mealApp.playVerseAudio('${v.verse_key}')">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                    <strong style="color:var(--gold-primary); font-size:16px;">Ayet ${v.verse_key}</strong>
                    <button class="btn-icon" style="font-size:12px; padding:6px 12px; background:var(--glass-bg);"><i class="fa-solid fa-play"></i></button>
                </div>
                <div class="meal-text">${text}</div>
            </div>`;
        }).join('');
    },

    playVerseAudio(verseKey) {
        if (typeof quranApp !== 'undefined') quranApp.stopAudio();
        const [s, a] = verseKey.split(':').map(Number);
        const url = `https://everyayah.com/data/Alafasy_128kbps/${String(s).padStart(3,'0')}${String(a).padStart(3,'0')}.mp3`;
        if (this.audioObj) { this.audioObj.pause(); this.audioObj = null; }
        this.audioObj = new Audio(url);
        this.audioObj.play().catch(e => console.log('Audio autoplay prevented'));
        this.currentAudioVerseKey = verseKey;

        document.querySelectorAll('.meal-verse-item').forEach(el => {
            el.style.borderLeftColor = 'var(--gold-primary)';
            const txt = el.querySelector('.meal-text');
            if(txt) txt.style.color = 'var(--text-main)';
        });
        const target = document.querySelector(`.meal-verse-item[data-verse-key="${verseKey}"]`);
        if (target) {
            target.style.borderLeftColor = '#4CAF50';
            const txt = target.querySelector('.meal-text');
            if(txt) txt.style.color = '#ff4444';
            target.scrollIntoView({behavior: 'smooth', block: 'center'});
        }

        this.audioObj.onended = () => {
            const [currentSura, currentAya] = verseKey.split(':').map(Number);
            const currentEl = document.querySelector(`.meal-verse-item[data-verse-key="${verseKey}"]`);
            if (currentEl && currentEl.nextElementSibling && currentEl.nextElementSibling.classList.contains('meal-verse-item')) {
                const nextKey = currentEl.nextElementSibling.getAttribute('data-verse-key');
                const [nextSura, nextAya] = nextKey.split(':').map(Number);
                if (nextSura !== currentSura) {
                    this.stopAudio();
                    return;
                }
                this.playVerseAudio(nextKey);
            } else {
                this.nextPage().then(() => {
                    setTimeout(() => {
                        const firstVerse = document.querySelector('.meal-verse-item');
                        if (firstVerse) {
                            const nextKey = firstVerse.getAttribute('data-verse-key');
                            const [nextSura, nextAya] = nextKey.split(':').map(Number);
                            if (nextSura !== currentSura) {
                                this.stopAudio();
                                return;
                            }
                            this.playVerseAudio(nextKey);
                        } else {
                            this.stopAudio();
                        }
                    }, 800);
                });
            }
        };
    },

    stopAudio() {
        if (this.audioObj) { this.audioObj.pause(); this.audioObj = null; }
        this.currentAudioVerseKey = null;
        document.querySelectorAll('.meal-verse-item').forEach(el => {
            el.style.borderLeftColor = 'var(--gold-primary)';
            const txt = el.querySelector('.meal-text');
            if(txt) txt.style.color = 'var(--text-main)';
        });
    },

    async nextPage() { if (this.currentPage < this.totalPages) return this.renderPage(this.currentPage + 1); },
    async prevPage() { if (this.currentPage > 1) return this.renderPage(this.currentPage - 1); },
    async goToPage(pageNum) { if (pageNum >= 1 && pageNum <= this.totalPages) return this.renderPage(pageNum); }
};

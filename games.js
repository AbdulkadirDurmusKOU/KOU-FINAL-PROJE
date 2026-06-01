// games.js - Nur Bahçesi (Çocuklar İçin Dini Oyunlar ve Etkinlikler)
const gamesApp = {
    quizData: [
        { q: "Peygamber Efendimiz (s.a.v.) hangi şehirde doğmuştur?", a: "Mekke", options: ["Mekke", "Medine", "Kudüs", "İstanbul"] },
        { q: "Kur'an-ı Kerim'in en uzun suresi hangisidir?", a: "Bakara", options: ["Fatiha", "Bakara", "Yasin", "İhlas"] },
        { q: "İslam'ın şartı kaçtır?", a: "5", options: ["3", "4", "5", "6"] },
        { q: "İlk ezanı okuyan sahabe kimdir?", a: "Bilal-i Habeşi", options: ["Hz. Ebubekir", "Hz. Ömer", "Bilal-i Habeşi", "Hz. Ali"] },
        { q: "Allah'ın bir olduğunu ifade eden kelime hangisidir?", a: "Tevhid", options: ["Zikir", "Tevhid", "Şükür", "Dua"] },
        { q: "Peygamberimize ilk vahiy nerede gelmiştir?", a: "Hira Mağarası", options: ["Sevr Mağarası", "Hira Mağarası", "Uhud Dağı", "Kabe"] },
        { q: "Müslümanların ilk kıblesi neresidir?", a: "Mescid-i Aksa", options: ["Kabe", "Mescid-i Nebevi", "Mescid-i Aksa", "Kuba Mescidi"] },
        { q: "Kurban Bayramı hangi ayda kutlanır?", a: "Zilhicce", options: ["Ramazan", "Şevval", "Recep", "Zilhicce"] },
        { q: "Kur'an-ı Kerim kaç sureden oluşur?", a: "114", options: ["100", "110", "114", "120"] },
        { q: "Peygamber Efendimiz kaç yıl yaşadı?", a: "63", options: ["60", "63", "65", "70"] },
        { q: "İslam'ın beş şartından biri hangisidir?", a: "Namaz", options: ["Oruç", "Namaz", "Hac", "Zekat"] },
        { q: "Ramazan ayında hangi ibadet yapılır?", a: "Oruç", options: ["Namaz", "Oruç", "Hac", "Zekat"] },
        { q: "Kabe'nin diğer adı nedir?", a: "Beytullah", options: ["Mescid-i Haram", "Beytullah", "Kudüs", "Mescid-i Aksa"] },
        { q: "Peygamber Efendimiz'in eşi kimdir?", a: "Hz. Hatice", options: ["Hz. Ayşe", "Hz. Hatice", "Hz. Fatıma", "Hz. Hafsa"] },
        { q: "İlk Müslüman kadın kimdir?", a: "Hz. Hatice", options: ["Hz. Ayşe", "Hz. Hatice", "Hz. Fatıma", "Hz. Hafsa"] },
        { q: "İlk Müslüman erkek kimdir?", a: "Hz. Ebubekir", options: ["Hz. Ali", "Hz. Ömer", "Hz. Ebubekir", "Hz. Osman"] },
        { q: "Peygamber Efendimiz kaç çocuk sahibiydi?", a: "7", options: ["5", "6", "7", "8"] },
        { q: "Hicret hangi yılda gerçekleşti?", a: "622", options: ["610", "622", "630", "632"] },
        { q: "Hicret hangi şehre yapıldı?", a: "Medine", options: ["Mekke", "Medine", "Kudüs", "İstanbul"] },
        { q: "Bedir Savaşı hangi yılda yapıldı?", a: "624", options: ["622", "624", "626", "628"] },
        { q: "Uhud Savaçı hangi yılda yapıldı?", a: "625", options: ["624", "625", "626", "627"] },
        { q: "Hendek Savaçı hangi yılda yapıldı?", a: "627", options: ["625", "626", "627", "628"] },
        { q: "Peygamber Efendimiz hangi yılda vefat etti?", a: "632", options: ["630", "631", "632", "633"] },
        { q: "Kur'an-ı Kerim'in en kısa suresi hangisidir?", a: "Kevser", options: ["Fatiha", "İhlas", "Kevser", "Felak"] },
        { q: "Fatiha Suresi kaç ayetten oluşur?", a: "7", options: ["5", "6", "7", "8"] },
        { q: "İhlas Suresi kaç ayetten oluşur?", a: "4", options: ["3", "4", "5", "6"] },
        { q: "Yasin Suresi kaç ayetten oluşur?", a: "83", options: ["70", "83", "90", "100"] },
        { q: "Kur'an-ı Kerim'in ilk ayeti hangisidir?", a: "İkra", options: ["Bakara", "İhlas", "İkra", "Fatiha"] },
        { q: "Peygamber Efendimiz'in babasının adı nedir?", a: "Abdullah", options: ["Abdülmuttalip", "Abdullah", "Hamza", "Abbas"] },
        { q: "Peygamber Efendimiz'in annesinin adı nedir?", a: "Amine", options: ["Hatice", "Amine", "Fatıma", "Hafsa"] },
        { q: "Peygamber Efendimiz'in dedesinin adı nedir?", a: "Abdülmuttalip", options: ["Abdullah", "Abdülmuttalip", "Hamza", "Abbas"] },
        { q: "Peygamber Efendimiz'in amcası kimdir?", a: "Hz. Hamza", options: ["Hz. Ali", "Hz. Hamza", "Hz. Abbas", "Hz. Ömer"] },
        { q: "Peygamber Efendimiz'in damadı kimdir?", a: "Hz. Ali", options: ["Hz. Ali", "Hz. Ömer", "Hz. Osman", "Hz. Ebubekir"] },
        { q: "Dört halifeden ilki kimdir?", a: "Hz. Ebubekir", options: ["Hz. Ebubekir", "Hz. Ömer", "Hz. Osman", "Hz. Ali"] },
        { q: "Dört halifeden ikincisi kimdir?", a: "Hz. Ömer", options: ["Hz. Ebubekir", "Hz. Ömer", "Hz. Osman", "Hz. Ali"] },
        { q: "Dört halifeden üçüncüsü kimdir?", a: "Hz. Osman", options: ["Hz. Ebubekir", "Hz. Ömer", "Hz. Osman", "Hz. Ali"] },
        { q: "Dört halifeden dördüncüsü kimdir?", a: "Hz. Ali", options: ["Hz. Ebubekir", "Hz. Ömer", "Hz. Osman", "Hz. Ali"] },
        { q: "Kur'an-ı Kerim hangi dilde indirildi?", a: "Arapça", options: ["Türkçe", "Arapça", "Farsça", "İngilizce"] },
        { q: "Kur'an-ı Kerim kaç yılda indirildi?", a: "23", options: ["20", "23", "25", "30"] },
        { q: "Peygamber Efendimiz kaç yılda peygamberlik görevini sürdürdü?", a: "23", options: ["20", "23", "25", "30"] },
        { q: "Peygamber Efendimiz kaç peygamberden biridir?", a: "124.000", options: ["100.000", "124.000", "144.000", "200.000"] },
        { q: "Ülü'l-azm peygamber kaç tanedir?", a: "5", options: ["3", "4", "5", "6"] },
        { q: "Ülü'l-azm peygamberlerden biri kimdir?", a: "Hz. Muhammed", options: ["Hz. Adem", "Hz. Muhammed", "Hz. Nuh", "Hz. Musa"] },
        { q: "Hz. Musa hangi kitabı aldı?", a: "Tevrat", options: ["Zebur", "Tevrat", "İncil", "Kur'an"] },
        { q: "Hz. Davud hangi kitabı aldı?", a: "Zebur", options: ["Zebur", "Tevrat", "İncil", "Kur'an"] },
        { q: "Hz. İsa hangi kitabı aldı?", a: "İncil", options: ["Zebur", "Tevrat", "İncil", "Kur'an"] },
        { q: "Hz. Muhammed hangi kitabı aldı?", a: "Kur'an", options: ["Zebur", "Tevrat", "İncil", "Kur'an"] },
        { q: "Kur'an-ı Kerim'in ilk müslümanı kimdir?", a: "Hz. Hatice", options: ["Hz. Ali", "Hz. Ömer", "Hz. Hatice", "Hz. Ebubekir"] },
        { q: "Peygamber Efendimiz'in kızı kimdir?", a: "Hz. Fatıma", options: ["Hz. Ayşe", "Hz. Fatıma", "Hz. Hafsa", "Hz. Zeynep"] },
        { q: "Peygamber Efendimiz'in torunu kimdir?", a: "Hz. Hasan", options: ["Hz. Hasan", "Hz. Hüseyin", "Hz. Ali", "Hz. Ömer"] },
        { q: "Peygamber Efendimiz'in diğer torunu kimdir?", a: "Hz. Hüseyin", options: ["Hz. Hasan", "Hz. Hüseyin", "Hz. Ali", "Hz. Ömer"] },
        { q: "Kur'an-ı Kerim'in ayet sayısı kaçtır?", a: "6666", options: ["6000", "6666", "7000", "7500"] },
        { q: "Kur'an-ı Kerim'in kelime sayısı kaçtır?", a: "77.000", options: ["70.000", "77.000", "80.000", "85.000"] },
        { q: "Kur'an-ı Kerim'in harf sayısı kaçtır?", a: "323.000", options: ["300.000", "323.000", "350.000", "400.000"] }
    ],
    currentQuizIdx: 0,
    score: 0,

    init() {
        this.renderList();
    },

    renderList() {
        const body = document.getElementById('games-content-body');
        if (!body) return;
        const games = [
            { id: 'quiz', name: 'Dini Bilgi Yarışması', icon: 'fa-lightbulb', color: '#FFD700', desc: 'Bilgini test et!' },
            { id: 'match', name: 'Mucize Eşleştirme', icon: 'fa-puzzle-piece', color: '#4CAF50', desc: 'Peygamber ve mucizeler' },
            { id: 'coloring', name: 'Boyama Kitabı', icon: 'fa-palette', color: '#E91E63', desc: 'Hayal dünyanı renklendir' },
            { id: 'names', name: 'Esmaül Hüsna Bulmaca', icon: 'fa-star', color: '#2196F3', desc: 'Allah\'ın güzel isimleri' }
        ];

        let html = `
            <div style="text-align:center; margin-bottom:40px; animation: fadeIn 0.8s ease-out;">
                <h1 style="color:var(--gold-primary); font-size:36px; font-family:'Playfair Display', serif; text-shadow: 0 0 20px var(--gold-glow);">Nur Bahçesi</h1>
                <p style="color:var(--text-muted); font-size:16px;">Sevgili çocuklar, eğlenirken öğrenmeye hazır mısınız?</p>
            </div>
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:30px; max-width:1200px; margin:0 auto; padding:20px;">
        `;

        games.forEach((g, index) => {
            html += `
                <div onclick="gamesApp.start('${g.id}')" style="padding:35px; background:linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%); border:2px solid ${g.color}40; border-radius:24px; transition:all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); cursor:pointer; animation: slideUp 0.6s ease-out forwards; animation-delay: ${index * 0.1}s; opacity:0; transform: translateY(20px); box-shadow:0 8px 32px rgba(0,0,0,0.2);">
                    <div style="width:90px; height:90px; border-radius:50%; background:linear-gradient(135deg, ${g.color}30 0%, ${g.color}15 100%); display:flex; justify-content:center; align-items:center; margin:0 auto 25px; border:3px solid ${g.color}60; box-shadow:0 4px 20px ${g.color}40;">
                        <i class="fa-solid ${g.icon}" style="font-size:40px; color:${g.color};"></i>
                    </div>
                    <h3 style="font-size:20px; margin-bottom:12px; color:${g.color}; font-weight:700; text-align:center;">${g.name}</h3>
                    <p style="font-size:14px; color:var(--text-muted); text-align:center; line-height:1.5;">${g.desc}</p>
                </div>
            `;
        });

        html += `</div>`;
        body.innerHTML = html;
        
        // Add animation keyframes
        if (!document.getElementById('games-animations')) {
            const style = document.createElement('style');
            style.id = 'games-animations';
            style.innerHTML = `
                @keyframes slideUp {
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }
    },

    start(gameId) {
        if (gameId === 'quiz') {
            this.currentQuizIdx = 0;
            this.score = 0;
            // 50 sorudan rastgele 10 soru seç
            this.selectedQuestions = [...this.quizData].sort(() => Math.random() - 0.5).slice(0, 10);
            this.renderQuiz();
        } else if (gameId === 'match') {
            this.renderMatchGame();
        } else if (gameId === 'coloring') {
            this.renderColoring();
        } else {
            this.renderComingSoon(gameId);
        }
    },

    renderComingSoon(gameId) {
        const body = document.getElementById('games-content-body');
        body.innerHTML = `
            <div style="text-align:center; padding:100px 20px; animation: slideUp 0.6s ease-out;">
                <div style="width:120px; height:120px; border-radius:50%; background:linear-gradient(135deg, var(--gold-primary) 0%, var(--gold-glow) 100%); display:flex; justify-content:center; align-items:center; margin:0 auto 30px; box-shadow:0 10px 40px var(--gold-glow);">
                    <i class="fa-solid fa-hourglass-half" style="font-size:50px; color:#1a1a1a;"></i>
                </div>
                <h2 style="color:var(--gold-primary); font-size:28px; font-family:'Playfair Display', serif;">${gameId.toUpperCase()} Yakında!</h2>
                <p style="color:var(--text-muted); max-width:450px; margin:20px auto; font-size:16px; line-height:1.6;">Bu harika oyun şu an hazırlanıyor. Çok yakında seninle olacak!</p>
                <button onclick="gamesApp.renderList()" class="btn-primary" style="margin-top:35px; padding:14px 40px; font-size:16px;">Geri Dön</button>
            </div>
        `;
    },

    renderMatchGame() {
        const body = document.getElementById('games-content-body');
        const matches = [
            { p: "Hz. Musa (a.s)", m: "Denizi ikiye yarması" },
            { p: "Hz. İsa (a.s)", m: "Beşikteyken konuşması" },
            { p: "Hz. Nuh (a.s)", m: "Gemisiyle tufandan kurtuluş" },
            { p: "Hz. Muhammed (s.a.v.)", m: "Ayın ikiye bölünmesi" }
        ];

        let html = `
            <div style="max-width:900px; margin:0 auto; animation: fadeIn 0.6s;">
                <div style="text-align:center; margin-bottom:40px;">
                    <div style="width:80px; height:80px; border-radius:50%; background:linear-gradient(135deg, #4CAF50 0%, #81C784 100%); display:flex; justify-content:center; align-items:center; margin:0 auto 20px; box-shadow:0 8px 24px rgba(76,175,80,0.4);">
                        <i class="fa-solid fa-puzzle-piece" style="font-size:36px; color:white;"></i>
                    </div>
                    <h2 style="color:#4CAF50; font-size:28px; font-family:'Playfair Display', serif;">Peygamber & Mucize Eşleştirme</h2>
                    <p style="color:var(--text-muted); font-size:16px;">Peygamberi seç, sonra mucizesini bul!</p>
                </div>
                <div style="display:grid; grid-template-columns: 1fr 1fr; gap:25px;">
                    <div id="prophets-list" style="display:flex; flex-direction:column; gap:15px;">
                        ${matches.map(m => `<div onclick="gamesApp.selectProphet('${m.p}', this)" style="padding:20px; background:linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%); border:2px solid rgba(255,255,255,0.15); border-radius:16px; cursor:pointer; font-weight:bold; font-size:16px; transition:all 0.3s; text-align:center;">${m.p}</div>`).join('')}
                    </div>
                    <div id="miracles-list" style="display:flex; flex-direction:column; gap:15px;">
                        ${[...matches].sort(() => Math.random() - 0.5).map(m => `<div onclick="gamesApp.selectMiracle('${m.m}', this)" style="padding:20px; background:linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%); border:2px solid rgba(255,255,255,0.15); border-radius:16px; cursor:pointer; transition:all 0.3s; text-align:center;">${m.m}</div>`).join('')}
                    </div>
                </div>
                <div style="text-align:center; margin-top:50px;">
                    <button onclick="gamesApp.renderList()" class="btn-text" style="font-size:15px;">Ana Menüye Dön</button>
                </div>
            </div>
        `;
        body.innerHTML = html;
        this.selectedProphet = null;
    },

    selectProphet(p, el) {
        document.querySelectorAll('#prophets-list div').forEach(b => {
            if (!b.classList.contains('matched')) {
                b.style.borderColor = 'rgba(255,255,255,0.15)';
                b.style.background = 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)';
            }
        });
        el.style.borderColor = '#4CAF50';
        el.style.background = 'linear-gradient(135deg, rgba(76, 175, 80, 0.4) 0%, rgba(76, 175, 80, 0.2) 100%)';
        el.style.boxShadow = '0 0 15px rgba(76, 175, 80, 0.5)';
        this.selectedProphet = p;
        this.selectedProphetEl = el;
    },

    selectMiracle(m, el) {
        if (!this.selectedProphet) { 
            alert("Önce bir peygamber ismi seçmelisin! 😊"); 
            return; 
        }
        
        const correctMatches = {
            "Hz. Musa (a.s)": "Denizi ikiye yarması",
            "Hz. İsa (a.s)": "Beşikteyken konuşması",
            "Hz. Nuh (a.s)": "Gemisiyle tufandan kurtuluş",
            "Hz. Muhammed (s.a.v.)": "Ayın ikiye bölünmesi"
        };

        if (correctMatches[this.selectedProphet] === m) {
            el.style.background = 'linear-gradient(135deg, rgba(76, 175, 80, 0.4) 0%, rgba(76, 175, 80, 0.2) 100%)';
            el.style.borderColor = '#4CAF50';
            el.style.boxShadow = '0 0 15px rgba(76, 175, 80, 0.5)';
            el.innerHTML += ' ✅';
            el.onclick = null;
            el.classList.add('matched');
            
            if (this.selectedProphetEl) {
                this.selectedProphetEl.innerHTML += ' ✅';
                this.selectedProphetEl.onclick = null;
                this.selectedProphetEl.classList.add('matched');
            }
        } else {
            alert("Hımm, sanki bu başka bir mucizeydi. Tekrar dene! 🤔");
            if (this.selectedProphetEl && !this.selectedProphetEl.classList.contains('matched')) {
                this.selectedProphetEl.style.borderColor = 'rgba(255,255,255,0.15)';
                this.selectedProphetEl.style.background = 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)';
                this.selectedProphetEl.style.boxShadow = 'none';
            }
        }
        this.selectedProphet = null;
        this.selectedProphetEl = null;
    },

    renderQuiz() {
        const body = document.getElementById('games-content-body');
        const q = this.selectedQuestions[this.currentQuizIdx];
        if (!q) {
            body.innerHTML = `
                <div style="text-align:center; padding:80px 20px; animation: bounceIn 0.8s;">
                    <div style="font-size:100px; margin-bottom:25px;">🏆</div>
                    <h2 style="color:var(--gold-primary); font-size:32px; font-family:'Playfair Display', serif;">Maşallah! Bahçeyi Bitirdin!</h2>
                    <p style="font-size:22px; margin:25px 0; color:var(--text-main);">Puanın: <span style="font-weight:bold; color:#4CAF50; font-size:28px;">${this.score} / ${this.selectedQuestions.length}</span></p>
                    <div style="display:flex; justify-content:center; gap:20px; margin-top:40px;">
                        <button onclick="gamesApp.start('quiz')" class="btn-primary" style="padding:14px 35px; font-size:16px;">Tekrar Oyna</button>
                        <button onclick="gamesApp.renderList()" class="btn-text" style="padding:14px 35px; font-size:16px;">Diğer Oyunlar</button>
                    </div>
                </div>
            `;
            return;
        }

        body.innerHTML = `
            <div style="max-width:700px; margin:0 auto; padding:25px; animation: slideRight 0.5s ease-out;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:25px;">
                    <span style="color:var(--gold-primary); font-weight:bold; font-size:16px;">Soru ${this.currentQuizIdx + 1} / ${this.selectedQuestions.length}</span>
                    <span style="color:#4CAF50; font-weight:bold; font-size:16px;">Skor: ${this.score}</span>
                </div>
                <div style="background:linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%); padding:40px; border-radius:28px; border:2px solid rgba(212,175,55,0.3); box-shadow:0 15px 40px rgba(0,0,0,0.3);">
                    <h2 style="margin-bottom:35px; line-height:1.5; color:var(--text-main); font-size:24px; text-align:center;">${q.q}</h2>
                    <div style="display:grid; grid-template-columns: 1fr; gap:18px;">
                        ${q.options.map(o => `
                            <button onclick="gamesApp.checkQuizAnswer('${o}')" style="padding:22px; background:linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%); border:2px solid rgba(255,255,255,0.15); border-radius:18px; color:var(--text-main); font-size:17px; font-weight:600; cursor:pointer; transition:all 0.3s; text-align:center; width:100%;" onmouseover="this.style.background='rgba(212,175,55,0.15)'; this.style.borderColor='var(--gold-primary)'" onmouseout="this.style.background='linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)'; this.style.borderColor='rgba(255,255,255,0.15)'">
                                ${o}
                            </button>
                        `).join('')}
                    </div>
                </div>
                <div style="text-align:center; margin-top:35px;">
                    <button onclick="gamesApp.renderList()" class="btn-text" style="font-size:15px;">Vazgeç</button>
                </div>
            </div>
        `;
    },

    checkQuizAnswer(ans) {
        const q = this.selectedQuestions[this.currentQuizIdx];
        if (ans === q.a) {
            this.score++;
            this.showFeedback(true);
        } else {
            this.showFeedback(false, q.a);
        }
    },

    showFeedback(isCorrect, correctAns = '') {
        const body = document.getElementById('games-content-body');
        const overlay = document.createElement('div');
        overlay.style = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.85); display:flex; justify-content:center; align-items:center; z-index:9999; animation: fadeIn 0.3s;";
        
        overlay.innerHTML = `
            <div style="background:linear-gradient(135deg, var(--card-bg-solid) 0%, rgba(255,255,255,0.05) 100%); padding:50px; border-radius:35px; text-align:center; border:3px solid ${isCorrect ? '#4CAF50' : '#E91E63'}; transform: scale(0.8); animation: popIn 0.4s forwards; box-shadow:0 20px 60px rgba(0,0,0,0.5);">
                <div style="font-size:80px; margin-bottom:25px;">${isCorrect ? '✅' : '❌'}</div>
                <h2 style="color:${isCorrect ? '#4CAF50' : '#E91E63'}; margin-bottom:15px; font-size:28px; font-family:'Playfair Display', serif;">${isCorrect ? 'Aferin! Doğru!' : 'Maalesef Yanlış'}</h2>
                ${!isCorrect ? `<p style="color:var(--text-muted); font-size:18px;">Doğru cevap: <b style="color:var(--gold-primary);">${correctAns}</b></p>` : ''}
                <button onclick="this.parentElement.parentElement.remove(); gamesApp.nextQuestion();" class="btn-primary" style="margin-top:30px; padding:15px 50px; background:${isCorrect ? '#4CAF50' : '#E91E63'}; border:none; font-size:17px;">Devam Et</button>
            </div>
        `;
        document.body.appendChild(overlay);
    },

    nextQuestion() {
        this.currentQuizIdx++;
        this.renderQuiz();
    },

    renderColoring() {
        const body = document.getElementById('games-content-body');
        
        let html = `
            <div style="max-width:800px; margin:0 auto; padding:20px; animation: fadeIn 0.6s;">
                <div style="text-align:center; margin-bottom:40px;">
                    <div style="width:80px; height:80px; border-radius:50%; background:linear-gradient(135deg, #E91E63 0%, #F06292 100%); display:flex; justify-content:center; align-items:center; margin:0 auto 20px; box-shadow:0 8px 24px rgba(233,30,99,0.4);">
                        <i class="fa-solid fa-palette" style="font-size:36px; color:white;"></i>
                    </div>
                    <h2 style="color:#E91E63; font-size:28px; font-family:'Playfair Display', serif;">Boyama Alanı</h2>
                    <p style="color:var(--text-muted); font-size:16px;">Çok yakında eğlenceli boyamalar eklenecek...</p>
                </div>
                <div style="text-align:center; margin-top:40px;">
                    <button onclick="gamesApp.renderList()" class="btn-text" style="font-size:15px;">Ana Menüye Dön</button>
                </div>
            </div>
        `;
        body.innerHTML = html;
    }
};

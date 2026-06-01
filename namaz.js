// namaz.js - Resimli Namaz Rehberi Mantığı
const namazApp = {
    currentLang: 'tr',

    init() {
        this.render();
    },

    setLanguage(lang) {
        this.currentLang = lang;
        this.render();
    },

    render() {
        const body = document.getElementById('namaz-content-body');
        if (!body) return;
        
        const content = data.namaz[this.currentLang] || data.namaz['tr'];
        
        let html = `
            <div style="text-align:center; margin-bottom:40px; animation: fadeIn 0.8s;">
                <h1 style="color:var(--gold-primary); font-family:'Playfair Display', serif; font-size:36px; text-shadow: 0 0 20px var(--gold-glow);">${content.title}</h1>
                <p style="color:var(--text-muted); font-size:16px; margin-top:10px;">${this.currentLang === 'tr' ? 'Adım adım resimli ve açıklamalı rehber.' : 'Step by step illustrated guide.'}</p>
            </div>
            
            <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:30px; max-width:1400px; margin:0 auto; padding:20px;">
        `;

        const steps = content.steps || [];
        steps.forEach((step, index) => {
            html += `
                <div class="content-card" style="padding:0; overflow:hidden; border-radius:24px; background:var(--glass-bg); border:1px solid var(--glass-border); transition: all 0.4s ease; animation: slideUp 0.6s ease-out forwards; animation-delay: ${index * 0.1}s; opacity:0; transform: translateY(20px);">
                    <div style="position:relative; height:280px; overflow:hidden; border-bottom: 2px solid var(--gold-primary);">
                        <img src="${step.img}" alt="${step.title}" style="width:100%; height:100%; object-fit:cover; transition:transform 0.8s ease;">
                        <div style="position:absolute; top:20px; left:20px; width:45px; height:45px; border-radius:50%; background:var(--gradient-gold); color:#1a1a1a; display:flex; justify-content:center; align-items:center; font-weight:900; font-size:22px; box-shadow:0 8px 16px rgba(0,0,0,0.4); z-index:2;">${index + 1}</div>
                        <div style="position:absolute; bottom:0; left:0; right:0; padding:40px 20px 20px; background: linear-gradient(transparent, rgba(0,0,0,0.8));">
                            <h3 style="color:#fff; margin:0; font-size:24px; font-family:'Playfair Display', serif; text-shadow: 0 2px 4px rgba(0,0,0,0.5);">${step.title}</h3>
                        </div>
                    </div>
                    <div style="padding:30px;">
                        <p style="font-size:15px; color:var(--text-main); line-height:1.8; margin-bottom:0;">${step.desc}</p>
                    </div>
                </div>
            `;
        });

        html += `</div>
            <div style="text-align:center; margin-top:60px; padding:40px; border-top:1px solid var(--glass-border); background: rgba(0,0,0,0.1); border-radius: 40px 40px 0 0;">
                <p style="color:var(--gold-primary); font-size:18px; font-family:'Cormorant Garamond', serif; font-style:italic;">"${this.currentLang === 'tr' ? 'Namaz müminin miracıdır.' : 'Prayer is the Mi\'raj of the believer.'}"</p>
                <div style="margin-top:20px; font-size:40px; color:var(--gold-primary); filter: drop-shadow(0 0 10px var(--gold-glow));">
                    <i class="fa-solid fa-person-praying"></i>
                </div>
            </div>
        `;
        body.innerHTML = html;
        
        // Add animation keyframes if not present
        if (!document.getElementById('namaz-animations')) {
            const style = document.createElement('style');
            style.id = 'namaz-animations';
            style.innerHTML = `
                @keyframes slideUp {
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .content-card:hover img { transform: scale(1.1); }
            `;
            document.head.appendChild(style);
        }
    }
};

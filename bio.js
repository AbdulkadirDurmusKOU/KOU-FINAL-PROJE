// bio.js - Peygamberler & Alimler Biyografileri

const bioApp = {
    init() {
        this.render();
    },

    render() {
        const container = document.getElementById('bio-content-body');
        if (!container) return;

        const bios = data.bios;
        let html = `
            <div style="padding: 20px;">
                <div style="margin-bottom: 30px;">
                    <h2 style="color: var(--gold-primary); margin-bottom: 10px;">Peygamberler & Alimler</h2>
                    <p style="color: var(--text-muted);">Kuran-ı Kerim'de adı geçen peygamberler ve İslam alimlerinin hayatı.</p>
                </div>

                <div style="margin-bottom: 40px;">
                    <h3 style="color: var(--gold-primary); margin-bottom: 15px; border-bottom: 2px solid var(--gold-primary); padding-bottom: 10px;">
                        <i class="fa-solid fa-star"></i> Peygamberler
                    </h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 15px;">
                        ${bios.prophets.map(prophet => `
                            <div class="content-card" style="padding: 15px; cursor: pointer; transition: transform 0.2s;" onclick="bioApp.showDetail('prophet', '${prophet.name}')" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                                <h4 style="color: var(--gold-primary); margin: 0 0 8px 0;">${prophet.name}</h4>
                                <p style="color: var(--text-muted); font-size: 13px; margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${prophet.desc}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div style="margin-bottom: 40px;">
                    <h3 style="color: var(--gold-primary); margin-bottom: 15px; border-bottom: 2px solid var(--gold-primary); padding-bottom: 10px;">
                        <i class="fa-solid fa-book"></i> Alimler
                    </h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 15px;">
                        ${bios.scholars.map(scholar => `
                            <div class="content-card" style="padding: 15px; cursor: pointer; transition: transform 0.2s;" onclick="bioApp.showDetail('scholar', '${scholar.name}')" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                                <h4 style="color: var(--gold-primary); margin: 0 0 8px 0;">${scholar.name}</h4>
                                <p style="color: var(--text-muted); font-size: 13px; margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${scholar.desc}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div>
                    <h3 style="color: var(--gold-primary); margin-bottom: 15px; border-bottom: 2px solid var(--gold-primary); padding-bottom: 10px;">
                        <i class="fa-solid fa-crown"></i> Dört Halife
                    </h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 15px;">
                        ${bios.caliphs.map(caliph => `
                            <div class="content-card" style="padding: 15px; cursor: pointer; transition: transform 0.2s;" onclick="bioApp.showDetail('caliph', '${caliph.name}')" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                                <h4 style="color: var(--gold-primary); margin: 0 0 8px 0;">${caliph.name}</h4>
                                <p style="color: var(--text-muted); font-size: 13px; margin: 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${caliph.desc}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;
    },

    showDetail(type, name) {
        const bios = data.bios;
        let item;

        if (type === 'prophet') {
            item = bios.prophets.find(p => p.name === name);
        } else if (type === 'scholar') {
            item = bios.scholars.find(s => s.name === name);
        } else if (type === 'caliph') {
            item = bios.caliphs.find(c => c.name === name);
        }

        if (!item) return;

        const html = `
            <div style="padding: 20px;">
                <h2 style="color: var(--gold-primary); margin-bottom: 20px;">${item.name}</h2>
                <p style="color: var(--text-main); line-height: 1.8; font-size: 15px;">${item.desc}</p>
            </div>
        `;

        app.showContentModal(item.name, html);
    }
};

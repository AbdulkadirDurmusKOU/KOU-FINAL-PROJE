const CELEBI_WELCOME = "Vakitleriniz hayrolsun canım kardaşım, safalar getirdiniz divanımıza! Ben acizane Çelebi... Gönlünüze daralık veren, zihninizi bulandıran ne sual varsa lütfedip çekinmeden zikredin. Risale-i Nur nurlarından, hakikat kıssalarından veya namaz vakitlerinden ne feyizlenmek isterseniz bu dostunuz buradadır. Buyurun, kelam sizindir...";

const CELEBI_FALLBACK = "Bu kelamınızı tam idrak edemedim evladım, lütfedip biraz daha açık zikreder misiniz?";

function normalizeCelebiText(text) {
    return (text || '').toLocaleLowerCase('tr-TR');
}

function findCelebiAnswer(userMessage) {
    const normalized = normalizeCelebiText(userMessage);
    if (!normalized.trim()) return CELEBI_FALLBACK;

    const qaList = typeof CELEBI_QA !== 'undefined' ? CELEBI_QA : [];
    let bestMatch = null;
    let bestScore = 0;

    for (const item of qaList) {
        const keywords = item.keywords || [];
        for (const keyword of keywords) {
            const nk = normalizeCelebiText(keyword);
            if (nk && normalized.includes(nk) && nk.length > bestScore) {
                bestScore = nk.length;
                bestMatch = item;
            }
        }
    }

    return bestMatch ? bestMatch.cevap : CELEBI_FALLBACK;
}

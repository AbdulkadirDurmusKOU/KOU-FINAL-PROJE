// zikirmatik.js - Dijital Mürşid Professional Zikirmatik Module

const zikirmatikApp = {
    activeTab: 'tesbih', // 'tesbih' veya 'diğer'
    soundEnabled: true,
    audioCtx: null,
    
    // Varsayılan Zikir Veritabanı
    defaultData: {
        // Namaz Tesbihi (33'lük)
        subhanallah: { id: 'subhanallah', name: 'SUBHANALLAH', count: 0, target: 33, category: 'namaz', tr: 'Sübhanallah', meaning: 'Allah noksan sıfatlardan uzaktır.', preset: true },
        elhamdulillah: { id: 'elhamdulillah', name: 'ELHAMDULİLLAH', count: 0, target: 33, category: 'namaz', tr: 'Elhamdülillah', meaning: 'Hamd ve şükür Allah\'adır.', preset: true },
        allahuekber: { id: 'allahuekber', name: 'ALLAHUEKBER', count: 0, target: 33, category: 'namaz', tr: 'Allahu Ekber', meaning: 'Allah en büyüktür.', preset: true },
        
        // Namaz Tesbihleri (Diğer)
        lailaheillallah: { id: 'lailaheillallah', name: 'LÂ İLAHE İLLALLAH', count: 0, target: 100, category: 'namaz', tr: 'Lâ ilâhe illallâh', meaning: 'Allah\'tan başka ilah yoktur.', preset: true },
        
        // Günlük Zikirler
        estagfirullah: { id: 'estagfirullah', name: 'ESTAĞFİRULLAH', count: 0, target: 100, category: 'daily', tr: 'Estağfirullah el-Azim', meaning: 'Yüce Allah\'tan bağışlanma dilerim.', preset: true },
        salavat: { id: 'salavat', name: 'SALAVAT-I ŞERİFE', count: 0, target: 100, category: 'daily', tr: 'Allahümme Salli Alâ Seyyidinâ Muhammed', meaning: 'Allah\'ım, Efendimiz Muhammed\'e rahmet et.', preset: true },
        subhanallahibihamdihi: { id: 'subhanallahibihamdihi', name: 'SÜBHANALLAHİ VE BİHAMDİHİ', count: 0, target: 100, category: 'daily', tr: 'Sübhanallâhi ve bi-hamdihî', meaning: 'Allah\'ı hamd ile tesbih ederim.', preset: true },
        lahavle: { id: 'lahavle', name: 'LÂ HAVLE VELÂ KUVVETE', count: 0, target: 100, category: 'daily', tr: 'Lâ havle velâ kuvvete illâ billâhil aliyyil azîm', meaning: 'Güç ve kuvvet ancak yüce Allah\'ın yardımıyladır.', preset: true },
        hasbunallah: { id: 'hasbunallah', name: 'HASBÜNALLAHU VE Nİ\'MEL VEKİL', count: 0, target: 100, category: 'daily', tr: 'Hasbünallâhu ve ni\'mel vekîl', meaning: 'Allah bize yeter, O ne güzel vekildir.', preset: true },
        
        // Esmaül Hüsna (99 İsim + Şafi)
        yaallah: { id: 'yaallah', name: 'YA ALLAH', count: 0, target: 66, category: 'esma', tr: 'Yâ Allâh', meaning: 'Her şeyin hakiki sahibi ve yaratıcısı.', preset: true },
        yarahman: { id: 'yarahman', name: 'YA RAHMAN', count: 0, target: 298, category: 'esma', tr: 'Yâ Rahmân', meaning: 'Dünyada tüm mahlukata merhamet eden.', preset: true },
        yarahim: { id: 'yarahim', name: 'YA RAHİM', count: 0, target: 258, category: 'esma', tr: 'Yâ Rahîm', meaning: 'Ahirette sadece müminlere merhamet eden.', preset: true },
        yamelik: { id: 'yamelik', name: 'YA MELİK', count: 0, target: 90, category: 'esma', tr: 'Yâ Melik', meaning: 'Görünen ve görünmeyen alemlerin tek sahibi.', preset: true },
        yaquddus: { id: 'yaquddus', name: 'YA KUDDÜS', count: 0, target: 170, category: 'esma', tr: 'Yâ Kuddûs', meaning: 'Her türlü noksanlıktan uzak ve tertemiz olan.', preset: true },
        yaselam: { id: 'yaselam', name: 'YA SELÂM', count: 0, target: 131, category: 'esma', tr: 'Yâ Selâm', meaning: 'Esenlik veren, tehlikelerden selamete çıkaran.', preset: true },
        yamumin: { id: 'yamumin', name: 'YA MÜ\'MİN', count: 0, target: 136, category: 'esma', tr: 'Yâ Mü\'min', meaning: 'Gönüllere iman veren, emniyet sağlayan.', preset: true },
        yamuheymin: { id: 'yamuheymin', name: 'YA MÜHEYMİN', count: 0, target: 145, category: 'esma', tr: 'Yâ Müheymin', meaning: 'Her şeyi gözetip koruyan, hükmü altında tutan.', preset: true },
        yaaziz: { id: 'yaaziz', name: 'YA AZÎZ', count: 0, target: 94, category: 'esma', tr: 'Yâ Azîz', meaning: 'İzzet sahibi, mağlup edilmesi imkansız olan yüce güç.', preset: true },
        yacebbar: { id: 'yacebbar', name: 'YA CEBBÂR', count: 0, target: 206, category: 'esma', tr: 'Yâ Cebbâr', meaning: 'Dilediğini zorla yaptıran, kırıkları onaran, yaraları saran.', preset: true },
        yamutekebbir: { id: 'yamutekebbir', name: 'YA MÜTEKEBBİR', count: 0, target: 662, category: 'esma', tr: 'Yâ Mütekebbir', meaning: 'Büyüklük ve azamet sahibi, her şeyde büyüklüğünü gösteren.', preset: true },
        yahalik: { id: 'yahalik', name: 'YA HÂLIK', count: 0, target: 731, category: 'esma', tr: 'Yâ Hâlık', meaning: 'Her şeyi yoktan var eden, takdir eden yaratıcı.', preset: true },
        yabari: { id: 'yabari', name: 'YA BÂRİ', count: 0, target: 213, category: 'esma', tr: 'Yâ Bâri', meaning: 'Eşyayı ve her varlığı birbirine uygun, kusursuz yaratan.', preset: true },
        yamusavvir: { id: 'yamusavvir', name: 'YA MUSAVVİR', count: 0, target: 336, category: 'esma', tr: 'Yâ Musavvir', meaning: 'Tasvir eden, her varlığa en güzel şekil ve sureti veren.', preset: true },
        yagaffar: { id: 'yagaffar', name: 'YA GAFFÂR', count: 0, target: 1281, category: 'esma', tr: 'Yâ Gaffâr', meaning: 'Günahları çokça bağışlayan, örten ve affeden.', preset: true },
        yaqahhar: { id: 'yaqahhar', name: 'YA KAHHÂR', count: 0, target: 306, category: 'esma', tr: 'Yâ Kahhâr', meaning: 'Her şeye galip gelen, mutlak kudret ve irade sahibi.', preset: true },
        yavehhab: { id: 'yavehhab', name: 'YA VEHHÂB', count: 0, target: 14, category: 'esma', tr: 'Yâ Vehhâb', meaning: 'Karşılıksız, bolca nimet veren, lütufta bulunan.', preset: true },
        yarezzak: { id: 'yarezzak', name: 'YA REZZÂK', count: 0, target: 308, category: 'esma', tr: 'Yâ Rezzâk', meaning: 'Tüm mahlukatın rızkını veren, hayatını sürdürmesini sağlayan.', preset: true },
        yafettah: { id: 'yafettah', name: 'YA FETTÂH', count: 0, target: 489, category: 'esma', tr: 'Yâ Fettâh', meaning: 'Kapıları açan, zorlukları kolaylaştıran, fetih veren.', preset: true },
        yaalim: { id: 'yaalim', name: 'YA ALÎM', count: 0, target: 150, category: 'esma', tr: 'Yâ Alîm', meaning: 'Her şeyi hakkıyla, en ince detayına kadar bilen.', preset: true },
        yakabid: { id: 'yakabid', name: 'YA KÂBID', count: 0, target: 903, category: 'esma', tr: 'Yâ Kâbıd', meaning: 'Dilediğine rızkı daraltan, canları kabzeden.', preset: true },
        yabasit: { id: 'yabasit', name: 'YA BÂSIT', count: 0, target: 72, category: 'esma', tr: 'Yâ Bâsıt', meaning: 'Rızkı genişleten, ferahlık ve ömür veren.', preset: true },
        yakhafid: { id: 'yakhafid', name: 'YA HÂFID', count: 0, target: 1481, category: 'esma', tr: 'Yâ Hâfıd', meaning: 'Dereceleri alçaltan, kibirlileri zelil eden.', preset: true },
        yarafi: { id: 'yarafi', name: 'YA RÂFİ', count: 0, target: 351, category: 'esma', tr: 'Yâ Râfi', meaning: 'Dereceleri yükselten, müminleri şereflendiren.', preset: true },
        yamuizz: { id: 'yamuizz', name: 'YA MUİZZ', count: 0, target: 117, category: 'esma', tr: 'Yâ Muizz', meaning: 'İzzet, güç ve şeref veren, aziz kılan.', preset: true },
        yamuzill: { id: 'yamuzill', name: 'YA MÜZİLL', count: 0, target: 770, category: 'esma', tr: 'Yâ Müzill', meaning: 'Zelil kılan, boyun eğdiren, alçaltan.', preset: true },
        yasemi: { id: 'yasemi', name: 'YA SEMÎ', count: 0, target: 180, category: 'esma', tr: 'Yâ Semî', meaning: 'Her şeyi hakkıyla, gizli açık her ses tonunu işiten.', preset: true },
        yabasir: { id: 'yabasir', name: 'YA BASÎR', count: 0, target: 302, category: 'esma', tr: 'Yâ Basîr', meaning: 'Her şeyi hakkıyla, karanlıkta bile gören.', preset: true },
        yahakem: { id: 'yahakem', name: 'YA HAKEM', count: 0, target: 68, category: 'esma', tr: 'Yâ Hakem', meaning: 'Hüküm veren, adaleti mutlak yerine getiren.', preset: true },
        yaadl: { id: 'yaadl', name: 'YA ADL', count: 0, target: 104, category: 'esma', tr: 'Yâ Adl', meaning: 'Mutlak adil olan, zulmetmeyen.', preset: true },
        yalatif: { id: 'yalatif', name: 'YA LATÎF', count: 0, target: 129, category: 'esma', tr: 'Yâ Latîf', meaning: 'Lütuf ve ihsanı bol olan, sırları bilen.', preset: true },
        yahabir: { id: 'yahabir', name: 'YA HABÎR', count: 0, target: 812, category: 'esma', tr: 'Yâ Habîr', meaning: 'Her şeyin gizli ve açık yanlarından haberdar olan.', preset: true },
        yahalim: { id: 'yahalim', name: 'YA HALÎM', count: 0, target: 88, category: 'esma', tr: 'Yâ Halîm', meaning: 'Cezalandırmada acele etmeyen, hilm sahibi olan.', preset: true },
        yaazim: { id: 'yaazim', name: 'YA AZÎM', count: 0, target: 1020, category: 'esma', tr: 'Yâ Azîm', meaning: 'Pek yüce ve azametli olan, büyüklüğü akıl almaz.', preset: true },
        yagafur: { id: 'yagafur', name: 'YA GAFÛR', count: 0, target: 1286, category: 'esma', tr: 'Yâ Gafûr', meaning: 'Mağfireti, bağışlaması sınırsız olan.', preset: true },
        yasekur: { id: 'yasekur', name: 'YA ŞEKÛR', count: 0, target: 526, category: 'esma', tr: 'Yâ Şekûr', meaning: 'Şükrü kabul eden, rızası için yapılan amele çok ecir veren.', preset: true },
        yaaliyy: { id: 'yaaliyy', name: 'YA ALÎYY', count: 0, target: 110, category: 'esma', tr: 'Yâ Aliyy', meaning: 'Yüceler yücesi, pek yüksek ve şanlı olan.', preset: true },
        yakebir: { id: 'yakebir', name: 'YA KEBÎR', count: 0, target: 232, category: 'esma', tr: 'Yâ Kebîr', meaning: 'Pek büyük olan, büyüklüğü hiçbir sınır tanımayan.', preset: true },
        yahafiz: { id: 'yahafiz', name: 'YA HAFÎZ', count: 0, target: 998, category: 'esma', tr: 'Yâ Hafîz', meaning: 'Koruması altında tutan, afetlerden muhafaza eden.', preset: true },
        yamuqit: { id: 'yamuqit', name: 'YA MUKÎT', count: 0, target: 550, category: 'esma', tr: 'Yâ Mukît', meaning: 'Rızıkları yaratan ve bedenlere ulaştıran.', preset: true },
        yahasib: { id: 'yahasib', name: 'YA HASÎB', count: 0, target: 80, category: 'esma', tr: 'Yâ Hasîb', meaning: 'Hesap gören, kullarının tüm ihtiyaçlarına yeten.', preset: true },
        yacelil: { id: 'yacelil', name: 'YA CELÎL', count: 0, target: 73, category: 'esma', tr: 'Yâ Celîl', meaning: 'Celalet, haşmet ve yücelik sahibi olan.', preset: true },
        yakerim: { id: 'yakerim', name: 'YA KERÎM', count: 0, target: 270, category: 'esma', tr: 'Yâ Kerîm', meaning: 'Lütuf ve cömertliği sonsuz olan, karşılıksız veren.', preset: true },
        yarakib: { id: 'yarakib', name: 'YA RAKÎB', count: 0, target: 312, category: 'esma', tr: 'Yâ Rakîb', meaning: 'Her an gözetleyen, her şeyi denetiminde tutan.', preset: true },
        yamucib: { id: 'yamucib', name: 'YA MUCÎB', count: 0, target: 55, category: 'esma', tr: 'Yâ Mucîb', meaning: 'Duaları, yakarışları kabul eden ve cevap veren.', preset: true },
        yawasi: { id: 'yawasi', name: 'YA VÂSİ', count: 0, target: 137, category: 'esma', tr: 'Yâ Vâsi', meaning: 'İlmi, merhameti ve lütfu her şeyi kuşatan.', preset: true },
        yahakim: { id: 'yahakim', name: 'YA HAKÎM', count: 0, target: 78, category: 'esma', tr: 'Yâ Hakîm', meaning: 'Her işi hikmetli ve kusursuz olan.', preset: true },
        yawadud: { id: 'yawadud', name: 'YA WADUD', count: 0, target: 20, category: 'esma', tr: 'Yâ Vedûd', meaning: 'Kullarını çok seven ve sevilmeye en layık olan.', preset: true },
        yamecid: { id: 'yamecid', name: 'YA MECÎD', count: 0, target: 57, category: 'esma', tr: 'Yâ Mecîd', meaning: 'Şerefi ve kadr-u kıymeti çok yüce olan.', preset: true },
        yabais: { id: 'yabais', name: 'YA BÂİS', count: 0, target: 573, category: 'esma', tr: 'Yâ Bâis', meaning: 'Ölüleri diriltecek olan, peygamberler gönderen.', preset: true },
        yasehid: { id: 'yasehid', name: 'YA ŞEHÎD', count: 0, target: 319, category: 'esma', tr: 'Yâ Şehîd', meaning: 'Her şeye şahit olan, hiçbir şey kendisinden gizlenemeyen.', preset: true },
        yahakk: { id: 'yahakk', name: 'YA HAKK', count: 0, target: 108, category: 'esma', tr: 'Yâ Hakk', meaning: 'Varlığı fiilen gerçek olan, değişmeyen mutlak hakikat.', preset: true },
        yawekil: { id: 'yawekil', name: 'YA VEKÎL', count: 0, target: 66, category: 'esma', tr: 'Yâ Vekîl', meaning: 'İşlerini kendisine bırakanların işini en mükemmel yapan.', preset: true },
        yaqawiyy: { id: 'yaqawiyy', name: 'YA QAWIYY', count: 0, target: 116, category: 'esma', tr: 'Yâ Kavî', meaning: 'Pek güçlü, acizlik ve zafiyetten tamamen uzak.', preset: true },
        yametin: { id: 'yametin', name: 'YA METÎN', count: 0, target: 500, category: 'esma', tr: 'Yâ Metîn', meaning: 'Kudretli, sarsılmaz derecede kuvvetli ve dirençli.', preset: true },
        yaweliyy: { id: 'yaweliyy', name: 'YA VELÎ', count: 0, target: 46, category: 'esma', tr: 'Yâ Velî', meaning: 'Müminlerin dostu, koruyucusu ve yardımcısı.', preset: true },
        yahamid: { id: 'yahamid', name: 'YA HAMÎD', count: 0, target: 62, category: 'esma', tr: 'Yâ Hamîd', meaning: 'Hamd ve övgüye layık, şükredilen tek varlık.', preset: true },
        yamuhsi: { id: 'yamuhsi', name: 'YA MUHSÎ', count: 0, target: 148, category: 'esma', tr: 'Yâ Muhsî', meaning: 'Her şeyin sayısını, miktarını teker teker bilen.', preset: true },
        yamubdi: { id: 'yamubdi', name: 'YA MÜBDÎ', count: 0, target: 56, category: 'esma', tr: 'Yâ Mübdî', meaning: 'Maddesiz ve örneksiz olarak ilk defa yaratan.', preset: true },
        yamuid: { id: 'yamuid', name: 'YA MUÎD', count: 0, target: 124, category: 'esma', tr: 'Yâ Muîd', meaning: 'Öldürdükten sonra tekrar hayata döndürecek olan.', preset: true },
        yamuhyi: { id: 'yamuhyi', name: 'YA MUHYÎ', count: 0, target: 46, category: 'esma', tr: 'Yâ Muhyî', meaning: 'Can veren, hayat bahşeden, dirilten.', preset: true },
        yamumit: { id: 'yamumit', name: 'YA MÜMÎT', count: 0, target: 490, category: 'esma', tr: 'Yâ Mümît', meaning: 'Ecelleri geldiğinde canlıları öldüren.', preset: true },
        yahayy: { id: 'yahayy', name: 'YA HAYY', count: 0, target: 18, category: 'esma', tr: 'Yâ Hayy', meaning: 'Ezeli ve ebedi diri olan, hayatın kaynağı.', preset: true },
        yaqayyum: { id: 'yaqayyum', name: 'YA KAYYÛM', count: 0, target: 156, category: 'esma', tr: 'Yâ Kayyûm', meaning: 'Her şeyi ayakta tutan, düzenleyen, varlığını sürdüren.', preset: true },
        yawacid: { id: 'yawacid', name: 'YA VÂCİD', count: 0, target: 14, category: 'esma', tr: 'Yâ Vâcid', meaning: 'İstediğini istediği an bulan, hiçbir şeye muhtaç olmayan.', preset: true },
        yamacid: { id: 'yamacid', name: 'YA MÂCİD', count: 0, target: 48, category: 'esma', tr: 'Yâ Mâcid', meaning: 'Ulu ve cömert, kerem ve şerefi çok bol olan.', preset: true },
        yawahid: { id: 'yawahid', name: 'YA VÂHİD', count: 0, target: 19, category: 'esma', tr: 'Yâ Vâhid', meaning: 'Zatında, sıfatlarında tek olan, ortağı olmayan.', preset: true },
        yaahad: { id: 'yaahad', name: 'YA AHAD', count: 0, target: 13, category: 'esma', tr: 'Yâ Ahad', meaning: 'Bir tek olan, benzeri olmayan.', preset: true },
        yasamad: { id: 'yasamad', name: 'YA SAMED', count: 0, target: 134, category: 'esma', tr: 'Yâ Samed', meaning: 'Her şey kendisine muhtaç olup, kendisi hiçbir şeye muhtaç olmayan.', target: 134 },
        yaqadir: { id: 'yaqadir', name: 'YA KADÎR', count: 0, target: 305, category: 'esma', tr: 'Yâ Kadîr', meaning: 'Dilediğini yapmaya gücü yeten, sonsuz kudretli.', preset: true },
        yamuqtadir: { id: 'yamuqtadir', name: 'YA MUKTEDİR', count: 0, target: 744, category: 'esma', tr: 'Yâ Muktedir', meaning: 'Kuvvet sahipleri üzerinde dilediği gibi tasarruf eden.', preset: true },
        yamuqaddim: { id: 'yamuqaddim', name: 'YA MUKADDİM', count: 0, target: 184, category: 'esma', tr: 'Yâ Mukaddim', meaning: 'İstediğini öne alan, derecesini yükselten.', preset: true },
        yamuahhir: { id: 'yamuahhir', name: 'YA MUAHHİR', count: 0, target: 846, category: 'esma', tr: 'Yâ Muahhir', meaning: 'İstediğini arkaya bırakan, erteleyen.', preset: true },
        yaevvel: { id: 'yaevvel', name: 'YA EVVEL', count: 0, target: 37, category: 'esma', tr: 'Yâ Evvel', meaning: 'Varlığının başlangıcı olmayan, ezeli.', preset: true },
        yaahir: { id: 'yaahir', name: 'YA ÂHİR', count: 0, target: 801, category: 'esma', tr: 'Yâ Âhir', meaning: 'Varlığının sonu olmayan, ebedi.', preset: true },
        yazahir: { id: 'yazahir', name: 'YA ZÂHİR', count: 0, target: 1106, category: 'esma', tr: 'Yâ Zâhir', meaning: 'Varlığı apaçık olan, yarattıklarıyla bilinen.', preset: true },
        yabatin: { id: 'yabatin', name: 'YA BÂTIN', count: 0, target: 62, category: 'esma', tr: 'Yâ Bâtın', meaning: 'Gizli olan, zatı akılla idrak edilemeyen.', preset: true },
        yavali: { id: 'yavali', name: 'YA VÂLÎ', count: 0, target: 47, category: 'esma', tr: 'Yâ Vâlî', meaning: 'Bütün kainatı idare eden, hükümran.', preset: true },
        yamutaali: { id: 'yamutaali', name: 'YA MÜTEÂLÎ', count: 0, target: 541, category: 'esma', tr: 'Yâ Müteâlî', meaning: 'Yüceliği akıl ve hayalin üstünde olan.', preset: true },
        yaberr: { id: 'yaberr', name: 'YA BARR', count: 0, target: 202, category: 'esma', tr: 'Yâ Berr', meaning: 'Kullarına iyilik ve ihsanı bol olan.', preset: true },
        yatevvab: { id: 'yatevvab', name: 'YA TEVVÂB', count: 0, target: 409, category: 'esma', tr: 'Yâ Tevvâb', meaning: 'Tövbeleri çokça kabul eden, günahları bağışlayan.', preset: true },
        yamuntaqim: { id: 'yamuntaqim', name: 'YA MÜNTEKIM', count: 0, target: 630, category: 'esma', tr: 'Yâ Müntekım', meaning: 'Zalimleri ve suçluları layıkıyla cezalandıran.', preset: true },
        yaafuww: { id: 'yaafuww', name: 'YA AFÜVV', count: 0, target: 156, category: 'esma', tr: 'Yâ Afüvv', meaning: 'Günahları kökten silen, cezalandırmaktan vazgeçen.', preset: true },
        yarauf: { id: 'yarauf', name: 'YA RAÛF', count: 0, target: 286, category: 'esma', tr: 'Yâ Raûf', meaning: 'Çok esirgeyen, merhamet ve şefkati bol olan.', preset: true },
        yamalikulmulk: { id: 'yamalikulmulk', name: 'YA MÂLİKÜ\'L-MÜLK', count: 0, target: 212, category: 'esma', tr: 'Yâ Mâlikü\'l-Mülk', meaning: 'Mülkün ebedi tek sahibi.', preset: true },
        yazulcelali: { id: 'yazulcelali', name: 'YA ZÜ\'L-CELÂLİ VE\'L-İKRÂM', count: 0, target: 1100, category: 'esma', tr: 'Yâ Zü\'l-Celâli ve\'l-İkrâm', meaning: 'Celal ve ikram sahibi yüce Rabbimiz.', preset: true },
        yamuqsit: { id: 'yamuqsit', name: 'YA MUKSIT', count: 0, target: 209, category: 'esma', tr: 'Yâ Muksıt', meaning: 'Adaletle hükmeden, mazlumun hakkını gözeten.', preset: true },
        yacami: { id: 'yacami', name: 'YA CÂMİ', count: 0, target: 114, category: 'esma', tr: 'Yâ Câmi', meaning: 'Kıyamette tüm mahlukatı bir araya toplayacak olan.', preset: true },
        yaganiyy: { id: 'yaganiyy', name: 'YA GANÎ', count: 0, target: 1060, category: 'esma', tr: 'Yâ Ganî', meaning: 'Çok zengin, hiçbir mahluka muhtaç olmayan.', preset: true },
        yamugni: { id: 'yamugni', name: 'YA MUGNÎ', count: 0, target: 1100, category: 'esma', tr: 'Yâ Mugnî', meaning: 'Dilediğini zengin kılan, ihtiyaçlarını karşılayan.', preset: true },
        yamani: { id: 'yamani', name: 'YA MÂNİ', count: 0, target: 161, category: 'esma', tr: 'Yâ Mâni', meaning: 'Dilediği şeylere engel olan, koruyan.', preset: true },
        yadarr: { id: 'yadarr', name: 'YA DÂRR', count: 0, target: 1001, category: 'esma', tr: 'Yâ Dârr', meaning: 'Dilediğine sıkıntı ve zarar veren (imtihan eden).', preset: true },
        yanafi: { id: 'yanafi', name: 'YA NÂFİ', count: 0, target: 201, category: 'esma', tr: 'Yâ Nâfi', meaning: 'Dilediğine fayda sağlayan, hayırlı nimetler ulaştıran.', preset: true },
        yanur: { id: 'yanur', name: 'YA NŪR', count: 0, target: 256, category: 'esma', tr: 'Yâ Nûr', meaning: 'Alemleri nurlandıran, hidayet veren.', preset: true },
        yahadi: { id: 'yahadi', name: 'YA HÂDÎ', count: 0, target: 20, category: 'esma', tr: 'Yâ Hâdî', meaning: 'Hidayet lütfeden, kullarını doğru yola ulaştıran.', preset: true },
        yabedi: { id: 'yabedi', name: 'YA BEDÎ', count: 0, target: 86, category: 'esma', tr: 'Yâ Bedî', meaning: 'Örneksiz ve emsalsiz güzellikte yaratan.', preset: true },
        yabaqi: { id: 'yabaqi', name: 'YA BÂKÎ', count: 0, target: 113, category: 'esma', tr: 'Yâ Bâkî', meaning: 'Varlığının sonu olmayan, ebedi olan.', preset: true },
        yawarith: { id: 'yawarith', name: 'YA VÂRİS', count: 0, target: 707, category: 'esma', tr: 'Yâ Vâris', meaning: 'Her şey yok olduktan sonra baki kalacak son malik.', preset: true },
        yarasid: { id: 'yarasid', name: 'YA RAŞÎD', count: 0, target: 514, category: 'esma', tr: 'Yâ Raşîd', meaning: 'İşlerini en doğru ve faydalı şekilde neticelendiren.', preset: true },
        yasabur: { id: 'yasabur', name: 'YA SABÛR', count: 0, target: 298, category: 'esma', tr: 'Yâ Sabûr', meaning: 'Çok sabırlı olan, cezada acele etmeyen.', preset: true },
        yasafi: { id: 'yasafi', name: 'YA ŞAFİ', count: 0, target: 391, category: 'esma', tr: 'Yâ Şâfî', meaning: 'Maddi ve manevi her türlü şifa veren.', preset: true }
    },
    
    data: {},
    
    // Kategori Başlıkları
    categories: {
        namaz: { name: 'Namaz Tesbihleri', collapsed: false },
        daily: { name: 'Günlük Dualar ve Zikirler', collapsed: true },
        esma: { name: 'Esmaül Hüsna (Manevi Şifa)', collapsed: true },
        ekstra: { name: 'Benim Zikirlerim', collapsed: false }
    },

    init() {
        // Esmaül Hüsna zikirlerinin varsayılan hedeflerini 0 (sınırsız) yap ve Ebced değerini açıklamaya ekle
        for (const key in this.defaultData) {
            const item = this.defaultData[key];
            if (item.category === 'esma') {
                const ebced = item.target;
                if (ebced > 0 && !item.meaning.includes('Ebced')) {
                    item.meaning = `Ebced Değeri: ${ebced}. ${item.meaning}`;
                }
                item.target = 0; // Sınırsız yap
            }
        }

        // Ses ayarını yükle
        const savedSound = localStorage.getItem('dm_zikir_sound');
        this.soundEnabled = savedSound !== 'false';
        this.updateSoundButtonUI();
        
        // Namaz modu ayarını yükle
        const savedNamazModu = localStorage.getItem('dm_namaz_modu');
        this.namazModu = savedNamazModu !== 'false';
        
        // Checkbox durumunu güncelle
        const switchEl = document.getElementById('namaz-modu-switch');
        if (switchEl) switchEl.checked = this.namazModu;
        
        // Verileri yükle
        const savedData = localStorage.getItem('dm_zikir_data');
        if (savedData) {
            try {
                this.data = JSON.parse(savedData);
                // Eksik olan varsayılan zikirleri tamamla
                for (const key in this.defaultData) {
                    if (!this.data[key]) {
                        this.data[key] = { ...this.defaultData[key] };
                    } else {
                        // Preset alanlarının güncelliğini sağla (id, tr, meaning vs.)
                        this.data[key] = { 
                            ...this.defaultData[key], 
                            count: this.data[key].count, 
                            target: this.defaultData[key].category === 'esma' ? 0 : (typeof this.data[key].target !== 'undefined' ? this.data[key].target : this.defaultData[key].target)
                        };
                    }
                }
            } catch (e) {
                console.error("Zikir verisi yüklenirken hata oluştu, varsayılanlar yükleniyor:", e);
                this.data = JSON.parse(JSON.stringify(this.defaultData));
            }
        } else {
            this.data = JSON.parse(JSON.stringify(this.defaultData));
        }
        
        // Namaz hedeflerini namazModu durumuna göre güncelle
        const mainKeys = ['subhanallah', 'elhamdulillah', 'allahuekber'];
        mainKeys.forEach(key => {
            if (this.data[key]) {
                this.data[key].target = this.namazModu ? 33 : 0;
            }
        });
        
        // UI Güncelle
        this.renderAll();
    },
    
    open() {
        const modal = document.getElementById('zikirmatik-modal');
        const settings = document.getElementById('settings-modal');
        if (modal) {
            modal.classList.remove('hidden');
            this.init(); // modal her açıldığında verileri güncelle ve çiz
            
            // Switch'i tekrar senkronize et
            const switchEl = document.getElementById('namaz-modu-switch');
            if (switchEl) switchEl.checked = this.namazModu;
        }
        if (settings) {
            settings.classList.add('hidden'); // İslami Menüyü kapat
        }
    },
    
    close() {
        const modal = document.getElementById('zikirmatik-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        // İslami menüyü geri aç
        const settings = document.getElementById('settings-modal');
        if (settings) {
            settings.classList.remove('hidden');
        }
    },
    
    setTab(tab) {
        this.activeTab = tab;
        document.getElementById('tab-tesbih').classList.toggle('active', tab === 'tesbih');
        document.getElementById('tab-diğer').classList.toggle('active', tab === 'diğer');
        
        document.getElementById('section-tesbih').classList.toggle('hidden', tab !== 'tesbih');
        document.getElementById('section-diğer').classList.toggle('hidden', tab !== 'diğer');
        
        this.renderAll();
    },
    
    // Tıklama Sayacı Artırma
    increment(id, event) {
        if (event) {
            event.stopPropagation();
            event.preventDefault();
        }
        
        const item = this.data[id];
        if (!item) return;
        
        const prevCount = item.count;
        item.count++;
        
        // Ses ve titreşim geri bildirimi
        this.playClickSound();
        this.vibrate();
        
        // Hedefe ulaşıldıysa özel bildirim sesi ve efekti (sadece hedefi olanlar için)
        if (item.target > 0 && item.count === item.target) {
            this.playCompletionSound();
            this.triggerCelebrateEffect(id);
        }
        
        this.saveData();
        this.updateSingleUI(id);
    },
    
    // Tekil Sıfırlama
    reset(id, event) {
        if (event) {
            event.stopPropagation();
            event.preventDefault();
        }

        const item = this.data[id];
        if (!item) return;

        if (item.count > 0) {
            if (confirm(`"${item.tr || item.name}" zikrini sıfırlamak istediğinize emin misiniz?`)) {
                // Not defterine kaydet
                if (typeof zikirNotebookApp !== 'undefined') {
                    zikirNotebookApp.saveNote(item.tr || item.name, item.count, item.target);
                }

                item.count = 0;
                this.saveData();
                this.updateSingleUI(id);
                this.vibrate();
            }
        }
    },

    // Hedef Ayarla
    setTarget(id, event) {
        if (event) {
            event.stopPropagation();
            event.preventDefault();
        }

        const item = this.data[id];
        if (!item) return;

        const currentTarget = item.target > 0 ? item.target : '';
        const newTarget = prompt(`"${item.tr || item.name}" zikri için yeni hedef girin (Sınırsız için boş bırakın veya 0 girin):`, currentTarget);

        if (newTarget !== null) {
            const targetValue = newTarget.trim() === '' || parseInt(newTarget) === 0 ? 0 : parseInt(newTarget);
            item.target = targetValue;
            this.saveData();
            this.renderAll();
            this.vibrate();
        }
    },
    
    // Tüm Zikirleri Sıfırlama
    resetAll() {
        if (confirm("Tüm zikirlerin sayacını sıfırlamak istediğinize emin misiniz? Bu işlem geri alınamaz!")) {
            for (const key in this.data) {
                this.data[key].count = 0;
            }
            this.saveData();
            this.renderAll();
            this.vibrate();
        }
    },
    
    // Özel Zikir Ekleme
    addCustomZikir() {
        const nameInput = document.getElementById('custom-zikir-name');
        const targetInput = document.getElementById('custom-zikir-target');
        const unlimitedCheck = document.getElementById('custom-zikir-unlimited');
        
        const name = nameInput ? nameInput.value.trim() : '';
        const isUnlimited = unlimitedCheck ? unlimitedCheck.checked : false;
        const target = isUnlimited ? 0 : (targetInput ? parseInt(targetInput.value) : 99);
        
        if (!name) {
            alert("Lütfen bir zikir adı giriniz.");
            return;
        }
        
        if (!isUnlimited && (isNaN(target) || target <= 0)) {
            alert("Lütfen geçerli bir hedef sayı giriniz.");
            return;
        }
        
        const id = 'custom_' + Date.now();
        this.data[id] = {
            id: id,
            name: name.toUpperCase(),
            tr: name,
            count: 0,
            target: target,
            category: 'ekstra',
            meaning: 'Kişisel eklenen özel dua/zikir.',
            preset: false
        };
        
        this.saveData();
        nameInput.value = '';
        if (targetInput) {
            targetInput.value = 99;
            targetInput.disabled = false;
        }
        if (unlimitedCheck) unlimitedCheck.checked = false;
        
        // Zikirlerim kategorisini aç
        this.categories.ekstra.collapsed = false;
        
        this.renderAll();
        alert("Zikriniz başarıyla eklendi! 'Tüm Zikirler' sekmesinden çekebilirsiniz.");
    },
    
    // Özel Zikir Silme
    deleteZikir(id, event) {
        if (event) {
            event.stopPropagation();
            event.preventDefault();
        }
        
        if (confirm("Bu özel zikri silmek istediğinize emin misiniz?")) {
            delete this.data[id];
            this.saveData();
            this.renderAll();
            this.vibrate();
        }
    },
    
    // Verileri Kaydet
    saveData() {
        localStorage.setItem('dm_zikir_data', JSON.stringify(this.data));
    },
    
    // Kategori Aç/Kapat (Accordion)
    toggleCategory(catKey) {
        if (this.categories[catKey]) {
            this.categories[catKey].collapsed = !this.categories[catKey].collapsed;
            const catDiv = document.getElementById(`cat-container-${catKey}`);
            if (catDiv) {
                catDiv.classList.toggle('collapsed', this.categories[catKey].collapsed);
            }
        }
    },

    toggleNamazModu() {
        const switchEl = document.getElementById('namaz-modu-switch');
        this.namazModu = switchEl ? switchEl.checked : true;
        localStorage.setItem('dm_namaz_modu', this.namazModu);
        
        // Target'ları güncelle
        const mainKeys = ['subhanallah', 'elhamdulillah', 'allahuekber'];
        mainKeys.forEach(key => {
            if (this.data[key]) {
                this.data[key].target = this.namazModu ? 33 : 0;
            }
        });
        
        this.saveData();
        this.renderAll();
        this.vibrate();
    },
    
    // Ses Aç/Kapat
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        localStorage.setItem('dm_zikir_sound', this.soundEnabled);
        this.updateSoundButtonUI();
        this.vibrate();
    },
    
    updateSoundButtonUI() {
        const btn = document.getElementById('zikirmatik-sound-btn');
        if (btn) {
            btn.innerHTML = this.soundEnabled 
                ? '<i class="fa-solid fa-volume-high"></i>' 
                : '<i class="fa-solid fa-volume-xmark" style="color: #ef5350;"></i>';
            btn.title = this.soundEnabled ? "Sesi Kapat" : "Sesi Aç";
        }
    },
    
    // Tüm UI Render İşlemleri
    renderAll() {
        // Global toplamı hesapla
        let globalTotal = 0;
        for (const key in this.data) {
            globalTotal += this.data[key].count;
        }
        const globalEl = document.getElementById('global-total-count');
        if (globalEl) globalEl.innerText = globalTotal;
        
        if (this.activeTab === 'tesbih') {
            // Ana 3'lü tesbih render
            const mainKeys = ['subhanallah', 'elhamdulillah', 'allahuekber'];
            mainKeys.forEach(key => this.updateSingleUI(key));
        } else {
            // Tüm Zikirler Kategorileri Render
            const container = document.getElementById('other-zikirs-container');
            if (!container) return;
            container.innerHTML = '';
            
            // Kategorilere göre grupla
            const grouped = { namaz: [], daily: [], esma: [], ekstra: [] };
            for (const key in this.data) {
                const item = this.data[key];
                // SUBHANALLAH, ELHAMDULİLLAH ve ALLAHUEKBER zikirlerini 'Tüm Zikirler' listesinde gösterme
                if (['subhanallah', 'elhamdulillah', 'allahuekber'].includes(item.id)) {
                    continue;
                }
                if (grouped[item.category]) {
                    grouped[item.category].push(item);
                }
            }
            
            // Kategori HTML'lerini oluştur
            for (const catKey in this.categories) {
                const cat = this.categories[catKey];
                const items = grouped[catKey] || [];
                
                // Eğer özel zikirler boşsa ve kategori 'ekstra' ise gösterme
                if (catKey === 'ekstra' && items.length === 0) continue;
                
                const catDiv = document.createElement('div');
                catDiv.id = `cat-container-${catKey}`;
                catDiv.className = `other-zikir-category ${cat.collapsed ? 'collapsed' : ''}`;
                
                const header = `
                    <div class="category-header" onclick="zikirmatikApp.toggleCategory('${catKey}')">
                        <span><i class="fa-solid fa-folder-open" style="margin-right: 8px;"></i> ${cat.name} (${items.length})</span>
                        <i class="fa-solid fa-chevron-down chevron"></i>
                    </div>
                `;

                let contentHTML = '<div class="category-content">';
                if (items.length === 0) {
                    contentHTML += '<p style="font-size: 12px; color: var(--text-muted); text-align: center; padding: 10px;">Zikir bulunmamaktadır.</p>';
                } else {
                    items.forEach(item => {
                        const targetText = item.target > 0 ? item.target : 'Sınırsız';
                        const percent = item.target > 0 ? Math.min(100, (item.count / item.target) * 100) : 0;
                        const isCompleted = item.target > 0 && item.count >= item.target;
                        const deleteBtn = !item.preset
                            ? `<button onclick="zikirmatikApp.deleteZikir('${item.id}', event)" class="btn-row-delete" title="Sil"><i class="fa-solid fa-trash-can"></i> Sil</button>`
                            : '';

                        contentHTML += `
                            <div class="zikir-row-card ${isCompleted ? 'completed-row' : ''}" id="row-${item.id}">
                                <div class="zikir-info" onclick="zikirmatikApp.increment('${item.id}', event)">
                                    <h5>${item.tr || item.name}</h5>
                                    <p>${item.meaning}</p>
                                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 3px;">
                                        Hedef: <strong>${targetText}</strong>
                                    </div>
                                    <div class="zikir-progress-wrapper">
                                        <div class="zikir-progress-bar" id="pb-${item.id}" style="width: ${percent}%;"></div>
                                    </div>
                                </div>
                                <div class="zikir-actions-right">
                                    <div class="zikir-counter-pad" id="pad-${item.id}" onclick="zikirmatikApp.increment('${item.id}', event)">
                                        ${item.count}
                                    </div>
                                    <div class="zikir-row-actions">
                                        <button onclick="zikirmatikApp.setTarget('${item.id}', event)" class="btn-row-target" title="Hedef Ayarla"><i class="fa-solid fa-bullseye"></i> Hedef</button>
                                        <button onclick="zikirmatikApp.reset('${item.id}', event)" class="btn-row-reset" title="Sıfırla"><i class="fa-solid fa-rotate-left"></i> Sıfırla</button>
                                        ${deleteBtn}
                                    </div>
                                </div>
                            </div>
                        `;
                    });
                }
                contentHTML += '</div>';
                
                catDiv.innerHTML = header + contentHTML;
                container.appendChild(catDiv);
            }
        }
    },
    
    // Tek Zikir UI Güncelleme (Hızlı performans için)
    updateSingleUI(id) {
        const item = this.data[id];
        if (!item) return;
        
        // Global toplamı güncelle
        let globalTotal = 0;
        for (const key in this.data) {
            globalTotal += this.data[key].count;
        }
        const globalEl = document.getElementById('global-total-count');
        if (globalEl) globalEl.innerText = globalTotal;
        
        if (this.activeTab === 'tesbih') {
            // Ana tesbih dairesel halkası güncelleme
            const countValEl = document.getElementById(`val-${id}`);
            if (countValEl) countValEl.innerText = item.count;
            
            const card = document.getElementById(`card-${id}`);
            if (card) {
                const circle = card.querySelector('.progress-ring__circle');
                if (circle) {
                    const circumference = 2 * Math.PI * 44; // r=44
                    circle.style.strokeDasharray = `${circumference} ${circumference}`;
                    if (item.target > 0) {
                        const percent = Math.min(100, (item.count / item.target) * 100);
                        const offset = circumference - (percent / 100) * circumference;
                        circle.style.strokeDashoffset = offset;
                        circle.style.opacity = '1';
                    } else {
                        circle.style.strokeDashoffset = circumference;
                        circle.style.opacity = '0.1'; // Sınırsız ise hafif bir arka plan çizgisi bırakır
                    }
                }
                
                // Hedef bilgisi metnini güncelle (card altındaki .target-info)
                const targetTextEl = card.querySelector('.target-info');
                if (targetTextEl) {
                    targetTextEl.innerHTML = item.target > 0 ? `Hedef: ${item.target}` : 'Sınırsız';
                }
                
                // Tamamlanma durumunda glow ve renk değişimi
                if (item.target > 0 && item.count >= item.target) {
                    card.classList.add('completed');
                } else {
                    card.classList.remove('completed');
                }
            }
        } else {
            // "Tüm Zikirler" listesinde tekil satırı güncelleme
            const pad = document.getElementById(`pad-${id}`);
            if (pad) pad.innerText = item.count;
            
            const bar = document.getElementById(`pb-${id}`);
            if (bar) {
                const percent = item.target > 0 ? Math.min(100, (item.count / item.target) * 100) : 0;
                bar.style.width = `${percent}%`;
            }
            
            const row = document.getElementById(`row-${id}`);
            if (row) {
                if (item.target > 0 && item.count >= item.target) {
                    row.classList.add('completed-row');
                } else {
                    row.classList.remove('completed-row');
                }
            }
        }
    },
    
    // Dokunsal Titreşim Feedback
    vibrate() {
        if (navigator.vibrate) {
            navigator.vibrate(15);
        }
    },
    
    // Web Audio tesbih çekme sesi sentezleme (Offline uyumlu)
    playClickSound() {
        if (!this.soundEnabled) return;
        try {
            if (!this.audioCtx) {
                this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
            
            const now = this.audioCtx.currentTime;
            
            // İki katmanlı ses - çarpma ve yankı
            const osc1 = this.audioCtx.createOscillator();
            const osc2 = this.audioCtx.createOscillator();
            const gainNode1 = this.audioCtx.createGain();
            const gainNode2 = this.audioCtx.createGain();
            const filter = this.audioCtx.createBiquadFilter();
            
            // İncik boncuk sesi (yüksek frekans)
            osc1.connect(filter);
            filter.connect(gainNode1);
            gainNode1.connect(this.audioCtx.destination);
            
            osc1.type = 'triangle';
            osc1.frequency.setValueAtTime(1200, now);
            osc1.frequency.exponentialRampToValueAtTime(400, now + 0.015);
            
            filter.type = 'highpass';
            filter.frequency.setValueAtTime(800, now);
            filter.Q.value = 5;
            
            gainNode1.gain.setValueAtTime(0.25, now);
            gainNode1.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
            
            osc1.start(now);
            osc1.stop(now + 0.025);
            
            // Yankı sesi (düşük frekans, daha geç)
            osc2.connect(gainNode2);
            gainNode2.connect(this.audioCtx.destination);
            
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(300, now + 0.005);
            osc2.frequency.exponentialRampToValueAtTime(150, now + 0.025);
            
            gainNode2.gain.setValueAtTime(0, now + 0.005);
            gainNode2.gain.linearRampToValueAtTime(0.15, now + 0.01);
            gainNode2.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
            
            osc2.start(now + 0.005);
            osc2.stop(now + 0.04);
        } catch (e) {
            console.warn("Web Audio API click error:", e);
        }
    },
    
    // Tamamlanma melodisi sentezleme (Ding-Dong!)
    playCompletionSound() {
        if (!this.soundEnabled) return;
        try {
            if (!this.audioCtx) {
                this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
            
            const now = this.audioCtx.currentTime;
            
            const playNote = (freq, delay, duration) => {
                const osc = this.audioCtx.createOscillator();
                const gainNode = this.audioCtx.createGain();
                
                osc.connect(gainNode);
                gainNode.connect(this.audioCtx.destination);
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + delay);
                
                gainNode.gain.setValueAtTime(0, now + delay);
                gainNode.gain.linearRampToValueAtTime(0.08, now + delay + 0.01);
                gainNode.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);
                
                osc.start(now + delay);
                osc.stop(now + delay + duration);
            };
            
            // Ding - Dong
            playNote(523.25, 0, 0.35);    // C5
            playNote(783.99, 0.12, 0.45);  // G5
        } catch (e) {
            console.warn("Web Audio API chime error:", e);
        }
    },
    
    // Tamamlanma durumunda mini görsel şölen (Glow pulse)
    triggerCelebrateEffect(id) {
        const targetCard = this.activeTab === 'tesbih' 
            ? document.getElementById(`card-${id}`)
            : document.getElementById(`row-${id}`);
            
        if (targetCard) {
            targetCard.classList.add('pulse-celebrate');
            setTimeout(() => {
                targetCard.classList.remove('pulse-celebrate');
            }, 1000);
        }
    }
};

// Sayfa yüklendiğinde zikirmatiği hazırla
document.addEventListener('DOMContentLoaded', () => {
    zikirmatikApp.init();
});

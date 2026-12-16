/* Arama motoru bilgileri: kalıcı adres (canonical), paylaşım görselinin tam adresi ve yapılandırılmış veri (JSON-LD).
   Adresler sitenin yayınlandığı alan adına göre otomatik oluşturulur. */
(function(){
  var O=location.origin, P=location.pathname.replace(/\/index\.html$/,'/');
  if(!/^https?:/.test(O))return;
  var head=document.head||document.getElementsByTagName('head')[0];
  var put=function(sel,make){var e=head.querySelector(sel);if(!e){e=make();head.appendChild(e)}return e};
  var page=(document.documentElement.getAttribute('data-page')||'');
  var url=O+(page==='home'?'/':P);
  put('link[rel=canonical]',function(){var l=document.createElement('link');l.rel='canonical';return l}).href=url;
  put('meta[property="og:url"]',function(){var m=document.createElement('meta');m.setAttribute('property','og:url');return m}).content=url;
  ['meta[property="og:image"]','meta[name="twitter:image"]'].forEach(function(s){var m=head.querySelector(s);if(m&&!/^https?:/.test(m.content))m.content=O+'/'+m.content.replace(/^\//,'')});
  var abs=function(p){return O+'/'+p};
  var org={"@type":["LocalBusiness","EducationalOrganization"],"@id":O+"/#isletme","name":"Bir Simyacının Okulu","alternateName":"BSO","url":O+"/","logo":abs("icon-512.png"),"image":abs("og-image.jpg"),
    "description":"Eskişehir’de Saniye Talaslı’nın kurduğu Bir Simyacının Okulu; zihin kodlama, nefes ve meditasyon, somatik dans, handpan ve şaman davulu eğitimleri, numerolojik ve astrolojik analizler ile birebir dönüşüm seansları sunar.",
    "telephone":"+905303683949","address":{"@type":"PostalAddress","addressLocality":"Eskişehir","addressCountry":"TR"},"areaServed":["Eskişehir","Türkiye"],
    "sameAs":["https://www.instagram.com/s.talasli/"],"founder":{"@id":O+"/#saniye"},
    "knowsAbout":["Zihin kodlama","Nefes koçluğu","Meditasyon","Somatik dans","Handpan","Şaman davulu","Numeroloji","Astroloji","Human Design","Regresyon","Psikodrama"]};
  var person={"@type":"Person","@id":O+"/#saniye","name":"Saniye Talaslı","alternateName":["P. Saniye Talaslı","Saniye Çizmelioğlu"],"jobTitle":"Zihin Mimarı ve Dönüşüm Tasarımcısı","url":O+"/hakkimda.html","image":abs("portre.jpg"),"worksFor":{"@id":O+"/#isletme"},"sameAs":["https://www.instagram.com/s.talasli/"],"address":{"@type":"PostalAddress","addressLocality":"Eskişehir","addressCountry":"TR"}};
  var site={"@type":"WebSite","@id":O+"/#site","url":O+"/","name":"Bir Simyacının Okulu","inLanguage":"tr-TR","publisher":{"@id":O+"/#isletme"}};
  var graph=[org,person,site];
  var crumbs={about:"Hakkımda",books:"Kitaplarım ve İmza Günleri",instruments:"Enstrüman Eğitimleri",reviews:"Müşteri Yorumları",booking:"Seans Rezervasyonu",mindcode:"Zihin Kodlama",kvkk:"KVKK Aydınlatma Metni",privacy:"Gizlilik Politikası"};
  if(crumbs[page])graph.push({"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Ana sayfa","item":O+"/"},{"@type":"ListItem","position":2,"name":crumbs[page],"item":url}]});
  if(page==='about')graph.push({"@type":"ProfilePage","url":url,"name":document.title,"mainEntity":{"@id":O+"/#saniye"}});
  if(page==='books'){
    [["Kürsü","P. Saniye Talaslı","kitaplar/kursu.webp"],["Küfür Alıp Satan Helvacı Dede","Saniye Çizmelioğlu","kitaplar/helvaci-dede.webp"],["Evini Sırtında Taşıyan Çocuk","Saniye Çizmelioğlu","kitaplar/evini-sirtinda-tasiyan-cocuk.webp"],["Tuaf Ayaklar Kabilesi","Saniye Çizmelioğlu","kitaplar/tuaf-ayaklar.webp"],["Travel to Pumpkin’s Hotel with Dodo","Saniye Çizmelioğlu","kitaplar/dodo.webp"]]
    .forEach(function(b){graph.push({"@type":"Book","name":b[0],"image":abs(b[2]),"author":{"@id":O+"/#saniye"},"bookFormat":"https://schema.org/Paperback"})});
  }
  if(page==='instruments'){
    [["Ses Frekansları: Handpan ve Eğitim Atölyeleri","Handpan’i tanıma, temel ritimler, sesle meditasyon ve frekans farkındalığı atölyeleri."],["Ses Frekansları: Şaman Davulu","Şaman davulunun tutuluşu, tokmak tekniği, kalp atışı ritmi ve davulla rehberli meditasyon."],["Ritim Sanatları: Handpan Dersleri","Gam yapısı, ritim kalıpları, kendi melodini oluşturma ve doğaçlama."]]
    .forEach(function(c){graph.push({"@type":"Course","name":c[0],"description":c[1],"inLanguage":"tr","provider":{"@id":O+"/#isletme"}})});
  }
  if(page==='home'){
    [["Zihin ve Nefes Koçluğu Eğitimi"],["Bilinç Haritası / Human Design Eğitimi"],["Numeroloji ve Karmik Astroloji Eğitimi"],["Regresyon Eğitimi / Aile ve Köklere İniş Eğitimi"],["Psiko-Drama ve Semboller ile İç Dünyaya İniş Eğitimi"]]
    .forEach(function(c){graph.push({"@type":"Course","name":c[0],"description":c[0]+" — Bir Simyacının Okulu, Eskişehir.","inLanguage":"tr","provider":{"@id":O+"/#isletme"}})});
  }
  var s=document.createElement('script');s.type='application/ld+json';s.text=JSON.stringify({"@context":"https://schema.org","@graph":graph});head.appendChild(s);
})();

/* Yönetim paneli: sayfa admin.html içinde ?duzenle=1 ile açıldığında düzenleyiciyi yükle */
(function(){
  try{
    if(!/[?&]duzenle=1\b/.test(location.search)||window.parent===window||!window.parent.BSO_ADMIN)return;
    var s=document.createElement('script');s.src='duzenle.js?v=1';s.defer=true;
    (document.readyState==='loading')?document.addEventListener('DOMContentLoaded',function(){document.body.appendChild(s)}):document.body.appendChild(s);
  }catch(e){}
})();

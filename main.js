let kullaniciAdi = "",
    secilenKategori = "",
mevcutSoruIndex = 0, skor = 0, aktifSoruHavuzu = [], kullaniciCevaplari = [];

let timerInterval; // Zamanlayıcıyı kontrol etmek için
const SURE_SINIRI = 10; // Her soru için 10 saniye

// Fisher-Yates Karıştırma
function diziyiKaristir(dizi) {
    let yeniDizi = [...dizi];
    for (let i = yeniDizi.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [yeniDizi[i], yeniDizi[j]] = [yeniDizi[j], yeniDizi[i]];
    }
    return yeniDizi;
}

function siklariHazirla(dogruSoru, tumHavuz) {
    let yanlislar = tumHavuz.filter(s => s.cevap !== dogruSoru.cevap);
    let secilenYanlislar = diziyiKaristir(yanlislar).slice(0, 3);
    let finalSiklar = [dogruSoru.cevap, ...secilenYanlislar.map(y => y.cevap)];
    return diziyiKaristir(finalSiklar);
}

// ZAMANLAYICI FONKSİYONU
function zamanlayiciyiBaslat() {
    let kalanSure = SURE_SINIRI;
    $("#timer").text(`Süre: ${kalanSure}`);
   
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        kalanSure--;
        $("#timer").text(`Süre: ${kalanSure}`);

        if (kalanSure <= 0) {
            clearInterval(timerInterval);
            $("#skip-btn").click();
        }
    }, 1000);
}

$(document).ready(function() {
    // NICKNAME GİRİŞİ
    $("#nickname-btn").click(function () {
        kullaniciAdi = $("#nickname-input").val().trim();
        if (kullaniciAdi === "") {
            alert("Lütfen bir nickname gir!");
            return;
        }
        // Akıcı geçiş
        $("#nickname-screen").fadeOut(400, function() {
            $("#home-screen").removeClass("d-none").hide().fadeIn(400);
        });
    });

    // DARK MODE
    $("#dark-mode-toggle").click(function () {
        $("body").toggleClass("dark-mode");
        $(this).text($("body").hasClass("dark-mode") ? "☀️" : "🌙");
    });

    // KATEGORİ SEÇİMİ
    $(".category-btn").click(function() {
        $(".category-btn").removeClass("btn-primary text-white active animate__animated animate__pulse").addClass("btn-outline-primary");
        $(this).removeClass("btn-outline-primary").addClass("btn-primary text-white active animate__animated animate__pulse");
       
        secilenKategori = $(this).data("category");
        $("#start-game-btn").prop("disabled", false).removeClass("btn-dark").addClass("btn-success shadow");
    });

    // OYUNU BAŞLAT
    $("#start-game-btn").click(function() {
        if (!secilenKategori) return;
        aktifSoruHavuzu = diziyiKaristir([...veriler[secilenKategori]]).slice(0, 5);
        mevcutSoruIndex = 0;
        skor = 0;
        kullaniciCevaplari = [];

        $("#home-screen").fadeOut(400, function() {
            $("#quiz-screen").removeClass("d-none").hide().fadeIn(400);
            soruyuYukle();
        });
    });

    // SORU YÜKLEME
    function soruyuYukle() {
        let soru = aktifSoruHavuzu[mevcutSoruIndex];
        $("#next-btn").prop("disabled", true);
       
        $(".option-btn").removeClass("selected btn-primary text-white").addClass("btn-outline-secondary");
        $("#question-count").text(`Soru: ${mevcutSoruIndex + 1} / 5`);
        $("#progress-bar").css("width", ((mevcutSoruIndex + 1) * 20) + "%");

        if (soru.resim) {
            if (secilenKategori === "bayrak") $("#question-text").text("Bu bayrak hangi ülkeye ait?");
            else if (secilenKategori === "marka") $("#question-text").text("Bu logo hangi markaya ait?");
            else if (secilenKategori === "baskent") $("#question-text").text("Bu ülkenin başkenti neresidir?");
           
            $("#question-img").attr("src", soru.resim).removeClass("d-none");
        } else {
            $("#question-text").text(secilenKategori === "baskent" ? "Bu ülkenin başkenti neresidir?" : soru.soruMetni);
            $("#question-img").addClass("d-none");
        }

        let siklar = siklariHazirla(soru, veriler[secilenKategori]);
        $(".option-btn").each(function(i) { $(this).text(siklar[i]); });

        zamanlayiciyiBaslat();
    }

    // ŞIK SEÇİMİ
    $(document).on("click", ".option-btn", function() {
        $(".option-btn").removeClass("selected btn-primary text-white").addClass("btn-outline-secondary");
        $(this).addClass("selected btn-primary text-white").removeClass("btn-outline-secondary");
        $("#next-btn").prop("disabled", false);
    });

    // SONRAKİ SORU
    $("#next-btn").click(function() {
        clearInterval(timerInterval);
        let secilen = $(".option-btn.selected").text();
        let dogru = aktifSoruHavuzu[mevcutSoruIndex].cevap;

        kullaniciCevaplari.push({ soru: "Görsel Soru", verilen: secilen, dogru: dogru });
        if (secilen === dogru) skor++;
       
        mevcutSoruIndex++;
        mevcutSoruIndex < 5 ? soruyuYukle() : sonuclariGoster();
    });

    // SORUYU BOŞ BIRAKMA
    $("#skip-btn").click(function() {
        clearInterval(timerInterval);
        let dogru = aktifSoruHavuzu[mevcutSoruIndex].cevap;
        kullaniciCevaplari.push({ soru: "Görsel Soru", verilen: "Boş", dogru: dogru });
        mevcutSoruIndex++;
        mevcutSoruIndex < 5 ? soruyuYukle() : sonuclariGoster();
    });

    function sonuclariGoster() {
        clearInterval(timerInterval);
        $("#quiz-screen").fadeOut(400, function() {
            $("#result-screen").removeClass("d-none").hide().fadeIn(400);
            $("#final-score").text(`${skor} / 5`);
            $("#player-name").text(`${kullaniciAdi} adlı oyuncunun skoru`);
           
            let madalya = skor === 5 ? "🥇 Altın Madalya" : skor >= 4 ? "🥈 Gümüş Madalya" : skor >= 3 ? "🥉 Bronz Madalya" : "📘 Tekrar Dene";
            $("#medal-area").html(madalya);

            let html = "";
            kullaniciCevaplari.forEach((c, i) => {
                let cls = c.verilen === c.dogru ? "list-group-item-success" : c.verilen === "Boş" ? "list-group-item-warning" : "list-group-item-danger";
                html += `<div class="list-group-item ${cls}"><b>${i+1}.</b> Verilen: ${c.verilen} | <b>Doğru: ${c.dogru}</b></div>`;
            });
            $("#answer-analysis").html(html);
        });
    }

    $("#restart-btn").click(function() {
        $("#result-screen").fadeOut(400, function() {
            $("#quiz-screen").fadeIn(400);
            aktifSoruHavuzu = diziyiKaristir([...veriler[secilenKategori]]).slice(0, 5);
            mevcutSoruIndex = 0; skor = 0; kullaniciCevaplari = [];
            soruyuYukle();
        });
    });

   // Kategori Değiştir butonu (Sonuç ekranında)
$("#go-home-btn").click(function() { 
    $("#result-screen").fadeOut(400, function() {
        $("#home-screen").removeClass("d-none").hide().fadeIn(400);
        // Kategori seçimlerini sıfırla (görsel olarak)
        $(".category-btn").removeClass("btn-primary text-white active").addClass("btn-outline-primary");
        $("#start-game-btn").prop("disabled", true).removeClass("btn-success").addClass("btn-dark");
        secilenKategori = "";
    });
});

// Home ikonu (Oyun ekranında sol üstte)
$(document).on("click", "#home-icon-btn", function() { 
    var myModal = new bootstrap.Modal(document.getElementById('exitModal'));
    myModal.show();
});

// Modal içindeki "Evet, Başa Dön" butonu
$("#confirmExitBtn").click(function() {
    clearInterval(timerInterval); // Zamanlayıcıyı durdur
    var myModal = bootstrap.Modal.getInstance(document.getElementById('exitModal'));
    myModal.hide(); // Modalı kapat

    $("#quiz-screen").fadeOut(400, function() {
        $("#home-screen").removeClass("d-none").hide().fadeIn(400);
        // Kategori seçimlerini sıfırla
        $(".category-btn").removeClass("btn-primary text-white active").addClass("btn-outline-primary");
        $("#start-game-btn").prop("disabled", true).removeClass("btn-success").addClass("btn-dark");
        secilenKategori = "";
    });
});
});
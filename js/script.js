// ===== SMK Brantas Karangkates - script.js =====
// Library: GSAP + ScrollTrigger (animasi) dan Lenis (smooth scroll), dimuat lewat CDN di tiap halaman.
// Jika library gagal dimuat, website tetap tampil normal (tanpa animasi).

document.addEventListener("DOMContentLoaded", function () {
  var lenis = null;
  var adaGsap = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
  var kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var animasi = adaGsap && !kurangiGerak;

  /* ---------- 1. Menu hamburger (HP) ---------- */
  var tombol = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");
  if (tombol && nav) {
    tombol.addEventListener("click", function () {
      var buka = nav.classList.toggle("terbuka");
      tombol.setAttribute("aria-expanded", buka);
    });
  }

  /* ---------- 2. Tahun otomatis di footer ---------- */
  var tahun = document.getElementById("tahun");
  if (tahun) tahun.textContent = new Date().getFullYear();

  /* ---------- 3. Tombol kembali ke atas ---------- */
  var atas = document.createElement("button");
  atas.id = "ke-atas";
  atas.type = "button";
  atas.setAttribute("aria-label", "Kembali ke atas");
  atas.textContent = "↑";
  document.body.appendChild(atas);
  window.addEventListener("scroll", function () {
    atas.classList.toggle("tampil", window.scrollY > 300);
  });
  atas.addEventListener("click", function () {
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- 4. Form kontak: validasi + pesan ---------- */
  var form = document.getElementById("form-kontak");
  if (form) {
    var pesan = document.getElementById("pesan-form");
    var area = document.getElementById("pesan");
    var hitung = document.getElementById("hitung");
    if (area && hitung) {
      area.addEventListener("input", function () {
        hitung.textContent = area.value.length + " karakter";
      });
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var nama = form.nama.value.trim();
      var email = form.email.value.trim();
      var telp = form.telp.value.trim();
      var galat = [];
      if (nama.length < 3) galat.push("Nama minimal 3 karakter.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) galat.push("Format email tidak valid.");
      if (telp && !/^\+62[0-9]{8,13}$|^0[0-9]{8,13}$/.test(telp)) galat.push("Nomor telepon tidak valid (contoh: 08123456789).");
      if (!form.querySelector('input[name="jurusan"]:checked')) galat.push("Pilih jurusan yang diminati.");
      if (area.value.trim().length < 10) galat.push("Pesan minimal 10 karakter.");
      if (galat.length) {
        pesan.className = "notif galat";
        pesan.innerHTML = "<strong>Periksa kembali:</strong><ul><li>" + galat.join("</li><li>") + "</li></ul>";
      } else {
        pesan.className = "notif sukses";
        pesan.textContent = "Terima kasih, " + nama + "! Pesan Anda telah terkirim (simulasi).";
        form.reset();
        if (hitung) hitung.textContent = "0 karakter";
      }
      if (animasi) gsap.fromTo(pesan, { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" });
      pesan.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  /* ---------- Gambar: fallback bila file belum tersedia ---------- */
  document.querySelectorAll("img").forEach(function (gambar) {
    var gunakanFallback = function () {
      var wadah = gambar.closest("figure");
      if (wadah) {
        wadah.classList.add("gambar-fallback");
      } else if (gambar.closest(".brand")) {
        gambar.closest(".brand").classList.add("gambar-fallback");
      } else {
        gambar.style.display = "none";
      }
      gambar.setAttribute("aria-hidden", "true");
    };
    gambar.addEventListener("error", gunakanFallback);
    if (gambar.complete && gambar.naturalWidth === 0) gunakanFallback();
  });

  // Selesai di sini bila tidak ada GSAP atau pengguna meminta gerak dikurangi
  if (!animasi) return;

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- 5. Lenis: smooth scroll ---------- */
  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({
      duration: 1.2,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });
    lenis.on("scroll", ScrollTrigger.update);          // sinkron dengan ScrollTrigger
    gsap.ticker.add(function (waktu) { lenis.raf(waktu * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- 6. Navigasi halaman ---------- */
  // Navigasi menggunakan perpindahan native agar tidak ada flash atau overlay antar halaman.

  /* ---------- 7. Teks judul muncul per kata ---------- */
  document.querySelectorAll("[data-split]").forEach(function (el) {
    var teks = el.textContent.trim();
    el.setAttribute("aria-label", teks);
    el.innerHTML = teks.split(/\s+/).map(function (k) {
      return '<span class="kata" aria-hidden="true"><span class="dalam">' + k + "</span></span>";
    }).join(" ");
  });

  var tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.5 });
  var kicker = document.querySelector(".hero .kicker");
  if (kicker) tl.from(kicker, { y: 20, opacity: 0, duration: 0.7 });
  tl.from("[data-split] .dalam", { yPercent: 115, duration: 1.1, stagger: 0.08 }, kicker ? "-=0.4" : 0);
  if (document.querySelector(".hero")) {
    tl.from(".hero .lead, .hero .aksi .btn", { y: 30, opacity: 0, duration: 0.8, stagger: 0.12 }, "-=0.7");
    tl.from(".scroll-hint", { opacity: 0, duration: 1 }, "-=0.3");
  }

  /* ---------- 8. Blob melayang & parallax hero ---------- */
  gsap.to(".blob", {
    x: "random(-70, 70)", y: "random(-50, 50)", scale: "random(0.9, 1.25)",
    duration: 6, ease: "sine.inOut", repeat: -1, yoyo: true, repeatRefresh: true, stagger: 0.8
  });
  if (document.querySelector(".hero")) {
    gsap.to(".hero-isi", {
      yPercent: 18, opacity: 0.2, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
    });
    gsap.to(".scroll-hint", { y: 8, duration: 0.9, repeat: -1, yoyo: true, ease: "sine.inOut" });
  }

  /* ---------- 9. Marquee berjalan ---------- */
  var track = document.querySelector(".marquee-track");
  if (track) {
    gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
  }

  /* ---------- 10. Header sembunyi saat scroll turun ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: function (self) {
        var turun = self.direction === 1 && self.scroll() > 140;
        gsap.to(header, { yPercent: turun ? -100 : 0, duration: 0.4, ease: "power2.out", overwrite: true });
      }
    });
  }

  /* ---------- 11. Elemen muncul saat di-scroll ---------- */
  var item = gsap.utils.toArray("main article, main .kotak, main h2, main table, main .video, main .peta iframe, main form fieldset, main blockquote, .statistik div");
  gsap.set(item, { opacity: 0, y: 50 });
  ScrollTrigger.batch(item, {
    start: "top 90%",
    once: true,
    onEnter: function (batch) {
      gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, overwrite: true });
    }
  });

  /* ---------- 12. Hitung angka statistik ---------- */
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var akhiran = el.getAttribute("data-suffix") || "";
    var obj = { v: 0 };
    el.textContent = "0" + akhiran;
    gsap.to(obj, {
      v: target, duration: 2, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
      onUpdate: function () { el.textContent = Math.round(obj.v) + akhiran; }
    });
  });

  /* ---------- 13. Gambar zoom-out halus (parallax) ---------- */
  gsap.utils.toArray("figure img").forEach(function (img) {
    gsap.fromTo(img, { scale: 1.25 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom 35%", scrub: true }
    });
  });

  /* ---------- 14. Tombol magnetik ---------- */
  document.querySelectorAll(".btn").forEach(function (btn) {
    btn.addEventListener("mousemove", function (e) {
      var r = btn.getBoundingClientRect();
      gsap.to(btn, { x: (e.clientX - (r.left + r.width / 2)) * 0.25, y: (e.clientY - (r.top + r.height / 2)) * 0.3, duration: 0.3 });
    });
    btn.addEventListener("mouseleave", function () {
      gsap.to(btn, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
    });
  });
});

/* ==========================================================
   Hero: foto terungkap lewat blob organik mengikuti kursor
   (SVG mask + Web Animations API, tanpa library)
   ========================================================== */
function initHeroKursor() {
  var hero = document.getElementById("hero");
  var grup = document.getElementById("stamp-grup");
  var foto = document.getElementById("foto-hero");
  if (!hero || !grup || !foto) return;

  // Pengguna meminta gerak dikurangi: tampilkan foto penuh tanpa animasi
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    grup.innerHTML = '<rect width="100%" height="100%" fill="#fff"/>';
    return;
  }

  var NS = "http://www.w3.org/2000/svg";
  var BLOB = "M62 -78C92 -52 104 -8 90 30C76 68 38 96 -2 98C-44 100 -86 74 -96 34C-106 -6 -84 -52 -48 -78C-22 -96 34 -96 62 -78Z";
  var JARAK = 18;
  var TAHAN = 2300;
  var MAKS = 220;
  var UKURAN_SEL = 42;
  var BatasCakupan = 0.70;
  var last = null;
  var smoothPoint = null;
  var targetPoint = null;
  var frameKursor = 0;
  var jumlah = 0;
  var sedangGantiFoto = false;
  var daftar = (hero.getAttribute("data-fotos") || "")
    .split(",")
    .map(function (s) { return s.trim(); })
    .filter(Boolean);
  var idx = daftar.indexOf(foto.getAttribute("href"));
  if (idx < 0) idx = 0;
  var areaTerjangkau = new Set();

  function gantiFoto() {
    if (sedangGantiFoto || daftar.length < 2 || document.hidden) return;
    sedangGantiFoto = true;
    idx = (idx + 1) % daftar.length;

    var preload = new Image();
    preload.onload = function () {
      var NS = "http://www.w3.org/2000/svg";
      var fotoBaru = document.createElementNS(NS, "image");
      fotoBaru.setAttribute("href", daftar[idx]);
      fotoBaru.setAttribute("x", "0");
      fotoBaru.setAttribute("y", "0");
      fotoBaru.setAttribute("width", "100%");
      fotoBaru.setAttribute("height", "100%");
      fotoBaru.setAttribute("preserveAspectRatio", "xMidYMid slice");
      fotoBaru.setAttribute("mask", "url(#mask-kursor)");
      fotoBaru.style.opacity = "0";
      foto.parentNode.appendChild(fotoBaru);

      if (typeof fotoBaru.animate === "function") {
        var transisi = fotoBaru.animate(
          [
            { opacity: 0, transform: "scale(1.035)" },
            { opacity: 1, transform: "scale(1)" }
          ],
          { duration: 1500, easing: "cubic-bezier(.22,.61,.36,1)", fill: "forwards" }
        );

        transisi.finished.then(function () {
          foto.setAttribute("href", daftar[idx]);
          foto.style.opacity = "1";
          fotoBaru.remove();
          resetCakupan();
          setTimeout(function () { sedangGantiFoto = false; }, 600);
        }).catch(function () {
          foto.setAttribute("href", daftar[idx]);
          fotoBaru.remove();
          resetCakupan();
          sedangGantiFoto = false;
        });
      } else {
        fotoBaru.style.opacity = "1";
        foto.setAttribute("href", daftar[idx]);
        fotoBaru.remove();
        resetCakupan();
        sedangGantiFoto = false;
      }
    };
    preload.onerror = function () {
      daftar.splice(idx, 1);
      if (idx >= daftar.length) idx = 0;
      sedangGantiFoto = false;
    };
    preload.src = daftar[idx];
  }

  function resetCakupan() {
    areaTerjangkau.clear();
  }

  function tandaiCakupan(x, y, besar) {
    var r = hero.getBoundingClientRect();
    var jariJari = besar ? 190 : 150;
    var mulaiX = Math.max(0, Math.floor((x - jariJari) / UKURAN_SEL));
    var akhirX = Math.min(Math.ceil(r.width / UKURAN_SEL), Math.ceil((x + jariJari) / UKURAN_SEL));
    var mulaiY = Math.max(0, Math.floor((y - jariJari) / UKURAN_SEL));
    var akhirY = Math.min(Math.ceil(r.height / UKURAN_SEL), Math.ceil((y + jariJari) / UKURAN_SEL));

    for (var gy = mulaiY; gy <= akhirY; gy++) {
      for (var gx = mulaiX; gx <= akhirX; gx++) {
        var cx = gx * UKURAN_SEL + UKURAN_SEL / 2;
        var cy = gy * UKURAN_SEL + UKURAN_SEL / 2;
        if (Math.hypot(cx - x, cy - y) <= jariJari) {
          areaTerjangkau.add(gx + ":" + gy);
        }
      }
    }

    var kolom = Math.ceil(r.width / UKURAN_SEL);
    var baris = Math.ceil(r.height / UKURAN_SEL);
    var persentase = areaTerjangkau.size / (kolom * baris);

    if (persentase >= BatasCakupan) gantiFoto();
  }

  function cap(x, y, besar) {
    if (jumlah >= MAKS) return;
    tandaiCakupan(x, y, besar);

    jumlah++;
    var g = document.createElementNS(NS, "g");
    g.setAttribute("transform", "translate(" + x + " " + y + ")");
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", BLOB);
    p.setAttribute("fill", "#fff");
    g.appendChild(p);
    grup.appendChild(g);

    var skala = (besar ? 2.8 : 1.35) * (0.8 + Math.random() * 0.45);
    var putar = Math.random() * 360;
    var penuh = "rotate(" + (putar + 25) + "deg) scale(" + skala + ")";

    var masuk = p.animate(
      [{ transform: "rotate(" + putar + "deg) scale(0)" }, { transform: penuh }],
      { duration: 360, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" }
    );
    masuk.finished.then(function () {
      setTimeout(function () {
        var keluar = p.animate(
          [{ transform: penuh }, { transform: "rotate(" + (putar + 70) + "deg) scale(0)" }],
          { duration: 700, easing: "ease-in", fill: "forwards" }
        );
        keluar.finished.then(function () { g.remove(); jumlah--; });
      }, TAHAN);
    });
  }

  hero.addEventListener("pointermove", function (e) {
    var r = hero.getBoundingClientRect();
    targetPoint = {
      x: e.clientX - r.left,
      y: e.clientY - r.top
    };

    if (!smoothPoint) smoothPoint = { x: targetPoint.x, y: targetPoint.y };
    jadwalkanLoopKursor();
  });

  function jadwalkanLoopKursor() {
    if (!frameKursor) frameKursor = requestAnimationFrame(loopKursor);
  }

  function loopKursor() {
    frameKursor = 0;
    if (targetPoint) {
      smoothPoint.x += (targetPoint.x - smoothPoint.x) * 0.24;
      smoothPoint.y += (targetPoint.y - smoothPoint.y) * 0.24;

      if (!last) {
        cap(smoothPoint.x, smoothPoint.y);
        last = { x: smoothPoint.x, y: smoothPoint.y };
      } else {
        var dx = smoothPoint.x - last.x;
        var dy = smoothPoint.y - last.y;
        var d = Math.hypot(dx, dy);

        if (d >= JARAK) {
          var langkah = Math.max(1, Math.floor(d / JARAK));
          for (var i = 1; i <= langkah; i++) {
            cap(last.x + (dx / d) * JARAK * i, last.y + (dy / d) * JARAK * i);
          }
          last = {
            x: last.x + (dx / d) * JARAK * langkah,
            y: last.y + (dy / d) * JARAK * langkah
          };
        }
      }

      if (Math.hypot(targetPoint.x - smoothPoint.x, targetPoint.y - smoothPoint.y) > 0.5) {
        jadwalkanLoopKursor();
      }
    }
  }

  hero.addEventListener("pointerleave", function () {
    last = null;
    targetPoint = null;
  });
}

document.addEventListener("DOMContentLoaded", initHeroKursor);

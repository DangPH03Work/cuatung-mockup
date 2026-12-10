(function () {
  "use strict";

  const ICONS = {
    search: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    phone: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    menu: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    home: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    pin: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
    map: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/></svg>',
    bed: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7v11M21 18v-5a3 3 0 0 0-3-3H3M7 10V8a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></svg>',
    close: '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };

  function normalizeVi(str) {
    if (!str) return "";
    return String(str)
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const FALLBACK_SVG =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#071A30"/><stop offset="60%" stop-color="#0284C7"/><stop offset="100%" stop-color="#E0A83B"/>' +
        "</linearGradient></defs>" +
        '<rect width="800" height="500" fill="url(#g)"/>' +
        '<text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="26" font-weight="700">Du lịch xã Cửa Tùng</text>' +
        '<text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" fill="#F2CC6E" font-family="sans-serif" font-size="16">Tỉnh Quảng Trị</text>' +
        "</svg>"
    );

  function attachImgFallback(root) {
    const scope = root || document;
    scope.querySelectorAll("img").forEach(function (img) {
      if (img.dataset.fbBound) return;
      img.dataset.fbBound = "1";
      img.addEventListener("error", function () {
        if (img.src !== FALLBACK_SVG) img.src = FALLBACK_SVG;
      });
    });
  }

  function injectShell() {
    const page = document.body.dataset.page || "home";
    const D = window.CT_DATA;
    if (!D) return;

    const brandSvg =
      '<svg width="24" height="24" viewBox="0 0 40 40" aria-hidden="true">' +
      '<circle cx="20" cy="17" r="7.5" fill="#F2CC6E"/>' +
      '<path d="M4 26.5c4 0 4-2.5 8-2.5s4 2.5 8 2.5 4-2.5 8-2.5 4 2.5 8 2.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M4 32c4 0 4-2.5 8-2.5s4 2.5 8 2.5 4-2.5 8-2.5 4 2.5 8 2.5" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity=".6"/>' +
      "</svg>";

    // Desktop & Mobile Top Header
    const header = document.createElement("header");
    header.className = "site-header";
    const isMoreActive = ["tin-tuc-su-kien", "thu-vien", "van-ban", "lien-he-gop-y"].includes(page);

    header.innerHTML =
      '<div class="container site-header__inner">' +
      '  <a class="brand" href="index.html">' +
      '    <div class="brand__mark" aria-hidden="true">' + brandSvg + "</div>" +
      "    <div>" +
      '      <div class="brand__title">Cửa Tùng</div>' +
      '      <div class="brand__sub">Du lịch · Văn hóa · Lịch sử</div>' +
      "    </div>" +
      "  </a>" +
      '  <nav class="main-nav" aria-label="Điều hướng chính">' +
      '    <a class="nav-link ' + (page === "home" ? "is-active" : "") + '" href="index.html">Trang chủ</a>' +
      '    <a class="nav-link ' + (page === "diem-den" || page === "chi-tiet-diem-den" ? "is-active" : "") + '" href="diem-den.html">Điểm đến</a>' +
      '    <a class="nav-link ' + (page === "dich-vu" ? "is-active" : "") + '" href="dich-vu.html">Lưu trú &amp; Ẩm thực</a>' +
      '    <a class="nav-link ' + (page === "hanh-trinh" ? "is-active" : "") + '" href="hanh-trinh.html">Hành trình</a>' +
      '    <a class="nav-link ' + (page === "ban-do-vr360" ? "is-active" : "") + '" href="ban-do-vr360.html">Bản đồ &amp; 360°</a>' +
      '    <a class="nav-link ' + (page === "ky-uc-van-hoa" ? "is-active" : "") + '" href="ky-uc-van-hoa.html">Ký ức</a>' +
      '    <div class="nav-dropdown">' +
      '      <button class="nav-link nav-dropdown__btn ' + (isMoreActive ? "is-active" : "") + '" type="button" aria-expanded="false">Khám phá thêm</button>' +
      '      <div class="nav-dropdown__menu">' +
      '        <a class="' + (page === "tin-tuc-su-kien" ? "is-active" : "") + '" href="tin-tuc-su-kien.html">Tin tức &amp; Lễ hội</a>' +
      '        <a class="' + (page === "thu-vien" ? "is-active" : "") + '" href="thu-vien.html">Thư viện ảnh &amp; Video</a>' +
      '        <a class="' + (page === "van-ban" ? "is-active" : "") + '" href="van-ban.html">Văn bản quản lý</a>' +
      '        <a class="' + (page === "lien-he-gop-y" ? "is-active" : "") + '" href="lien-he-gop-y.html">Liên hệ &amp; Góp ý</a>' +
      "      </div>" +
      "    </div>" +
      "  </nav>" +
      '  <div class="header-actions">' +
      '    <button class="icon-btn" id="ct-open-search" type="button" aria-label="Tìm kiếm" title="Tìm kiếm">' + ICONS.search + "</button>" +
      '    <button class="icon-btn hamburger-btn" id="ct-open-drawer" type="button" aria-label="Mở danh mục">' + ICONS.menu + "</button>" +
      "  </div>" +
      "</div>";

    document.body.prepend(header);

    const dropBtn = header.querySelector(".nav-dropdown__btn");
    const dropWrap = header.querySelector(".nav-dropdown");
    dropBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      const open = dropWrap.classList.toggle("is-open");
      dropBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", function () {
      dropWrap.classList.remove("is-open");
      dropBtn.setAttribute("aria-expanded", "false");
    });

    const updateHeaderState = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
      header.classList.toggle("is-solid", window.scrollY > 60);
    };
    window.addEventListener("scroll", updateHeaderState, { passive: true });
    updateHeaderState();

    // 3. Mobile Bottom Navigation Bar
    const bottomNav = document.createElement("nav");
    bottomNav.className = "mobile-bottom-nav";
    bottomNav.setAttribute("aria-label", "Thanh điều hướng di động");
    bottomNav.innerHTML =
      '<a class="mobile-bottom-nav__item ' + (page === "home" ? "is-active" : "") + '" href="index.html">' + ICONS.home + "<span>Trang chủ</span></a>" +
      '<a class="mobile-bottom-nav__item ' + (page === "diem-den" || page === "chi-tiet-diem-den" ? "is-active" : "") + '" href="diem-den.html">' + ICONS.pin + "<span>Điểm đến</span></a>" +
      '<a class="mobile-bottom-nav__item ' + (page === "ban-do-vr360" ? "is-active" : "") + '" href="ban-do-vr360.html">' + ICONS.map + "<span>Bản đồ</span></a>" +
      '<a class="mobile-bottom-nav__item ' + (page === "dich-vu" ? "is-active" : "") + '" href="dich-vu.html">' + ICONS.bed + "<span>Dịch vụ</span></a>" +
      '<button class="mobile-bottom-nav__item" id="ct-mobile-menu-btn" type="button">' + ICONS.menu + "<span>Danh mục</span></button>";
    document.body.appendChild(bottomNav);

    // 4. Mobile Drawer
    const drawer = document.createElement("div");
    drawer.className = "mobile-drawer";
    drawer.id = "ct-mobile-drawer";
    drawer.innerHTML =
      '<div class="mobile-drawer__panel">' +
      '  <div class="mobile-drawer__head">' +
      "    <div><strong>Khám phá Cửa Tùng</strong><div class='muted' style='font-size:0.8rem'>Trung tâm Dịch vụ tổng hợp xã Cửa Tùng</div></div>" +
      '    <button class="icon-btn" id="ct-close-drawer" type="button" aria-label="Đóng">' + ICONS.close + "</button>" +
      "  </div>" +
      '  <div class="mobile-drawer__grid">' +
      D.nav10Categories
        .map(function (c) {
          return '<a class="mobile-drawer__link ' + (page === c.id ? "is-active" : "") + '" href="' + c.href + '">' + escapeHtml(c.title) + "</a>";
        })
        .join("") +
      "  </div>" +
      '  <div style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap">' +
      '    <a class="btn btn-teal btn-sm" href="' + D.siteInfo.telHref + '">Gọi UBND: ' + D.siteInfo.phone + "</a>" +
      '    <a class="btn btn-outline btn-sm" href="lien-he-gop-y.html#gop-y">Gửi góp ý</a>' +
      "  </div>" +
      "</div>";
    document.body.appendChild(drawer);

    function openDrawer() { drawer.classList.add("is-open"); }
    function closeDrawer() { drawer.classList.remove("is-open"); }
    header.querySelector("#ct-open-drawer").addEventListener("click", openDrawer);
    bottomNav.querySelector("#ct-mobile-menu-btn").addEventListener("click", openDrawer);
    drawer.querySelector("#ct-close-drawer").addEventListener("click", closeDrawer);
    drawer.addEventListener("click", function (e) {
      if (e.target === drawer) closeDrawer();
    });

    // 5. Global Search Modal
    const searchModal = document.createElement("div");
    searchModal.className = "modal";
    searchModal.id = "ct-search-modal";
    searchModal.innerHTML =
      '<div class="modal__card">' +
      '  <button class="modal__close" type="button" aria-label="Đóng">×</button>' +
      '  <div class="eyebrow">Tìm kiếm thông tin</div>' +
      '  <h3 style="margin-bottom:14px">Bạn muốn tìm gì ở Cửa Tùng?</h3>' +
      '  <input class="input" id="ct-global-search-input" type="search" placeholder="Nhập có dấu hoặc không dấu: Vinh Moc, Hien Luong, nuoc mam..." />' +
      '  <div id="ct-global-search-results" style="margin-top:16px; display:flex; flex-direction:column; gap:10px"></div>' +
      "</div>";
    document.body.appendChild(searchModal);

    // 6. Generic Modal & Lightbox
    const genericModal = document.createElement("div");
    genericModal.className = "modal";
    genericModal.id = "ct-generic-modal";
    genericModal.innerHTML =
      '<div class="modal__card">' +
      '  <button class="modal__close" type="button" aria-label="Đóng">×</button>' +
      '  <h3 id="ct-generic-modal-title" style="margin-bottom:12px"></h3>' +
      '  <div id="ct-generic-modal-body"></div>' +
      "</div>";
    document.body.appendChild(genericModal);

    const lightbox = document.createElement("div");
    lightbox.className = "modal";
    lightbox.id = "ct-lightbox";
    lightbox.innerHTML =
      '<div class="modal__card" style="width:min(900px,100%); background:#071A30; color:#fff; padding:18px">' +
      '  <button class="modal__close" type="button" aria-label="Đóng">×</button>' +
      '  <img id="ct-lightbox-img" src="" alt="" style="width:100%; max-height:70vh; object-fit:contain; border-radius:12px; margin-top:6px"/>' +
      '  <p id="ct-lightbox-cap" style="margin:12px 0 0; font-size:0.92rem; color:#EAF2FA"></p>' +
      "</div>";
    document.body.appendChild(lightbox);

    [searchModal, genericModal, lightbox].forEach(function (m) {
      const closeModal = function () {
        m.classList.remove("is-open");
        if (m === genericModal) document.getElementById("ct-generic-modal-body").innerHTML = "";
      };
      m.querySelector(".modal__close").addEventListener("click", closeModal);
      m.addEventListener("click", function (e) {
        if (e.target === m) closeModal();
      });
    });

    function runGlobalSearch(query) {
      const q = normalizeVi(query);
      const out = document.getElementById("ct-global-search-results");
      if (!q) {
        out.innerHTML = '<p class="muted" style="font-size:0.9rem">Tìm nhanh điểm đến, dịch vụ, tư liệu lịch sử, tin tức hoặc văn bản.</p>';
        return;
      }
      const items = [];
      D.destinations.forEach(function (d) {
        if (normalizeVi(d.name + " " + d.summary + " " + d.oldArea).includes(q)) {
          items.push({ type: "Điểm đến", title: d.name, sub: d.rank, href: "chi-tiet-diem-den.html?slug=" + d.slug });
        }
      });
      D.services.forEach(function (s) {
        if (normalizeVi(s.name + " " + s.groupLabel + " " + s.amenities).includes(q)) {
          items.push({ type: s.groupLabel, title: s.name, sub: s.priceRef + " · " + s.area, href: "dich-vu.html" });
        }
      });
      D.memories.forEach(function (m) {
        if (normalizeVi(m.title + " " + m.areaLabel + " " + m.excerpt).includes(q)) {
          items.push({ type: m.areaLabel, title: m.title, sub: m.type, href: "ky-uc-van-hoa.html" });
        }
      });
      D.documents.forEach(function (vb) {
        if (normalizeVi(vb.symbol + " " + vb.title + " " + vb.issuer).includes(q)) {
          items.push({ type: "Văn bản", title: vb.symbol + " – " + vb.title, sub: vb.issuer, href: "van-ban.html" });
        }
      });
      D.news.forEach(function (n) {
        if (normalizeVi(n.title + " " + n.summary).includes(q)) {
          items.push({ type: "Tin tức", title: n.title, sub: n.date, href: "tin-tuc-su-kien.html" });
        }
      });

      if (!items.length) {
        out.innerHTML = '<p class="muted">Không có kết quả phù hợp với "<strong>' + escapeHtml(query) + '</strong>".</p>';
        return;
      }
      out.innerHTML = items
        .slice(0, 12)
        .map(function (it) {
          return (
            '<a href="' + it.href + '" style="display:block; padding:12px 14px; border:1px solid var(--border); border-radius:12px; background:var(--surface)">' +
            '  <span class="badge" style="margin-bottom:4px">' + escapeHtml(it.type) + "</span>" +
            '  <div style="font-weight:700; color:var(--ink)">' + escapeHtml(it.title) + "</div>" +
            '  <div class="muted" style="font-size:0.82rem">' + escapeHtml(it.sub) + "</div>" +
            "</a>"
          );
        })
        .join("");
    }

    const searchInput = document.getElementById("ct-global-search-input");
    searchInput.addEventListener("input", function () {
      runGlobalSearch(searchInput.value);
    });
    header.querySelector("#ct-open-search").addEventListener("click", function () {
      searchModal.classList.add("is-open");
      runGlobalSearch(searchInput.value);
      setTimeout(function () { searchInput.focus(); }, 60);
    });

    // 7. Footer
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML =
      '<div class="container">' +
      '  <div class="footer-grid">' +
      "    <div>" +
      '      <div class="brand" style="margin-bottom:14px">' +
      '        <div class="brand__mark" aria-hidden="true">' + brandSvg + "</div>" +
      "        <div>" +
      '          <div style="font-weight:800; color:#fff">UBND xã Cửa Tùng</div>' +
      '          <div style="font-size:0.76rem; color:rgba(255,255,255,0.72)">Cổng thông tin Du lịch · Tỉnh Quảng Trị</div>' +
      "        </div>" +
      "      </div>" +
      '      <p style="font-size:0.88rem; margin-bottom:8px"><strong>Đơn vị vận hành:</strong> ' + escapeHtml(D.siteInfo.operator) + "</p>" +
      '      <p style="font-size:0.86rem; margin-bottom:6px">' + escapeHtml(D.siteInfo.address) + "</p>" +
      '      <p style="font-size:0.86rem; margin-bottom:6px">Điện thoại: <a href="' + D.siteInfo.telHref + '" style="color:var(--sand); font-weight:700">' + D.siteInfo.phone + "</a></p>" +
      '      <p style="font-size:0.86rem; margin:0">Email: ' + escapeHtml(D.siteInfo.email) + "</p>" +
      "    </div>" +
      "    <div>" +
      "      <h4>Khám phá</h4>" +
      '      <ul class="footer-links">' +
      '        <li><a href="diem-den.html">Điểm đến</a></li>' +
      '        <li><a href="ky-uc-van-hoa.html">Ký ức &amp; Văn hóa</a></li>' +
      '        <li><a href="ban-do-vr360.html">Bản đồ &amp; Ảnh 360°</a></li>' +
      '        <li><a href="hanh-trinh.html">Hành trình gợi ý</a></li>' +
      '        <li><a href="thu-vien.html">Thư viện ảnh &amp; Video</a></li>' +
      "      </ul>" +
      "    </div>" +
      "    <div>" +
      "      <h4>Thông tin cần biết</h4>" +
      '      <ul class="footer-links">' +
      '        <li><a href="dich-vu.html">Lưu trú, Ẩm thực &amp; Đặc sản</a></li>' +
      '        <li><a href="tin-tuc-su-kien.html">Tin tức &amp; Lịch lễ hội</a></li>' +
      '        <li><a href="van-ban.html">Văn bản quản lý</a></li>' +
      '        <li><a href="lien-he-gop-y.html#gop-y">Gửi góp ý – Phản ánh</a></li>' +
      '        <li><a href="lien-he-gop-y.html#so-do-trang">Sơ đồ trang</a></li>' +
      "      </ul>" +
      "    </div>" +
      "    <div>" +
      "      <h4>Liên kết</h4>" +
      '      <ul class="footer-links">' +
      D.externalLinks
        .map(function (l) {
          return '<li><a href="' + l.url + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(l.name) + "</a></li>";
        })
        .join("") +
      "      </ul>" +
      '      <div style="margin-top:14px; font-size:0.82rem; color:rgba(255,255,255,0.72)">' +
      '        <a href="lien-he-gop-y.html#chinh-sach" style="color:var(--sand); text-decoration:underline">Chính sách bảo vệ dữ liệu cá nhân</a>' +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      '  <div class="footer-bottom">' +
      "    <span>© 2026 UBND xã Cửa Tùng, tỉnh Quảng Trị</span>" +
      "    <span>Bản đồ nền OpenStreetMap · Thời tiết Open-Meteo</span>" +
      "  </div>" +
      "</div>";
    document.body.appendChild(footer);

    function runTypewriter(el, liveEl, caretEl, text, speed, delay) {
      let idx = 0;
      function step() {
        idx += 1;
        liveEl.textContent = text.slice(0, idx);
        if (idx < text.length) {
          setTimeout(step, speed);
        } else if (caretEl) {
          caretEl.classList.add("is-done");
        }
      }
      setTimeout(step, Math.max(0, delay || 0));
    }

    function runTypewriterLoop(liveEl, phrases, delay) {
      let phraseIndex = 0;
      let charIndex = 0;
      let deleting = false;
      function tick() {
        const current = phrases[phraseIndex] || "";
        if (!deleting) {
          charIndex += 1;
          liveEl.textContent = current.slice(0, charIndex);
          if (charIndex >= current.length) {
            deleting = true;
            setTimeout(tick, 2400);
          } else {
            setTimeout(tick, 46);
          }
        } else {
          charIndex -= 1;
          liveEl.textContent = current.slice(0, Math.max(0, charIndex));
          if (charIndex <= 0) {
            deleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            setTimeout(tick, 320);
          } else {
            setTimeout(tick, 24);
          }
        }
      }
      setTimeout(tick, Math.max(0, delay || 0));
    }

    function initTypewriters(root) {
      const scope = root || document;
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pendingTargets = [];

      scope.querySelectorAll("[data-typewriter]").forEach(function (el) {
        if (el.dataset.twInit) return;
        el.dataset.twInit = "1";
        const raw = el.textContent.replace(/\s+/g, " ").trim();
        if (!raw) return;
        el.setAttribute("aria-label", raw);

        if (reduced) {
          el.textContent = raw;
          return;
        }

        const speed = parseInt(el.dataset.twSpeed, 10) || 32;
        const delay = parseInt(el.dataset.twDelay, 10) || 0;
        const immediate = el.dataset.twImmediate === "1";

        el.innerHTML =
          '<span class="tw-wrap" aria-hidden="true">' +
          '<span class="tw-ghost">' + escapeHtml(raw) + "</span>" +
          '<span class="tw-overlay"><span class="tw-live"></span><span class="tw-caret"></span></span>' +
          "</span>";

        const liveEl = el.querySelector(".tw-live");
        const caretEl = el.querySelector(".tw-caret");

        if (immediate || !("IntersectionObserver" in window)) {
          runTypewriter(el, liveEl, caretEl, raw, speed, delay);
        } else {
          el._twStart = function () {
            if (el.dataset.twStarted) return;
            el.dataset.twStarted = "1";
            runTypewriter(el, liveEl, caretEl, raw, speed, delay);
          };
          pendingTargets.push(el);
        }
      });

      scope.querySelectorAll("[data-typewriter-loop]").forEach(function (el) {
        if (el.dataset.twLoopInit) return;
        el.dataset.twLoopInit = "1";
        const phrases = (el.getAttribute("data-typewriter-loop") || "")
          .split("|")
          .map(function (s) { return s.trim(); })
          .filter(Boolean);
        if (!phrases.length) return;
        el.setAttribute("aria-label", phrases[0]);

        if (reduced) {
          el.textContent = phrases[0];
          return;
        }

        const delay = parseInt(el.dataset.twDelay, 10) || 0;
        el.innerHTML =
          '<span class="tw-live" aria-hidden="true"></span>' +
          '<span class="tw-caret tw-caret--gold" aria-hidden="true"></span>';
        const liveEl = el.querySelector(".tw-live");
        runTypewriterLoop(liveEl, phrases, delay);
      });

      if (pendingTargets.length && "IntersectionObserver" in window) {
        const io = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              const target = entry.target;
              if (typeof target._twStart === "function") {
                target._twStart();
              }
              io.unobserve(target);
            });
          },
          { threshold: 0.25, rootMargin: "0px 0px -30px 0px" }
        );
        pendingTargets.forEach(function (el) {
          io.observe(el);
        });
      }
    }

    function formatCountValue(val, el) {
      const decimals = Number(el.dataset.countDecimals || 0);
      const sep = el.dataset.countSep || "";
      const pad = Number(el.dataset.countPad || 0);
      const suffix = el.dataset.countSuffix || "";
      let str = decimals > 0 ? val.toFixed(decimals).replace(".", ",") : String(Math.round(val));
      if (sep && decimals === 0) {
        str = str.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
      }
      if (pad > 0 && str.length < pad) {
        str = "0".repeat(pad - str.length) + str;
      }
      return str + suffix;
    }

    function initCountUps(root) {
      const els = Array.from((root || document).querySelectorAll("[data-count-to]")).filter(function (el) {
        return !el.dataset.countBound;
      });
      if (!els.length) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const runCount = function (el) {
        const target = Number(el.dataset.countTo);
        if (Number.isNaN(target)) return;
        if (reduced || !window.requestAnimationFrame) {
          el.textContent = formatCountValue(target, el);
          return;
        }
        const start = performance.now();
        const duration = 1100;
        const step = function (now) {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = formatCountValue(target * eased, el);
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = formatCountValue(target, el);
        };
        requestAnimationFrame(step);
      };
      if (!("IntersectionObserver" in window) || reduced) {
        els.forEach(function (el) {
          el.dataset.countBound = "1";
          runCount(el);
        });
        return;
      }
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCount(entry.target);
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.25 });
      els.forEach(function (el) {
        el.dataset.countBound = "1";
        io.observe(el);
      });
    }

    function initReveals(root) {
      const selector = ".reveal, .reveal-fade, .reveal-slide-up, .reveal-blur, .reveal-stagger, .eyebrow-reveal";
      const els = Array.from((root || document).querySelectorAll(selector)).filter(function (el) {
        return !el.dataset.revealBound;
      });
      if (!els.length) return;
      if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        els.forEach(function (el) {
          el.dataset.revealBound = "1";
          el.classList.add("is-in", "reveal-active");
        });
        return;
      }
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in", "reveal-active");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -32px 0px", threshold: 0.04 });
      els.forEach(function (el) {
        el.dataset.revealBound = "1";
        io.observe(el);
      });
    }

    window.CT_UTILS = {
      normalizeVi: normalizeVi,
      escapeHtml: escapeHtml,
      attachImgFallback: attachImgFallback,
      initReveals: initReveals,
      initTypewriters: initTypewriters,
      initTextAnimations: initTypewriters,
      openSearchWithQuery: function (q) {
        searchModal.classList.add("is-open");
        searchInput.value = q || "";
        runGlobalSearch(searchInput.value);
        setTimeout(function () { searchInput.focus(); }, 60);
      },
      openLightbox: function (src, caption) {
        document.getElementById("ct-lightbox-img").src = src;
        document.getElementById("ct-lightbox-cap").textContent = caption || "";
        lightbox.classList.add("is-open");
      },
      openModal: function (title, html) {
        document.getElementById("ct-generic-modal-title").textContent = title;
        document.getElementById("ct-generic-modal-body").innerHTML = html;
        genericModal.classList.add("is-open");
        attachImgFallback(genericModal);
      },
      initAccordions: function (root) {
        (root || document).querySelectorAll(".accordion-trigger").forEach(function (btn) {
          if (btn.dataset.accBound) return;
          btn.dataset.accBound = "1";
          btn.addEventListener("click", function () {
            const item = btn.closest(".accordion-item");
            const isOpen = item.classList.toggle("is-open");
            btn.setAttribute("aria-expanded", String(isOpen));
          });
        });
      },
      renderHelpfulBox: function (mountEl, pageKey) {
        if (!mountEl) return;
        const saved = localStorage.getItem("ct_helpful_" + pageKey);
        mountEl.innerHTML =
          '<div class="helpful-box">' +
          '  <div><strong>Thông tin trên trang này có hữu ích không?</strong><div class="muted" style="font-size:0.84rem">Góp phần hoàn thiện thông tin du lịch xã Cửa Tùng.</div></div>' +
          '  <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap">' +
          (saved
            ? '<span class="badge badge--success">Đã ghi nhận (' + (saved === "yes" ? "Hữu ích" : "Cần bổ sung") + ")</span>"
            : '<button class="btn btn-outline btn-sm" data-vote="yes" type="button">Hữu ích</button>' +
              '<button class="btn btn-outline btn-sm" data-vote="no" type="button">Cần bổ sung</button>') +
          '    <button class="btn btn-teal btn-sm" id="ct-copy-link-btn" type="button">Sao chép liên kết</button>' +
          "  </div>" +
          "</div>";
        mountEl.querySelectorAll("[data-vote]").forEach(function (b) {
          b.addEventListener("click", function () {
            localStorage.setItem("ct_helpful_" + pageKey, b.dataset.vote);
            window.CT_UTILS.renderHelpfulBox(mountEl, pageKey);
          });
        });
        const copyBtn = mountEl.querySelector("#ct-copy-link-btn");
        if (copyBtn) {
          copyBtn.addEventListener("click", function () {
            if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).catch(function () {});
            copyBtn.textContent = "Đã sao chép";
            setTimeout(function () { copyBtn.textContent = "Sao chép liên kết"; }, 1800);
          });
        }
      }
    };

    attachImgFallback(document);
    initTypewriters(document);
    initCountUps(document);
    initReveals(document);
  }

  document.addEventListener("DOMContentLoaded", injectShell);
})();

(function () {
  "use strict";

  function initWeatherWidget(el) {
    if (!el) return;
    const state = {
      temp: "25",
      desc: "Nắng dịu",
      wind: "12",
      seaTemp: "24",
      wave: "0,6",
      sunrise: "06:04",
      sunset: "17:22"
    };

    const render = function () {
      el.innerHTML =
        '<div><div class="hw-item__label">Thời tiết Cửa Tùng</div><div class="hw-item__val">' + state.temp + "°C · " + state.desc + "</div></div>" +
        '<div><div class="hw-item__label">Nước biển</div><div class="hw-item__val">' + state.seaTemp + "°C</div></div>" +
        '<div><div class="hw-item__label">Độ cao sóng</div><div class="hw-item__val">' + state.wave + " m · Gió " + state.wind + " km/h</div></div>" +
        '<div><div class="hw-item__label">Bình minh / Hoàng hôn</div><div class="hw-item__val">' + state.sunrise + " / " + state.sunset + "</div></div>" +
        '<div><div class="hw-item__label">Bãi tắm trung tâm</div><div class="hw-item__val" style="color:#0E7C53">Cắm phao an toàn</div></div>';
    };

    render();

    const wxReq = fetch("https://api.open-meteo.com/v1/forecast?latitude=17.024&longitude=107.105&current=temperature_2m,weather_code,wind_speed_10m&daily=sunrise,sunset&timezone=Asia%2FBangkok")
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
    const marineReq = fetch("https://marine-api.open-meteo.com/v1/marine?latitude=17.024&longitude=107.13&current=wave_height,sea_surface_temperature&timezone=Asia%2FBangkok")
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });

    Promise.all([wxReq, marineReq]).then(function (res) {
      const data = res[0];
      const marine = res[1];
      let updated = false;
      if (data && data.current) {
        const code = data.current.weather_code;
        let desc = "Trời quang";
        if (code >= 1 && code <= 3) desc = "Ít mây";
        else if (code >= 45 && code <= 48) desc = "Sương nhẹ";
        else if (code >= 51 && code <= 67) desc = "Mưa nhẹ";
        else if (code >= 80) desc = "Mưa rào";
        state.temp = String(Math.round(data.current.temperature_2m));
        state.desc = desc;
        state.wind = String(Math.round(data.current.wind_speed_10m));
        if (data.daily && data.daily.sunrise && data.daily.sunrise[0]) state.sunrise = data.daily.sunrise[0].slice(11, 16);
        if (data.daily && data.daily.sunset && data.daily.sunset[0]) state.sunset = data.daily.sunset[0].slice(11, 16);
        updated = true;
      }
      if (marine && marine.current) {
        if (marine.current.sea_surface_temperature != null) {
          state.seaTemp = String(Math.round(marine.current.sea_surface_temperature));
          updated = true;
        }
        if (marine.current.wave_height != null) {
          state.wave = marine.current.wave_height.toFixed(1).replace(".", ",");
          updated = true;
        }
      }
      if (updated) render();
    });
  }

  function renderServiceCard(s, U) {
    return (
      '<article class="card">' +
      '  <div class="card__media">' +
      '    <img src="' + s.image + '" alt="' + U.escapeHtml(s.name) + '" loading="lazy"/>' +
      '    <div class="card__floating"><span class="badge badge--dark">' + U.escapeHtml(s.groupLabel) + "</span></div>" +
      "  </div>" +
      '  <div class="card__body">' +
      '    <div style="display:flex; justify-content:space-between; gap:8px; align-items:center">' +
      '      <span class="muted" style="font-size:0.8rem">' + U.escapeHtml(s.area) + "</span>" +
      '      <span class="badge badge--' + s.statusTone + '">' + U.escapeHtml(s.status) + "</span>" +
      "    </div>" +
      '    <h3 class="card__title">' + U.escapeHtml(s.name) + "</h3>" +
      '    <div style="font-size:0.9rem; font-weight:700; color:var(--basalt)">' + U.escapeHtml(s.priceRef) + "</div>" +
      '    <p class="card__desc">' + U.escapeHtml(s.amenities) + "</p>" +
      '    <div class="card__foot">' +
      (s.mapUrl
        ? '<a class="btn btn-teal btn-sm" href="' + s.mapUrl + '" target="_blank" rel="noopener noreferrer">Xem bản đồ</a>'
        : '<span class="muted" style="font-size:0.82rem">' + U.escapeHtml(s.area) + "</span>") +
      '      <a class="btn btn-soft btn-sm" href="tel:' + s.phone.replace(/\s+/g, "") + '" title="Hỗ trợ kết nối qua Trung tâm DVTH xã">Hỗ trợ kết nối</a>' +
      "    </div>" +
      "  </div>" +
      "</article>"
    );
  }

  function initHomePage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;

    initWeatherWidget(document.getElementById("home-weather-strip"));

    // Section 2: 3 Core Value Pillars (cloning bienquynh.vn Section 2)
    const pillarsEl = document.getElementById("home-pillars");
    if (pillarsEl) {
      const pillars = [
        {
          iconClass: "bq-pillar-icon--azure",
          svg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.8 5.41-5.41 1.8 1.8-5.41z"/></svg>',
          title: "Biển & Mũi Đá Hoang Sơ",
          desc: "Vòng cung cát trắng trên nền đất đỏ bazan từ bãi biển Cửa Tùng qua Mũi Si, Mũi Lay tới rừng nguyên sinh Rú Bàu.",
          tag: "8 điểm tham quan",
          linkText: "Xem điểm đến →",
          href: "diem-den.html"
        },
        {
          iconClass: "bq-pillar-icon--deep",
          svg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>',
          title: "Hai Di Tích Đặc Biệt",
          desc: "Địa đạo Vịnh Mốc dài 2.034 m ba tầng dưới lòng đất và bờ Bắc cầu Hiền Lương bên vĩ tuyến 17 lịch sử.",
          tag: "Di sản quốc gia",
          linkText: "Đọc ký ức lịch sử →",
          href: "ky-uc-van-hoa.html"
        },
        {
          iconClass: "bq-pillar-icon--gold",
          svg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l19-9-9 19-2-8-8-2z"/></svg>',
          title: "Làng Chài & Đặc Sản",
          desc: "Chợ cá sớm Vịnh Mốc, mực câu nháy, cá mú kho tiêu và nước mắm nhĩ Tùng Vân OCOP 3 sao làm nghề từ 2002.",
          tag: "Đánh bắt trong ngày",
          linkText: "Lưu trú & Ẩm thực →",
          href: "dich-vu.html"
        }
      ];
      pillarsEl.innerHTML = pillars
        .map(function (p) {
          return (
            '<a class="bq-pillar-card hover-lift touch-feedback" href="' + p.href + '">' +
            '  <div style="display:flex; flex-direction:column; gap:16px">' +
            '    <div class="bq-pillar-icon ' + p.iconClass + '">' + p.svg + "</div>" +
            '    <h3 class="bq-pillar-title"><span>' + U.escapeHtml(p.title) + '</span><span class="bq-pillar-arrow" aria-hidden="true">→</span></h3>' +
            '    <p class="muted" style="margin:0; font-size:0.93rem">' + U.escapeHtml(p.desc) + "</p>" +
            "  </div>" +
            '  <div class="bq-pillar-foot">' +
            '    <span>' + U.escapeHtml(p.tag) + "</span>" +
            '    <span style="color:var(--ink)">' + U.escapeHtml(p.linkText) + "</span>" +
            "  </div>" +
            "</a>"
          );
        })
        .join("");
    }

    // Section 4: Bento 6-6 Destinations (matching bienquynh.vn Section 4 + hover-lift)
    const bentoEl = document.getElementById("home-bento-dest");
    if (bentoEl) {
      const feat = D.destinations[0];
      const smalls = [D.destinations[1], D.destinations[3], D.destinations[2], D.destinations[6]];
      bentoEl.innerHTML =
        '<a class="bento-feature hover-lift touch-feedback" href="chi-tiet-diem-den.html?slug=' + feat.slug + '">' +
        '  <img src="' + feat.image + '" alt="' + U.escapeHtml(feat.name) + '" loading="lazy"/>' +
        '  <div class="bento-feature__overlay"></div>' +
        '  <div class="bento-feature__body">' +
        '    <span class="badge badge--sand">' + U.escapeHtml(feat.rank) + "</span>" +
        "    <h3>" + U.escapeHtml(feat.shortName) + "</h3>" +
        '    <p style="margin:0 0 14px; color:rgba(255,255,255,0.88); font-size:0.95rem">' + U.escapeHtml(feat.summary) + "</p>" +
        '    <span class="btn btn-basalt btn-sm">Khám phá chi tiết →</span>' +
        "  </div>" +
        "</a>" +
        '<div class="bento-grid-2x2 reveal-stagger">' +
        smalls
          .map(function (d) {
            return (
              '<a class="dest-tile hover-lift touch-feedback" href="chi-tiet-diem-den.html?slug=' + d.slug + '">' +
              '  <div class="dest-tile__media">' +
              '    <img src="' + d.image + '" alt="' + U.escapeHtml(d.shortName) + '" loading="lazy"/>' +
              '    <div class="card__floating"><span class="badge badge--dark">' + U.escapeHtml(d.categoryLabel) + "</span></div>" +
              "  </div>" +
              '  <div class="dest-tile__body">' +
              "    <h3>" + U.escapeHtml(d.shortName) + "</h3>" +
              '    <div class="muted" style="font-size:0.83rem">' + U.escapeHtml(d.distance) + "</div>" +
              "  </div>" +
              "</a>"
            );
          })
          .join("") +
        "</div>";
    }

    // Section 4 & 5: Full Interactive Map (#ban-do) + Full 6-scene VR 360° Viewer (#vr360-viewer) + 16:9 Editorial Video Grid
    initMapAndVrPage();

    const videoGridEl = document.getElementById("home-video-grid");
    if (videoGridEl) {
      const videos = D.mediaLibrary.filter(function (m) { return m.kind === "video"; });
      const playSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l15 8-15 8z"/></svg>';
      const renderVideoCard = function (v, isMain) {
        return (
          '<button class="video-card hover-lift" data-yt-home="' + v.id + '" type="button" style="' + (isMain ? "height:100%" : "") + '">' +
          '  <img src="' + v.src + '" alt="' + U.escapeHtml(v.title) + '" loading="lazy"/>' +
          '  <div class="video-card__overlay">' +
          '    <span class="badge badge--dark" style="align-self:flex-start">' + U.escapeHtml(v.author) + "</span>" +
          '    <div class="video-play-btn">' + playSvg + "</div>" +
          "    <div>" +
          '      <div style="color:#fff; font-weight:700; font-size:' + (isMain ? "1.12rem" : "0.92rem") + '">' + U.escapeHtml(v.title) + "</div>" +
          (isMain ? '<div style="color:rgba(255,255,255,0.78); font-size:0.84rem; margin-top:4px">' + U.escapeHtml(v.desc) + "</div>" : "") +
          "    </div>" +
          "  </div>" +
          "</button>"
        );
      };

      videoGridEl.innerHTML =
        (videos[0] ? renderVideoCard(videos[0], true) : "") +
        '<div class="video-side-col">' +
        videos.slice(1, 3).map(function (v) { return renderVideoCard(v, false); }).join("") +
        "</div>";

      videoGridEl.querySelectorAll("[data-yt-home]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const v = videos.find(function (x) { return x.id === btn.dataset.ytHome; });
          if (!v) return;
          U.openModal(
            v.title,
            '<div style="position:relative; aspect-ratio:16/9; border-radius:12px; overflow:hidden; background:#000; margin-bottom:12px">' +
            '  <iframe src="https://www.youtube-nocookie.com/embed/' + v.youtubeId + '?autoplay=1&rel=0" title="' + U.escapeHtml(v.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute; inset:0; width:100%; height:100%; border:0"></iframe>' +
            "</div>" +
            '<p class="muted" style="margin:0">' + U.escapeHtml(v.desc) + " (" + U.escapeHtml(v.author) + ")</p>"
          );
        });
      });
    }

    // Section 5: Horizontal Itinerary Carousel
    const itTrack = document.getElementById("home-itinerary-track");
    if (itTrack) {
      itTrack.innerHTML = D.itineraries
        .map(function (it) {
          const routePreview = (it.steps || []).slice(0, 3).map(function (st) { return st.place; }).join(" → ");
          return (
            '<article class="card carousel-card hover-lift">' +
            '  <div class="card__media">' +
            '    <img src="' + it.image + '" alt="' + U.escapeHtml(it.title) + '" loading="lazy"/>' +
            '    <div class="card__floating"><span class="badge badge--dark">' + U.escapeHtml(it.duration) + "</span></div>" +
            "  </div>" +
            '  <div class="card__body">' +
            '    <h3 class="card__title">' + U.escapeHtml(it.title) + "</h3>" +
            '    <p class="card__desc" style="color:var(--teal-dark); font-weight:600; font-size:0.84rem">' + U.escapeHtml(routePreview) + "</p>" +
            '    <p class="card__desc">' + U.escapeHtml(it.audience) + "</p>" +
            '    <div class="card__foot">' +
            '      <span class="muted" style="font-size:0.82rem">' + U.escapeHtml(it.distance) + "</span>" +
            '      <a class="text-link" href="hanh-trinh.html?id=' + it.id + '">Xem chi tiết →</a>' +
            "    </div>" +
            "  </div>" +
            "</article>"
          );
        })
        .join("");
      const prevBtn = document.getElementById("it-prev");
      const nextBtn = document.getElementById("it-next");
      if (prevBtn) prevBtn.addEventListener("click", function () { itTrack.scrollBy({ left: -380, behavior: "smooth" }); });
      if (nextBtn) nextBtn.addEventListener("click", function () { itTrack.scrollBy({ left: 380, behavior: "smooth" }); });
    }

    // Section 6: Seasons 12 Months & Regional Distances
    const seasonsGrid = document.getElementById("home-seasons-grid");
    const seasonDetail = document.getElementById("home-season-detail");
    if (seasonsGrid && seasonDetail && Array.isArray(D.seasons12)) {
      let activeMonth = 4;
      const renderHomeSeason = function () {
        seasonsGrid.innerHTML = D.seasons12
          .map(function (s) {
            return (
              '<button class="month-card ' + (s.m === activeMonth ? "is-active" : "") + '" data-home-month="' + s.m + '" type="button">' +
              '  <div class="month-card__num">Tháng ' + s.m + "</div>" +
              '  <div class="month-card__tag">' + U.escapeHtml(s.tag) + "</div>" +
              "</button>"
            );
          })
          .join("");
        const cur = D.seasons12.find(function (s) { return s.m === activeMonth; }) || D.seasons12[0];
        seasonDetail.innerHTML =
          '<div>' +
          '  <span class="badge badge--basalt" style="margin-bottom:8px">Tháng ' + cur.m + " · " + U.escapeHtml(cur.tag) + "</span>" +
          '  <h3 style="font-size:1.18rem; margin-bottom:6px">' + U.escapeHtml(cur.highlight) + "</h3>" +
          '  <p class="muted" style="margin:0; font-size:0.92rem">Trạng thái biển: <strong>' + U.escapeHtml(cur.sea) + "</strong></p>" +
          "</div>" +
          '<div>' +
          '  <div style="font-size:0.78rem; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:var(--teal); margin-bottom:6px">Gợi ý trải nghiệm</div>' +
          '  <p style="margin:0 0 12px; font-size:0.93rem">' + U.escapeHtml(cur.tip) + "</p>" +
          '  <a class="text-link" href="hanh-trinh.html#mua-du-lich">Xem lịch trình hợp tháng ' + cur.m + " →</a>" +
          "</div>";
        seasonsGrid.querySelectorAll("[data-home-month]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            activeMonth = Number(btn.dataset.homeMonth);
            renderHomeSeason();
          });
        });
      };
      renderHomeSeason();
    }

    const distanceStrip = document.getElementById("home-distance-strip");
    if (distanceStrip) {
      const distances = [
        { val: "10–15 km", label: "Hồ Xá · Quốc lộ 1A", sub: "Cửa ngõ đường bộ vào trung tâm xã" },
        { val: "30–35 km", label: "Trung tâm Đông Hà", sub: "Khoảng 35–40 phút di chuyển" },
        { val: "28 km", label: "Đặc khu Cồn Cỏ", sub: "Tương đương 15 hải lý đường biển" },
        { val: "60–70 km", label: "Sân bay Đồng Hới", sub: "Thuận tiện nối tuyến Quảng Bình – Quảng Trị" }
      ];
      distanceStrip.innerHTML = distances
        .map(function (item) {
          return (
            "<div>" +
            '  <div class="distance-item__val">' + U.escapeHtml(item.val) + "</div>" +
            '  <div class="distance-item__label">' + U.escapeHtml(item.label) + "</div>" +
            '  <div class="distance-item__sub">' + U.escapeHtml(item.sub) + "</div>" +
            "</div>"
          );
        })
        .join("");
    }

    // Section 6: Stay 7-5 Split (cloning bienquynh.vn Section 5: 3 stacked rows left, featured tall card right)
    const stayEl = document.getElementById("home-stay-split");
    if (stayEl) {
      const stays = D.services.filter(function (s) { return s.group === "luu-tru"; });
      const topStay = stays[1] || stays[0];
      const listStays = stays.filter(function (s) { return s.id !== topStay.id; }).slice(0, 3);
      stayEl.innerHTML =
        '<div class="bq-stay-stack reveal-stagger">' +
        listStays
          .map(function (s) {
            return (
              '<article class="bq-stay-row hover-lift">' +
              '  <div class="bq-stay-row__img"><img src="' + s.image + '" alt="' + U.escapeHtml(s.name) + '" loading="lazy"/></div>' +
              '  <div class="bq-stay-row__body">' +
              '    <div style="display:flex; justify-content:space-between; gap:8px; align-items:center; flex-wrap:wrap">' +
              '      <h3 style="font-size:1.05rem">' + U.escapeHtml(s.name) + "</h3>" +
              '      <span class="badge badge--' + s.statusTone + '">' + U.escapeHtml(s.status) + "</span>" +
              "    </div>" +
              '    <div class="muted" style="font-size:0.85rem; margin:4px 0 8px">' + U.escapeHtml(s.area + " · " + s.priceRef) + "</div>" +
              '    <div style="display:flex; gap:14px; flex-wrap:wrap">' +
              (s.mapUrl ? '<a class="text-link" href="' + s.mapUrl + '" target="_blank" rel="noopener noreferrer">Xem bản đồ →</a>' : "") +
              '      <a class="text-link" href="tel:' + s.phone.replace(/\s+/g, "") + '" style="color:var(--ink-muted); border-color:transparent">Hỗ trợ kết nối</a>' +
              "    </div>" +
              "  </div>" +
              "</article>"
            );
          })
          .join("") +
        "</div>" +
        '<article class="card hover-lift reveal-slide-up">' +
        '  <div class="card__media" style="aspect-ratio:16/11">' +
        '    <img src="' + topStay.image + '" alt="' + U.escapeHtml(topStay.name) + '" loading="lazy"/>' +
        '    <div class="card__floating"><span class="badge badge--dark">' + U.escapeHtml(topStay.status) + "</span></div>" +
        "  </div>" +
        '  <div class="card__body">' +
        '    <span class="muted" style="font-size:0.84rem">' + U.escapeHtml(topStay.area) + "</span>" +
        '    <h3 style="font-size:1.3rem">' + U.escapeHtml(topStay.name) + "</h3>" +
        '    <div style="font-weight:800; color:var(--basalt)">' + U.escapeHtml(topStay.priceRef) + "</div>" +
        '    <p class="card__desc">' + U.escapeHtml(topStay.capacity + ". " + topStay.amenities) + "</p>" +
        '    <div class="card__foot">' +
        (topStay.mapUrl ? '<a class="btn btn-teal btn-sm" href="' + topStay.mapUrl + '" target="_blank" rel="noopener noreferrer">Xem trên bản đồ</a>' : "") +
        '      <a class="btn btn-soft btn-sm" href="tel:' + topStay.phone.replace(/\s+/g, "") + '">Hỗ trợ kết nối</a>' +
        "    </div>" +
        "  </div>" +
        "</article>";
    }

    // Section 7: Food 6-6 Split (cloning bienquynh.vn Section 6: reveal-blur photo left + reveal-slide-up right)
    const foodEl = document.getElementById("home-food-split");
    if (foodEl) {
      const foods = [
        D.services.find(function (s) { return s.id === "sv-nha-hang-eb"; }),
        D.services.find(function (s) { return s.id === "sv-chao-bot"; }),
        D.services.find(function (s) { return s.id === "sv-nuoc-mam"; }),
        D.services.find(function (s) { return s.id === "sv-tieu-vinh-linh"; })
      ].filter(Boolean);
      foodEl.innerHTML =
        '<div class="food-hero-img reveal-blur">' +
        '  <img src="' + window.CT_IMAGES.foodSeafoodPlatter + '" alt="Mực tươi và hải sản nướng Cửa Tùng" loading="lazy"/>' +
        '  <div class="food-hero-cap">' +
        '    <div style="font-size:0.74rem; text-transform:uppercase; letter-spacing:0.1em; color:var(--sand); font-weight:800">Đánh bắt trong ngày</div>' +
        '    <div style="font-size:1.15rem; font-weight:800; margin-top:4px">Mực câu nháy nướng &amp; Cá mú kho tiêu cửa biển</div>' +
        "  </div>" +
        "</div>" +
        '<div class="reveal-slide-up">' +
        '  <span class="bq-pill-eyebrow eyebrow-reveal">Ẩm thực &amp; Đặc sản địa phương</span>' +
        '  <h2 data-typewriter data-tw-speed="30" style="font-size:clamp(1.75rem, 2.9vw, 2.45rem); margin-bottom:14px">Hương vị biển và đất đỏ bazan</h2>' +
        '  <p class="muted" style="font-size:0.96rem">Từ mực câu nháy, cháo bột cá đến nước mắm nhĩ Tùng Vân làm nghề từ năm 2002 (OCOP 3 sao) và hồ tiêu trồng trên đất đỏ bazan.</p>' +
        '  <div class="food-mini-grid">' +
        foods
          .map(function (f) {
            return (
              '<a class="food-mini hover-lift touch-feedback" href="' + (f.mapUrl || "dich-vu.html") + '"' + (f.mapUrl ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
              '  <img src="' + f.image + '" alt="' + U.escapeHtml(f.name) + '" loading="lazy"/>' +
              '  <div style="min-width:0">' +
              '    <div style="font-weight:800; font-size:0.9rem; color:var(--ink)">' + U.escapeHtml(f.name) + "</div>" +
              '    <div style="font-size:0.8rem; color:var(--teal); font-weight:700">' + U.escapeHtml(f.priceRef) + "</div>" +
              "  </div>" +
              "</a>"
            );
          })
          .join("") +
        "  </div>" +
        '  <div style="margin-top:28px"><a class="bq-cta-pill" href="dich-vu.html"><span>Khám phá ẩm thực &amp; đặc sản</span><span class="bq-cta-pill__arrow" aria-hidden="true">→</span></a></div>' +
        "</div>";
    }

    // Section 8: Sticky Scrollytelling History Chapters (#lich-su) & 4-Area Memories Grid
    const chaptersEl = document.getElementById("home-history-chapters");
    if (chaptersEl && Array.isArray(D.historyChapters) && D.historyChapters.length) {
      const chapters = D.historyChapters;
      chaptersEl.innerHTML =
        '<div class="ct-chapters__media" aria-hidden="true">' +
        '  <div class="ct-chapters__frame">' +
        chapters
          .map(function (ch, idx) {
            return (
              '<img src="' + ch.image + '" alt="' + U.escapeHtml(ch.alt || ch.title) + '" class="' + (idx === 0 ? "is-on" : "") + '" style="object-position:' + (ch.pos || "50% 50%") + '" loading="lazy" decoding="async" />'
            );
          })
          .join("") +
        '    <span class="ct-chapters__year">' + U.escapeHtml(chapters[0].year) + "</span>" +
        '    <div class="ct-chapters__dots">' +
        chapters
          .map(function (ch, idx) {
            return '<button type="button" class="ct-chapters__dot' + (idx === 0 ? " is-on" : "") + '" data-ch-dot="' + idx + '" aria-label="Mốc ' + U.escapeHtml(ch.year) + '"></button>';
          })
          .join("") +
        "    </div>" +
        "  </div>" +
        "</div>" +
        '<ol class="ct-chapters__list">' +
        chapters
          .map(function (ch, idx) {
            return (
              '<li class="ct-chapter' + (idx === 0 ? " is-on" : "") + '" data-year="' + U.escapeHtml(ch.year) + '">' +
              '  <div class="ct-chapter__img"><img src="' + ch.image + '" alt="' + U.escapeHtml(ch.alt || ch.title) + '" style="object-position:' + (ch.pos || "50% 50%") + '" loading="lazy" decoding="async" /></div>' +
              '  <span class="ct-chapter__when">' + U.escapeHtml(ch.when) + "</span>" +
              "  <h3>" + U.escapeHtml(ch.title) + "</h3>" +
              "  <p>" + U.escapeHtml(ch.desc) + "</p>" +
              "</li>"
            );
          })
          .join("") +
        "</ol>";

      const chapterItems = Array.prototype.slice.call(chaptersEl.querySelectorAll(".ct-chapter"));
      const chapterImgs = Array.prototype.slice.call(chaptersEl.querySelectorAll(".ct-chapters__frame > img"));
      const chapterDots = Array.prototype.slice.call(chaptersEl.querySelectorAll(".ct-chapters__dot"));
      const yearLabelEl = chaptersEl.querySelector(".ct-chapters__year");

      function showChapter(activeIdx) {
        if (activeIdx < 0 || activeIdx >= chapterItems.length) return;
        chapterItems.forEach(function (c, j) { c.classList.toggle("is-on", j === activeIdx); });
        chapterImgs.forEach(function (im, j) { im.classList.toggle("is-on", j === activeIdx); });
        chapterDots.forEach(function (dt, j) { dt.classList.toggle("is-on", j === activeIdx); });
        if (yearLabelEl) yearLabelEl.textContent = chapterItems[activeIdx].dataset.year || "";
      }

      chapterItems.forEach(function (item, idx) {
        item.addEventListener("click", function () { showChapter(idx); });
      });
      chapterDots.forEach(function (dot, idx) {
        dot.addEventListener("click", function () {
          showChapter(idx);
          if (chapterItems[idx]) {
            chapterItems[idx].scrollIntoView({ behavior: "smooth", block: "center" });
          }
        });
      });

      if ("IntersectionObserver" in window && chapterItems.length && chapterImgs.length) {
        showChapter(0);
        const chapterIo = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                const idx = chapterItems.indexOf(entry.target);
                if (idx !== -1) showChapter(idx);
              }
            });
          },
          { rootMargin: "-42% 0px -42% 0px" }
        );
        chapterItems.forEach(function (item) { chapterIo.observe(item); });
      } else {
        chapterItems.forEach(function (item) { item.classList.add("is-on"); });
      }
    }

    const memoriesGrid = document.getElementById("home-memories-grid");
    if (memoriesGrid && Array.isArray(D.memories)) {
      const featuredMemIds = ["mem-1", "mem-3", "mem-5", "mem-7"];
      const memSample = featuredMemIds
        .map(function (id) { return D.memories.find(function (m) { return m.id === id; }); })
        .filter(Boolean);
      memoriesGrid.innerHTML = memSample
        .map(function (m) {
          return (
            '<article class="card hover-lift">' +
            '  <div class="card__media">' +
            '    <img src="' + m.image + '" alt="' + U.escapeHtml(m.title) + '" loading="lazy"/>' +
            '    <div class="card__floating"><span class="badge badge--dark">' + U.escapeHtml(m.areaLabel) + "</span></div>" +
            "  </div>" +
            '  <div class="card__body">' +
            '    <span class="badge badge--basalt" style="align-self:flex-start">' + U.escapeHtml(m.type) + "</span>" +
            '    <h3 class="card__title">' + U.escapeHtml(m.title) + "</h3>" +
            '    <p class="card__desc">' + U.escapeHtml(m.excerpt) + "</p>" +
            '    <div class="card__foot">' +
            '      <button class="text-link" data-home-mem="' + m.id + '" type="button" style="background:none; border-top:0; border-left:0; border-right:0; cursor:pointer; padding-inline:0">Đọc tư liệu →</button>' +
            "    </div>" +
            "  </div>" +
            "</article>"
          );
        })
        .join("");
      memoriesGrid.querySelectorAll("[data-home-mem]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = D.memories.find(function (x) { return x.id === btn.dataset.homeMem; });
          if (!item) return;
          U.openModal(
            item.title,
            '<img src="' + item.image + '" alt="' + U.escapeHtml(item.title) + '" style="width:100%; max-height:300px; object-fit:cover; border-radius:12px; margin-bottom:14px"/>' +
            '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px"><span class="badge">' + U.escapeHtml(item.areaLabel) + '</span><span class="badge badge--basalt">' + U.escapeHtml(item.type) + "</span></div>" +
            '<p style="line-height:1.75">' + U.escapeHtml(item.fullText) + "</p>" +
            '<div class="muted" style="font-size:0.84rem; margin-top:12px">Nguồn: ' + U.escapeHtml(item.source) + " · Cập nhật " + U.escapeHtml(item.updated) + "</div>"
          );
        });
      });
    }

    // Section 9: Masonry Photo Grid (12 distinct photos in 4 balanced columns)
    const masonryEl = document.getElementById("home-masonry");
    if (masonryEl) {
      const photos = D.mediaLibrary.filter(function (m) { return m.kind === "anh"; });
      const sizes = ["tall", "med", "short", "med", "tall", "short", "med", "tall", "short", "med", "tall", "short"];
      masonryEl.innerHTML = photos
        .map(function (p, i) {
          const sz = sizes[i % sizes.length];
          return (
            '<div class="masonry-item masonry-item--' + sz + '" data-src="' + p.src + '" data-cap="' + U.escapeHtml(p.title + " — " + p.author) + '">' +
            '  <img src="' + p.src + '" alt="' + U.escapeHtml(p.title) + '" loading="lazy"/>' +
            '  <div class="masonry-item__cap">' + U.escapeHtml(p.title) + "</div>" +
            "</div>"
          );
        })
        .join("");
      masonryEl.querySelectorAll(".masonry-item").forEach(function (t) {
        t.addEventListener("click", function () { U.openLightbox(t.dataset.src, t.dataset.cap); });
      });
    }

    // Section 10: News, Festivals & Beach Advisory 7-5 Split
    const newsEventsEl = document.getElementById("home-news-events");
    if (newsEventsEl) {
      const leadNews = D.news[0];
      const otherNews = D.news.slice(1, 3);
      const topEvents = D.events.slice(0, 4);
      const leadAdvisory = D.advisories[0];
      newsEventsEl.innerHTML =
        "<div>" +
        (leadNews
          ? '<article class="card hover-lift">' +
            '  <div class="card__media"><img src="' + leadNews.image + '" alt="' + U.escapeHtml(leadNews.title) + '" loading="lazy"/><div class="card__floating"><span class="badge badge--dark">' + U.escapeHtml(leadNews.tag) + "</span></div></div>" +
            '  <div class="card__body">' +
            '    <div class="muted" style="font-size:0.82rem">' + U.escapeHtml(leadNews.date) + "</div>" +
            '    <h3 class="card__title" style="font-size:1.22rem">' + U.escapeHtml(leadNews.title) + "</h3>" +
            '    <p class="card__desc">' + U.escapeHtml(leadNews.summary) + "</p>" +
            '    <div class="card__foot"><button class="text-link" data-home-news="' + leadNews.id + '" type="button" style="background:none; border-top:0; border-left:0; border-right:0; cursor:pointer; padding-inline:0">Đọc chi tiết →</button></div>' +
            "  </div>" +
            "</article>"
          : "") +
        '  <div class="news-sublist">' +
        otherNews
          .map(function (n) {
            return (
              '<button class="news-line hover-lift" data-home-news="' + n.id + '" type="button">' +
              '  <div class="news-line__img"><img src="' + n.image + '" alt="' + U.escapeHtml(n.title) + '" loading="lazy"/></div>' +
              '  <div style="min-width:0">' +
              '    <div class="muted" style="font-size:0.78rem">' + U.escapeHtml(n.tag + " · " + n.date) + "</div>" +
              '    <h4 style="font-size:0.98rem; margin:4px 0">' + U.escapeHtml(n.title) + "</h4>" +
              '    <div class="muted" style="font-size:0.84rem">' + U.escapeHtml(n.summary) + "</div>" +
              "  </div>" +
              "</button>"
            );
          })
          .join("") +
        "  </div>" +
        "</div>" +
        "<div>" +
        '  <div class="event-list">' +
        topEvents
          .map(function (ev) {
            return (
              '<div class="event-line">' +
              '  <div class="event-date-pill">' + U.escapeHtml(ev.solarDate) + "</div>" +
              "  <div>" +
              '    <h4 style="font-size:0.98rem; margin-bottom:4px">' + U.escapeHtml(ev.name) + "</h4>" +
              '    <div class="muted" style="font-size:0.8rem; margin-bottom:4px">' + U.escapeHtml(ev.lunarDate + " · " + ev.location) + "</div>" +
              '    <p class="muted" style="font-size:0.86rem; margin:0">' + U.escapeHtml(ev.desc) + "</p>" +
              "  </div>" +
              "</div>"
            );
          })
          .join("") +
        "  </div>" +
        (leadAdvisory
          ? '<div class="advisory-note">' +
            '  <div style="display:flex; justify-content:space-between; gap:8px; align-items:center; margin-bottom:6px; flex-wrap:wrap">' +
            '    <span class="badge badge--warn">' + U.escapeHtml(leadAdvisory.level) + "</span>" +
            '    <span class="muted" style="font-size:0.78rem">Cập nhật ' + U.escapeHtml(leadAdvisory.date) + "</span>" +
            "  </div>" +
            '  <h4 style="font-size:0.96rem; margin-bottom:6px; color:var(--basalt-dark)">' + U.escapeHtml(leadAdvisory.title) + "</h4>" +
            '  <p style="font-size:0.87rem; margin:0 0 10px; color:var(--ink-muted)">' + U.escapeHtml(leadAdvisory.content) + "</p>" +
            '  <a class="text-link" href="tin-tuc-su-kien.html#thong-bao">Xem thông báo bãi biển →</a>' +
            "</div>"
          : "") +
        "</div>";

      newsEventsEl.querySelectorAll("[data-home-news]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const item = D.news.find(function (x) { return x.id === btn.dataset.homeNews; });
          if (!item) return;
          U.openModal(
            item.title,
            '<img src="' + item.image + '" alt="' + U.escapeHtml(item.title) + '" style="width:100%; max-height:280px; object-fit:cover; border-radius:12px; margin-bottom:14px"/>' +
            '<div class="muted" style="font-size:0.85rem; margin-bottom:10px">' + U.escapeHtml(item.tag + " · " + item.date) + "</div>" +
            '<p style="line-height:1.75">' + U.escapeHtml(item.body) + "</p>"
          );
        });
      });
    }

    // Section 12: Centered Quote Card (cloning bienquynh.vn Section 10)
    const quoteEl = document.getElementById("home-quote-slider");
    if (quoteEl) {
      const stories = D.storyQuotes || [];
      let idx = 0;
      const starSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
      const renderQuote = function () {
        const cur = stories[idx];
        if (!cur) return;
        quoteEl.innerHTML =
          '<div class="bq-quote-card">' +
          '  <span class="bq-quote-glyph" aria-hidden="true">“</span>' +
          '  <button class="quote-arrow quote-arrow--prev" id="q-prev" type="button" aria-label="Câu chuyện trước">←</button>' +
          '  <button class="quote-arrow quote-arrow--next" id="q-next" type="button" aria-label="Câu chuyện sau">→</button>' +
          '  <div class="animate-quote-fade">' +
          '    <div class="quote-stars" aria-label="Tư liệu lịch sử tiêu biểu">' + starSvg + starSvg + starSvg + starSvg + starSvg + "</div>" +
          '    <p class="quote-text">“' + U.escapeHtml(cur.quote) + '”</p>' +
          '    <div class="quote-author">' +
          '      <div class="quote-avatar">' + U.escapeHtml(cur.title.charAt(0)) + "</div>" +
          "      <div>" +
          '        <div style="font-weight:800; color:var(--ink)">' + U.escapeHtml(cur.title) + "</div>" +
          '        <div class="muted" style="font-size:0.84rem">' + U.escapeHtml(cur.meta) + "</div>" +
          "      </div>" +
          "    </div>" +
          "  </div>" +
          '  <div class="quote-dots">' +
          stories.map(function (_, i) {
            return '<button class="quote-dot ' + (i === idx ? "is-active" : "") + '" data-qdot="' + i + '" type="button" aria-label="Chọn trích dẫn ' + (i + 1) + '"></button>';
          }).join("") +
          "  </div>" +
          "</div>";
        document.getElementById("q-prev").addEventListener("click", function () {
          idx = (idx - 1 + stories.length) % stories.length;
          renderQuote();
        });
        document.getElementById("q-next").addEventListener("click", function () {
          idx = (idx + 1) % stories.length;
          renderQuote();
        });
        quoteEl.querySelectorAll("[data-qdot]").forEach(function (d) {
          d.addEventListener("click", function () { idx = Number(d.dataset.qdot); renderQuote(); });
        });
      };
      renderQuote();
    }

    // Section 13: Floating Card FAQ Accordion with smooth grid + rotating chevron SVG
    const chevSvg = '<svg class="accordion-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
    const faqWrap = document.getElementById("home-faqs");
    if (faqWrap) {
      faqWrap.innerHTML = D.homeFaqs
        .map(function (f, i) {
          return (
            '<div class="accordion-item ' + (i === 0 ? "is-open" : "") + '">' +
            '  <button class="accordion-trigger" type="button" aria-expanded="' + (i === 0 ? "true" : "false") + '"><span>' + U.escapeHtml(f.q) + "</span>" + chevSvg + "</button>" +
            '  <div class="accordion-panel-wrap"><div class="accordion-panel-inner"><div class="accordion-panel">' + U.escapeHtml(f.a) + "</div></div></div>" +
            "</div>"
          );
        })
        .join("");
      U.initAccordions(faqWrap);
    }

    U.initTypewriters(document);
    U.initReveals(document);
    U.attachImgFallback(document);
  }

  function initDiemDenPage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;
    const grid = document.getElementById("dest-grid");
    const search = document.getElementById("dest-search");
    const tabs = document.getElementById("dest-tabs");
    let activeCat = "all";

    function render() {
      const q = U.normalizeVi(search.value);
      const list = D.destinations.filter(function (d) {
        const matchCat = activeCat === "all" || d.category === activeCat;
        const matchQ = !q || U.normalizeVi(d.name + " " + d.summary + " " + d.oldArea + " " + d.rank).includes(q);
        return matchCat && matchQ;
      });
      if (!list.length) {
        grid.innerHTML = '<div class="sidebar-box">Không tìm thấy điểm đến phù hợp.</div>';
        return;
      }
      grid.innerHTML = list
        .map(function (d) {
          return (
            '<article class="card">' +
            '  <div class="card__media">' +
            '    <img src="' + d.image + '" alt="' + U.escapeHtml(d.name) + '" loading="lazy"/>' +
            '    <div class="card__floating"><span class="badge badge--dark">' + U.escapeHtml(d.categoryLabel) + "</span></div>" +
            "  </div>" +
            '  <div class="card__body">' +
            '    <div style="font-size:0.78rem; font-weight:700; color:var(--basalt)">' + U.escapeHtml(d.rank) + "</div>" +
            '    <h3 class="card__title"><a href="chi-tiet-diem-den.html?slug=' + d.slug + '">' + U.escapeHtml(d.name) + "</a></h3>" +
            '    <div class="card__meta"><span>' + U.escapeHtml(d.oldArea) + "</span></div>" +
            '    <p class="card__desc">' + U.escapeHtml(d.summary) + "</p>" +
            '    <div class="card__foot">' +
            '      <span class="muted" style="font-size:0.8rem">' + U.escapeHtml(d.hours) + "</span>" +
            '      <a class="btn btn-teal btn-sm" href="chi-tiet-diem-den.html?slug=' + d.slug + '">Xem chi tiết</a>' +
            "    </div>" +
            "  </div>" +
            "</article>"
          );
        })
        .join("");
      U.attachImgFallback(grid);
    }

    tabs.querySelectorAll(".tab-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        tabs.querySelectorAll(".tab-btn").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        activeCat = b.dataset.cat;
        render();
      });
    });
    search.addEventListener("input", render);
    render();
  }

  function initDetailDestinationPage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");
    const d = D.destinations.find(function (x) { return x.slug === slug; }) || D.destinations[0];

    document.title = d.shortName + " – Du lịch xã Cửa Tùng";
    document.getElementById("detail-breadcrumb-name").textContent = d.shortName;
    document.getElementById("detail-cat").textContent = d.categoryLabel + " · " + d.areaTag;
    document.getElementById("detail-title").textContent = d.name;
    document.getElementById("detail-rank").textContent = d.rank + " · " + d.oldArea;

    document.getElementById("sec-tong-quan-body").innerHTML =
      '<img src="' + d.image + '" alt="' + U.escapeHtml(d.name) + '" style="width:100%; max-height:420px; object-fit:cover; border-radius:16px; margin-bottom:20px"/>' +
      '<p style="font-size:1.03rem">' + U.escapeHtml(d.overview) + "</p>" +
      '<div class="sidebar-box" style="margin-top:16px; border-left:4px solid var(--basalt)">' +
      "  <strong>Lưu ý khi tham quan:</strong> " + U.escapeHtml(d.safetyNote) +
      "</div>";

    document.getElementById("sec-diem-noi-bat-body").innerHTML =
      '<ul style="display:flex; flex-direction:column; gap:10px; font-size:0.98rem">' +
      d.highlights.map(function (h) { return "<li>" + U.escapeHtml(h) + "</li>"; }).join("") +
      "</ul>";

    document.getElementById("sec-hinh-anh-body").innerHTML =
      '<div class="grid-2">' +
      d.gallery
        .map(function (g) {
          return (
            '<div class="gallery-tile" data-src="' + g.src + '" data-cap="' + U.escapeHtml(g.caption) + '">' +
            '  <img src="' + g.src + '" alt="' + U.escapeHtml(g.caption) + '" loading="lazy"/>' +
            '  <div class="gallery-tile__cap">' + U.escapeHtml(g.caption) + "</div>" +
            "</div>"
          );
        })
        .join("") +
      "</div>";
    document.querySelectorAll("#sec-hinh-anh-body .gallery-tile").forEach(function (t) {
      t.addEventListener("click", function () { U.openLightbox(t.dataset.src, t.dataset.cap); });
    });

    document.getElementById("sec-di-chuyen-body").innerHTML =
      "<p>" + U.escapeHtml(d.howToGet) + "</p>" +
      '<div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:14px">' +
      '  <a class="btn btn-teal btn-sm" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=' + d.coords[0] + "," + d.coords[1] + '">Chỉ đường trên Google Maps</a>' +
      '  <a class="btn btn-basalt btn-sm" href="ban-do-vr360.html?scene=' + d.vrSceneId + '#vr360">Xem góc nhìn 360°</a>' +
      "</div>";

    const nearby = D.services.filter(function (s) { return (d.nearbyServiceIds || []).includes(s.id); });
    document.getElementById("sec-dich-vu-body").innerHTML =
      '<div class="grid-2">' +
      nearby
        .map(function (s) {
          return (
            '<div class="sidebar-box" style="background:#fff">' +
            '  <span class="badge">' + U.escapeHtml(s.groupLabel) + "</span>" +
            '  <h4 style="margin:8px 0 4px">' + U.escapeHtml(s.name) + "</h4>" +
            '  <div class="muted" style="font-size:0.84rem; margin-bottom:10px">' + U.escapeHtml(s.priceRef) + "</div>" +
            '  <div style="display:flex; gap:8px; flex-wrap:wrap">' +
            (s.mapUrl ? '<a class="btn btn-teal btn-sm" href="' + s.mapUrl + '" target="_blank" rel="noopener noreferrer">Xem bản đồ</a>' : "") +
            '    <a class="btn btn-soft btn-sm" href="tel:' + s.phone.replace(/\s+/g, "") + '">Hỗ trợ kết nối</a>' +
            "  </div>" +
            "</div>"
          );
        })
        .join("") +
      "</div>";

    const subChevSvg = '<svg class="accordion-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
    document.getElementById("sec-faq-body").innerHTML =
      '<div class="accordion">' +
      d.faqs
        .map(function (f, i) {
          return (
            '<div class="accordion-item ' + (i === 0 ? "is-open" : "") + '">' +
            '  <button class="accordion-trigger" type="button" aria-expanded="' + (i === 0 ? "true" : "false") + '"><span>' + U.escapeHtml(f.q) + "</span>" + subChevSvg + "</button>" +
            '  <div class="accordion-panel-wrap"><div class="accordion-panel-inner"><div class="accordion-panel">' + U.escapeHtml(f.a) + "</div></div></div>" +
            "</div>"
          );
        })
        .join("") +
      "</div>";
    U.initAccordions(document.getElementById("sec-faq-body"));

    document.getElementById("detail-info-box").innerHTML =
      '<h4 style="margin-bottom:10px">Thông tin tham quan</h4>' +
      '<div style="font-size:0.88rem; display:flex; flex-direction:column; gap:8px">' +
      "  <div><strong>Giờ mở cửa:</strong> " + U.escapeHtml(d.hours) + "</div>" +
      "  <div><strong>Khoảng cách:</strong> " + U.escapeHtml(d.distance) + "</div>" +
      "  <div><strong>Tọa độ:</strong> " + d.coords[0] + ", " + d.coords[1] + "</div>" +
      "</div>";

    U.renderHelpfulBox(document.getElementById("detail-helpful"), "dest-" + d.slug);

    const tabLinks = document.querySelectorAll(".sticky-tabs__item");
    const sections = Array.from(document.querySelectorAll(".detail-section"));
    window.addEventListener("scroll", function () {
      let currentId = sections[0] ? sections[0].id : "";
      sections.forEach(function (sec) {
        if (window.scrollY >= sec.offsetTop - 160) currentId = sec.id;
      });
      tabLinks.forEach(function (a) {
        a.classList.toggle("is-active", a.getAttribute("href") === "#" + currentId);
      });
    }, { passive: true });

    U.attachImgFallback(document);
  }

  function initMapAndVrPage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;
    const mapEl = document.getElementById("ct-leaflet-map");
    const mapListEl = document.getElementById("ct-map-points-list");
    let mapLayerFilter = "all";
    let leafletMap = null;
    let markersLayer = null;
    const markerBySlug = {};
    const MAP_COLORS = {
      "di-tich": { pin: "#C0392B", ring: "#922B21", badgeClass: "badge--cat-di-tich", bg: "#FDECEC", text: "#9B2226", border: "rgba(192, 57, 43, 0.42)", shadow: "rgba(192, 57, 43, 0.28)" },
      "bien-sinh-thai": { pin: "#0284C7", ring: "#073B5C", badgeClass: "badge--cat-bien-sinh-thai", bg: "#E8F4FD", text: "#073B5C", border: "rgba(2, 132, 199, 0.42)", shadow: "rgba(2, 132, 199, 0.28)" },
      "lang-chai": { pin: "#D97706", ring: "#B45309", badgeClass: "badge--cat-lang-chai", bg: "#FEF3C7", text: "#92400E", border: "rgba(217, 119, 6, 0.45)", shadow: "rgba(217, 119, 6, 0.28)" },
      "ket-noi": { pin: "#0E9F6E", ring: "#047857", badgeClass: "badge--cat-ket-noi", bg: "#E7F8F1", text: "#065F46", border: "rgba(14, 159, 110, 0.42)", shadow: "rgba(14, 159, 110, 0.28)" }
    };

    function getCatStyle(cat) {
      return MAP_COLORS[cat] || MAP_COLORS["bien-sinh-thai"];
    }

    function createPinIcon(cat) {
      const cfg = getCatStyle(cat);
      const html =
        '<svg width="30" height="40" viewBox="0 0 30 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '  <ellipse cx="15" cy="38" rx="6" ry="2" fill="rgba(9,30,54,0.22)"/>' +
        '  <path d="M15 2C8.1 2 2.5 7.6 2.5 14.5C2.5 23.6 15 38 15 38C15 38 27.5 23.6 27.5 14.5C27.5 7.6 21.9 2 15 2Z" fill="' + cfg.pin + '" stroke="' + cfg.ring + '" stroke-width="1.8"/>' +
        '  <circle cx="15" cy="14.5" r="5" fill="#FFFFFF"/>' +
        "</svg>";
      return window.L.divIcon({
        className: "ct-map-pin-icon",
        html: html,
        iconSize: [30, 40],
        iconAnchor: [15, 38],
        popupAnchor: [0, -34]
      });
    }

    function filteredPoints() {
      return D.destinations.filter(function (d) {
        return mapLayerFilter === "all" || d.category === mapLayerFilter;
      });
    }

    function renderPointList() {
      if (!mapListEl) return;
      const pts = filteredPoints();
      mapListEl.innerHTML = pts
        .map(function (d) {
          const cfg = getCatStyle(d.category);
          return (
            '<div class="map-point-card" data-fly="' + d.slug + '" style="--pt-color:' + cfg.pin + '; --pt-border:' + cfg.border + '; --pt-bg:' + cfg.bg + '; --pt-shadow:' + cfg.shadow + '">' +
            '  <div style="flex:1; min-width:0">' +
            '    <div style="display:flex; justify-content:space-between; gap:8px; align-items:center">' +
            '      <strong style="color:var(--ink); display:inline-flex; align-items:center; gap:8px"><span class="map-cat-dot" style="background:' + cfg.pin + '"></span>' + U.escapeHtml(d.shortName) + "</strong>" +
            '      <span class="badge ' + cfg.badgeClass + '">' + U.escapeHtml(d.categoryLabel) + "</span>" +
            "    </div>" +
            '    <div class="muted" style="font-size:0.83rem; margin:4px 0 8px">' + U.escapeHtml(d.distance) + "</div>" +
            '    <div style="display:flex; gap:14px; flex-wrap:wrap">' +
            '      <a class="text-link" href="chi-tiet-diem-den.html?slug=' + d.slug + '">Chi tiết →</a>' +
            '      <a class="text-link" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=' + d.coords[0] + "," + d.coords[1] + '" style="color:var(--ink-muted); border-color:transparent">Chỉ đường</a>' +
            "    </div>" +
            "  </div>" +
            "</div>"
          );
        })
        .join("");

      mapListEl.querySelectorAll("[data-fly]").forEach(function (row) {
        row.addEventListener("click", function (e) {
          if (e.target.closest("a")) return;
          mapListEl.querySelectorAll(".map-point-card").forEach(function (c) { c.classList.remove("is-selected"); });
          row.classList.add("is-selected");
          const slug = row.dataset.fly;
          const d = D.destinations.find(function (x) { return x.slug === slug; });
          const marker = markerBySlug[slug];
          if (leafletMap && d) {
            leafletMap.flyTo(d.coords, 14, { duration: 0.7 });
            if (marker) marker.openPopup();
          }
        });
      });
    }

    function updateLeafletMarkers() {
      if (!leafletMap || !markersLayer) return;
      markersLayer.clearLayers();
      Object.keys(markerBySlug).forEach(function (k) { delete markerBySlug[k]; });
      filteredPoints().forEach(function (d) {
        const cfg = getCatStyle(d.category);
        const marker = window.L.marker(d.coords, { icon: createPinIcon(d.category) }).addTo(markersLayer);
        markerBySlug[d.slug] = marker;
        marker.bindPopup(
          '<div style="min-width:210px; border-left:3px solid ' + cfg.pin + '; padding-left:10px">' +
          '  <div style="display:inline-block; padding:2px 9px; border-radius:999px; font-size:11px; font-weight:700; margin-bottom:6px; background:' + cfg.bg + "; color:" + cfg.text + '">' + U.escapeHtml(d.categoryLabel) + "</div>" +
          '  <div><strong style="color:#0C2D48">' + U.escapeHtml(d.shortName) + "</strong></div>" +
          '  <div style="font-size:12px; color:#54657A; margin:4px 0">' + U.escapeHtml(d.rank) + "</div>" +
          '  <div style="font-size:12px; margin-bottom:8px">' + U.escapeHtml(d.hours) + "</div>" +
          '  <a href="chi-tiet-diem-den.html?slug=' + d.slug + '" style="color:#0284C7; font-weight:700">Xem chi tiết</a>' +
          "</div>"
        );
      });
    }

    if (mapEl && typeof window.L !== "undefined") {
      try {
        const isHome = document.body.dataset.page === "home";
        leafletMap = window.L.map(mapEl, { scrollWheelZoom: !isHome }).setView([17.042, 107.095], 12);
        let baseLayerAdded = false;
        if (typeof window.L.maplibreGL === "function") {
          try {
            window.L.maplibreGL({
              style: "https://tiles.openfreemap.org/styles/liberty",
              attributionControl: false
            }).addTo(leafletMap);
            leafletMap.attributionControl.addAttribution(
              '&copy; <a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
            );
            baseLayerAdded = true;
          } catch (_glErr) {
            baseLayerAdded = false;
          }
        }
        if (!baseLayerAdded) {
          window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap contributors"
          }).addTo(leafletMap);
        }
        markersLayer = window.L.layerGroup().addTo(leafletMap);
        updateLeafletMarkers();
      } catch (err) {
        mapEl.innerHTML = '<div style="padding:32px; text-align:center">Bản đồ đang tạm gián đoạn kết nối; bạn có thể xem danh sách điểm và mở chỉ đường bên cạnh.</div>';
      }
    } else if (mapEl) {
      mapEl.innerHTML = '<div style="padding:32px; text-align:center">Đang hiển thị danh sách điểm đến và tọa độ bên cạnh.</div>';
    }

    document.querySelectorAll("#map-layer-tabs .tab-btn").forEach(function (b) {
      const cfg = MAP_COLORS[b.dataset.layer];
      if (cfg && !b.querySelector(".map-cat-dot")) {
        const dot = document.createElement("span");
        dot.className = "map-cat-dot";
        dot.style.background = cfg.pin;
        b.prepend(dot);
      }
      b.addEventListener("click", function () {
        document.querySelectorAll("#map-layer-tabs .tab-btn").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        mapLayerFilter = b.dataset.layer;
        renderPointList();
        updateLeafletMarkers();
      });
    });
    renderPointList();

    const printBtn = document.getElementById("ct-print-map-btn");
    if (printBtn) {
      printBtn.addEventListener("click", function () { window.print(); });
    }

    const vrMount = document.getElementById("vr360-viewer");
    if (vrMount) {
      const params = new URLSearchParams(window.location.search);
      const reqScene = params.get("scene");
      let activeScene = D.vrScenes.find(function (s) { return s.id === reqScene; }) || D.vrScenes[0];
      let panX = 30;
      let zoom = 1;
      let autoSpin = true;
      let dragging = false;
      let lastX = 0;

      vrMount.innerHTML =
        '<div class="pano-wrapper" id="pano-box">' +
        '  <div class="pano-stage" id="pano-stage">' +
        '    <div class="pano-canvas" id="pano-canvas"></div>' +
        '    <div class="pano-hud">' +
        '      <div class="pano-hud__top">' +
        "        <div>" +
        '          <span class="badge badge--dark" id="pano-provider"></span>' +
        '          <h3 id="pano-title" style="color:#fff; margin-top:6px; text-shadow:0 2px 10px rgba(0,0,0,0.6)"></h3>' +
        "        </div>" +
        '        <div class="pano-controls">' +
        '          <a class="pano-btn" id="pano-ext-link" href="#" target="_blank" rel="noopener noreferrer" style="display:none; background:var(--sand); color:var(--ink); border-color:var(--sand)">Mở Tour 360° Quảng Trị</a>' +
        '          <button class="pano-btn is-active" id="pano-auto" type="button">Tự xoay</button>' +
        '          <button class="pano-btn" id="pano-zoom-in" type="button">Phóng to</button>' +
        '          <button class="pano-btn" id="pano-zoom-out" type="button">Thu nhỏ</button>' +
        '          <button class="pano-btn" id="pano-full" type="button">Toàn màn hình</button>' +
        "        </div>" +
        "      </div>" +
        '      <div class="pano-hud__bottom">' +
        '        <div id="pano-hotspots" style="display:flex; gap:8px; flex-wrap:wrap; pointer-events:auto"></div>' +
        '        <span class="badge badge--dark">Kéo chuột hoặc vuốt để nhìn quanh</span>' +
        "      </div>" +
        "    </div>" +
        "  </div>" +
        '  <div class="pano-scenes" id="pano-scene-list"></div>' +
        "</div>";

      const canvas = document.getElementById("pano-canvas");
      const stage = document.getElementById("pano-stage");
      const autoBtn = document.getElementById("pano-auto");

      function loadScene(scene) {
        activeScene = scene;
        canvas.style.backgroundImage = "url('" + scene.image + "')";
        document.getElementById("pano-provider").textContent = scene.provider + " · " + scene.area;
        document.getElementById("pano-title").textContent = scene.title;
        const extLink = document.getElementById("pano-ext-link");
        if (extLink) {
          if (scene.externalVrUrl) {
            extLink.href = scene.externalVrUrl;
            extLink.style.display = "inline-flex";
          } else {
            extLink.style.display = "none";
          }
        }
        document.getElementById("pano-hotspots").innerHTML = scene.hotspots
          .map(function (h) {
            return '<span class="badge badge--sand" title="' + U.escapeHtml(h.desc) + '">' + U.escapeHtml(h.label) + ": " + U.escapeHtml(h.desc) + "</span>";
          })
          .join("");
        document.getElementById("pano-scene-list").innerHTML = D.vrScenes
          .map(function (s) {
            return (
              '<button class="pano-scene-btn ' + (s.id === activeScene.id ? "is-active" : "") + '" data-id="' + s.id + '" type="button">' +
              '  <img src="' + s.image + '" alt=""/>' +
              '  <div><div style="font-size:0.82rem; font-weight:700">' + U.escapeHtml(s.title) + '</div><div style="font-size:0.72rem; opacity:0.75">' + U.escapeHtml(s.area) + "</div></div>" +
              "</button>"
            );
          })
          .join("");
        document.querySelectorAll("#pano-scene-list .pano-scene-btn").forEach(function (b) {
          b.addEventListener("click", function () {
            const next = D.vrScenes.find(function (x) { return x.id === b.dataset.id; });
            if (next) loadScene(next);
          });
        });
        U.attachImgFallback(vrMount);
      }

      stage.addEventListener("pointerdown", function (e) {
        dragging = true;
        lastX = e.clientX;
        autoSpin = false;
        autoBtn.classList.remove("is-active");
      });
      window.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        panX = (panX - dx * 0.12 + 100) % 100;
        canvas.style.backgroundPosition = panX.toFixed(2) + "% center";
      });
      window.addEventListener("pointerup", function () { dragging = false; });

      autoBtn.addEventListener("click", function () {
        autoSpin = !autoSpin;
        autoBtn.classList.toggle("is-active", autoSpin);
      });
      document.getElementById("pano-zoom-in").addEventListener("click", function () {
        zoom = Math.min(1.45, zoom + 0.15);
        canvas.style.transform = "scale(" + zoom + ")";
      });
      document.getElementById("pano-zoom-out").addEventListener("click", function () {
        zoom = Math.max(1, zoom - 0.15);
        canvas.style.transform = "scale(" + zoom + ")";
      });
      document.getElementById("pano-full").addEventListener("click", function () {
        const box = document.getElementById("pano-box");
        if (document.fullscreenElement) document.exitFullscreen();
        else if (box.requestFullscreen) box.requestFullscreen();
      });

      setInterval(function () {
        if (!autoSpin || dragging) return;
        panX = (panX + 0.08) % 100;
        canvas.style.backgroundPosition = panX.toFixed(2) + "% center";
      }, 40);

      loadScene(activeScene);
    }
  }

  function initHanhTrinhPage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;
    const tabsEl = document.getElementById("itinerary-tabs");
    const detailEl = document.getElementById("itinerary-detail");
    const params = new URLSearchParams(window.location.search);
    let activeId = params.get("id") || D.itineraries[0].id;

    function renderIt() {
      const it = D.itineraries.find(function (x) { return x.id === activeId; }) || D.itineraries[0];
      tabsEl.innerHTML = D.itineraries
        .map(function (x) {
          return '<button class="tab-btn ' + (x.id === it.id ? "is-active" : "") + '" data-id="' + x.id + '" type="button">' + U.escapeHtml(x.duration) + "</button>";
        })
        .join("");
      tabsEl.querySelectorAll(".tab-btn").forEach(function (b) {
        b.addEventListener("click", function () { activeId = b.dataset.id; renderIt(); });
      });

      detailEl.innerHTML =
        '<div class="grid-2" style="align-items:start">' +
        '  <div class="card">' +
        '    <div class="card__media"><img src="' + it.image + '" alt="' + U.escapeHtml(it.title) + '"/></div>' +
        '    <div class="card__body">' +
        '      <span class="badge badge--basalt">' + U.escapeHtml(it.duration) + "</span>" +
        '      <h3 style="font-size:1.35rem">' + U.escapeHtml(it.title) + "</h3>" +
        '      <p class="card__desc"><strong>Phù hợp:</strong> ' + U.escapeHtml(it.audience) + "</p>" +
        '      <p class="card__desc"><strong>Quãng đường:</strong> ' + U.escapeHtml(it.distance) + "</p>" +
        '      <div style="display:flex; gap:10px; flex-wrap:wrap"><a class="btn btn-teal btn-sm" href="ban-do-vr360.html">Xem trên bản đồ</a><button class="btn btn-outline btn-sm" onclick="window.print()" type="button">In lịch trình</button></div>' +
        "    </div>" +
        "  </div>" +
        '  <div class="timeline">' +
        it.steps
          .map(function (st) {
            return (
              '<div class="timeline-item">' +
              '  <span class="badge" style="margin-bottom:6px">' + U.escapeHtml(st.time) + "</span>" +
              '  <h4 style="margin-bottom:4px">' + U.escapeHtml(st.place) + "</h4>" +
              '  <p class="muted" style="margin:0; font-size:0.92rem">' + U.escapeHtml(st.note) + "</p>" +
              "</div>"
            );
          })
          .join("") +
        "  </div>" +
        "</div>";
      U.attachImgFallback(detailEl);
    }
    renderIt();

    const mGrid = document.getElementById("months-grid");
    const mDetail = document.getElementById("month-detail");
    let activeM = 4;
    function renderMonths() {
      mGrid.innerHTML = D.seasons12
        .map(function (s) {
          return (
            '<button class="month-card ' + (s.m === activeM ? "is-active" : "") + '" data-m="' + s.m + '" type="button">' +
            '  <div class="month-card__num">Tháng ' + s.m + "</div>" +
            '  <div class="month-card__tag">' + U.escapeHtml(s.tag) + "</div>" +
            "</button>"
          );
        })
        .join("");
      const cur = D.seasons12.find(function (x) { return x.m === activeM; });
      mDetail.innerHTML =
        '<div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:12px; margin-bottom:10px">' +
        '  <h3>Tháng ' + cur.m + ": " + U.escapeHtml(cur.tag) + "</h3>" +
        '  <span class="badge badge--sand">' + U.escapeHtml(cur.sea) + "</span>" +
        "</div>" +
        "<p><strong>Hoạt động nổi bật:</strong> " + U.escapeHtml(cur.highlight) + "</p>" +
        '<p style="margin:0"><strong>Lưu ý:</strong> ' + U.escapeHtml(cur.tip) + "</p>";
      mGrid.querySelectorAll(".month-card").forEach(function (b) {
        b.addEventListener("click", function () { activeM = Number(b.dataset.m); renderMonths(); });
      });
    }
    renderMonths();
  }

  function initDichVuPage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;
    const grid = document.getElementById("services-grid");
    const tabs = document.getElementById("services-tabs");
    const search = document.getElementById("services-search");
    const cmpBody = document.getElementById("compare-stay-body");
    let group = "all";

    function render() {
      const q = U.normalizeVi(search.value);
      const list = D.services.filter(function (s) {
        const mG = group === "all" || s.group === group;
        const mQ = !q || U.normalizeVi(s.name + " " + s.area + " " + s.amenities).includes(q);
        return mG && mQ;
      });
      grid.innerHTML = list.length
        ? list.map(function (s) { return renderServiceCard(s, U); }).join("")
        : '<div class="sidebar-box">Không tìm thấy dịch vụ phù hợp.</div>';
      U.attachImgFallback(grid);
    }

    if (cmpBody) {
      cmpBody.innerHTML = D.services
        .filter(function (s) { return s.group === "luu-tru"; })
        .map(function (s) {
          return (
            "<tr>" +
            "  <td><strong>" + U.escapeHtml(s.name) + "</strong></td>" +
            "  <td>" + U.escapeHtml(s.area) + "</td>" +
            "  <td>" + U.escapeHtml(s.capacity) + "</td>" +
            '  <td style="color:var(--basalt); font-weight:600">' + U.escapeHtml(s.priceRef) + "</td>" +
            '  <td><span class="badge badge--' + s.statusTone + '">' + U.escapeHtml(s.status) + "</span></td>" +
            '  <td><a class="btn btn-teal btn-sm" href="tel:' + s.phone.replace(/\s+/g, "") + '">Gọi ' + U.escapeHtml(s.phone) + "</a></td>" +
            "</tr>"
          );
        })
        .join("");
    }

    tabs.querySelectorAll(".tab-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        tabs.querySelectorAll(".tab-btn").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        group = b.dataset.group;
        render();
      });
    });
    search.addEventListener("input", render);
    render();
  }

  function initKyUcPage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;
    const msWrap = document.getElementById("milestones-list");
    const memGrid = document.getElementById("memories-grid");
    const areaTabs = document.getElementById("memory-area-tabs");
    const typeSelect = document.getElementById("memory-type-filter");
    let area = "all";

    if (msWrap) {
      msWrap.innerHTML = D.milestones
        .map(function (m) {
          return (
            '<div class="timeline-item">' +
            '  <span class="badge badge--basalt" style="margin-bottom:6px">' + U.escapeHtml(m.year) + "</span>" +
            '  <h4 style="margin-bottom:4px">' + U.escapeHtml(m.title) + "</h4>" +
            '  <p class="muted" style="margin:0; font-size:0.92rem">' + U.escapeHtml(m.desc) + "</p>" +
            "</div>"
          );
        })
        .join("");
    }

    function renderMem() {
      const tp = typeSelect.value;
      const list = D.memories.filter(function (m) {
        return (area === "all" || m.area === area) && (tp === "all" || m.type === tp);
      });
      memGrid.innerHTML = list
        .map(function (m) {
          return (
            '<article class="card">' +
            '  <div class="card__media"><img src="' + m.image + '" alt="' + U.escapeHtml(m.title) + '" loading="lazy"/><div class="card__floating"><span class="badge badge--dark">' + U.escapeHtml(m.areaLabel) + "</span></div></div>" +
            '  <div class="card__body">' +
            '    <span class="badge badge--basalt" style="align-self:flex-start">' + U.escapeHtml(m.type) + "</span>" +
            '    <h3 class="card__title">' + U.escapeHtml(m.title) + "</h3>" +
            '    <p class="card__desc">' + U.escapeHtml(m.excerpt) + "</p>" +
            '    <div class="muted" style="font-size:0.78rem">Nguồn: ' + U.escapeHtml(m.source) + "</div>" +
            '    <div class="card__foot"><button class="btn btn-teal btn-sm" data-mem="' + m.id + '" type="button">Đọc toàn văn</button></div>' +
            "  </div>" +
            "</article>"
          );
        })
        .join("");
      memGrid.querySelectorAll("[data-mem]").forEach(function (b) {
        b.addEventListener("click", function () {
          const item = D.memories.find(function (x) { return x.id === b.dataset.mem; });
          if (!item) return;
          U.openModal(
            item.title,
            '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px"><span class="badge">' + U.escapeHtml(item.areaLabel) + '</span><span class="badge badge--basalt">' + U.escapeHtml(item.type) + "</span></div>" +
            '<img src="' + item.image + '" alt="" style="width:100%; max-height:300px; object-fit:cover; border-radius:12px; margin-bottom:14px"/>' +
            "<p>" + U.escapeHtml(item.fullText) + "</p>" +
            '<p class="muted" style="font-size:0.84rem; border-top:1px solid var(--border); padding-top:10px"><strong>Nguồn tư liệu:</strong> ' + U.escapeHtml(item.source) + " · Cập nhật: " + U.escapeHtml(item.updated) + "</p>"
          );
        });
      });
      U.attachImgFallback(memGrid);
    }

    areaTabs.querySelectorAll(".tab-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        areaTabs.querySelectorAll(".tab-btn").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        area = b.dataset.area;
        renderMem();
      });
    });
    typeSelect.addEventListener("change", renderMem);
    renderMem();
  }

  function initTinTucPage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;

    const newsGrid = document.getElementById("news-grid");
    newsGrid.innerHTML = D.news
      .map(function (n) {
        return (
          '<article class="card">' +
          '  <div class="card__media"><img src="' + n.image + '" alt="' + U.escapeHtml(n.title) + '" loading="lazy"/></div>' +
          '  <div class="card__body">' +
          '    <div style="display:flex; justify-content:space-between; gap:8px"><span class="badge">' + U.escapeHtml(n.tag) + '</span><span class="muted" style="font-size:0.8rem">' + U.escapeHtml(n.date) + "</span></div>" +
          '    <h3 class="card__title">' + U.escapeHtml(n.title) + "</h3>" +
          '    <p class="card__desc">' + U.escapeHtml(n.summary) + "</p>" +
          '    <div class="card__foot"><button class="btn btn-outline btn-sm" data-news="' + n.id + '" type="button">Đọc chi tiết</button></div>' +
          "  </div>" +
          "</article>"
        );
      })
      .join("");
    newsGrid.querySelectorAll("[data-news]").forEach(function (b) {
      b.addEventListener("click", function () {
        const n = D.news.find(function (x) { return x.id === b.dataset.news; });
        if (!n) return;
        U.openModal(n.title, '<p class="muted">' + U.escapeHtml(n.tag + " · " + n.date) + '</p><img src="' + n.image + '" alt="" style="width:100%; border-radius:12px; margin-bottom:14px"/><p>' + U.escapeHtml(n.body) + "</p>");
      });
    });

    const evTable = document.getElementById("events-table-body");
    evTable.innerHTML = D.events
      .map(function (ev) {
        const daysLeft = Math.max(0, Math.ceil((new Date(ev.countdownTarget) - new Date()) / 86400000));
        return (
          "<tr>" +
          "  <td><strong>" + U.escapeHtml(ev.name) + '</strong><div class="muted" style="font-size:0.84rem">' + U.escapeHtml(ev.desc) + "</div></td>" +
          "  <td>" + U.escapeHtml(ev.solarDate) + "</td>" +
          '  <td><span class="badge badge--sand">' + U.escapeHtml(ev.lunarDate) + "</span></td>" +
          "  <td>" + U.escapeHtml(ev.location) + "</td>" +
          '  <td><span class="badge">' + (daysLeft > 0 ? "Còn khoảng " + daysLeft + " ngày" : "Định kỳ hằng năm") + "</span></td>" +
          "</tr>"
        );
      })
      .join("");

    const advWrap = document.getElementById("advisories-list");
    advWrap.innerHTML = D.advisories
      .map(function (a) {
        return (
          '<div class="sidebar-box" style="background:#fff; border-left:4px solid var(--' + (a.tone === "warn" ? "basalt" : "teal") + ')">' +
          '  <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px">' +
          '    <span class="badge badge--' + a.tone + '">' + U.escapeHtml(a.level) + "</span>" +
          '    <span class="muted" style="font-size:0.82rem">Cập nhật: ' + U.escapeHtml(a.date) + "</span>" +
          "  </div>" +
          '  <h4 style="margin-bottom:6px">' + U.escapeHtml(a.title) + "</h4>" +
          '  <p class="muted" style="margin:0">' + U.escapeHtml(a.content) + "</p>" +
          "</div>"
        );
      })
      .join("");
    U.attachImgFallback(document);
  }

  function initThuVienPage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;
    const grid = document.getElementById("media-grid");
    const tabs = document.getElementById("media-tabs");
    let kind = "all";

    function render() {
      const list = kind === "all" ? D.mediaLibrary : D.mediaLibrary.filter(function (m) { return m.kind === kind; });
      grid.innerHTML = list
        .map(function (m) {
          const kindLabel = m.kind === "anh" ? "Hình ảnh" : m.kind === "video" ? "Video" : m.kind === "am-thanh" ? "Âm thanh" : "Tài liệu tải về";
          const mediaTop = m.src
            ? '<div class="card__media"><img src="' + m.src + '" alt="' + U.escapeHtml(m.title) + '" loading="lazy"/><div class="card__floating"><span class="badge badge--dark">' + kindLabel + "</span></div></div>"
            : '<div class="card__media" style="display:grid; place-items:center; color:#fff; padding:20px; text-align:center"><div><div style="font-weight:700; font-size:1.15rem">' + kindLabel + '</div><div style="font-size:0.88rem; opacity:0.82; margin-top:4px">' + U.escapeHtml(m.duration || m.size || "") + "</div></div></div>";
          const actionBtn =
            m.kind === "anh"
              ? '<button class="btn btn-teal btn-sm" data-view-img="' + m.id + '" type="button">Xem ảnh lớn</button>'
              : m.kind === "tai-lieu"
              ? '<a class="btn btn-teal btn-sm" href="ban-do-vr360.html">Mở &amp; In PDF</a>'
              : '<button class="btn btn-basalt btn-sm" data-play="' + m.id + '" type="button">' + (m.youtubeId ? "Xem video" : "Nghe tư liệu") + "</button>";
          return (
            '<article class="card">' +
            mediaTop +
            '  <div class="card__body">' +
            '    <h3 class="card__title">' + U.escapeHtml(m.title) + "</h3>" +
            '    <p class="card__desc">' + U.escapeHtml(m.desc) + "</p>" +
            '    <div class="muted" style="font-size:0.78rem">Nguồn: ' + U.escapeHtml(m.author) + " · " + U.escapeHtml(m.right) + "</div>" +
            '    <div class="card__foot">' + actionBtn + "</div>" +
            "  </div>" +
            "</article>"
          );
        })
        .join("");

      grid.querySelectorAll("[data-view-img]").forEach(function (b) {
        b.addEventListener("click", function () {
          const item = D.mediaLibrary.find(function (x) { return x.id === b.dataset.viewImg; });
          if (item) U.openLightbox(item.src, item.title + " — " + item.author);
        });
      });
      grid.querySelectorAll("[data-play]").forEach(function (b) {
        b.addEventListener("click", function () {
          const item = D.mediaLibrary.find(function (x) { return x.id === b.dataset.play; });
          if (!item) return;
          if (item.youtubeId) {
            U.openModal(
              item.title,
              '<div style="position:relative; aspect-ratio:16/9; border-radius:12px; overflow:hidden; background:#000; margin-bottom:12px">' +
              '  <iframe src="https://www.youtube-nocookie.com/embed/' + item.youtubeId + '?autoplay=1&rel=0" title="' + U.escapeHtml(item.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute; inset:0; width:100%; height:100%; border:0"></iframe>' +
              "</div>" +
              '<p class="muted" style="margin:0">' + U.escapeHtml(item.desc) + " (" + U.escapeHtml(item.author) + ")</p>"
            );
            return;
          }
          U.openModal(
            item.title,
            '<p class="muted">' + U.escapeHtml(item.desc) + "</p>" +
            '<div class="sidebar-box" style="margin-top:12px">' +
            "  <strong>Tư liệu âm thanh:</strong> Thời lượng " + U.escapeHtml(item.duration || "03:00") +
            '  <div style="margin-top:10px; height:8px; border-radius:999px; background:var(--border); overflow:hidden"><div style="width:42%; height:100%; background:var(--teal)"></div></div>' +
            '  <div class="muted" style="font-size:0.82rem; margin-top:8px">Bản thu âm lưu tại Trung tâm Dịch vụ tổng hợp xã Cửa Tùng.</div>' +
            "</div>"
          );
        });
      });
      U.attachImgFallback(grid);
    }

    tabs.querySelectorAll(".tab-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        tabs.querySelectorAll(".tab-btn").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        kind = b.dataset.kind;
        render();
      });
    });
    render();
  }

  function initVanBanPage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;
    const body = document.getElementById("docs-table-body");
    const qInput = document.getElementById("docs-search");
    const typeSel = document.getElementById("docs-type");

    function render() {
      const q = U.normalizeVi(qInput.value);
      const t = typeSel.value;
      const list = D.documents.filter(function (vb) {
        const mT = t === "all" || vb.type === t;
        const mQ = !q || U.normalizeVi(vb.symbol + " " + vb.title + " " + vb.issuer).includes(q);
        return mT && mQ;
      });
      body.innerHTML = list.length
        ? list
            .map(function (vb) {
              return (
                "<tr>" +
                '  <td><strong style="color:var(--teal-dark)">' + U.escapeHtml(vb.symbol) + "</strong></td>" +
                "  <td>" + U.escapeHtml(vb.date) + "</td>" +
                "  <td>" + U.escapeHtml(vb.issuer) + "</td>" +
                "  <td><strong>" + U.escapeHtml(vb.title) + '</strong><div class="muted" style="font-size:0.82rem">' + U.escapeHtml(vb.summary) + "</div></td>" +
                '  <td><span class="badge badge--' + (vb.status === "Còn hiệu lực" ? "success" : "warn") + '">' + U.escapeHtml(vb.status) + "</span></td>" +
                '  <td><button class="btn btn-outline btn-sm" data-doc="' + vb.id + '" type="button">Xem trích yếu</button></td>' +
                "</tr>"
              );
            })
            .join("")
        : '<tr><td colspan="6" style="text-align:center">Không tìm thấy văn bản phù hợp.</td></tr>';

      body.querySelectorAll("[data-doc]").forEach(function (b) {
        b.addEventListener("click", function () {
          const vb = D.documents.find(function (x) { return x.id === b.dataset.doc; });
          if (!vb) return;
          U.openModal(
            "Văn bản số " + vb.symbol,
            "<p><strong>Tên văn bản:</strong> " + U.escapeHtml(vb.title) + "</p>" +
            "<p><strong>Cơ quan ban hành:</strong> " + U.escapeHtml(vb.issuer) + " · <strong>Ngày:</strong> " + U.escapeHtml(vb.date) + "</p>" +
            "<p><strong>Nội dung chính:</strong> " + U.escapeHtml(vb.summary) + "</p>" +
            '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px"><button class="btn btn-teal btn-sm" onclick="window.print()" type="button">In bản trích yếu</button></div>'
          );
        });
      });
    }

    qInput.addEventListener("input", render);
    typeSel.addEventListener("change", render);
    render();
  }

  function initLienHePage() {
    const D = window.CT_DATA;
    const U = window.CT_UTILS;

    const linksWrap = document.getElementById("external-links-grid");
    if (linksWrap) {
      linksWrap.innerHTML = D.externalLinks
        .map(function (l) {
          return (
            '<a class="card" href="' + l.url + '" target="_blank" rel="noopener noreferrer" style="padding:18px">' +
            '  <span class="badge" style="margin-bottom:8px; align-self:flex-start">Liên kết chính thống</span>' +
            '  <h4 style="margin-bottom:6px">' + U.escapeHtml(l.name) + "</h4>" +
            '  <p class="muted" style="margin:0; font-size:0.86rem">' + U.escapeHtml(l.desc) + "</p>" +
            "</a>"
          );
        })
        .join("");
    }

    const sitemapWrap = document.getElementById("sitemap-list");
    if (sitemapWrap) {
      sitemapWrap.innerHTML = D.nav10Categories
        .map(function (c) {
          return (
            '<a class="sidebar-box" href="' + c.href + '" style="background:#fff; display:block">' +
            '  <strong style="color:var(--teal-dark)">' + U.escapeHtml(c.title) + "</strong>" +
            '  <div class="muted" style="font-size:0.84rem; margin-top:4px">' + U.escapeHtml(c.desc) + "</div>" +
            "</a>"
          );
        })
        .join("");
    }

    const n1 = Math.floor(Math.random() * 6) + 3;
    const n2 = Math.floor(Math.random() * 5) + 2;
    const capLabel = document.getElementById("fb-captcha-label");
    if (capLabel) capLabel.textContent = "Mã xác thực: " + n1 + " + " + n2 + " = ?";

    const form = document.getElementById("fb-form");
    const msgBox = document.getElementById("fb-result");

    function getAllFeedbacks() {
      let stored = [];
      try { stored = JSON.parse(localStorage.getItem("ct_feedbacks") || "[]"); } catch (e) {}
      return stored.concat(D.sampleFeedbacks);
    }

    function renderPublicReplies() {
      const box = document.getElementById("public-replies-list");
      if (!box) return;
      box.innerHTML = getAllFeedbacks()
        .slice(0, 5)
        .map(function (f) {
          return (
            '<div class="sidebar-box" style="background:#fff">' +
            '  <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px">' +
            '    <span class="badge">Mã: ' + U.escapeHtml(f.code) + "</span>" +
            '    <span class="badge badge--' + (f.status === "Đã xử lý" ? "success" : "warn") + '">' + U.escapeHtml(f.status) + "</span>" +
            "  </div>" +
            '  <h4 style="margin-bottom:4px">' + U.escapeHtml(f.title) + "</h4>" +
            '  <p class="muted" style="font-size:0.86rem; margin-bottom:6px">' + U.escapeHtml(f.topic) + " · Ngày " + U.escapeHtml(f.date) + "</p>" +
            '  <div style="font-size:0.9rem"><strong>Phản hồi:</strong> ' + U.escapeHtml(f.reply) + "</div>" +
            "</div>"
          );
        })
        .join("");
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const ans = Number(document.getElementById("fb-captcha").value.trim());
        const consent = document.getElementById("fb-consent").checked;
        if (!consent) {
          msgBox.innerHTML = '<div class="badge badge--danger">Vui lòng đánh dấu đồng ý xử lý dữ liệu cá nhân theo Luật 91/2025/QH15.</div>';
          return;
        }
        if (ans !== n1 + n2) {
          msgBox.innerHTML = '<div class="badge badge--danger">Mã xác thực chưa đúng, vui lòng thử lại.</div>';
          return;
        }
        const code = "CT-2026-" + String(Math.floor(1000 + Math.random() * 8999));
        const item = {
          code: code,
          topic: document.getElementById("fb-topic").value,
          title: document.getElementById("fb-subject").value.trim(),
          date: "09/12/2026",
          status: "Đã tiếp nhận",
          reply: "Trung tâm Dịch vụ tổng hợp xã Cửa Tùng đã ghi nhận nội dung và sẽ phản hồi sớm."
        };
        let stored = [];
        try { stored = JSON.parse(localStorage.getItem("ct_feedbacks") || "[]"); } catch (err) {}
        stored.unshift(item);
        localStorage.setItem("ct_feedbacks", JSON.stringify(stored));
        msgBox.innerHTML =
          '<div class="sidebar-box" style="background:var(--success-soft); border-color:var(--success)">' +
          '  <strong style="color:var(--success)">Đã gửi góp ý thành công.</strong>' +
          '  <p style="margin:6px 0 0">Mã tra cứu của bạn là: <strong style="font-size:1.08rem">' + code + "</strong>.</p>" +
          "</div>";
        form.reset();
        renderPublicReplies();
      });
    }

    const lookupBtn = document.getElementById("fb-lookup-btn");
    const lookupInput = document.getElementById("fb-lookup-code");
    const lookupOut = document.getElementById("fb-lookup-result");
    if (lookupBtn) {
      lookupBtn.addEventListener("click", function () {
        const code = lookupInput.value.trim().toUpperCase();
        const found = getAllFeedbacks().find(function (x) { return x.code.toUpperCase() === code; });
        lookupOut.innerHTML = found
          ? '<div class="sidebar-box" style="background:#fff"><strong>' + U.escapeHtml(found.code) + " – " + U.escapeHtml(found.status) + '</strong><p style="margin:6px 0 4px">' + U.escapeHtml(found.title) + '</p><div class="muted" style="font-size:0.88rem">' + U.escapeHtml(found.reply) + "</div></div>"
          : '<div class="muted">Không tìm thấy mã "' + U.escapeHtml(code) + '". Thử mã <strong>CT-2026-0104</strong> hoặc <strong>CT-2026-0218</strong>.</div>';
      });
    }
    renderPublicReplies();
  }

  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.dataset.page;
    if (page === "home") initHomePage();
    else if (page === "diem-den") initDiemDenPage();
    else if (page === "chi-tiet-diem-den") initDetailDestinationPage();
    else if (page === "ban-do-vr360") initMapAndVrPage();
    else if (page === "hanh-trinh") initHanhTrinhPage();
    else if (page === "dich-vu") initDichVuPage();
    else if (page === "ky-uc-van-hoa") initKyUcPage();
    else if (page === "tin-tuc-su-kien") initTinTucPage();
    else if (page === "thu-vien") initThuVienPage();
    else if (page === "van-ban") initVanBanPage();
    else if (page === "lien-he-gop-y") initLienHePage();
  });
})();

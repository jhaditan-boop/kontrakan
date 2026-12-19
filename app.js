(function () {
  "use strict";

  const STORAGE_KEY = "kontrakan_pilihan_v1";
  const MAX_COMPARE = 3;

  const BINUS_MALANG = {
    name: "BINUS Malang",
    query: "BINUS University Malang, Jl. Araya Mansion No.8-22, Malang",
    lat: -7.937721,
    lng: 112.679391
  };

  const rawHouses = Array.isArray(window.DATA_RUMAH)
    ? window.DATA_RUMAH
    : typeof DATA_RUMAH !== "undefined" && Array.isArray(DATA_RUMAH)
      ? DATA_RUMAH
      : [];

  const houses = rawHouses.map((item, idx) => ({
    id: String(item.nomor != null ? item.nomor : idx + 1),
    nomor: Number(item.nomor != null ? item.nomor : idx + 1),
    jenis: String(item.jenis || "kontrakan").toLowerCase() === "rumah" ? "rumah" : "kontrakan",
    judul: String(item.judul || `Hunian ${idx + 1}`),
    daerah: String(item.daerah || "-"),
    harga: Number(item.harga) || 0,
    periodeHarga: (function (p) {
      const val = String(p || "tahun").toLowerCase();
      if (val === "bulan") return "bulan";
      if (val === "jual" || val === "dijual") return "jual";
      return "tahun";
    })(item.periodeHarga),
    jarak: String(item.jarak || "-"),
    kamarTidur: Number(item.kamarTidur) || 0,
    kamarMandi: Number(item.kamarMandi) || 0,
    fasilitas: Array.isArray(item.fasilitas) ? item.fasilitas.map(String) : [],
    plus: String(item.plus || "-"),
    minus: String(item.minus || "-"),
    status: String(item.status || "").trim(),
    whatsapp: String(item.whatsapp || "").replace(/\D/g, ""),
    mapsUrl: String(item.mapsUrl || ""),
    foto: Array.isArray(item.foto) ? item.foto.filter(Boolean).map(String) : [],
    video: (Array.isArray(item.video) ? item.video : [item.video])
      .filter(Boolean)
      .map((video) => String(video).trim())
      .filter(Boolean)
  }));

  const state = {
    view: "all", // "all" atau "liked"
    filterType: "semua", // "semua" | "kontrakan" | "rumah"
    filterFavoriteOnly: false,
    sortOrder: "nomor",
    compareIds: [],
    activeDetailId: null,
    galleryIndex: 0,
    saved: loadSavedState()
  };

  let toastTimer = null;
  let noteTimers = {};
  let lastFocusedEl = null;

  // Elemen DOM
  const els = {
    totalCount: document.getElementById("totalCount"),
    priceRange: document.getElementById("priceRange"),
    tabAll: document.getElementById("tabAll"),
    tabLiked: document.getElementById("tabLiked"),
    tabAllCount: document.getElementById("tabAllCount"),
    tabLikedCount: document.getElementById("tabLikedCount"),
    controlsPanel: document.getElementById("controlsPanel"),
    typeTabs: document.querySelectorAll(".type-tab"),
    sortOrder: document.getElementById("sortOrder"),
    filterFavoriteOnly: document.getElementById("filterFavoriteOnly"),
    resultInfo: document.getElementById("resultInfo"),
    btnResetFilters: document.getElementById("btnResetFilters"),
    binusForm: document.getElementById("binusForm"),
    binusOriginInput: document.getElementById("binusOriginInput"),
    binusResult: document.getElementById("binusResult"),
    binusResultTitle: document.getElementById("binusResultTitle"),
    binusResultDistance: document.getElementById("binusResultDistance"),
    binusResultLink: document.getElementById("binusResultLink"),
    likedBanner: document.getElementById("likedBanner"),
    likedSummary: document.getElementById("likedSummary"),
    houseSections: document.getElementById("houseSections"),
    emptyState: document.getElementById("emptyState"),
    emptyTitle: document.getElementById("emptyTitle"),
    emptyDesc: document.getElementById("emptyDesc"),
    emptyAction: document.getElementById("emptyAction"),
    compareBar: document.getElementById("compareBar"),
    compareBarCount: document.getElementById("compareBarCount"),
    compareBarList: document.getElementById("compareBarList"),
    btnCompareClear: document.getElementById("btnCompareClear"),
    btnCompareOpen: document.getElementById("btnCompareOpen"),
    detailModal: document.getElementById("detailModal"),
    detailNumber: document.getElementById("detailNumber"),
    detailStatus: document.getElementById("detailStatus"),
    detailTitle: document.getElementById("detailTitle"),
    detailFavBtn: document.getElementById("detailFavBtn"),
    detailFavLabel: document.getElementById("detailFavLabel"),
    btnCloseDetail: document.getElementById("btnCloseDetail"),
    galleryTrack: document.getElementById("galleryTrack"),
    galleryPrev: document.getElementById("galleryPrev"),
    galleryNext: document.getElementById("galleryNext"),
    galleryCounter: document.getElementById("galleryCounter"),
    galleryThumbs: document.getElementById("galleryThumbs"),
    detailVideoSection: document.getElementById("detailVideoSection"),
    detailVideoContainer: document.getElementById("detailVideoContainer"),
    detailPrice: document.getElementById("detailPrice"),
    detailPeriod: document.getElementById("detailPeriod"),
    detailArea: document.getElementById("detailArea"),
    detailDistance: document.getElementById("detailDistance"),
    detailRooms: document.getElementById("detailRooms"),
    detailFacilities: document.getElementById("detailFacilities"),
    detailPlus: document.getElementById("detailPlus"),
    detailMinus: document.getElementById("detailMinus"),
    detailVoteLike: document.getElementById("detailVoteLike"),
    detailVoteDislike: document.getElementById("detailVoteDislike"),
    detailNoteInput: document.getElementById("detailNoteInput"),
    detailNoteSaved: document.getElementById("detailNoteSaved"),
    detailWhatsappBtn: document.getElementById("detailWhatsappBtn"),
    detailMapsBtn: document.getElementById("detailMapsBtn"),
    detailBinusRouteBtn: document.getElementById("detailBinusRouteBtn"),
    compareModal: document.getElementById("compareModal"),
    btnCloseCompare: document.getElementById("btnCloseCompare"),
    compareTableWrap: document.getElementById("compareTableWrap"),
    lightboxModal: document.getElementById("lightboxModal"),
    lightboxCounter: document.getElementById("lightboxCounter"),
    lightboxZoomOut: document.getElementById("lightboxZoomOut"),
    lightboxZoomLabel: document.getElementById("lightboxZoomLabel"),
    lightboxZoomIn: document.getElementById("lightboxZoomIn"),
    lightboxZoomReset: document.getElementById("lightboxZoomReset"),
    lightboxClose: document.getElementById("lightboxClose"),
    lightboxStage: document.getElementById("lightboxStage"),
    lightboxImg: document.getElementById("lightboxImg"),
    lightboxPrev: document.getElementById("lightboxPrev"),
    lightboxNext: document.getElementById("lightboxNext"),
    toast: document.getElementById("toast")
  };

  // Ikon SVG seragam (line icon)
  const ICONS = {
    pin: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
    clock: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v6l4 2"></path><circle cx="12" cy="12" r="9"></circle></svg>',
    bed: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 18v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5"></path><path d="M2 15h20"></path><path d="M4 11V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"></path></svg>',
    star: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.75 14.95 8.7l6.58.96-4.76 4.64 1.12 6.55L12 17.76l-5.89 3.09 1.12-6.55L2.47 9.66l6.58-.96L12 2.75Z"></path></svg>',
    like: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11"></path><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"></path></svg>',
    dislike: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 14V3"></path><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"></path></svg>',
    check: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"></path></svg>',
    image: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="8.5" cy="9.5" r="1.5"></circle><path d="m21 16-5-5-6 6-2-2-5 5"></path></svg>',
    external: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6"></path><path d="M10 14 21 3"></path><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path></svg>'
  };

  function loadSavedState() {
    const empty = { votes: {}, notes: {}, favorites: {} };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      return {
        votes: parsed && typeof parsed.votes === "object" && parsed.votes ? parsed.votes : {},
        notes: parsed && typeof parsed.notes === "object" && parsed.notes ? parsed.notes : {},
        favorites: parsed && typeof parsed.favorites === "object" && parsed.favorites ? parsed.favorites : {}
      };
    } catch (err) {
      return empty;
    }
  }

  function persistState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.saved));
    } catch (err) {
      // Abaikan jika browser membatasi penyimpanan lokal
    }
  }

  function formatRupiah(amount) {
    const num = Math.round(Number(amount) || 0);
    return "Rp " + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function formatCompactRupiah(amount) {
    if (amount >= 1000000) {
      const juta = amount / 1000000;
      const formatted = Number.isInteger(juta) ? String(juta) : juta.toFixed(1).replace(".", ",");
      return "Rp " + formatted + " jt";
    }
    return formatRupiah(amount);
  }

  function formatPeriodText(periodeHarga) {
    if (periodeHarga === "jual") return "dijual (nego pemilik)";
    return `per ${periodeHarga}`;
  }

  function annualValue(house) {
    return house.periodeHarga === "bulan" ? house.harga * 12 : house.harga;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getHouseById(id) {
    return houses.find((h) => h.id === id) || null;
  }

  function getLikedHouses() {
    return houses
      .filter((h) => state.saved.votes[h.id] === "suka")
      .sort((a, b) => annualValue(a) - annualValue(b) || a.nomor - b.nomor);
  }

  function showToast(message) {
    if (toastTimer) clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.hidden = false;
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  function createPhotoFallbackHtml(path) {
    return `
      <div class="photo-fallback">
        ${ICONS.image}
        <strong>Foto belum tersedia</strong>
        ${path ? `<small>${escapeHtml(path)}</small>` : ""}
      </div>
    `;
  }

  function attachFallbackOnError(imgEl, path) {
    imgEl.addEventListener("error", () => {
      const wrapper = document.createElement("div");
      wrapper.innerHTML = createPhotoFallbackHtml(path).trim();
      imgEl.replaceWith(wrapper.firstElementChild);
    }, { once: true });
  }

  function hasMixedPeriods(list) {
    const periods = new Set(list.map((h) => h.periodeHarga));
    return periods.size > 1;
  }

  function updateSummary() {
    const count = houses.length;
    const likedCount = getLikedHouses().length;

    els.totalCount.textContent = `${count} pilihan`;
    els.tabAllCount.textContent = String(count);
    els.tabLikedCount.textContent = String(likedCount);

    if (count === 0) {
      els.priceRange.textContent = "-";
      return;
    }

    const mixed = hasMixedPeriods(houses);
    if (!mixed) {
      const prices = houses.map((h) => h.harga);
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      const period = houses[0].periodeHarga;
      if (min === max) {
        els.priceRange.textContent = `${formatRupiah(min)} ${formatPeriodText(period)}`;
      } else {
        els.priceRange.textContent = `${formatRupiah(min)} – ${formatRupiah(max)} ${formatPeriodText(period)}`;
      }
    } else {
      const yearly = houses.filter((h) => h.periodeHarga === "tahun").map((h) => h.harga);
      const monthly = houses.filter((h) => h.periodeHarga === "bulan").map((h) => h.harga);
      const sale = houses.filter((h) => h.periodeHarga === "jual").map((h) => h.harga);
      const parts = [];
      if (monthly.length) {
        const min = Math.min(...monthly);
        const max = Math.max(...monthly);
        parts.push(min === max ? `${formatRupiah(min)}/bln` : `${formatCompactRupiah(min)}–${formatCompactRupiah(max)}/bln`);
      }
      if (yearly.length) {
        const min = Math.min(...yearly);
        const max = Math.max(...yearly);
        parts.push(min === max ? `${formatRupiah(min)}/thn` : `${formatCompactRupiah(min)}–${formatCompactRupiah(max)}/thn`);
      }
      if (sale.length) {
        const min = Math.min(...sale);
        const max = Math.max(...sale);
        parts.push(min === max ? `Jual ${formatCompactRupiah(min)}` : `Jual ${formatCompactRupiah(min)}–${formatCompactRupiah(max)}`);
      }
      els.priceRange.textContent = parts.join(" · ");
    }
  }

  function formatJenisLabel(jenis) {
    return jenis === "rumah" ? "Rumah" : "Kontrakan";
  }

  function buildBinusDirectionsUrl(origin) {
    return (
      "https://www.google.com/maps/dir/?api=1" +
      `&origin=${encodeURIComponent(origin)}` +
      `&destination=${encodeURIComponent(BINUS_MALANG.query)}`
    );
  }

  function parseLocationInput(rawInput) {
    const text = String(rawInput || "").trim();
    if (!text) return { origin: "", coords: null, isShortLink: false };

    if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(text)) {
      return { origin: text, coords: null, isShortLink: true };
    }

    // 1. Koordinat langsung atau di dalam link Google Maps (@lat,lng | q=lat,lng | query=lat,lng | !3dLAT!4dLNG)
    const patterns = [
      /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
      /@(-?\d+\.\d+),\s*(-?\d+\.\d+)/,
      /[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/,
      /^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$/
    ];
    for (let i = 0; i < patterns.length; i++) {
      const m = text.match(patterns[i]);
      if (m) {
        const lat = Number(m[1]);
        const lng = Number(m[2]);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          return { origin: `${lat},${lng}`, coords: { lat, lng }, isShortLink: false };
        }
      }
    }

    // 2. Link /maps/place/Nama+Tempat/
    const placeMatch = text.match(/google\.[^/]+\/maps\/place\/([^/]+)/i);
    if (placeMatch) {
      const decoded = decodeURIComponent(placeMatch[1].replace(/\+/g, " "));
      return { origin: decoded, coords: null, isShortLink: false };
    }

    // 3. Link query teks ?q=Alamat atau ?query=Alamat
    const queryMatch = text.match(/[?&](?:q|query)=([^&]+)/i);
    if (queryMatch) {
      const decoded = decodeURIComponent(queryMatch[1].replace(/\+/g, " "));
      return { origin: decoded, coords: null, isShortLink: false };
    }

    return { origin: text, coords: null, isShortLink: false };
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function getFilteredHouses() {
    if (state.view === "liked") {
      return getLikedHouses();
    }

    let list = houses.slice();

    if (state.filterType !== "semua") {
      list = list.filter((h) => h.jenis === state.filterType);
    }

    if (state.filterFavoriteOnly) {
      list = list.filter((h) => Boolean(state.saved.favorites[h.id]));
    }

    if (state.sortOrder === "termurah") {
      list.sort((a, b) => annualValue(a) - annualValue(b) || a.nomor - b.nomor);
    } else if (state.sortOrder === "termahal") {
      list.sort((a, b) => annualValue(b) - annualValue(a) || a.nomor - b.nomor);
    } else {
      list.sort((a, b) => a.nomor - b.nomor);
    }

    return list;
  }

  function statusDotClass(status) {
    return status.toLowerCase().includes("hubung") ? "status-dot is-contacted" : "status-dot";
  }

  function renderCard(house) {
    const vote = state.saved.votes[house.id] || "";
    const note = state.saved.notes[house.id] || "";
    const isFav = Boolean(state.saved.favorites[house.id]);
    const isComparing = state.compareIds.includes(house.id);
    const compareDisabled = !isComparing && state.compareIds.length >= MAX_COMPARE;
    const coverPhoto = house.foto[0] || "";
    const photoCount = house.foto.length;

    const card = document.createElement("article");
    card.className = "house-card";
    if (vote === "suka") card.classList.add("is-liked");
    if (vote === "tidak") card.classList.add("is-disliked");
    if (isComparing) card.classList.add("is-comparing");
    card.dataset.id = house.id;

    card.innerHTML = `
      <div class="card-media">
        <button type="button" class="card-photo-btn" data-action="detail" aria-label="Lihat detail rumah nomor ${house.nomor}: ${escapeHtml(house.judul)}">
          ${coverPhoto
            ? `<img class="card-photo" src="${escapeHtml(coverPhoto)}" alt="Foto utama ${escapeHtml(house.judul)}" loading="lazy">`
            : createPhotoFallbackHtml("")}
        </button>
        <span class="card-number" aria-label="Nomor ${house.nomor}">${house.nomor}</span>
        <button type="button" class="card-fav-btn ${isFav ? "is-active" : ""}" data-action="fav" aria-pressed="${isFav}" aria-label="${isFav ? "Hapus dari favorit" : "Tandai favorit"}">
          ${ICONS.star}
          <span>${isFav ? "Favorit" : "Tandai"}</span>
        </button>
        ${photoCount > 1 ? `<span class="photo-count-badge">${photoCount} foto</span>` : ""}
      </div>

      <div class="card-body">
        <div class="card-header">
          <div class="card-meta-top">
            <span class="card-type-label">${formatJenisLabel(house.jenis)}</span>
            ${house.status ? `<span class="status-line"><span class="${statusDotClass(house.status)}" aria-hidden="true"></span>${escapeHtml(house.status)}</span>` : ""}
          </div>
          <h2 class="card-title">${escapeHtml(house.judul)}</h2>
        </div>

        <div class="card-price-block">
          <strong class="card-price">${formatRupiah(house.harga)}</strong>
          <span class="card-period">${formatPeriodText(house.periodeHarga)}</span>
        </div>

        <ul class="card-facts">
          <li class="card-fact">
            ${ICONS.pin}
            <span><strong>${escapeHtml(house.daerah)}</strong></span>
          </li>
          <li class="card-fact">
            ${ICONS.clock}
            <span>${escapeHtml(house.jarak)}</span>
          </li>
          <li class="card-fact">
            ${ICONS.bed}
            <span>${house.kamarTidur} kamar tidur · ${house.kamarMandi} kamar mandi</span>
          </li>
        </ul>

        <div class="card-decision">
          <span class="decision-label">Pendapat orang tua</span>
          <div class="vote-row">
            <button type="button" class="btn-vote btn-vote-like ${vote === "suka" ? "is-active" : ""}" data-action="vote" data-vote="suka" aria-pressed="${vote === "suka"}">
              ${ICONS.like}
              <span>Suka</span>
            </button>
            <button type="button" class="btn-vote btn-vote-dislike ${vote === "tidak" ? "is-active" : ""}" data-action="vote" data-vote="tidak" aria-pressed="${vote === "tidak"}">
              ${ICONS.dislike}
              <span>Tidak</span>
            </button>
          </div>
          <div class="note-field">
            <div class="note-label-row">
              <label class="note-label" for="note-${escapeHtml(house.id)}">Catatan singkat</label>
              <span class="note-saved" id="note-saved-${escapeHtml(house.id)}" aria-live="polite"></span>
            </div>
            <textarea id="note-${escapeHtml(house.id)}" class="note-input" rows="2" placeholder="Tulis komentar orang tua..." data-action="note">${escapeHtml(note)}</textarea>
          </div>
        </div>

        <div class="card-actions">
          <label class="compare-check">
            <input type="checkbox" data-action="compare" ${isComparing ? "checked" : ""} ${compareDisabled ? "disabled" : ""}>
            <span>Bandingkan rumah ini</span>
          </label>
          <button type="button" class="btn btn-primary btn-detail" data-action="detail">
            Lihat detail
          </button>
        </div>
      </div>
    `;

    const imgEl = card.querySelector(".card-photo");
    if (imgEl) {
      attachFallbackOnError(imgEl, coverPhoto);
    }

    return card;
  }

  function render() {
    updateSummary();

    const isLikedView = state.view === "liked";
    els.tabAll.classList.toggle("is-active", !isLikedView);
    els.tabAll.setAttribute("aria-pressed", String(!isLikedView));
    els.tabLiked.classList.toggle("is-active", isLikedView);
    els.tabLiked.setAttribute("aria-pressed", String(isLikedView));

    els.controlsPanel.hidden = isLikedView;
    els.likedBanner.hidden = !isLikedView;

    els.typeTabs.forEach((btn) => {
      const active = btn.dataset.type === state.filterType;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    const list = getFilteredHouses();
    const hasFilter = Boolean(state.filterFavoriteOnly || state.filterType !== "semua");
    els.btnResetFilters.hidden = !hasFilter;
    els.resultInfo.textContent = `Menampilkan ${list.length} dari ${houses.length} pilihan`;

    if (isLikedView) {
      if (list.length > 0) {
        const cheapest = list[0];
        const mixed = hasMixedPeriods(list);
        els.likedSummary.textContent =
          `${list.length} pilihan disukai · Paling murah: ${formatRupiah(cheapest.harga)} ${formatPeriodText(cheapest.periodeHarga)}` +
          (mixed ? " (diurutkan sesuai nominal)" : "");
      } else {
        els.likedSummary.textContent = "Kontrakan dan rumah yang ditandai Suka akan otomatis muncul di sini, urut dari harga termurah.";
      }
    }

    els.houseSections.innerHTML = "";
    if (list.length === 0) {
      els.houseSections.hidden = true;
      els.emptyState.hidden = false;
      if (isLikedView) {
        els.emptyTitle.textContent = "Belum ada yang ditandai Suka";
        els.emptyDesc.textContent = "Buka daftar semua pilihan, lalu tekan tombol Suka pada kontrakan atau rumah yang cocok.";
        els.emptyAction.textContent = "Lihat semua pilihan";
      } else {
        els.emptyTitle.textContent = "Tidak ada pilihan yang sesuai filter";
        els.emptyDesc.textContent = "Coba pilih jenis lain atau tampilkan semua pilihan.";
        els.emptyAction.textContent = "Tampilkan semua";
      }
    } else {
      els.houseSections.hidden = false;
      els.emptyState.hidden = true;

      if (isLikedView) {
        const grid = document.createElement("div");
        grid.className = "house-grid";
        list.forEach((house) => grid.appendChild(renderCard(house)));
        els.houseSections.appendChild(grid);
      } else {
        const kontrakanList = list.filter((h) => h.jenis === "kontrakan");
        const rumahList = list.filter((h) => h.jenis === "rumah");
        const groups = [];
        if (kontrakanList.length > 0) groups.push({ title: "Daftar Kontrakan", items: kontrakanList });
        if (rumahList.length > 0) groups.push({ title: "Daftar Rumah", items: rumahList });

        groups.forEach((group) => {
          const section = document.createElement("div");
          section.className = "category-section";
          section.innerHTML = `
            <div class="category-header">
              <h2 class="category-title">${group.title}</h2>
              <span class="category-count">${group.items.length} pilihan</span>
            </div>
          `;
          const grid = document.createElement("div");
          grid.className = "house-grid";
          group.items.forEach((house) => grid.appendChild(renderCard(house)));
          section.appendChild(grid);
          els.houseSections.appendChild(section);
        });
      }
    }

    renderCompareBar();
  }

  function renderCompareBar() {
    const count = state.compareIds.length;
    if (count === 0) {
      els.compareBar.hidden = true;
      return;
    }

    const nums = state.compareIds
      .map((id) => getHouseById(id))
      .filter(Boolean)
      .sort((a, b) => a.nomor - b.nomor)
      .map((h) => h.nomor);

    els.compareBar.hidden = false;
    els.compareBarCount.textContent = `${count} rumah dipilih (Nomor ${nums.join(", ")})`;

    if (count === 1) {
      els.compareBarList.textContent = "Pilih 1 sampai 2 rumah lagi untuk dibandingkan";
      els.btnCompareOpen.disabled = true;
    } else {
      els.compareBarList.textContent = `Maksimal ${MAX_COMPARE} rumah. Siap dibandingkan berdampingan`;
      els.btnCompareOpen.disabled = false;
    }
  }

  function setVote(id, value) {
    if (state.saved.votes[id] === value) {
      delete state.saved.votes[id];
    } else {
      state.saved.votes[id] = value;
      showToast(value === "suka" ? "Ditandai Suka" : "Ditandai Tidak");
    }
    persistState();
    render();
    if (state.activeDetailId === id) {
      syncDetailDecision(id);
    }
  }

  function toggleFavorite(id) {
    if (state.saved.favorites[id]) {
      delete state.saved.favorites[id];
      showToast("Dihapus dari favorit");
    } else {
      state.saved.favorites[id] = true;
      showToast("Ditandai sebagai favorit");
    }
    persistState();
    render();
    if (state.activeDetailId === id) {
      syncDetailFavorite(id);
    }
  }

  function setNote(id, text, indicatorEl) {
    const trimmed = text;
    if (trimmed.trim() === "") {
      delete state.saved.notes[id];
    } else {
      state.saved.notes[id] = trimmed;
    }
    persistState();

    if (indicatorEl) {
      indicatorEl.textContent = "Tersimpan";
      if (noteTimers[id]) clearTimeout(noteTimers[id]);
      noteTimers[id] = setTimeout(() => {
        indicatorEl.textContent = "";
      }, 1500);
    }
  }

  function toggleCompare(id, checked) {
    if (checked) {
      if (state.compareIds.includes(id)) return;
      if (state.compareIds.length >= MAX_COMPARE) {
        showToast(`Maksimal ${MAX_COMPARE} rumah untuk dibandingkan`);
        render();
        return;
      }
      state.compareIds.push(id);
    } else {
      state.compareIds = state.compareIds.filter((item) => item !== id);
    }
    render();
  }

  // Video helper (lokal .mp4, YouTube, Google Drive)
  function buildVideoElement(videoUrl) {
    const url = videoUrl.trim();
    if (!url) return null;

    // 1. YouTube
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(ytMatch[1])}?rel=0`;
      iframe.title = "Video rumah dari YouTube";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      return iframe;
    }

    // 2. Google Drive
    const driveMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
    if (driveMatch) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://drive.google.com/file/d/${encodeURIComponent(driveMatch[1])}/preview`;
      iframe.title = "Video rumah dari Google Drive";
      iframe.allow = "autoplay; fullscreen";
      iframe.allowFullscreen = true;
      return iframe;
    }

    // 3. File video lokal (.mp4, .webm, .ogg, .mov)
    if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)) {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.src = url;
      video.addEventListener("error", () => {
        const box = document.createElement("div");
        box.className = "video-fallback-link";
        box.innerHTML = `<p style="margin:0;">Video tidak bisa diputar. Pastikan file <strong>${escapeHtml(url)}</strong> ada di folder yang benar.</p>`;
        video.replaceWith(box);
      }, { once: true });
      return video;
    }

    // 4. Link umum lain
    const fallback = document.createElement("div");
    fallback.className = "video-fallback-link";
    fallback.innerHTML = `
      <p style="margin:0;">Video tersimpan di halaman luar.</p>
      <a class="btn btn-primary" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">
        ${ICONS.external}
        <span>Tonton video</span>
      </a>
    `;
    return fallback;
  }

  // Galeri modal detail
  function updateGalleryUI(total) {
    if (total <= 1) {
      els.galleryPrev.hidden = true;
      els.galleryNext.hidden = true;
      els.galleryThumbs.hidden = true;
      els.galleryCounter.textContent = total === 1 ? "1 foto" : "Belum ada foto";
      return;
    }

    els.galleryPrev.hidden = false;
    els.galleryNext.hidden = false;
    els.galleryThumbs.hidden = false;
    els.galleryPrev.disabled = state.galleryIndex <= 0;
    els.galleryNext.disabled = state.galleryIndex >= total - 1;
    els.galleryCounter.textContent = `Foto ${state.galleryIndex + 1} dari ${total}`;

    const thumbs = els.galleryThumbs.querySelectorAll(".gallery-thumb");
    thumbs.forEach((btn, idx) => {
      btn.classList.toggle("is-active", idx === state.galleryIndex);
    });
  }

  function goToSlide(index) {
    const slides = els.galleryTrack.querySelectorAll(".gallery-slide");
    if (slides.length === 0) return;
    const clamped = Math.max(0, Math.min(index, slides.length - 1));
    state.galleryIndex = clamped;
    const width = els.galleryTrack.clientWidth;
    els.galleryTrack.scrollTo({ left: clamped * width, behavior: "smooth" });
    updateGalleryUI(slides.length);
  }

  function syncDetailFavorite(id) {
    const isFav = Boolean(state.saved.favorites[id]);
    els.detailFavBtn.classList.toggle("is-active", isFav);
    els.detailFavBtn.setAttribute("aria-pressed", String(isFav));
    els.detailFavLabel.textContent = isFav ? "Favorit" : "Tandai favorit";
  }

  function syncDetailDecision(id) {
    const vote = state.saved.votes[id] || "";
    els.detailVoteLike.classList.toggle("is-active", vote === "suka");
    els.detailVoteLike.setAttribute("aria-pressed", String(vote === "suka"));
    els.detailVoteDislike.classList.toggle("is-active", vote === "tidak");
    els.detailVoteDislike.setAttribute("aria-pressed", String(vote === "tidak"));
    els.detailNoteInput.value = state.saved.notes[id] || "";
    els.detailNoteSaved.textContent = "";
  }

  function openDetail(id) {
    const house = getHouseById(id);
    if (!house) return;

    lastFocusedEl = document.activeElement;
    state.activeDetailId = id;
    state.galleryIndex = 0;

    els.detailNumber.textContent = String(house.nomor);
    els.detailTitle.textContent = house.judul;
    if (house.status) {
      els.detailStatus.textContent = house.status;
      els.detailStatus.hidden = false;
    } else {
      els.detailStatus.hidden = true;
    }

    // Galeri foto
    els.galleryTrack.innerHTML = "";
    els.galleryThumbs.innerHTML = "";
    const photos = house.foto.length > 0 ? house.foto : [];

    if (photos.length === 0) {
      const slide = document.createElement("div");
      slide.className = "gallery-slide";
      slide.innerHTML = createPhotoFallbackHtml("");
      els.galleryTrack.appendChild(slide);
    } else {
      photos.forEach((src, idx) => {
        const slide = document.createElement("div");
        slide.className = "gallery-slide";
        const img = document.createElement("img");
        img.src = src;
        img.alt = `${house.judul} - foto ${idx + 1}`;
        img.addEventListener("click", () => openLightbox(photos, idx, house.judul));
        attachFallbackOnError(img, src);
        slide.appendChild(img);
        els.galleryTrack.appendChild(slide);

        const thumb = document.createElement("button");
        thumb.type = "button";
        thumb.className = `gallery-thumb ${idx === 0 ? "is-active" : ""}`;
        thumb.setAttribute("aria-label", `Tampilkan foto ${idx + 1}`);
        const thumbImg = document.createElement("img");
        thumbImg.src = src;
        thumbImg.alt = "";
        thumbImg.addEventListener("error", () => {
          thumbImg.style.display = "none";
        }, { once: true });
        thumb.appendChild(thumbImg);
        thumb.addEventListener("click", () => goToSlide(idx));
        els.galleryThumbs.appendChild(thumb);
      });
    }

    els.galleryTrack.scrollLeft = 0;
    updateGalleryUI(photos.length);

    // Video
    els.detailVideoContainer.innerHTML = "";
    house.video.forEach((videoUrl) => {
      const videoEl = buildVideoElement(videoUrl);
      if (videoEl) {
        els.detailVideoContainer.appendChild(videoEl);
      }
    });
    if (house.video.length > 0) {
      els.detailVideoSection.hidden = false;
    } else {
      els.detailVideoSection.hidden = true;
    }

    // Info utama
    els.detailPrice.textContent = formatRupiah(house.harga);
    els.detailPeriod.textContent = formatPeriodText(house.periodeHarga);
    els.detailArea.textContent = house.daerah;
    els.detailDistance.textContent = house.jarak;
    els.detailRooms.textContent = `${house.kamarTidur} kamar tidur · ${house.kamarMandi} kamar mandi`;

    // Fasilitas
    els.detailFacilities.innerHTML = "";
    if (house.fasilitas.length === 0) {
      els.detailFacilities.innerHTML = '<li class="facility-item">Belum ada catatan fasilitas</li>';
    } else {
      house.fasilitas.forEach((item) => {
        const li = document.createElement("li");
        li.className = "facility-item";
        li.innerHTML = `${ICONS.check}<span>${escapeHtml(item)}</span>`;
        els.detailFacilities.appendChild(li);
      });
    }

    els.detailPlus.textContent = house.plus;
    els.detailMinus.textContent = house.minus;

    syncDetailFavorite(id);
    syncDetailDecision(id);

    // Link WhatsApp & Google Maps
    if (house.whatsapp) {
      const msg = `Halo, saya mau bertanya tentang rumah nomor ${house.nomor} (${house.judul}) di ${house.daerah}. Apakah masih tersedia?`;
      els.detailWhatsappBtn.href = `https://wa.me/${house.whatsapp}?text=${encodeURIComponent(msg)}`;
      els.detailWhatsappBtn.hidden = false;
    } else {
      els.detailWhatsappBtn.hidden = true;
    }

    if (house.mapsUrl) {
      const isUrl = /^https?:\/\//i.test(house.mapsUrl);
      els.detailMapsBtn.href = isUrl
        ? house.mapsUrl
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(house.mapsUrl)}`;
      els.detailMapsBtn.hidden = false;
    } else {
      els.detailMapsBtn.hidden = true;
    }

    const houseOrigin = house.mapsUrl
      ? parseLocationInput(house.mapsUrl)
      : { origin: `${house.judul}, ${house.daerah}`, coords: null, isShortLink: false };
    els.detailBinusRouteBtn.href = buildBinusDirectionsUrl(houseOrigin.origin || `${house.judul}, ${house.daerah}`);
    els.detailBinusRouteBtn.hidden = false;

    els.detailModal.hidden = false;
    document.body.classList.add("modal-open");
    els.detailModal.querySelector(".modal-body").scrollTop = 0;
    els.btnCloseDetail.focus();
  }

  function closeDetail() {
    els.detailModal.hidden = true;
    // Hentikan video ketika modal ditutup
    els.detailVideoContainer.innerHTML = "";
    state.activeDetailId = null;
    if (els.compareModal.hidden) {
      document.body.classList.remove("modal-open");
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function openCompare() {
    const selected = state.compareIds
      .map((id) => getHouseById(id))
      .filter(Boolean)
      .sort((a, b) => a.nomor - b.nomor);

    if (selected.length < 2) {
      showToast("Pilih minimal 2 rumah untuk dibandingkan");
      return;
    }

    lastFocusedEl = document.activeElement;
    const minAnnual = Math.min(...selected.map(annualValue));

    const headerCells = selected.map((h) => `
      <th class="compare-head-cell">
        ${h.foto[0]
          ? `<img class="compare-head-photo" src="${escapeHtml(h.foto[0])}" alt="${escapeHtml(h.judul)}">`
          : `<div class="compare-head-photo photo-fallback">${ICONS.image}</div>`}
        <span class="compare-head-num">Nomor ${h.nomor}</span>
        <h3 class="compare-head-title">${escapeHtml(h.judul)}</h3>
      </th>
    `).join("");

    const priceCells = selected.map((h) => {
      const isCheapest = annualValue(h) === minAnnual;
      return `
        <td class="compare-price-cell ${isCheapest ? "is-cheapest" : ""}">
          <span class="compare-price-val">${formatRupiah(h.harga)}</span>
          <span>${formatPeriodText(h.periodeHarga)}</span>
          ${isCheapest ? '<span class="compare-cheapest-note">Paling murah</span>' : ""}
        </td>
      `;
    }).join("");

    const row = (label, renderer) => `
      <tr>
        <th scope="row" class="compare-row-label">${label}</th>
        ${selected.map(renderer).join("")}
      </tr>
    `;

    const html = `
      <table class="compare-table">
        <thead>
          <tr>
            <th class="compare-row-label">Rumah</th>
            ${headerCells}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" class="compare-row-label">Harga</th>
            ${priceCells}
          </tr>
          ${row("Jenis", (h) => `<td>${formatJenisLabel(h.jenis)}</td>`)}
          ${row("Daerah", (h) => `<td><strong>${escapeHtml(h.daerah)}</strong></td>`)}
          ${row("Jarak", (h) => `<td>${escapeHtml(h.jarak)}</td>`)}
          ${row("Kamar", (h) => `<td>${h.kamarTidur} kamar tidur<br>${h.kamarMandi} kamar mandi</td>`)}
          ${row("Fasilitas", (h) => `
            <td>
              <ul class="compare-facility-list">
                ${h.fasilitas.map((f) => `<li>${escapeHtml(f)}</li>`).join("") || "<li>-</li>"}
              </ul>
            </td>
          `)}
          ${row("Kelebihan", (h) => `<td>${escapeHtml(h.plus)}</td>`)}
          ${row("Kekurangan", (h) => `<td>${escapeHtml(h.minus)}</td>`)}
          ${row("Status", (h) => `<td>${escapeHtml(h.status || "-")}</td>`)}
          ${row("Pendapat orang tua", (h) => {
            const v = state.saved.votes[h.id];
            const n = state.saved.notes[h.id];
            const label = v === "suka" ? "Suka" : v === "tidak" ? "Tidak" : "Belum dipilih";
            const cls = v === "suka" ? "is-liked" : v === "tidak" ? "is-disliked" : "";
            return `<td><span class="compare-vote-text ${cls}">${label}</span>${n ? `<br><small>${escapeHtml(n)}</small>` : ""}</td>`;
          })}
          ${row("Aksi", (h) => `
            <td>
              <button type="button" class="btn btn-secondary" data-compare-detail="${escapeHtml(h.id)}" style="width:100%;min-height:44px;">
                Lihat detail
              </button>
            </td>
          `)}
        </tbody>
      </table>
    `;

    els.compareTableWrap.innerHTML = html;
    els.compareTableWrap.querySelectorAll(".compare-head-photo").forEach((el) => {
      if (el.tagName === "IMG") {
        attachFallbackOnError(el, el.getAttribute("src") || "");
      }
    });

    els.compareModal.hidden = false;
    document.body.classList.add("modal-open");
    els.btnCloseCompare.focus();
  }

  function closeCompare() {
    els.compareModal.hidden = true;
    if (els.detailModal.hidden) {
      document.body.classList.remove("modal-open");
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function resetFilters() {
    state.filterType = "semua";
    state.filterFavoriteOnly = false;
    state.sortOrder = "nomor";
    els.filterFavoriteOnly.checked = false;
    els.sortOrder.value = "nomor";
    render();
  }

  function handleBinusCheck(e) {
    if (e) e.preventDefault();
    const raw = els.binusOriginInput.value.trim();
    if (!raw) {
      showToast("Masukkan alamat atau link lokasi dulu");
      els.binusOriginInput.focus();
      return;
    }

    const parsed = parseLocationInput(raw);

    if (parsed.isShortLink) {
      els.binusResult.hidden = false;
      els.binusResultTitle.textContent = `Tujuan: ${BINUS_MALANG.name}`;
      els.binusResultDistance.textContent =
        "Link pendek (maps.app.goo.gl) tidak bisa dibaca otomatis. Buka linknya di Maps lalu salin alamat atau link lengkapnya.";
      els.binusResultLink.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(BINUS_MALANG.query)}`;
      return;
    }

    const url = buildBinusDirectionsUrl(parsed.origin);
    els.binusResult.hidden = false;
    els.binusResultTitle.textContent = `Rute ke ${BINUS_MALANG.name}`;

    if (parsed.coords) {
      const km = haversineKm(parsed.coords.lat, parsed.coords.lng, BINUS_MALANG.lat, BINUS_MALANG.lng);
      const kmText = km.toFixed(1).replace(".", ",");
      els.binusResultDistance.textContent =
        `Perkiraan jarak lurus sekitar ${kmText} km. Klik tombol di samping untuk melihat jarak jalan dan waktu tempuh di Google Maps.`;
    } else {
      els.binusResultDistance.textContent =
        `Lokasi awal: "${parsed.origin}". Klik tombol di samping untuk melihat jarak dan waktu tempuh di Google Maps.`;
    }

    els.binusResultLink.href = url;
  }

  // Event listeners
  els.tabAll.addEventListener("click", () => {
    state.view = "all";
    render();
  });

  els.tabLiked.addEventListener("click", () => {
    state.view = "liked";
    render();
  });

  els.typeTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filterType = btn.dataset.type || "semua";
      render();
    });
  });

  els.sortOrder.addEventListener("change", (e) => {
    state.sortOrder = e.target.value;
    render();
  });

  els.binusForm.addEventListener("submit", handleBinusCheck);

  els.filterFavoriteOnly.addEventListener("change", (e) => {
    state.filterFavoriteOnly = e.target.checked;
    render();
  });

  els.btnResetFilters.addEventListener("click", resetFilters);

  els.emptyAction.addEventListener("click", () => {
    if (state.view === "liked") {
      state.view = "all";
      render();
    } else {
      resetFilters();
    }
  });

  // Delegasi event di daftar kartu
  els.houseSections.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;
    const card = actionBtn.closest(".house-card");
    if (!card) return;
    const id = card.dataset.id;
    const action = actionBtn.dataset.action;

    if (action === "detail") {
      openDetail(id);
    } else if (action === "fav") {
      toggleFavorite(id);
    } else if (action === "vote") {
      setVote(id, actionBtn.dataset.vote);
    }
  });

  els.houseSections.addEventListener("change", (e) => {
    const checkbox = e.target.closest('input[data-action="compare"]');
    if (!checkbox) return;
    const card = checkbox.closest(".house-card");
    if (!card) return;
    toggleCompare(card.dataset.id, checkbox.checked);
  });

  els.houseSections.addEventListener("input", (e) => {
    const textarea = e.target.closest('textarea[data-action="note"]');
    if (!textarea) return;
    const card = textarea.closest(".house-card");
    if (!card) return;
    const id = card.dataset.id;
    const indicator = document.getElementById(`note-saved-${id}`);
    setNote(id, textarea.value, indicator);
  });

  // Bar perbandingan
  els.btnCompareClear.addEventListener("click", () => {
    state.compareIds = [];
    render();
  });

  els.btnCompareOpen.addEventListener("click", openCompare);
  els.btnCloseCompare.addEventListener("click", closeCompare);

  els.compareModal.addEventListener("click", (e) => {
    if (e.target === els.compareModal) {
      closeCompare();
    }
    const detailBtn = e.target.closest("[data-compare-detail]");
    if (detailBtn) {
      const id = detailBtn.getAttribute("data-compare-detail");
      closeCompare();
      openDetail(id);
    }
  });

  // Modal detail
  els.btnCloseDetail.addEventListener("click", closeDetail);

  els.detailModal.addEventListener("click", (e) => {
    if (e.target === els.detailModal) {
      closeDetail();
    }
  });

  els.detailFavBtn.addEventListener("click", () => {
    if (state.activeDetailId) toggleFavorite(state.activeDetailId);
  });

  els.detailVoteLike.addEventListener("click", () => {
    if (state.activeDetailId) setVote(state.activeDetailId, "suka");
  });

  els.detailVoteDislike.addEventListener("click", () => {
    if (state.activeDetailId) setVote(state.activeDetailId, "tidak");
  });

  els.detailNoteInput.addEventListener("input", (e) => {
    const id = state.activeDetailId;
    if (!id) return;
    setNote(id, e.target.value, els.detailNoteSaved);
    const cardNote = document.getElementById(`note-${id}`);
    if (cardNote) cardNote.value = e.target.value;
  });

  // Navigasi galeri foto (tombol + swipe)
  els.galleryPrev.addEventListener("click", () => goToSlide(state.galleryIndex - 1));
  els.galleryNext.addEventListener("click", () => goToSlide(state.galleryIndex + 1));

  let scrollSyncRaf = null;
  els.galleryTrack.addEventListener("scroll", () => {
    if (scrollSyncRaf) cancelAnimationFrame(scrollSyncRaf);
    scrollSyncRaf = requestAnimationFrame(() => {
      const width = els.galleryTrack.clientWidth;
      if (!width) return;
      const slides = els.galleryTrack.querySelectorAll(".gallery-slide");
      const idx = Math.round(els.galleryTrack.scrollLeft / width);
      if (idx !== state.galleryIndex && idx >= 0 && idx < slides.length) {
        state.galleryIndex = idx;
        updateGalleryUI(slides.length);
      }
    });
  }, { passive: true });

  // Lightbox foto layar penuh + zoom (tombol, scroll, double-tap, cubit/pinch, geser)
  const lightboxState = {
    photos: [],
    index: 0,
    title: "",
    scale: 1,
    x: 0,
    y: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    originX: 0,
    originY: 0,
    pinchStartDist: 0,
    pinchStartScale: 1,
    lastTapTime: 0
  };

  function applyLightboxTransform() {
    els.lightboxImg.style.transform =
      `translate(${lightboxState.x}px, ${lightboxState.y}px) scale(${lightboxState.scale})`;
    els.lightboxZoomLabel.textContent = `${Math.round(lightboxState.scale * 100)}%`;
    els.lightboxZoomOut.disabled = lightboxState.scale <= 1;
    els.lightboxZoomIn.disabled = lightboxState.scale >= 4;
    els.lightboxZoomReset.hidden = lightboxState.scale <= 1;
    els.lightboxImg.classList.toggle("is-zoomed", lightboxState.scale > 1);
  }

  function setLightboxScale(newScale) {
    const clamped = Math.max(1, Math.min(4, Math.round(newScale * 100) / 100));
    lightboxState.scale = clamped;
    if (clamped <= 1) {
      lightboxState.x = 0;
      lightboxState.y = 0;
    }
    applyLightboxTransform();
  }

  function showLightboxSlide(idx) {
    const total = lightboxState.photos.length;
    if (total === 0) return;
    lightboxState.index = Math.max(0, Math.min(idx, total - 1));
    lightboxState.scale = 1;
    lightboxState.x = 0;
    lightboxState.y = 0;
    els.lightboxImg.src = lightboxState.photos[lightboxState.index];
    els.lightboxImg.alt = `${lightboxState.title} - foto ${lightboxState.index + 1}`;
    els.lightboxCounter.textContent = total > 1
      ? `Foto ${lightboxState.index + 1} dari ${total}`
      : "Foto 1";
    els.lightboxPrev.hidden = total <= 1;
    els.lightboxNext.hidden = total <= 1;
    els.lightboxPrev.disabled = lightboxState.index <= 0;
    els.lightboxNext.disabled = lightboxState.index >= total - 1;
    applyLightboxTransform();
  }

  function openLightbox(photos, startIdx, title) {
    if (!photos || photos.length === 0) return;
    lightboxState.photos = photos;
    lightboxState.title = title || "Foto rumah";
    showLightboxSlide(startIdx || 0);
    els.lightboxModal.hidden = false;
    document.body.classList.add("modal-open");
    els.lightboxClose.focus();
  }

  function closeLightbox() {
    els.lightboxModal.hidden = true;
    els.lightboxImg.src = "";
    lightboxState.scale = 1;
    lightboxState.x = 0;
    lightboxState.y = 0;
    if (els.detailModal.hidden && els.compareModal.hidden) {
      document.body.classList.remove("modal-open");
    }
  }

  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lightboxPrev.addEventListener("click", () => showLightboxSlide(lightboxState.index - 1));
  els.lightboxNext.addEventListener("click", () => showLightboxSlide(lightboxState.index + 1));
  els.lightboxZoomIn.addEventListener("click", () => setLightboxScale(lightboxState.scale + 0.5));
  els.lightboxZoomOut.addEventListener("click", () => setLightboxScale(lightboxState.scale - 0.5));
  els.lightboxZoomReset.addEventListener("click", () => setLightboxScale(1));

  els.lightboxStage.addEventListener("click", (e) => {
    if (e.target === els.lightboxStage && lightboxState.scale === 1) {
      closeLightbox();
    }
  });

  // Double click di laptop
  els.lightboxImg.addEventListener("dblclick", (e) => {
    e.preventDefault();
    setLightboxScale(lightboxState.scale > 1 ? 1 : 2);
  });

  // Scroll mouse untuk zoom di laptop
  els.lightboxStage.addEventListener("wheel", (e) => {
    if (els.lightboxModal.hidden) return;
    e.preventDefault();
    const step = e.deltaY < 0 ? 0.25 : -0.25;
    setLightboxScale(lightboxState.scale + step);
  }, { passive: false });

  // Geser (pan) saat zoom memakai mouse
  els.lightboxImg.addEventListener("mousedown", (e) => {
    if (lightboxState.scale <= 1) return;
    e.preventDefault();
    lightboxState.dragging = true;
    lightboxState.dragStartX = e.clientX;
    lightboxState.dragStartY = e.clientY;
    lightboxState.originX = lightboxState.x;
    lightboxState.originY = lightboxState.y;
    els.lightboxImg.classList.add("is-dragging");
  });

  window.addEventListener("mousemove", (e) => {
    if (!lightboxState.dragging) return;
    lightboxState.x = lightboxState.originX + (e.clientX - lightboxState.dragStartX);
    lightboxState.y = lightboxState.originY + (e.clientY - lightboxState.dragStartY);
    applyLightboxTransform();
  });

  window.addEventListener("mouseup", () => {
    if (!lightboxState.dragging) return;
    lightboxState.dragging = false;
    els.lightboxImg.classList.remove("is-dragging");
  });

  // Sentuh layar HP: cubit (pinch-to-zoom), double-tap, dan geser saat zoom
  function touchDistance(t1, t2) {
    const dx = t1.clientX - t2.clientX;
    const dy = t1.clientY - t2.clientY;
    return Math.hypot(dx, dy);
  }

  els.lightboxStage.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      lightboxState.dragging = false;
      lightboxState.pinchStartDist = touchDistance(e.touches[0], e.touches[1]);
      lightboxState.pinchStartScale = lightboxState.scale;
    } else if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lightboxState.lastTapTime < 280) {
        e.preventDefault();
        setLightboxScale(lightboxState.scale > 1 ? 1 : 2);
        lightboxState.lastTapTime = 0;
        return;
      }
      lightboxState.lastTapTime = now;
      if (lightboxState.scale > 1) {
        lightboxState.dragging = true;
        lightboxState.dragStartX = e.touches[0].clientX;
        lightboxState.dragStartY = e.touches[0].clientY;
        lightboxState.originX = lightboxState.x;
        lightboxState.originY = lightboxState.y;
      }
    }
  }, { passive: false });

  els.lightboxStage.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2 && lightboxState.pinchStartDist > 0) {
      e.preventDefault();
      const dist = touchDistance(e.touches[0], e.touches[1]);
      setLightboxScale(lightboxState.pinchStartScale * (dist / lightboxState.pinchStartDist));
    } else if (e.touches.length === 1 && lightboxState.dragging && lightboxState.scale > 1) {
      e.preventDefault();
      lightboxState.x = lightboxState.originX + (e.touches[0].clientX - lightboxState.dragStartX);
      lightboxState.y = lightboxState.originY + (e.touches[0].clientY - lightboxState.dragStartY);
      applyLightboxTransform();
    }
  }, { passive: false });

  els.lightboxStage.addEventListener("touchend", () => {
    lightboxState.dragging = false;
    lightboxState.pinchStartDist = 0;
  });

  // Tombol ESC & panah keyboard
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.lightboxModal.hidden) closeLightbox();
      else if (!els.detailModal.hidden) closeDetail();
      else if (!els.compareModal.hidden) closeCompare();
    } else if (!els.lightboxModal.hidden) {
      if (e.key === "ArrowLeft") showLightboxSlide(lightboxState.index - 1);
      if (e.key === "ArrowRight") showLightboxSlide(lightboxState.index + 1);
      if (e.key === "+" || e.key === "=") setLightboxScale(lightboxState.scale + 0.5);
      if (e.key === "-") setLightboxScale(lightboxState.scale - 0.5);
    } else if (!els.detailModal.hidden) {
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (tag === "TEXTAREA" || tag === "INPUT") return;
      if (e.key === "ArrowLeft") goToSlide(state.galleryIndex - 1);
      if (e.key === "ArrowRight") goToSlide(state.galleryIndex + 1);
    }
  });

  // Inisialisasi
  render();
})();

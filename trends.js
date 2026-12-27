/* LiDAR Odometry 100 — Trend Analysis tab (bilingual KO/EN, live-computed from data.js) */
(function () {
  const escT = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");

  const isEn = () => (typeof lang !== "undefined" ? lang === "en" : false);
  const tr = (ko, en) => (isEn() ? en : ko);

  const countryNamesEn = {
    중국: "Mainland China",
    "중국·홍콩": "Hong Kong, China",
    "중국·마카오": "Macao, China",
    미국: "United States",
    독일: "Germany",
    대한민국: "South Korea",
    스위스: "Switzerland",
    일본: "Japan",
    싱가포르: "Singapore",
    이탈리아: "Italy",
    캐나다: "Canada",
    프랑스: "France",
    대만: "Taiwan",
    스웨덴: "Sweden",
    키프로스: "Cyprus",
    네덜란드: "Netherlands",
    영국: "United Kingdom",
    아랍에미리트: "United Arab Emirates",
  };

  const countryLabelKo = {
    중국: "중국 본토",
    "중국·홍콩": "중국·홍콩",
    "중국·마카오": "중국·마카오",
  };

  const orgShortKo = {
    "The University of Hong Kong (HKU)": "홍콩대학교 (HKU)",
    "Hong Kong University of Science and Technology (HKUST)":
      "홍콩과기대 (HKUST)",
    "University of Bonn": "본대학교 (Bonn)",
    "Massachusetts Institute of Technology (MIT)": "MIT",
    "Huazhong University of Science and Technology (HUST)": "화중과기대 (HUST)",
    "Nanyang Technological University (NTU)": "난양공대 (NTU)",
    "Carnegie Mellon University (CMU)": "카네기멜런대 (CMU)",
    "University of California, Los Angeles (UCLA)": "UCLA",
    "The Hong Kong Polytechnic University (PolyU)": "홍콩이공대 (PolyU)",
    "National Institute of Advanced Industrial Science and Technology (AIST)":
      "AIST",
    "Toyohashi University of Technology": "도요하시기술과학대",
    "Stevens Institute of Technology": "스티븐스공대",
    "Technical University of Munich (TUM)": "뮌헨공대 (TUM)",
    "University of Electronic Science and Technology of China (UESTC)": "UESTC",
    "Zhejiang University": "저장대학교 (ZJU)",
    "ETH Zürich": "ETH Zürich",
    "서울대학교 (SNU)": "서울대학교 (SNU)",
    "포항공과대학교 (POSTECH)": "POSTECH",
    "인하대학교": "인하대학교",
    KAIST: "KAIST",
  };

  const orgShortEn = {
    "The University of Hong Kong (HKU)": "HKU",
    "Hong Kong University of Science and Technology (HKUST)": "HKUST",
    "University of Bonn": "University of Bonn",
    "Massachusetts Institute of Technology (MIT)": "MIT",
    "Huazhong University of Science and Technology (HUST)": "HUST",
    "Nanyang Technological University (NTU)": "NTU Singapore",
    "Carnegie Mellon University (CMU)": "CMU",
    "University of California, Los Angeles (UCLA)": "UCLA",
    "National Institute of Advanced Industrial Science and Technology (AIST)":
      "AIST",
    "Toyohashi University of Technology": "Toyohashi Tech",
    "Stevens Institute of Technology": "Stevens Inst. of Tech.",
    "Zhejiang University": "Zhejiang Univ. (ZJU)",
    "서울대학교 (SNU)": "Seoul National Univ. (SNU)",
    "포항공과대학교 (POSTECH)": "POSTECH",
    "인하대학교": "Inha University",
    KAIST: "KAIST",
  };

  const orgDisplay = (raw) =>
    isEn() ? orgShortEn[raw] || raw : orgShortKo[raw] || raw;

  const tagDisplay = (t) =>
    t === "융합" ? tr("융합", "Fusion") : t;

  const tagClass = (t) => {
    if (t === "L+V") return "LV";
    if (t === "융합") return "fusion";
    return t;
  };

  const primaryCountry = (d) => {
    const first = d.refs[0]?.first?.[0];
    return first?.orgs?.[0]?.country || "Unknown";
  };

  const primaryOrg = (d) => {
    const first = d.refs[0]?.first?.[0];
    return first?.orgs?.[0]?.name || "Unknown";
  };

  const primaryYear = (d) => d.refs[0]?.year || 0;
  const primaryVenue = (d) => d.refs[0]?.venue || "";

  const isGreaterChina = (c) =>
    c === "중국" || c === "중국·홍콩" || c === "중국·마카오";

  const fmtNum = (n) => Number(n).toLocaleString("en-US");
  const fmtPct = (part, total, digits = 0) =>
    total ? ((100 * part) / total).toFixed(digits) + "%" : "0%";

  function computeStats() {
    const total = data.length;
    const totalStars = data.reduce((s, d) => s + d.stars, 0);
    const sortedStars = data.map((d) => d.stars).sort((a, b) => a - b);
    const medianStars =
      total % 2 === 1
        ? sortedStars[(total - 1) / 2]
        : Math.round((sortedStars[total / 2 - 1] + sortedStars[total / 2]) / 2);
    const minStars = sortedStars[0] || 0;
    const maxStars = sortedStars[total - 1] || 0;

    const recent23 = data.filter((d) => primaryYear(d) >= 2023);
    const recent24 = data.filter((d) => primaryYear(d) >= 2024);

    // By country (split)
    const countryMap = new Map();
    const country24Map = new Map();
    for (const d of data) {
      const c = primaryCountry(d);
      const entry = countryMap.get(c) || { count: 0, stars: 0 };
      entry.count += 1;
      entry.stars += d.stars;
      countryMap.set(c, entry);
      if (primaryYear(d) >= 2024) {
        country24Map.set(c, (country24Map.get(c) || 0) + 1);
      }
    }

    const cnAll = { count: 0, stars: 0, r24: 0 };
    for (const [c, v] of countryMap.entries()) {
      if (isGreaterChina(c)) {
        cnAll.count += v.count;
        cnAll.stars += v.stars;
        cnAll.r24 += country24Map.get(c) || 0;
      }
    }

    // By institution
    const orgMap = new Map();
    for (const d of data) {
      const o = primaryOrg(d);
      const entry = orgMap.get(o) || { name: o, count: 0, stars: 0 };
      entry.count += 1;
      entry.stars += d.stars;
      orgMap.set(o, entry);
    }
    const topOrgs = Array.from(orgMap.values()).sort(
      (a, b) => b.stars - a.stars || b.count - a.count,
    );

    const hku = orgMap.get("The University of Hong Kong (HKU)") || {
      count: 0,
      stars: 0,
    };
    const bonn = orgMap.get("University of Bonn") || { count: 0, stars: 0 };

    // Korea repos
    const koreaRepos = data
      .filter((d) => primaryCountry(d) === "대한민국")
      .sort((a, b) => b.stars - a.stars);
    const koreaRecent23 = koreaRepos.filter((d) => primaryYear(d) >= 2023).length;
    const korea2026 = koreaRepos.filter((d) => primaryYear(d) === 2026).length;
    const koreaStars = koreaRepos.reduce((s, d) => s + d.stars, 0);

    // Tags overall & by year
    const tagOrder = ["LIO", "LO", "LIVO", "융합", "L+V"];
    const tagCounts = Object.fromEntries(tagOrder.map((t) => [t, 0]));
    const yearMap = new Map();
    for (const d of data) {
      const t = d.tag;
      tagCounts[t] = (tagCounts[t] || 0) + 1;
      const y = primaryYear(d);
      if (!yearMap.has(y))
        yearMap.set(y, {
          year: y,
          total: 0,
          counts: Object.fromEntries(tagOrder.map((k) => [k, 0])),
        });
      const yObj = yearMap.get(y);
      yObj.total += 1;
      yObj.counts[t] = (yObj.counts[t] || 0) + 1;
    }
    const years = Array.from(yearMap.values()).sort((a, b) => b.year - a.year);
    const y2026 = yearMap.get(2026) || { total: 0, counts: {} };

    // Venues
    const venueMap = new Map();
    for (const d of data) {
      const v = primaryVenue(d);
      venueMap.set(v, (venueMap.get(v) || 0) + 1);
    }
    const topVenues = Array.from(venueMap.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10);

    // Licenses
    const licMap = new Map();
    for (const d of data) licMap.set(d.lic, (licMap.get(d.lic) || 0) + 1);
    const gpl2 = licMap.get("GPL-2.0") || 0;
    const gpl3 = licMap.get("GPL-3.0") || 0;
    const mit = licMap.get("MIT") || 0;
    const bsd3 = licMap.get("BSD-3-Clause") || 0;
    const bsd2 = licMap.get("BSD-2-Clause") || 0;
    const apache = licMap.get("Apache-2.0") || 0;
    const checkLic = licMap.get("확인 필요") || 0;
    const gplTotal = gpl2 + gpl3;
    const permTotal = mit + bsd3 + bsd2 + apache;

    const byLabel = new Map(data.map((d) => [d.label, d]));

    return {
      total,
      totalStars,
      medianStars,
      minStars,
      maxStars,
      recent23Count: recent23.length,
      recent24Count: recent24.length,
      countryMap,
      country24Map,
      cnAll,
      topOrgs,
      hku,
      bonn,
      koreaRepos,
      koreaRecent23,
      korea2026,
      koreaStars,
      tagOrder,
      tagCounts,
      years,
      y2026,
      topVenues,
      gpl2,
      gpl3,
      gplTotal,
      mit,
      bsd3,
      bsd2,
      apache,
      permTotal,
      checkLic,
      byLabel,
    };
  }

  function renderProjChip(label, byLabel) {
    const item = byLabel.get(label);
    const stars = item ? item.stars : null;
    const shortLabel = label
      .replace("FAST-LIO / FAST-LIO2", "FAST-LIO2")
      .replace("Gaussian-LIC / LIC2", "Gaussian-LIC/LIC2");
    const q = label === "FAST-LIO / FAST-LIO2" ? "FAST-LIO" : label === "Gaussian-LIC / LIC2" ? "Gaussian-LIC" : label;
    return (
      '<button type="button" class="proj-chip" data-jump-q="' +
      escT(q) +
      '" title="' +
      escT(tr("목록에서 보기: ", "Filter in directory: ") + label) +
      '"><span>' +
      escT(shortLabel) +
      "</span>" +
      (stars !== null ? "<em>" + fmtNum(stars) + "★</em>" : "") +
      "</button>"
    );
  }

  function renderTrends() {
    const root = document.getElementById("view-trends");
    if (!root || typeof data === "undefined" || !Array.isArray(data)) return;

    const s = computeStats();
    const cnMain = s.countryMap.get("중국") || { count: 0, stars: 0 };
    const cnHk = s.countryMap.get("중국·홍콩") || { count: 0, stars: 0 };
    const cnMain24 = s.country24Map.get("중국") || 0;
    const cnHk24 = s.country24Map.get("중국·홍콩") || 0;
    const us = s.countryMap.get("미국") || { count: 0, stars: 0 };
    const us24 = s.country24Map.get("미국") || 0;
    const de = s.countryMap.get("독일") || { count: 0, stars: 0 };
    const de24 = s.country24Map.get("독일") || 0;
    const kr = s.countryMap.get("대한민국") || { count: 0, stars: 0 };
    const kr24 = s.country24Map.get("대한민국") || 0;
    const ch = s.countryMap.get("스위스") || { count: 0, stars: 0 };
    const ch24 = s.country24Map.get("스위스") || 0;
    const jp = s.countryMap.get("일본") || { count: 0, stars: 0 };
    const jp24 = s.country24Map.get("일본") || 0;

    const mainKeys = new Set(["중국", "중국·홍콩", "중국·마카오", "미국", "독일", "대한민국", "스위스", "일본"]);
    let otherCount = 0,
      otherStars = 0,
      other24 = 0,
      otherCountryCount = 0;
    for (const [c, v] of s.countryMap.entries()) {
      if (!mainKeys.has(c)) {
        otherCountryCount += 1;
        otherCount += v.count;
        otherStars += v.stars;
        other24 += s.country24Map.get(c) || 0;
      }
    }

    const geoRows = [
      {
        label: tr("중국 (본토 + 홍콩)", "China (Mainland + HK)"),
        count: s.cnAll.count,
        stars: s.cnAll.stars,
        r24: s.cnAll.r24,
        q: "중국",
        isMerged: true,
        note: tr("홍콩 집중에서 본토로 저변 급확대", "Shifting from HK concentration to Mainland scale"),
      },
      {
        label: tr("중국 본토", countryNamesEn["중국"]),
        count: cnMain.count,
        stars: cnMain.stars,
        r24: cnMain24,
        q: "",
        isSub: true,
        note: tr("HUST·ZJU·GDUT·Tongji·SJTU 등 다변화", "HUST, ZJU, GDUT, Tongji, SJTU, HIT"),
      },
      {
        label: tr(countryLabelKo["중국·홍콩"], countryNamesEn["중국·홍콩"]),
        count: cnHk.count,
        stars: cnHk.stars,
        r24: cnHk24,
        q: "중국·홍콩",
        isSub: true,
        note: tr("HKU 13개 · HKUST 4개 중심", "Led by HKU (13) & HKUST (4)"),
      },
      {
        label: tr("미국", countryNamesEn["미국"]),
        count: us.count,
        stars: us.stars,
        r24: us24,
        q: "미국",
        note: tr("과거 명작 스타는 크나 최근 신작은 MINS 1개", "Strong legacy stars, but only MINS in 2024–2026"),
      },
      {
        label: tr("독일", countryNamesEn["독일"]),
        count: de.count,
        stars: de.stars,
        r24: de24,
        q: "독일",
        note: tr("Bonn대(PRBonn) 8개로 유럽 견인", "University of Bonn (PRBonn, 8) leads Europe"),
      },
      {
        label: tr("대한민국", countryNamesEn["대한민국"]),
        count: kr.count,
        stars: kr.stars,
        r24: kr24,
        q: "대한민국",
        note: tr("최근 3년 급부상 · 2026년 13개 중 3개", "Rising sharply: 3 of 13 repos in 2026"),
      },
      {
        label: tr("스위스", countryNamesEn["스위스"]),
        count: ch.count,
        stars: ch.stars,
        r24: ch24,
        q: "스위스",
        note: tr("ETH Zürich 중심 (COIN-LIO·BIEVR-LIO 등)", "Anchored by ETH Zürich"),
      },
      {
        label: tr("일본", countryNamesEn["일본"]),
        count: jp.count,
        stars: jp.stars,
        r24: jp24,
        q: "일본",
        note: tr("koide3 단독 2작 · 압도적 평균 스타", "Both by Kenji Koide (koide3)"),
      },
      {
        label: tr(
          "기타 " + otherCountryCount + "개국",
          "Others (" + otherCountryCount + " countries)",
        ),
        count: otherCount,
        stars: otherStars,
        r24: other24,
        q: "",
        note: tr("싱가포르·이탈리아·캐나다·프랑스·대만·스웨덴·키프로스", "Singapore, Italy, Canada, France, Taiwan, Sweden, Cyprus"),
      },
    ];

    const maxYearTotal = Math.max(...s.years.map((y) => y.total), 1);
    const maxVenueCount = s.topVenues[0]?.[1] || 1;
    const maxOrgStars = s.topOrgs[0]?.stars || 1;

    const themes = [
      {
        num: "01",
        title: tr("튜닝 프리 · 범용성 · 퇴화 대응", "Tuning-free, Generalization & Degeneracy"),
        desc: tr(
          "단순 정확도 경쟁을 넘어 센서 모델에 구애받지 않고 실내·실외 경계, 복도, 엘리베이터, 다층·고속 환경에서도 무너지지 않는 강인성이 핵심 화두로 자리 잡았습니다.",
          "Beyond benchmark accuracy, recent work focuses on sensor-agnostic pipelines that stay robust across confined–open boundaries, elevators, multi-floor sites, and high-speed motion.",
        ),
        chips: [
          "RKO-LIO",
          "GenZ-ICP",
          "GenZ-LIO",
          "KISS-SLAM",
          "BIEVR-LIO",
          "Elevator-LIO",
          "NV-LIOM",
          "FAR-LIO",
        ],
      },
      {
        num: "02",
        title: tr("탈(脫) k-d tree · 차세대 맵 표현 & 3DGS", "Beyond k-d Trees: Next-gen Maps & 3DGS"),
        desc: tr(
          "ikd-tree 이후 병합·재귀 평면 기반 복셀 맵, 서펠·타원체, 연속 거리장(CDF), 암시적 신경망, 그리고 실시간 3D Gaussian Splatting(3DGS) 결합으로 빠르게 분화 중입니다.",
          "Following ikd-tree, map representations are diverging into mergeable/recursive voxel planes, surfels, ellipsoids, continuous distance fields, implicit neural maps, and real-time 3DGS.",
        ),
        chips: [
          "Voxel-SLAM",
          "VoxelMap++",
          "R-VoxelMap",
          "Super-LIO",
          "Surfel-LIO",
          "EllipseLIO",
          "2Fast-2Lamaa",
          "PIN-SLAM",
          "Gaussian-LIC / LIC2",
          "GS-LIVO",
          "GS-LIVM",
          "Splat-LOAM",
        ],
      },
      {
        num: "03",
        title: tr("연속시간 궤적 & 매니폴드 정교화", "Continuous-time & Manifold Estimation"),
        desc: tr(
          "고속·격렬한 모션에서의 점군 왜곡을 정밀하게 보정하기 위해 스플라인, 가우시안 프로세스, SE(3) 매니폴드 결합 분포를 쓰는 연속시간 추정이 꾸준히 확장되고 있습니다.",
          "Continuous-time splines, Gaussian process motion priors, and jointly distributed SE(3) poses are gaining traction to handle aggressive motion and scan distortion cleanly.",
        ),
        chips: ["Traj-LO", "STEAM-ICP", "RESPLE", "SE(3)-LIO"],
      },
      {
        num: "04",
        title: tr("실전 플랫폼 특화 · 멀티로봇 · GPU 가속", "Platform-specific, Multi-robot & GPU"),
        desc: tr(
          "4족보행·차륜형 운동학 제약, 도시 GNSS 결합, 동적 객체 추적·제거, 드론 군집·행성 탐사 멀티로봇, GPU 가속 팩터 그래프 등 현장 배포 지향 시스템이 늘고 있습니다.",
          "Field-ready systems specialize for legged/wheeled kinematics, urban GNSS fusion, dynamic object removal, aerial swarm and planetary multi-robot SLAM, and GPU-accelerated matching.",
        ),
        chips: [
          "GLIM",
          "Leg-KILO",
          "Kinematic-ICP",
          "GLIO",
          "MINS",
          "Dynamic-LIO",
          "TRLO",
          "Swarm-LIO2",
          "SKiD-SLAM",
        ],
      },
    ];

    const hkuPct = ((100 * s.hku.stars) / s.totalStars).toFixed(1);
    const fastLivo2 = s.byLabel.get("FAST-LIVO2");
    const lioSam = s.byLabel.get("LIO-SAM");

    root.innerHTML =
      /* Masthead deck & KPI strip */
      '<div class="trends-deck">' +
      '<div class="trends-deck-copy">' +
      '<span class="trend-kicker">' +
      escT(tr("ANALYSIS & SYNTHESIS  /  SNAPSHOT 2026-12-27", "ANALYSIS & SYNTHESIS  /  SNAPSHOT 2026-12-27")) +
      "</span>" +
      "<h2>" +
      escT(
        tr(
          "HKU가 만든 LIO·LIVO 표준 위에서, 중국 본토의 확장과 독일·한국의 범용화",
          "Built on HKU’s LIO/LIVO standard, China scales volume while Germany & Korea push generalization",
        ),
      ) +
      "</h2>" +
      "<p>" +
      escT(
        tr(
          "공개 저장소 100개(1저자 첫 소속 기준)의 연도·국가·기관·센서·발표처·라이선스 분포를 실시간 집계했습니다. 국가·기관·연도·프로젝트 칩을 누르면 목록·통계 탭에서 해당 조건으로 바로 필터됩니다.",
          "Live aggregation of 100 public repositories (by first author’s primary affiliation) across geography, sensors, technical themes, venues, and licenses. Click any row, year, bar, or project chip to jump to the filtered directory.",
        ),
      ) +
      "</p>" +
      "</div>" +
      '<div class="kpi-strip">' +
      '<div class="kpi-card">' +
      '<span class="kpi-label">' +
      escT(tr("총 GitHub 스타", "Total GitHub Stars")) +
      "</span>" +
      '<strong class="kpi-value">' +
      fmtNum(s.totalStars) +
      "</strong>" +
      '<span class="kpi-sub">' +
      escT(
        tr(
          "중앙값 " + fmtNum(s.medianStars) + "★ · 범위 " + fmtNum(s.minStars) + "–" + fmtNum(s.maxStars),
          "Median " + fmtNum(s.medianStars) + "★ · Range " + fmtNum(s.minStars) + "–" + fmtNum(s.maxStars),
        ),
      ) +
      "</span></div>" +
      '<div class="kpi-card">' +
      '<span class="kpi-label">' +
      escT(tr("2023–2026 비중", "2023–2026 Share")) +
      "</span>" +
      '<strong class="kpi-value">' +
      fmtPct(s.recent23Count, s.total) +
      "</strong>" +
      '<span class="kpi-sub">' +
      escT(
        tr(
          s.recent23Count + " / " + s.total + "개 · 2024–2026 " + s.recent24Count + "개",
          s.recent23Count + " / " + s.total + " repos · 2024–2026: " + s.recent24Count,
        ),
      ) +
      "</span></div>" +
      '<div class="kpi-card">' +
      '<span class="kpi-label">' +
      escT(tr("중화권(본토+홍콩)", "China + Hong Kong")) +
      "</span>" +
      '<strong class="kpi-value">' +
      fmtPct(s.cnAll.count, s.total) +
      "</strong>" +
      '<span class="kpi-sub">' +
      escT(
        tr(
          "2024–2026 기준 " + s.cnAll.r24 + "/" + s.recent24Count + "개 (" + fmtPct(s.cnAll.r24, s.recent24Count) + ")",
          "2024–2026: " + s.cnAll.r24 + "/" + s.recent24Count + " (" + fmtPct(s.cnAll.r24, s.recent24Count) + ")",
        ),
      ) +
      "</span></div>" +
      '<div class="kpi-card accent">' +
      '<span class="kpi-label">' +
      escT(tr("HKU MaRS Lab 점유율", "HKU MaRS Lab Share")) +
      "</span>" +
      '<strong class="kpi-value">' +
      hkuPct +
      "%</strong>" +
      '<span class="kpi-sub">' +
      escT(
        tr(
          s.hku.count + "개 저장소 · " + fmtNum(s.hku.stars) + "★ (Fu Zhang)",
          s.hku.count + " repos · " + fmtNum(s.hku.stars) + "★ (Fu Zhang)",
        ),
      ) +
      "</span></div>" +
      "</div></div>" +
      /* Section 01: Geography & Labs */
      '<section class="trend-section">' +
      '<div class="trend-header">' +
      '<span class="trend-kicker">01 / ' +
      escT(tr("GEOGRAPHY & LABS", "GEOGRAPHY & LABS")) +
      "</span>" +
      "<h3>" +
      escT(tr("국가·연구실 지형 변화", "Geographic & Lab Shifts")) +
      "</h3>" +
      "<p>" +
      escT(
        tr(
          "전체 100개와 최근 3년(2024–2026, " + s.recent24Count + "개)을 나란히 보면 중심축의 이동이 뚜렷합니다.",
          "Comparing all 100 repositories with 2024–2026 (" + s.recent24Count + " repos) reveals a sharp geographic shift.",
        ),
      ) +
      "</p></div>" +
      '<div class="trend-card geo-card">' +
      '<div class="table-scroll"><table class="geo-table"><thead><tr>' +
      "<th>" + escT(tr("국가 / 지역", "Country / Region")) + "</th>" +
      '<th class="r">' + escT(tr("전체 (100개)", "All (100)")) + "</th>" +
      '<th class="r">' + escT(tr("스타 합계", "Total Stars")) + "</th>" +
      '<th class="r">' + escT(tr("평균 스타", "Avg Stars")) + "</th>" +
      '<th>' + escT(tr("2024–2026 (" + s.recent24Count + "개)", "2024–2026 (" + s.recent24Count + ")")) + "</th>" +
      "<th>" + escT(tr("핵심 특징", "Key Observation")) + "</th>" +
      "</tr></thead><tbody>" +
      geoRows
        .map((row) => {
          const avg = row.count ? Math.round(row.stars / row.count) : 0;
          const pct24 = (100 * row.r24) / s.recent24Count;
          const nameHtml = row.q
            ? '<button type="button" class="inline-jump" data-jump-q="' +
              escT(row.q) +
              '">' +
              escT(row.label) +
              "</button>"
            : "<span>" + escT(row.label) + "</span>";
          return (
            '<tr class="' +
            (row.isSub ? "geo-subrow" : row.isMerged ? "geo-merged" : "") +
            '">' +
            "<td>" +
            nameHtml +
            "</td>" +
            '<td class="r mono">' +
            row.count +
            "</td>" +
            '<td class="r mono">' +
            fmtNum(row.stars) +
            "</td>" +
            '<td class="r mono muted-cell">' +
            fmtNum(avg) +
            "</td>" +
            '<td class="geo-bar-cell"><div class="mini-bar-wrap"><span class="mono"><strong>' +
            row.r24 +
            "</strong> <small>(" +
            pct24.toFixed(1) +
            '%)</small></span><i class="mini-bar"><b style="width:' +
            Math.max(row.r24 ? 3 : 0, pct24) +
            '%"></b></i></div></td>' +
            '<td class="geo-note">' +
            escT(row.note) +
            "</td></tr>"
          );
        })
        .join("") +
      "</tbody></table></div>" +
      '<div class="callout-strip">' +
      '<div class="callout-item"><strong>' +
      escT(tr("중화권 과반 & 본토 확산", "China Majority & Mainland Diffusion")) +
      "</strong><span>" +
      escT(
        tr(
          "전체 50개에서 최근 3년 " + s.cnAll.r24 + "/" + s.recent24Count + "개(" + fmtPct(s.cnAll.r24, s.recent24Count, 1) + ")로 확대. 특히 홍콩 중심에서 본토(" + cnMain24 + "개)로 연구 저변이 빠르게 넓어졌습니다.",
          "Grew from 50% overall to " + fmtPct(s.cnAll.r24, s.recent24Count, 1) + " in 2024–2026, shifting beyond Hong Kong as Mainland China contributes " + cnMain24 + " of the recent entries.",
        ),
      ) +
      "</span></div>" +
      '<div class="callout-item"><strong>' +
      escT(tr("미국 신작 급감", "US Open-source Contraction")) +
      "</strong><span>" +
      escT(
        tr(
          "LOAM·LIO-SAM·DLO 등 누적 스타(" + fmtNum(us.stars) + "★)는 여전히 2위권이지만, 2024–2026년 신규 저장소는 MINS 단 " + us24 + "개에 그칩니다.",
          "Legacy US classics still total " + fmtNum(us.stars) + "★, yet only " + us24 + " new repository (MINS) enters the 2024–2026 slice.",
        ),
      ) +
      "</span></div>" +
      '<div class="callout-item"><strong>' +
      escT(tr("독일·한국 약진 & 일본 밀도", "Germany, Korea & Japan")) +
      "</strong><span>" +
      escT(
        tr(
          "최근 3년 독일(" + de24 + "개)·한국(" + kr24 + "개)이 나란히 공동 2위권. 일본은 koide3 2개 저장소만으로 평균 " + fmtNum(Math.round(jp.stars / jp.count)) + "★의 실무 파급력을 보입니다.",
          "Germany (" + de24 + ") and South Korea (" + kr24 + ") tie behind China in 2024–2026. Japan averages " + fmtNum(Math.round(jp.stars / jp.count)) + "★ from two koide3 releases.",
        ),
      ) +
      "</span></div></div></div>" +
      '<div class="trend-two-col">' +
      /* Top Institutions */
      '<div class="trend-card">' +
      '<div class="card-head"><h4>' +
      escT(tr("기관별 스타 합계 상위 10곳", "Top 10 Institutions by Stars")) +
      '</h4><span class="card-meta">' +
      escT(tr("1저자 첫 소속 기준", "1st author primary org")) +
      "</span></div>" +
      '<div class="inst-bars">' +
      s.topOrgs
        .slice(0, 10)
        .map(
          (o, idx) =>
            '<button type="button" class="inst-row" data-jump-q="' +
            escT(o.name) +
            '" title="' +
            escT(o.name) +
            '">' +
            '<span class="inst-rank">' +
            (idx + 1) +
            "</span>" +
            '<span class="inst-name">' +
            escT(orgDisplay(o.name)) +
            "<small>" +
            o.count +
            tr("개 · 평균 ", o.count === 1 ? " repo · avg " : " repos · avg ") +
            fmtNum(Math.round(o.stars / o.count)) +
            "★</small></span>" +
            '<i class="mini-bar"><b style="width:' +
            (100 * o.stars) / maxOrgStars +
            '%"></b></i>' +
            '<strong class="mono">' +
            fmtNum(o.stars) +
            "</strong></button>",
        )
        .join("") +
      "</div></div>" +
      /* Korea Spotlight */
      '<div class="trend-card kr-card">' +
      '<div class="card-head"><h4>' +
      escT(tr("대한민국 연구팀 하이라이트", "South Korea Spotlight")) +
      '</h4><span class="card-meta">' +
      escT(
        tr(
          s.koreaRepos.length + "개 · 평균 " + fmtNum(Math.round(s.koreaStars / s.koreaRepos.length)) + "★ · 2023+ " + s.koreaRecent23 + "개",
          s.koreaRepos.length + " repos · avg " + fmtNum(Math.round(s.koreaStars / s.koreaRepos.length)) + "★ · 2023+: " + s.koreaRecent23,
        ),
      ) +
      "</span></div>" +
      '<p class="card-intro">' +
      escT(
        tr(
          "2023년 이후 " + s.koreaRecent23 + "개, 2026년 13개 선정작 중 " + s.korea2026 + "개를 차지하며 존재감이 커졌지만, 평균 스타는 아직 소형 구간입니다.",
          "Momentum is climbing (" + s.koreaRecent23 + " of " + s.koreaRepos.length + " since 2023, and " + s.korea2026 + " of 13 entries in 2026), though average stars remain modest.",
        ),
      ) +
      "</p>" +
      '<ul class="kr-list">' +
      s.koreaRepos
        .map((d) => {
          const r = d.refs[0];
          const org = primaryOrg(d);
          return (
            '<li class="kr-item"><button type="button" class="kr-btn" data-jump-q="' +
            escT(d.label) +
            '">' +
            '<span class="kr-main"><strong>' +
            escT(d.label) +
            '</strong><span class="pill ' +
            d.tag +
            '">' +
            escT(tagDisplay(d.tag)) +
            '</span><small>' +
            escT(r.year + " " + r.venue + " · " + orgDisplay(org)) +
            "</small></span>" +
            '<span class="kr-stat mono"><em>#' +
            d.rank +
            "</em><strong>" +
            fmtNum(d.stars) +
            "★</strong></span></button></li>"
          );
        })
        .join("") +
      "</ul></div></div></section>" +
      /* Section 02: Sensor Paradigm Shift */
      '<section class="trend-section">' +
      '<div class="trend-header">' +
      '<span class="trend-kicker">02 / ' +
      escT(tr("SENSOR PARADIGM SHIFT", "SENSOR PARADIGM SHIFT")) +
      "</span>" +
      "<h3>" +
      escT(tr("센서 패러다임 전환: LO → LIO 기본값화 → LIVO 부상", "Sensor Paradigm: LO → LIO Default → LIVO Surge")) +
      "</h3>" +
      "<p>" +
      escT(
        tr(
          "2014–2019년 순수 LO 중심에서 2023년 이후 LIO가 표준으로 굳었고, 2025–2026년에는 LIVO와 3DGS 결합이 새로운 축을 형성했습니다.",
          "Pure LO dominated 2014–2019; LIO became the default after 2023; 2025–2026 brought LIVO and real-time 3DGS mapping to the forefront.",
        ),
      ) +
      "</p></div>" +
      '<div class="trend-card">' +
      '<div class="sensor-summary">' +
      s.tagOrder
        .map(
          (t) =>
            '<button type="button" class="sensor-chip ' +
            tagClass(t) +
            '" data-jump-tag="' +
            escT(t) +
            '"><span class="dot"></span><strong>' +
            escT(tagDisplay(t)) +
            '</strong><span class="mono">' +
            s.tagCounts[t] +
            " (" +
            fmtPct(s.tagCounts[t], s.total) +
            ")</span></button>",
        )
        .join("") +
      "</div>" +
      '<div class="year-stack-chart">' +
      s.years
        .map(
          (y) =>
            '<div class="stack-row">' +
            '<button type="button" class="stack-year mono" data-jump-year="' +
            y.year +
            '" title="' +
            escT(tr(y.year + "년 항목 보기", "Filter year " + y.year)) +
            '">' +
            y.year +
            "</button>" +
            '<div class="stack-track">' +
            s.tagOrder
              .filter((t) => y.counts[t] > 0)
              .map(
                (t) =>
                  '<button type="button" class="stack-seg ' +
                  tagClass(t) +
                  '" style="width:' +
                  (100 * y.counts[t]) / maxYearTotal +
                  '%" data-jump-year="' +
                  y.year +
                  '" data-jump-tag="' +
                  escT(t) +
                  '" title="' +
                  escT(y.year + " · " + tagDisplay(t) + ": " + y.counts[t]) +
                  '">' +
                  (y.counts[t] >= 2 ? y.counts[t] : "") +
                  "</button>",
              )
              .join("") +
            "</div>" +
            '<span class="stack-total mono">' +
            y.total +
            "</span></div>",
        )
        .join("") +
      "</div>" +
      '<div class="callout-strip">' +
      '<div class="callout-item"><strong>' +
      escT(tr("2014–2019: 순수 LO 개척기", "2014–2019: Pure LO Era")) +
      "</strong><span>" +
      escT(
        tr(
          "LOAM·LeGO-LOAM·hdl_graph_slam 등 LiDAR 단독 구조가 초기 오픈소스 생태계를 열었습니다.",
          "LiDAR-centric frameworks such as LOAM, LeGO-LOAM, and hdl_graph_slam established the early open-source base.",
        ),
      ) +
      "</span></div>" +
      '<div class="callout-item"><strong>' +
      escT(tr("2026년: 순수 LO 0개", "2026: Zero Pure LO Entries")) +
      "</strong><span>" +
      escT(
        tr(
          "2026년 선정작 " + s.y2026.total + "개는 LIO " + (s.y2026.counts.LIO || 0) + "개 + LIVO " + (s.y2026.counts.LIVO || 0) + "개로 IMU 결합이 사실상 기본값이 되었습니다.",
          "All " + s.y2026.total + " selections from 2026 are LIO (" + (s.y2026.counts.LIO || 0) + ") or LIVO (" + (s.y2026.counts.LIVO || 0) + ") — IMU fusion is now the baseline.",
        ),
      ) +
      "</span></div>" +
      '<div class="callout-item"><strong>' +
      escT(tr("2025년: LIVO & 3DGS 폭발", "2025: LIVO & 3DGS Wave")) +
      "</strong><span>" +
      escT(
        tr(
          "FAST-LIVO2(" + (fastLivo2 ? fmtNum(fastLivo2.stars) : "–") + "★)가 LIO-SAM(" + (lioSam ? fmtNum(lioSam.stars) : "–") + "★)을 추월해 전체 2위에 올랐고, Gaussian-LIC/LIC2·GS-LIVO·GS-LIVM·Splat-LOAM이 동시에 등장했습니다.",
          "FAST-LIVO2 (" + (fastLivo2 ? fmtNum(fastLivo2.stars) : "–") + "★) passed LIO-SAM (" + (lioSam ? fmtNum(lioSam.stars) : "–") + "★) for #2 overall, joined by real-time 3DGS SLAM systems.",
        ),
      ) +
      "</span></div></div></div></section>" +
      /* Section 03: Technical Themes 2024-2026 */
      '<section class="trend-section">' +
      '<div class="trend-header">' +
      '<span class="trend-kicker">03 / ' +
      escT(tr("TECHNICAL THEMES 2024–2026", "TECHNICAL THEMES 2024–2026")) +
      "</span>" +
      "<h3>" +
      escT(tr("최근(2024–2026) 핵심 기술 키워드 4가지", "Four Technical Themes in 2024–2026")) +
      "</h3>" +
      "<p>" +
      escT(
        tr(
          "각 프로젝트 칩을 누르면 목록·통계 탭에서 해당 구현의 논문·저자·라이선스를 바로 확인할 수 있습니다.",
          "Click any project chip to inspect its paper, authors, and license in the directory view.",
        ),
      ) +
      "</p></div>" +
      '<div class="theme-grid">' +
      themes
        .map(
          (th) =>
            '<article class="theme-card">' +
            '<div class="theme-top"><span class="theme-num mono">' +
            th.num +
            "</span><h4>" +
            escT(th.title) +
            "</h4></div>" +
            "<p>" +
            escT(th.desc) +
            "</p>" +
            '<div class="proj-chips">' +
            th.chips.map((label) => renderProjChip(label, s.byLabel)).join("") +
            "</div></article>",
        )
        .join("") +
      "</div></section>" +
      /* Section 04: Venues & Licensing */
      '<section class="trend-section">' +
      '<div class="trend-header">' +
      '<span class="trend-kicker">04 / ' +
      escT(tr("VENUES & LICENSING", "VENUES & LICENSING")) +
      "</span>" +
      "<h3>" +
      escT(tr("발표처 · 라이선스 실무 포인트", "Venues & Commercial Licensing")) +
      "</h3></div>" +
      '<div class="trend-two-col">' +
      /* Venues */
      '<div class="trend-card">' +
      '<div class="card-head"><h4>' +
      escT(tr("주요 발표처 상위 10곳", "Top 10 Publication Venues")) +
      '</h4><span class="card-meta">' +
      escT(tr("대표 논문 100편 기준", "100 primary papers")) +
      "</span></div>" +
      '<div class="venue-bars">' +
      s.topVenues
        .map(
          ([venue, count]) =>
            '<button type="button" class="venue-row" data-jump-q="' +
            escT(venue) +
            '">' +
            '<span class="venue-name mono">' +
            escT(venue) +
            "</span>" +
            '<i class="mini-bar"><b style="width:' +
            (100 * count) / maxVenueCount +
            '%"></b></i>' +
            '<strong class="mono">' +
            count +
            "</strong></button>",
        )
        .join("") +
      "</div>" +
      '<p class="card-foot-note">' +
      escT(
        tr(
          "RA-L·ICRA·IROS·T-RO가 전체의 73%를 차지합니다. 2025년엔 3DGS 확산으로 비전 학회 ICCV(3편)가 유입되었고, 2026년엔 신설 저널 T-FR(2편, 모두 한국 팀)이 포함되었습니다.",
          "RA-L, ICRA, IROS, and T-RO account for 73% of entries. The 3DGS wave pulled in ICCV (3 papers in 2025), and 2026 includes 2 papers in the new IEEE T-FR (both from South Korea).",
        ),
      ) +
      "</p></div>" +
      /* Licenses */
      '<div class="trend-card">' +
      '<div class="card-head"><h4>' +
      escT(tr("라이선스 분포 & 상용화 참고", "License Split & Reuse Notes")) +
      '</h4><span class="card-meta">' +
      escT(tr("GitHub 자동 식별 기준", "GitHub-detected labels")) +
      "</span></div>" +
      '<div class="license-meter" role="img" aria-label="' +
      escT(
        tr(
          "GPL " + s.gplTotal + "개, 허용적 " + s.permTotal + "개, 확인 필요 " + s.checkLic + "개",
          "GPL " + s.gplTotal + ", Permissive " + s.permTotal + ", Check license " + s.checkLic,
        ),
      ) +
      '">' +
      '<span class="lic-seg gpl" style="width:' + (100 * s.gplTotal) / s.total + '%"></span>' +
      '<span class="lic-seg perm" style="width:' + (100 * s.permTotal) / s.total + '%"></span>' +
      '<span class="lic-seg check" style="width:' + (100 * s.checkLic) / s.total + '%"></span>' +
      "</div>" +
      '<div class="license-legend">' +
      '<button type="button" class="lic-card" data-jump-license="식별됨">' +
      '<span class="lic-dot gpl"></span><div><strong>' +
      escT(tr("GPL 계열 · " + s.gplTotal + "개", "GPL Copyleft · " + s.gplTotal)) +
      "</strong><small>GPL-2.0 (" + s.gpl2 + ") · GPL-3.0 (" + s.gpl3 + ")</small></div></button>" +
      '<button type="button" class="lic-card" data-jump-license="식별됨">' +
      '<span class="lic-dot perm"></span><div><strong>' +
      escT(tr("허용적 · " + s.permTotal + "개", "Permissive · " + s.permTotal)) +
      "</strong><small>MIT (" + s.mit + ") · BSD-3 (" + s.bsd3 + ") · Apache-2.0 (" + s.apache + ") · BSD-2 (" + s.bsd2 + ")</small></div></button>" +
      '<button type="button" class="lic-card" data-jump-license="확인 필요">' +
      '<span class="lic-dot check"></span><div><strong>' +
      escT(tr("확인 필요 · " + s.checkLic + "개", "Check License · " + s.checkLic)) +
      "</strong><small>" +
      escT(tr("미명시 또는 수동 확인 대상", "Missing or requires manual review")) +
      "</small></div></button></div>" +
      '<div class="lic-note"><strong>' +
      escT(tr("상용화 관점 대안 축", "Permissive Alternatives")) +
      "</strong><p>" +
      escT(
        tr(
          "HKU 핵심작(FAST-LIO2, FAST-LIVO2 등)은 대부분 GPL-2.0입니다. 상업적 재배포 제약이 적은 대안으로는 MIT(KISS-ICP, RKO-LIO, GLIM, DLIO) 및 BSD 계열(LIO-SAM, hdl_graph_slam)이 대표적입니다.",
          "Most HKU flagships (FAST-LIO2, FAST-LIVO2) are GPL-2.0. Verified permissive alternatives include MIT (KISS-ICP, RKO-LIO, GLIM, DLIO) and BSD (LIO-SAM, hdl_graph_slam).",
        ),
      ) +
      '</p><div class="proj-chips compact">' +
      ["KISS-ICP", "RKO-LIO", "GLIM", "DLIO", "LIO-SAM", "hdl_graph_slam"]
        .map((label) => renderProjChip(label, s.byLabel))
        .join("") +
      "</div></div></div></div></section>";
  }

  document.addEventListener("click", (e) => {
    const root = document.getElementById("view-trends");
    if (!root || !root.contains(e.target)) return;
    const btn = e.target.closest(
      "[data-jump-q],[data-jump-tag],[data-jump-year],[data-jump-license]",
    );
    if (!btn || typeof window.jumpToDirectory !== "function") return;
    window.jumpToDirectory({
      tag: btn.dataset.jumpTag || "전체",
      year: btn.dataset.jumpYear || "",
      q: btn.dataset.jumpQ || "",
      license: btn.dataset.jumpLicense || "",
    });
  });

  window.renderTrends = renderTrends;
})();

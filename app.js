const $ = (id) => document.getElementById(id);
let scanMarkup =
  '<g fill="none" stroke="#DCD6CA" stroke-width="0.75">' +
  '<ellipse cx="295" cy="108" rx="68" ry="26"/>' +
  '<ellipse cx="295" cy="108" rx="136" ry="52"/>' +
  '<ellipse cx="295" cy="108" rx="204" ry="78" stroke-dasharray="2.5 4"/>' +
  '<line x1="72" y1="108" x2="518" y2="108" stroke="#E4DFD4"/>' +
  '<line x1="295" y1="18" x2="295" y2="192" stroke="#E4DFD4"/>' +
  "</g>";
for (let j = 0; j < 14; j++)
  for (let k = 0; k < 92; k++) {
    let u = k * 0.0683 + j * 0.015,
      v = 1 - j * 0.052,
      r = (196 + 34 * Math.sin(u * 3 + 0.25) + 9 * Math.cos(u * 9 - j * 0.1)) * v,
      x = 295 + r * Math.cos(u),
      y = 92 + (j - 4) * 3.8 + r * 0.34 * Math.sin(u),
      isAccent = j === 2,
      color = isAccent
        ? "#C93B1F"
        : j < 5
          ? "#1C1B18"
          : j < 9
            ? "#757067"
            : "#B8B2A6",
      opacity = isAccent
        ? 0.78
        : Math.max(0.24, 0.86 - j * 0.045);
    scanMarkup +=
      '<circle cx="' +
      x.toFixed(1) +
      '" cy="' +
      y.toFixed(1) +
      '" r="' +
      (isAccent ? "1.35" : j < 5 ? "1.15" : "1.05") +
      '" fill="' +
      color +
      '" opacity="' +
      opacity.toFixed(2) +
      '"/>';
  }
scanMarkup +=
  '<circle cx="295" cy="108" r="3" fill="#C93B1F"/>' +
  '<circle cx="295" cy="108" r="7" fill="none" stroke="#C93B1F" stroke-width="0.9" opacity="0.55"/>';
$("scan").innerHTML = scanMarkup;
function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
const link = (u, s, c = "") =>
  '<a target="_blank" rel="noopener noreferrer" href="' +
  esc(u) +
  '" class="' +
  c +
  '">' +
  esc(s) +
  "</a>";
function who(list) {
  return uniq(list.map((a) => a.aff))
    .map((af) => {
      let group = list.filter((a) => a.aff === af);
      return (
        '<div class="who">' +
        esc(group.map((a) => a.name).join(" · ")) +
        "<small>" +
        esc(af) +
        "<br>" +
        group[0].countries.join(" / ") +
        "</small></div>"
      );
    })
    .join("");
}
function corr(p) {
  return p.status === "기호만 확인"
    ? '<span class="quiet">미확인</span><small>' +
        esc(p.cor[0].name) +
        "의 별표 의미 미확정</small>"
    : p.cor.length
      ? who(p.cor) +
        (p.status === "기관 표기"
          ? '<span class="pill warn">기관 표기</span>'
          : "")
      : '<span class="quiet">미확인</span>';
}
const uniq = (a) => Array.from(new Set(a)),
  val = (id) => $(id).value,
  sel = (id) => {
    const o = $(id).selectedOptions[0];
    return o.dataset.kolabel || o.textContent;
  };
const confirmed = (p) => ["명시", "기관 표기"].includes(p.status),
  paperMode = () => val("unit") === "paper",
  unit = () => (paperMode() ? "편" : "개"),
  tags = ["전체", "LO", "LIO", "LIVO", "L+V", "융합"];
let tag = "전체",
  view = [],
  base = [],
  focus = null,
  expanded = new Set(),
  buckets = [];
const statKeys = ["대학·기관", "국가", "저자"],
  norm = (s) =>
    s
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[-_ .·–]/g, "");
for (let t of uniq(data.flatMap((d) => d.refs.map((p) => p.year))).sort(
  (a, b) => b - a,
))
  $("year").add(new Option(t, t));
function detail(e) {
  const parts = paperMode() ? [e.p] : e.d.refs;
  return (
    parts
      .map(
        (p) =>
          '<div class="paper"><div><h4>' +
          p.year +
          " · " +
          esc(p.venue) +
          " · " +
          esc(p.label) +
          "</h4>" +
          link(p.url, p.title) +
          "<p>" +
          esc(p.authors) +
          '</p><div class="links">' +
          (p.src && p.src !== p.url ? link(p.src, "저자 공개본 ↗") : "") +
          (p.cor.length ? link(p.evidence, "교신 표기 확인 ↗") : "") +
          '</div><div class="notice">' +
          esc(p.note) +
          "</div></div><div><h4>1저자" +
          (p.first.length > 1 ? " · 공동 기여" : "") +
          "</h4>" +
          who(p.first) +
          "</div><div><h4>교신저자 · " +
          p.status +
          "</h4>" +
          corr(p) +
          "</div><div><h4>마지막 저자</h4>" +
          who(p.last) +
          "</div></div>",
      )
      .join("") +
    e.ds
      .map(
        (d) =>
          '<div class="notice">' +
          esc(d.note) +
          '</div><div class="links">' +
          link(d.url, d.repo + " ↗") +
          link(d.url + "/tree/" + d.sha, "조회 당시 소스 ↗") +
          "<span>라이선스 " +
          esc(d.lic) +
          "</span></div>",
      )
      .join("")
  );
}
function axes(p) {
  let role = val("role");
  if (role === "mix") role = confirmed(p) ? "cor" : "last";
  let people = role === "cor" && !confirmed(p) ? [] : p[role],
    multi = val("multi") === "all";
  if (!multi) people = people.slice(0, 1);
  let orgs = people.flatMap((x) => (multi ? x.orgs : x.orgs.slice(0, 1)));
  return [
    uniq(orgs.map((o) => o.name)),
    uniq(
      orgs.map((o) =>
        val("region") === "merge"
          ? o.country.split("·")[0]
          : o.country === "중국"
            ? "중국 본토"
            : o.country,
      ),
    ),
    uniq(people.map((x) => x.name)),
  ];
}
const short = {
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
  "Technical University of Munich (TUM)": "뮌헨공대 (TUM)",
  "University of Electronic Science and Technology of China (UESTC)": "UESTC",
  "Zhejiang University": "저장대학교 (ZJU)",
};
function searchable(s) {
  return norm(s + " " + english(s));
}
function collect(t) {
  let map = new Map(),
    paper = paperMode(),
    terms = val("q").trim().split(/\s+/).map(norm);
  for (const d of data) {
    if (t !== "전체" && t !== d.tag) continue;
    if (
      val("license") &&
      (val("license") === "식별됨") !== (d.lic !== "확인 필요")
    )
      continue;
    for (const p of paper ? d.refs : [d.refs[0]]) {
      if (val("year") && p.year != val("year")) continue;
      if (
        val("cor") &&
        (val("cor") === "unknown" ? confirmed(p) : p.status !== val("cor"))
      )
        continue;
      let ax = axes(p);
      if (!ax[2].length) continue;
      if (
        terms[0] &&
        !terms.every((w) =>
          searchable(
            [
              d.label,
              d.repo,
              d.kind,
              d.note,
              d.tag,
              p.label,
              p.title,
              p.authors,
              p.venue,
              p.year,
              p.note,
              ...[...p.first, ...p.last, ...p.cor].flatMap((x) => [
                x.aff,
                x.name,
                x.countries.join(" "),
                ...x.orgs.map((o) => short[o.name] || ""),
              ]),
            ].join(" "),
          ).includes(w),
        )
      )
        continue;
      let key = paper ? p.id : d.id;
      if (!map.has(key)) map.set(key, { d, p, ds: [], ax });
      map.get(key).ds.push(d);
    }
  }
  return Array.from(map.values());
}
function draw() {
  $("charts").innerHTML = buckets
    .map((arr, j) => {
      const full = expanded.has(j),
        label =
          j === 1 && val("region") === "split" ? "국가·지역" : statKeys[j];
      return (
        '<div class="chart ' +
        (full ? "expanded" : "") +
        '"><div class="head"><h3>' +
        label +
        '별 <span class="tag-note">' +
        arr.length +
        (j === 2 ? "명" : "곳") +
        "</span></h3>" +
        (arr.length > 6
          ? '<button class="moreBtn" data-fold="' +
            j +
            '">' +
            (full ? "상위 6개" : "전체 보기 ＋") +
            "</button>"
          : "") +
        '</div><div class="bars">' +
        (arr.length
          ? arr
              .slice(0, full ? arr.length : 6)
              .map(
                ([name, n], k) =>
                  '<button class="barrow ' +
                  (focus && focus.j === j && focus.name === name
                    ? "chosen"
                    : "") +
                  '" data-j="' +
                  j +
                  '" data-k="' +
                  k +
                  '" title="' +
                  esc(name) +
                  " · " +
                  n +
                  unit() +
                  '"><em>' +
                  (1 + arr.findIndex((a) => a[1] === n)) +
                  '</em><span class="lab">' +
                  esc(full ? name : short[name] || name) +
                  '</span><i><b style="width:' +
                  (100 * n) / arr[0][1] +
                  '%"></b></i><strong>' +
                  n +
                  "</strong></button>",
              )
              .join("")
          : '<div class="nohit">집계 대상 없음</div>') +
        "</div></div>"
      );
    })
    .join("");
  localize($("charts"));
}
function render() {
  focus = null;
  expanded.clear();
  base = collect(tag);
  $("tags").innerHTML =
    tags
      .map(
        (t) =>
          '<button class="' +
          (t === tag ? "active" : "") +
          '" data-tag="' +
          t +
          '">' +
          t +
          "<span>" +
          collect(t).length +
          "</span></button>",
      )
      .join("") + '<a class="skip" href="#list">목록으로 이동 ↓</a>';
  let n = base.filter((x) => confirmed(x.p)).length;
  $("scope").innerHTML =
    "<strong>" +
    sel("role") +
    " 기준 · " +
    base.length +
    unit() +
    "</strong><span>" +
    (val("role") === "mix"
      ? "교신저자 사용 " +
        n +
        unit() +
        " · 마지막 저자 사용 " +
        (base.length - n) +
        unit()
      : "교신 확인 " +
        n +
        unit() +
        " · 미확인 및 기호만 확인 " +
        (base.length - n) +
        unit()) +
    "</span><span>" +
    (val("multi") === "one"
      ? "항목당 한 번 집계"
      : "중복 소속 포함 · 같은 항목에서 동일 기관과 국가는 한 번만 집계") +
    "</span>";
  buckets = statKeys.map((_, j) => {
    let freq = new Map();
    for (const e of base)
      for (const label of e.ax[j]) freq.set(label, (freq.get(label) || 0) + 1);
    return Array.from(freq).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "ko"),
    );
  });
  $("savesum").disabled = !base.length;
  localize($("tags"));
  localize($("scope"));
  draw();
  listing();
}
function listing() {
  view = base.filter((x) => !focus || x.ax[focus.j].includes(focus.name));
  let sort = val("sort");
  if (sort === "name") view.sort((a, b) => a.d.label.localeCompare(b.d.label));
  if (["old", "recent"].includes(sort))
    view.sort((a, b) => (sort === "recent" ? -1 : 1) * (a.p.year - b.p.year));
  $("listhead").textContent = paperMode() ? "논문 목록" : "저장소 목록";
  $("count").textContent = view.length + unit();
  $("focus").innerHTML = focus
    ? '<button class="clear">' + esc(focus.name) + " ×</button>"
    : "";

  $("rows").innerHTML =
    view
      .map(({ p, d, ds }, index) => {
        let role =
          val("role") === "mix" ? (confirmed(p) ? "cor" : "last") : val("role");
        let cell = (r, str) =>
          "<td" + (r === role ? ' class="selectby"' : "") + ">" + str + "</td>";
        return (
          '<tr class="main"><td class="rank">' +
          d.rank +
          '</td><td class="num">' +
          d.stars.toLocaleString("en-US") +
          '<i><b style="width:' +
          (100 * d.stars) / data[0].stars +
          '%"></b></i></td><td>' +
          link(d.url, d.label + " ↗", "name") +
          "<small>" +
          esc(d.repo) +
          '</small><span class="pill ' +
          d.tag +
          '">' +
          d.tag +
          "</span>" +
          (d.kind !== "논문 구현"
            ? '<span class="pill warn">' + d.kind + "</span>"
            : "") +
          "<small>" +
          esc(d.lic === "확인 필요" ? "라이선스 확인 필요" : d.lic) +
          "</small>" +
          (ds.length > 1
            ? "<small>연결 저장소 " + ds.length + "개</small>"
            : "") +
          "</td><td><b>" +
          p.year +
          " · " +
          esc(p.venue) +
          "</b>" +
          link(p.url, p.title, "title") +
          '<button class="show" aria-expanded="false" data-detail="' +
          index +
          '">전체 저자·근거' +
          (!paperMode() && d.refs.length > 1 ? " · 논문 2편" : "") +
          "</button></td>" +
          cell("first", who(p.first)) +
          cell("cor", corr(p)) +
          cell("last", who(p.last)) +
          "</tr>"
        );
      })
      .join("") ||
    '<tr><td colspan="7">조건에 맞는 항목이 없습니다. 필터를 초기화해 보세요.</td></tr>';
  localize($("list"));
  localize($("rows"));
  document.querySelector(".box").scrollTop = 0;
  $("save").disabled = !view.length;
}
$("tags").onclick = (e) => {
  let b = e.target.closest("button");
  if (b) {
    tag = b.dataset.tag;
    render();
  }
};
$("rows").onclick = (e) => {
  let btn = e.target.closest("[data-detail]");
  if (!btn) return;
  let r = btn.closest("tr"),
    item = view[+btn.dataset.detail],
    open = btn.getAttribute("aria-expanded") === "true";
  if (open) r.nextElementSibling.remove();
  else
    r.insertAdjacentHTML(
      "afterend",
      '<tr class="more"><td colspan="7">' + detail(item) + "</td></tr>",
    );
  btn.setAttribute("aria-expanded", String(!open));
  btn.setAttribute("data-open", String(!open));
  if (!open) localize(r.nextElementSibling);
};
$("charts").onclick = (e) => {
  let btn = e.target.closest("button");
  if (!btn) return;
  if (btn.dataset.fold !== undefined) {
    let k = +btn.dataset.fold;
    expanded.has(k) ? expanded.delete(k) : expanded.add(k);
    draw();
    return;
  }
  let j = +btn.dataset.j,
    name = buckets[j][+btn.dataset.k][0];
  focus = focus && focus.j === j && focus.name === name ? null : { j, name };
  draw();
  listing();
  if (focus) $("list").scrollIntoView({ block: "start" });
};
$("focus").onclick = () => {
  focus = null;
  draw();
  listing();
};
document
  .querySelectorAll("#view-directory select")
  .forEach((e) => (e.onchange = e.id === "sort" ? listing : render));
$("q").oninput = render;
$("reset").onclick = () => {
  tag = "전체";
  $("q").value = "";
  document
    .querySelectorAll("#view-directory select")
    .forEach((e) => (e.selectedIndex = 0));
  render();
};
function download(rows, fn) {
  if (lang === "en") {
    fn = english(fn);
    rows = rows.map((row) =>
      row.map((x) =>
        typeof x === "string" && x.startsWith("'") ? x : english(x),
      ),
    );
  }
  let s = rows
    .map((row) =>
      row.map((t) => '"' + String(t).replaceAll('"', '""') + '"').join(","),
    )
    .join("\r\n");
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", s], { type: "text/csv;charset=utf-8;" }),
  );
  a.download = fn + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("savesum").onclick = () =>
  download(
    [
      [
        "집계 단위",
        "저자 기준",
        "공동 기여",
        "지역",
        "센서",
        "검색",
        "연도",
        "교신 상태",
        "라이선스",
        "분류",
        "이름",
        "건수",
        "총 대상",
      ],
      ...buckets.flatMap((arr, j) =>
        arr.map(([name, n]) => [
          sel("unit"),
          sel("role"),
          sel("multi"),
          sel("region"),
          tag,
          "'" + val("q"),
          sel("year"),
          sel("cor"),
          sel("license"),
          statKeys[j],
          name,
          n,
          base.length,
        ]),
      ),
    ],
    "LiDAR-통계-" + base.length,
  );
const personcols = (ps) =>
  ["name", "aff", "countries"].map((k) =>
    ps.map((x) => (k === "countries" ? x[k].join(" · ") : x[k])).join(" / "),
  );
const refcols = (p) => [
  p.title,
  p.year,
  p.venue,
  ...personcols(p.first),
  p.status,
  ...personcols(confirmed(p) ? p.cor : []),
  ...personcols(p.last),
  p.authors,
  p.url,
  p.src,
  p.cor.length ? p.evidence : "",
  p.note,
];
$("save").onclick = () => {
  let h =
    "논문|연도|학회·저널|1저자|1저자 소속|1저자 국가·지역|교신 상태|교신저자|교신 소속|교신 국가·지역|마지막 저자|마지막 저자 소속|마지막 저자 국가·지역|전체 저자|논문 링크|저자 공개본|교신 관련 자료|논문 비고".split(
      "|",
    );
  let head = [
    "저장소 순위",
    "스타",
    "프로젝트",
    "센서",
    "구현 구분",
    "GitHub",
    "라이선스",
    "연결 저장소",
    "비고",
    "조회 시각 KST",
    ...h,
    ...(paperMode() ? [] : h.map((s) => "추가 " + s)),
  ];
  download(
    [
      head,
      ...view.map(({ d, p, ds }) => [
        d.rank,
        d.stars,
        d.label,
        d.tag,
        d.kind,
        d.url,
        d.lic,
        ds.map((t) => t.repo).join(" / "),
        d.note,
        "2026-12-27 17:32:10",
        ...refcols(p),
        ...(paperMode()
          ? []
          : d.refs[1]
            ? refcols(d.refs[1])
            : Array(h.length).fill("")),
      ]),
    ],
    "LiDAR-" + val("unit") + "-" + view.length,
  );
};
let activeView =
  new URL(location.href).searchParams.get("tab") === "trends"
    ? "trends"
    : "directory";

function setView(viewName, { syncUrl = true } = {}) {
  activeView = viewName === "trends" ? "trends" : "directory";
  const isTrends = activeView === "trends";
  const dirEl = $("view-directory");
  const trendsEl = $("view-trends");
  if (dirEl) dirEl.hidden = isTrends;
  if (trendsEl) trendsEl.hidden = !isTrends;
  for (const btn of document.querySelectorAll("#views button[data-view]")) {
    const selected = btn.dataset.view === activeView;
    btn.setAttribute("aria-selected", String(selected));
    btn.tabIndex = selected ? 0 : -1;
  }
  if (syncUrl) {
    try {
      const u = new URL(location.href);
      if (isTrends) u.searchParams.set("tab", "trends");
      else u.searchParams.delete("tab");
      history.replaceState(null, "", u);
    } catch {}
  }
  if (isTrends && typeof renderTrends === "function") renderTrends();
}

window.jumpToDirectory = ({
  tag: nextTag = "전체",
  year = "",
  q = "",
  license = "",
} = {}) => {
  tag = nextTag || "전체";
  $("q").value = q || "";
  document
    .querySelectorAll("#view-directory select")
    .forEach((e) => (e.selectedIndex = 0));
  if (year) $("year").value = String(year);
  if (license) $("license").value = license;
  setView("directory");
  render();
  const listEl = $("list");
  if (listEl) listEl.scrollIntoView({ behavior: "smooth", block: "start" });
};

const viewsNav = $("views");
if (viewsNav) {
  viewsNav.onclick = (e) => {
    const btn = e.target.closest("button[data-view]");
    if (!btn) return;
    setView(btn.dataset.view);
  };
  viewsNav.onkeydown = (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const tabs = Array.from(
      viewsNav.querySelectorAll("button[data-view]"),
    );
    const idx = tabs.findIndex((b) => b.dataset.view === activeView);
    if (idx < 0) return;
    e.preventDefault();
    const next =
      tabs[(idx + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    next.focus();
    setView(next.dataset.view);
  };
}

render();
updateLanguage();
setView(activeView, { syncUrl: false });

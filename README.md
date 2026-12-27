# LiDAR Odometry 100

[한국어로 보기](https://gisbi-kim.github.io/lidar-odometry-100/?lang=ko) · [Open in English](https://gisbi-kim.github.io/lidar-odometry-100/?lang=en)

Compare 100 public 3D LiDAR odometry and SLAM repositories and 101 distinct papers by sensor setup, publication year, authors and affiliations. The star ranking is a selection of projects, with counts captured on **2026-12-27 at 17:32 KST**. It does not measure accuracy or imply an exhaustive ranking.

3D LiDAR 오도메트리와 SLAM 공개 구현 100개를 비교합니다. 우측 상단에서 한국어와 영어를 전환하고, 막대를 선택해 해당 논문과 저장소를 볼 수 있습니다. 통계와 필터 결과는 CSV로 내려받을 수 있습니다.

## Counting and evidence

- Repository mode counts one representative paper per project. Paper mode deduplicates publications across projects and includes additional papers. The default uses the first listed author and affiliation. An inclusive mode counts each distinct affiliation once per entry.
- The table separates corresponding and last authors. The optional fallback uses the last author where correspondence is unverified. Institutional records and unclear symbols have distinct labels.
- Countries describe affiliation locations at publication. The default groups Hong Kong and Macao with China. Choose the regional view to separate them. Shared names and missing secondary affiliations can affect totals.
- Sources include GitHub repository metadata, READMEs, publication records, Crossref, author manuscripts and preprints. Expand a row for the author list, sources and recorded code revision. GitHub license detection may be incomplete. Check the original project terms before reuse.

## Run and maintain

Open [index.html](index.html) in a modern browser or serve this directory with `python -m http.server 8000 --bind 127.0.0.1`. GitHub Pages serves the root of the main branch. No build, account or API key is required.

- [data.js](data.js) holds the public snapshot. Star counts do not refresh automatically.
- [app.js](app.js) handles filtering, counts and CSV downloads. [language.js](language.js) handles translations and the language choice. [style.css](style.css) provides responsive layouts.
- Searches and exports run locally. The site saves the language preference in browser storage and supports direct links via `?lang=ko` and `?lang=en`. It includes no third-party analytics.

## Versions and checks

The initial local table included rankings and citations. The second local version separated last authors and added affiliation charts. This first public edition adds Korean and English views, translated exports and shareable language links on the same snapshot.

To check the site, reset filters and confirm 100 repositories or 101 papers. Inspect a multi-paper row, switch languages with a chart filter active, and check both CSV exports. Release checks cover these flows and mobile layout. The underlying robotics packages have not been built or benchmarked here.

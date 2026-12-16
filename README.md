# Storefront Studio

뷰티 · 건강기능식품 중심 고객사의 쇼핑몰 **시안을 빠르게 만들고**, 확정된 시안을 **카페24에 납품할 수 있는 구조**(HTML · CSS ZIP + 적용 안내)로 내보내는 브라우저 제작 도구입니다. 서버 · DB · 빌드 과정 없이 브라우저 하나로 동작합니다.

- 이 저장소가 맡는 범위와 앞으로의 과제: [docs/PLAN.md](docs/PLAN.md)
- 디자인 결정 · 토큰 · 검수 기록 · 변경 기록: [DESIGN.md](DESIGN.md)

## 무엇을 하나

| 단계 | 하는 일 |
| --- | --- |
| 시안 | 업종 7개(뷰티 · 건강기능식품 · 식품 · 패션 · 리빙 · 전자 · 기타), 홈 템플릿 10종, 상세 템플릿 8종, 상세 섹션 47종, 공용 페이지(이벤트 · 쇼핑 · 회원 · 주문 · 약관 등)로 실제처럼 동작하는 상점을 만든다 |
| 점검 | 4개 화면 폭(360 · 390 · 768 · 1440px) 자동 검사, 광고 표현 검사(화장품법 · 식품표시광고법 · 건강기능식품), 건강기능식품 법정 표시 빈 칸 점검, 직접 검수 체크리스트 |
| 연동 | 3번(콘텐츠 제작)에 카페24 배너 · 상세 사진 제작 요청(연결 규격 0.2 JSON), 승인된 결과를 받은 파일 그대로 적용(콘텐츠 탭) |
| 납품 | 카페24 ZIP 3종(스마트디자인 · 상품 상세 · 공용 페이지), 상점 HTML, 860px 긴 이미지(스마트스토어용), 배너 · 광고 소재 PNG, 납품 리포트 PDF, 고객 확인 파일 |

## 데모

- 제작 도구: https://junan8423.github.io/storefront-studio-demo/
- 샘플 상점(YUNLU): https://junan8423.github.io/storefront-studio-demo/shop/

저장소와 데모는 **공개** 상태입니다(검색 노출만 `noindex`로 막음). 고객사 실제 사진 · 문구 · 시안은 이 저장소에 올리지 않고 로컬 폴더에만 둡니다(DESIGN.md 16절).

## 실행 방법

1. **파일로 바로 열기**: `index.html`을 Chrome이나 Edge로 엽니다. `file://`에서도 저장 · 작업 폴더 자동 저장까지 동작합니다.
2. **로컬 서버로 열기**(선택):
   ```
   python -m http.server 8000
   ```
   그다음 http://localhost:8000 에 접속합니다.

알아 둘 점
- 프로젝트는 브라우저 IndexedDB에 **주소별로** 저장됩니다. `file://` · `localhost` · GitHub Pages는 서로 다른 저장소라서 프로젝트가 자동으로 옮겨지지 않습니다. 옮길 때는 왼쪽 아래 **전체 백업**(JSON) → **프로젝트 가져오기**를 쓰거나 **작업 폴더 연결**(Chrome · Edge)을 씁니다.
- 긴 이미지 만들기는 Chrome 기준입니다. 사파리는 그림이 비거나 막힐 수 있습니다.
- AI 상세 초안은 API를 쓰지 않습니다. 요청문을 복사해 claude.ai나 Claude Code에 붙여 넣고 답을 다시 붙여 넣는 방식입니다.

## 기술 구성

| 영역 | 구성 |
| --- | --- |
| 화면 | HTML · CSS · JavaScript(프레임워크 · 외부 라이브러리 · `package.json` 없음). `index.html`이 스크립트 27개를 순서대로 불러옴 |
| 저장 | 브라우저 IndexedDB(`storefront-studio-demo-v1`), localStorage(작은 설정), 작업 폴더 자동 저장(File System Access), 전체 백업 JSON |
| 상점 생성 | `engine.js`의 `build()`가 상점 HTML 한 파일을 만든다. 섹션 · 페이지 · 쇼핑 · 회원 · 약관 · 프로모션 · 배너 키트의 소스가 상점 안에 그대로 들어간다 |
| 서체 | 스튜디오 Pretendard, 상점은 템플릿별 웹폰트(CDN) |
| 보조 도구 | Node(샘플 상점 생성), Python + Pillow(샘플 데이터 생성) |

## 데모 상점 다시 만들기 (tools/)

엔진이나 키트 코드를 바꿨다면 **4번만** 다시 실행하면 됩니다. 샘플 데이터를 바꿀 때만 1~3번부터 실행합니다.

| 순서 | 명령 | 만드는 것 | 필요한 것 |
| --- | --- | --- | --- |
| 1 | `python tools/sample.py <YUNLU 자산 폴더>` | `sample.js`(뷰티 샘플 YUNLU, 상품 12개) | 저장소 밖 `YUNLU-Studio-v2/yunlu/assets`, Pillow |
| 2 | `python tools/industry_samples.py <사진 캐시 폴더> [업종 …]` | `samples/<업종>.js`, `samples/CREDITS.md` | 인터넷(StockSnap CC0 사진을 처음 한 번 내려받음), Pillow. 업종 이름을 주면 그 샘플만 다시 만듦 |
| 3 | `node tools/sample_blocks.js` | 1 · 2번 샘플에 상세 블록과 추천 상세 템플릿 추가 | 1 · 2번을 실행했다면 **반드시** 이어서 실행 |
| 4 | `node tools/shop.js [템플릿]` | `shop/index.html`(공개 샘플 상점) | 템플릿을 생략하면 YUNLU 샘플의 템플릿(launch) |

- `templates/*.jpg`(템플릿 썸네일 10장)를 만드는 스크립트는 저장소에 없습니다. 지금까지는 손으로 캡처해 바꿨습니다.

## 배포 흐름 (GitHub Pages)

```
작업 브랜치 → PR → (자동) Vercel 미리보기 배포 체크 → main 병합 → (자동) GitHub Pages 배포
```

- GitHub Pages는 **main 브랜치 루트**를 그대로 배포합니다(`.nojekyll`). 병합 후 1분 안팎이면 반영됩니다.
- PR마다 Vercel 미리보기 배포 체크가 붙습니다. Vercel 운영 주소의 용도는 [확인 필요]입니다.

병합 전 확인할 것
1. **캐시 버전 올리기**: `?v=날짜+알파벳`(예: `20261216a`)을 `index.html` · `studio.js` · `gallery.js` 세 파일에서 한 번에 바꿉니다. 바꾸지 않으면 이미 접속했던 브라우저가 예전 파일을 계속 씁니다.
2. **샘플 상점 다시 만들기**: 엔진 · 키트를 바꿨다면 `node tools/shop.js`를 실행합니다.
3. **4개 폭 검사**: 대시보드 → 검수 탭 → "4개 화면 폭 검사"가 통과하는지 봅니다.
4. **기록**: 결정과 변경을 DESIGN.md에 적습니다.

## 폴더 · 파일 역할

루트에 기능 코드가 평평하게 놓여 있습니다. 폴더 구조 정리는 docs/PLAN.md 과제 3에서 다룹니다.

**스튜디오(제작 화면)**

| 파일 | 역할 |
| --- | --- |
| `index.html`, `studio.css` | 제작 화면 틀과 스타일 |
| `studio.js` | 프로젝트 저장 · 불러오기, 편집 탭 공통, 미리보기. 다른 UI 파일이 쓰는 전역 값(`api`, `byId`, `esc` 등)을 정의 |
| `gallery.js` · `detail.js` | 홈 템플릿 · 상세 템플릿 선택 창 |
| `sections-ui.js` · `pages-ui.js` · `banner-ui.js` | 상품 탭 섹션 편집, 페이지 탭, 배너 탭 |
| `creative-ui.js` | 콘텐츠 탭: 3번에 제작 요청(JSON), 결과 검사 · 받은 파일 그대로 적용 |
| `design.js` | 디자인 탭, 4개 폭 자동 검사, DESIGN.md 내보내기 |
| `review.js` · `rules.js` | 광고 표현 검사 표시 · 규칙(법령 근거와 확인일 포함) |
| `ai.js` · `csv.js` | AI 상세 초안(요청문 복사 방식), CSV 상품 불러오기 |
| `ops.js` · `feedback.js` | 전체 백업 · 작업 폴더 자동 저장 · 삭제, 고객 확인 파일과 의견 불러오기 |

**상점 엔진과 키트** (상점 HTML 안에 소스가 그대로 들어가므로 파일 하나로 완결되어야 함)

| 파일 | 역할 |
| --- | --- |
| `engine.js` | 상점 생성(`build`), 토큰, 템플릿, 업종, 건강기능식품 점검. Node에서도 동작(`tools/shop.js`가 사용) |
| `sections.js` | 상세 섹션 47종(모양 · HTML · CSS · 그래픽) |
| `pages.js` · `shop.js` · `member.js` · `info.js` | 공용 페이지: 이벤트 · 게시판, 쇼핑 화면, 회원 · 주문, 브랜드 · 이용 안내 · 약관 |
| `promo.js` · `banner.js` | 프로모션 키트(키비주얼 · 쿠폰 · 3초 점검), 배너 키트(기간 노출 · 띠 배너) |

**납품물 만들기**

| 파일 | 역할 |
| --- | --- |
| `cafe24.js` | 카페24 ZIP 3종(`cafe24.zip` 스마트디자인, `cafe24-detail.zip` 상품 상세, `cafe24-pages.zip` 공용 페이지) |
| `longimage.js` | 860px 긴 이미지 ZIP |
| `promo-banner.js` · `ads.js` | 이벤트 배너 PNG, 광고 탭(소재 PNG · 상세 A/B · UTM · Pixel) |
| `report.js` | 납품 리포트(인쇄 → PDF) |
| `creative.js` | 3번 연결 규격 0.2 키트: 요청 만들기, 결과 검사(SHA-256 · 실제 치수), 원본 기록 정리. 상점 HTML에는 들어가지 않음 |

**데이터 · 생성물 · 문서**

| 경로 | 역할 |
| --- | --- |
| `sample.js`, `samples/*.js` | 업종별 샘플 데이터(사진 포함, `tools/`로 생성). 출처는 `samples/CREDITS.md` |
| `templates/*.jpg` | 홈 템플릿 썸네일 |
| `shop/index.html` | 공개 샘플 상점(`tools/shop.js`로 생성) |
| `tools/` | 샘플 · 샘플 상점 생성 스크립트 |
| `tests/` | Node 기본 테스트(`node --test tests/creative.test.js`) |
| `DESIGN.md` | 디자인 결정 · 토큰 · 검수 · 변경 기록(1~22절, 13절이 변경 기록) |
| `docs/PLAN.md` | 범위와 우선 과제 |
| `docs/review/` | 디자인 비교 캡처. **로컬 전용**(git 제외) |

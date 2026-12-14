# Storefront Studio · DESIGN.md

- 상태: **제안 (미확정)** · 2026-12-14
- 범위: 대시보드가 만드는 10가지 홈 템플릿의 기본 토큰. 프로젝트마다 디자인 탭에서 바꿀 수 있고, 바꾼 값은 그 프로젝트의 DESIGN.md 내보내기에 기록됩니다.
- 근거: 업종별로 첫 화면에서 해야 할 일이 다르다는 점(런칭은 브랜드 문장, 랜딩은 구매 영역, 몰은 탐색, 세일은 기간과 쿠폰, 정기배송은 회차 금액, 원페이지는 매장 정보)을 기준으로 정보 순서를 먼저 정하고 색과 서체를 맞췄습니다. 동종 쇼핑몰 화면을 직접 열어 비교하지는 않았고, 업종 관행을 참고한 가정입니다.

## 1. 템플릿별 기본값

| 템플릿 | 쓰임 | 팔레트 | 배경 / 본문 / 강조 | 제목 / 본문 서체 | 반경 | 간격 | 전용 입력 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 브랜드 런칭 | 신규 D2C 브랜드 | 세이지 그린 | #f6f7f2 / #1e2a22 / #2e5a3f | 고운바탕 / Pretendard | square | regular | - |
| 단일 상품 랜딩 | 주력 상품 하나 · 광고 유입 | 클리어 블루 | #ffffff / #0f1b2a / #0b5cad | Pretendard / Pretendard | round | regular | leadProduct |
| 카테고리 몰 | 상품 수가 많은 종합몰 | 모노 커머스 | #ffffff / #191f28 / #191f28 | SUIT / SUIT | soft | compact | - |
| 기획전 · 세일 | 시즌 행사 · 쿠폰 | 세일 옐로 | #ffffff / #111111 / #c4001a | 검은고딕 / Pretendard | square | compact | eventStart, eventEnd, coupon |
| 에디토리얼 | 라이프스타일 · 브랜드 저널 | 스톤 페이퍼 | #f2f0eb / #22201c / #2f4858 | 함렛 / Noto Serif KR | square | regular | - |
| 룩북 갤러리 | 패션 · 리빙 | 갤러리 그레이 | #ececea / #141414 / #141414 | Playfair Display + 명조 / Pretendard | square | compact | - |
| 사양 · 가격표 | 전자 · 식품 · 규격품 | 테크 틸 | #f5f7f9 / #13202b / #0c6b59 | IBM Plex Sans KR | soft | compact | - |
| 정기배송 | 소모품 · 구독 | 앰버 데일리 | #ffffff / #24190a / #a04a00 | Pretendard | round | regular | cycles, subscribeDiscount, subscribeNote |
| 선물 큐레이션 | 선물 세트 · 명절 | 블러시 버건디 | #fbf6f5 / #2a1a1e / #8a1c3f | 나눔명조 / Pretendard | soft | regular | giftNote |
| 소상공인 원페이지 | 공방 · 베이커리 · 매장 | 올리브 공방 | #faf8f2 / #24231b / #55560f | 고운돋움 / Pretendard | soft | regular | address, hours, phone, mapUrl |

전체 7가지 색 역할(배경·면·보조 배경·본문·보조 글자·테두리·강조)은 `engine.js`의 `palettes`에 있습니다. 10개 팔레트 모두 본문, 보조 글자(배경·보조 배경·면 위), 강조(배경 위), 버튼 글자, 할인·오류색이 4.5:1 이상입니다.

## 2. 고정 구조

- 색 역할과 파생값: `tokens()`가 primary-hover(강조 14% 혼합), on-primary(대비가 높은 흑/백), focus, danger, success를 만듭니다.
- 반경 3단계: square 0/0/0, soft 4/8/12, round 8/16/24 + 버튼 알약형.
- 간격: 4/8 기준, 상품 간격 compact 12px / regular 20px.
- 본문 16px 기본(15/18 선택), 행간 1.65. 제목 단계 h1 clamp(2rem, 5vw, 4rem), h2 clamp(1.375rem, 2.4vw, 2rem).
- 검사용 표식: `[data-primary]` 첫 화면 주요 버튼, `[data-product]` 상품 링크, `[data-buy]` 구매 버튼. 대시보드 자동 검사가 이 표식으로 측정합니다.
- 비어 있는 내용은 미리보기에서만 `[콘텐츠 필요] …`로 보이고, 납품 HTML에서는 숨겨집니다.

## 3. 이전 템플릿 연결

이전 프로젝트를 불러오면 자동으로 바뀝니다: classic·panorama → 브랜드 런칭, spotlight·guide → 단일 상품 랜딩, browse → 카테고리 몰, journal → 에디토리얼, list·compare → 사양·가격표, mosaic → 룩북 갤러리, collection → 선물 큐레이션. 이전 팔레트는 "(이전)"이 붙어 그 프로젝트에서만 보입니다.

## 4. 샘플 데이터

`tools/sample.py`가 YUNLU 시안 이미지로 `sample.js`를 만듭니다(상품 12개). 행사 기간(2026-12-18~31)과 쿠폰 문구는 시연용입니다. 사진이 없는 영역은 회색 자리로 두며, 후기·수치는 만들지 않습니다. `node tools/shop.js [템플릿]`으로 `shop/index.html`을 다시 만듭니다.

## 5. 검수 기록 (2026-12-14)

- 10개 템플릿 × 360·390·768·1440px: 가로 넘침, 대체 텍스트 누락, 깨진 이미지, 스크립트 오류 없음. 홈과 상세의 주요 버튼이 모든 폭의 첫 화면에 있음(Playwright).
- 동작 확인: 몰 검색·탭·정렬·결과 없음, 사양 비교(최대 3개), 정기배송 회차 금액, 선물 가격대, 쿠폰 받기, 모바일 하단 구매 영역, 장바구니 창 닫은 뒤 포커스 복귀, 원페이지 앵커 이동.
- Lighthouse(chrome-devtools): 샘플 스토어 모바일 접근성 100 · 권장사항 96(파비콘 404, 이후 수정), 대시보드 데스크톱 접근성 100 · 권장사항 100. SEO 감점은 시연용 noindex 때문입니다.

## 6. 변경 기록

| 날짜 | 변경 |
| --- | --- |
| 2026-12-14 | 홈 템플릿 10종을 업종별 템플릿으로 교체, 색 역할 7개와 반경 3단계로 확장, 기획 탭 7단계 진행 표시, 4개 폭 자동 검사, DESIGN.md 형식 내보내기 추가 (제안) |

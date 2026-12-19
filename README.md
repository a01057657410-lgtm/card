# 신후선 팀장 · 모바일 명함

신후선 팀장(보험 18년 · 생성형 AI 실무)의 고객용 모바일 명함 페이지입니다.
GitHub Pages로 배포됩니다.

- 주소: https://a01057657410-lgtm.github.io/card/
- 소개 홈페이지(`/home/`), 꽃길 쉼터(`/saju/`)와는 별개의 저장소입니다.

## 파일 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 전체(모든 문구와 보험사 ARS 번호) |
| `assets/styles.css` | 디자인(아이보리·따뜻한 파스텔 색, 글꼴, 여백) |
| `assets/app.js` | 상담 신청 문자 만들기, 보험사 검색, 자격증 확대 보기, 공유 |
| `assets/profile-clay.webp` | 히어로 3D 점토 프로필 이미지 |
| `assets/icon-claim.webp`, `icon-analysis.webp`, `icon-consult.webp`, `icon-ai.webp` | 도와드리는 일 4가지 3D 점토 아이콘 |
| `assets/cert-life.webp`, `assets/cert-general.webp` | 생명·손해보험 판매자격 등록증 |
| `assets/claim-guide.webp` | 보험금 청구 병원 서류 안내 이미지 |
| `assets/og.jpg` | 카카오톡·문자로 링크를 보낼 때 보이는 미리보기 이미지 |
| `assets/shin-huseon.vcf` | 연락처 저장 파일 |
| `assets/favicon.svg`, `assets/apple-touch-icon.png` | 아이콘 |

## 문구·번호 바꾸기

1. GitHub에서 `index.html`을 열고 연필(Edit) 버튼을 누릅니다.
2. 바꿀 문구를 고치고 **Commit changes**를 누르면 1~2분 뒤 사이트에 반영됩니다.

- 전화번호는 `01057657410`(링크용)과 `010-5765-7410`(보이는 번호) 두 가지 형태로 들어 있습니다. 둘 다 바꿔 주세요.
- 보험사 ARS 번호는 `index.html`의 `class="ins"` 목록에 있습니다.
- 상담 신청 문자를 받을 번호는 `assets/app.js` 위쪽 `var PHONE = '01057657410';` 입니다.

## 사진 바꾸기

`assets/` 폴더에서 **Add file → Upload files**로 같은 파일 이름의 이미지를 올리면 그대로 바뀝니다.
(프로필은 세로 3:4 비율, 등록증은 세로로 긴 이미지가 잘 맞습니다.)

## 참고

- 상담 신청 내용은 서버에 저장되지 않습니다. 방문자의 휴대폰에서 문자로 보내지는 방식입니다.
- 자격증은 금융소비자보호법에 따라 원본 이미지를 그대로 게시합니다.

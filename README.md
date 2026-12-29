# 오디션 · 콘서트 통합 초대권 티켓 등록

2026년 12월 31일(목) DDP 아트홀 1관에서 열리는 두 행사에 함께 초대된 손님을 위한
**통합 공개 초대권 티켓 등록 페이지**입니다. 손님이 **한 번만 입력하면** 두 행사 등록이 함께 접수됩니다.

| 구분 | 행사 | 시간 |
| --- | --- | --- |
| 오디션 | **BEGINS THE BAND : THE FINAL STAGE** | 2026. 12. 31 (목) 15:30 – 18:00 |
| 콘서트 | **2026 BILLBOARD KOREA × SEOULCON NIGHT COUNTDOWN** | 2026. 12. 31 (목) 19:00 – 2027. 1. 1 (금) 03:00 · 만 19세 이상 입장 가능 (신분증 지참) |

- 장소: **DDP 아트홀 1관** (동대문디자인플라자), 서울특별시 중구 을지로 281
- 사이트 주소: **https://bbk-events.github.io/bbk-2026-all-invite/**
- 오시는 길 섹션은 콘서트 초대장 원본 페이지의 "오시는 길" 포맷(안내 지도 · 지상/지하 동선 · 슬로프 현장 사진 · 현장 안내)을 그대로 쓰며, 제목은 **티켓부스 찾아오는 길**(A2 게이트 앞 티켓부스)입니다.
- 티켓부스 운영 시간(14:00–23:00) · 18:30 입장 · 19:00 공연 시작 · 입·퇴장 안내(손목밴드 착용 시 자유 입·퇴장)를 함께 안내합니다.
- 공식 안내 포스터 3종(SITE MAP · OPENING TIME · NOT ALLOWED)을 **안내 사항** 갤러리로 넣고, 누르면 크게 보는 라이트박스를 제공합니다.
- 빌드 도구 없이 정적 파일만으로 동작하며, GitHub Pages로 서빙합니다.

## 손님 화면 흐름

1. 공식 포스터 2종(오디션 · 콘서트)과 일시·장소 확인
2. 콘서트 등록 마감(`2026-12-31 13:00 KST`) 카운트다운
3. **초대권 티켓 등록** — 이름 · 생년월일(YYYYMMDD 8자리 → YYYY-MM-DD 정규화) · 휴대폰 번호 뒤 4자리 · 개인정보 수집·이용 동의
4. 제출 시 두 행사 등록처로 **동시에(병렬) 전송**
5. `초대권 티켓 등록이 완료되었습니다` 확인 화면 — 두 행사 시간·장소, 신분증 지참 안내
6. 콘서트 등록 마감(12/31 13:00) 이후에는 콘서트 마감 안내를 띄우고 **오디션 초청 등록만** 계속 접수

## 폴더

| 파일 | 설명 |
| --- | --- |
| `index.html` | 페이지 본문 (히어로 · 마감 안내 · 등록 폼 · 오디션 · 콘서트 · 운영 시간 · 티켓부스 찾아오는 길 · 안내 사항 · 푸터) |
| `styles.css` | 옵시디언 `#08090E` 캔버스 + 네온 민트·시안·바이올렛 포인트, 모바일 우선(480px) · 데스크톱(760px) |
| `app.js` | 카운트다운, 입력 검증, 생년월일 정규화, 두 등록처 병렬 전송, 마감 상태 전환, 완료 화면, 안내 사항 라이트박스 |
| `config.js` | 행사 시각 · 콘서트 마감 시각 · 두 등록처 주소 설정 |
| `assets/begins_poster.jpg` | 오디션 공식 포스터 900×1125 |
| `assets/countdown_poster.jpg` | 콘서트 공식 포스터 900×1211 |
| `assets/countdown_timetable.jpg` | 콘서트 타임테이블 900×1125 |
| `assets/ddp_ticket_booth_map.png` | 티켓부스 찾아오는 길 안내 지도 — 지상 동선 · 지하 동선(A1) · A2 게이트 티켓부스 1080×1350 (`tools/make_sitemap.py`로 생성) |
| `assets/ddp_slope_guide.jpg` | 티켓부스 찾아오는 길 현장 사진 — 디자인장터 옆 오르막길 슬로프(경사로) 594×225 |
| `assets/info-sitemap.jpg` | 안내 사항 — INFORMATION SITE MAP 1080×1350 |
| `assets/info-opening-time.jpg` | 안내 사항 — INFORMATION OPENING TIME (14:00–23:00 / 18:30 / 19:00) 1080×1350 |
| `assets/info-not-allowed.jpg` | 안내 사항 — INFORMATION NOT ALLOWED 반입 금지 물품 1080×1350 |
| `assets/og.jpg` | 링크 미리보기 카드 1200×630 (카카오톡 · iMessage · X) |
| `assets/favicon.png` | 파비콘 128×128 |
| `robots.txt`, `.nojekyll` | 검색엔진 수집 차단 + GitHub Pages 정적 서빙 |

## 등록 전송 필드

제출 시 아래 두 요청이 **동시에** `POST` 됩니다 (`application/x-www-form-urlencoded`, `mode: "no-cors"`).

**1) 오디션 등록처**

| 필드 | 값 |
| --- | --- |
| `name` | 이름 |
| `birthdate` | 생년월일 `YYYY-MM-DD` |
| `phone_last4` | 휴대폰 번호 뒤 4자리 |
| `privacy_agree` | `true` |
| `invite_path` | `통합초청` |
| `affiliation` | (빈 값) |
| `_page` | 현재 페이지 주소 |
| `company_url` | (빈 값 · 스팸 차단용 숨김 필드) |

**2) 콘서트 등록처**

| 필드 | 값 |
| --- | --- |
| `name` | 이름 |
| `birth` | 생년월일 `YYYY-MM-DD` |
| `birthdate` | 생년월일 `YYYY-MM-DD` |
| `phone4` | 휴대폰 번호 뒤 4자리 |
| `phone_last4` | 휴대폰 번호 뒤 4자리 |
| `consent` | `true` |
| `privacy_agree` | `true` |
| `company_url` | (빈 값 · 스팸 차단용 숨김 필드) |

- 두 등록처 모두 **같은 이름 + 생년월일 + 휴대폰 뒤 4자리**는 중복으로 처리하므로, 실수로 두 번 제출해도 한 번만 접수됩니다.
- 콘서트 등록처는 `2026-12-31T13:00:00+09:00` 이후의 제출을 거부합니다. 페이지는 이 시각 이후 콘서트 등록을 닫고 오디션 등록만 전송합니다.
- 숨김 필드 `company_url`에 값이 들어오면(봇) 아무 것도 전송하지 않습니다.

## 설정 바꾸기 (`config.js`)

```js
window.ALL_INVITE_CONFIG = {
  eventStart: "2026-12-31T15:30:00+09:00",
  concertDeadline: "2026-12-31T13:00:00+09:00",
  audition: { endpoint: "…/exec", formMode: "no-cors", invitePath: "통합초청", affiliation: "" },
  concert:  { endpoint: "…/exec", formMode: "no-cors" }
};
```

- `concertDeadline`을 지나면 자동으로 콘서트 등록이 닫힙니다.
- `endpoint`를 비우면 해당 행사는 "등록 연결이 준비 중" 안내로 대체됩니다.

## 로컬에서 보기

```bash
python3 -m http.server 8000      # → http://localhost:8000
```

`?reg=1`로 열면 등록 폼으로 바로 스크롤합니다.

## 링크 미리보기

`index.html`의 `og:image` · `twitter:image`는 아래 절대 주소입니다.
저장소 이름이 바뀌면 두 주소만 바꿔 주세요.

`https://bbk-events.github.io/bbk-2026-all-invite/assets/og.jpg`

## 문구 · 디자인 바꾸기

- 행사 정보·안내 문구: `index.html`
- 색·간격·타이포: `styles.css` 상단 `:root` 변수
- 포스터·타임테이블 교체: 원본 이미지를 바꾼 뒤 이미지 빌드 스크립트로 `assets/`의 이미지와 `og.jpg`를 다시 만듭니다.

/* ─────────────────────────────────────────────────────────────
   오디션 · 콘서트 통합 초대권 티켓 등록 — 페이지 설정
   이 파일만 고치면 됩니다. 빌드 과정은 없습니다.

   eventStart       : 행사 시작 시각 (오디션 15:30 KST)
   concertDeadline  : 콘서트 초대권 티켓 등록 마감 시각 (2026-12-31 13:00 KST)
                      이 시각 이후에는 콘서트 등록이 닫히고, 오디션 초청 등록만 접수합니다.
   audition         : BEGINS THE BAND : THE FINAL STAGE 오디션 시트 (Apps Script 웹 앱)
   concert          : 2026 BILLBOARD KOREA × SEOULCON NIGHT COUNTDOWN 콘서트 시트 (Apps Script 웹 앱)

   endpoint가 비어 있으면 해당 행사 등록은 "전송 준비 중" 안내로 대체됩니다.
   ───────────────────────────────────────────────────────────── */
window.ALL_INVITE_CONFIG = {
  eventStart: "2026-12-31T15:30:00+09:00",
  concertDeadline: "2026-12-31T13:00:00+09:00",
  audition: {
    endpoint: "https://script.google.com/macros/s/AKfycbwcKYacEazo7JdvtMSN3G4fjXtL1k_QZZbBsTB8o12ZzkaxRl9b9NroHknLNTAHBmGB/exec",
    formMode: "no-cors",
    invitePath: "통합초청",
    affiliation: ""
  },
  concert: {
    endpoint: "https://script.google.com/macros/s/AKfycbydtYcvLUORYEwPFE-SPWMiWC6xNLe9FNBz4hXBhxmdyDLqjMUc9VX46JIJK3djbuB-/exec",
    formMode: "no-cors"
  }
};

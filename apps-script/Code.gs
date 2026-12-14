/**
 * 포토부스 이메일 발송 (Google Apps Script 웹 앱)
 *
 * 포토부스가 보낸 요청을 받아, 손님 이메일로 "손님용 페이지 링크"를 보내요.
 * 1) Gmail(이 구글 계정)로 먼저 보내고, 하루 한도(약 100통)를 다 쓰면
 * 2) Brevo(무료 하루 약 300통)로 자동으로 넘어가요.
 *
 * 설치 (README의 "이메일로 받기"와 같은 순서)
 * - 내 컴퓨터에서 설정하기.bat → 이메일 비밀키 "새로 만들기" → 저장 (아래 SECRET, VIEWER가 채워져요)
 * - 행사용 구글 계정에서 script.google.com → 새 프로젝트 → 이 코드를 붙여넣기
 * - (선택: Brevo를 쓸 때) 왼쪽 톱니 "프로젝트 설정" → 맨 아래 "스크립트 속성"에 두 개 추가
 *     BREVO_API_KEY       Brevo에서 만든 API 키 (xkeysib-로 시작)
 *     BREVO_SENDER_EMAIL  Brevo에서 인증한 보내는 사람 이메일
 *   API 키를 코드가 아니라 스크립트 속성에 넣어서, 코드가 공유돼도 키는 드러나지 않아요.
 * - 배포 → 새 배포 → 유형: 웹 앱 / 실행 계정: 나 / 액세스 권한: 모든 사용자
 * - 나온 웹 앱 주소(…/exec)를 설정하기.bat의 "Apps Script 주소"에 넣고 저장 → 다시 배포
 * - 코드를 고친 뒤에는 배포 → 배포 관리 → 수정(연필) → 버전: 새 버전 → 배포
 *
 * 안전장치
 * - SECRET이 포토부스의 이메일 비밀키(config.js의 mailToken)와 같아야만 발송해요.
 * - 손님용 페이지(VIEWER) 링크만 보낼 수 있어서, 다른 내용의 메일을 보내는 데 악용될 수 없어요.
 * - 받는 사람 주소는 어디에도 저장하지 않아요.
 */
// ▼ 내 값 넣기: 설정하기.bat이 아래 두 줄을 채워 줘요 (직접 고쳐도 돼요)
const SECRET = 'CHANGE_ME';                      // 이메일 비밀키 (config.js의 mailToken과 같아야 해요)
const VIEWER = 'https://YOUR-SITE.vercel.app/';  // 손님용 페이지 주소 (끝에 / 포함)
const SENDER_NAME = '포토부스';
const SUBJECT = '포토부스 사진이 도착했어요';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.token !== SECRET) return out({ ok: false, error: '비밀키가 맞지 않아요' });

    const to = String(d.to || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(to)) return out({ ok: false, error: '이메일 주소 형식이 아니에요' });

    const url = String(d.url || '');
    const hash = url.startsWith(VIEWER) ? url.slice(VIEWER.length) : '';
    if (!/^#[a-z0-9]{6,24}\.\d{1,2}v?$/.test(hash)) return out({ ok: false, error: '사진 링크가 올바르지 않아요' });

    // 1) Gmail
    if (MailApp.getRemainingDailyQuota() > 0) {
      try {
        sendGmail(to, url);
        return out({ ok: true, via: 'gmail', remaining: MailApp.getRemainingDailyQuota() });
      } catch (err) {
        // 한도 초과 등으로 실패하면 Brevo로 넘어감
        if (!brevoReady()) throw err;
      }
    }
    // 2) Brevo
    if (brevoReady()) {
      sendBrevo(to, url);
      return out({ ok: true, via: 'brevo' });
    }
    return out({ ok: false, error: '오늘 보낼 수 있는 메일 수를 다 썼어요' });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

// 브라우저로 웹 앱 주소를 열었을 때 상태 확인용
function doGet() {
  return out({
    ok: true,
    message: '포토부스 이메일 발송이 켜져 있어요',
    gmailRemaining: MailApp.getRemainingDailyQuota(),
    brevo: brevoReady() ? '설정됨' : '설정 안 됨'
  });
}

function sendGmail(to, url) {
  MailApp.sendEmail({ to: to, subject: SUBJECT, name: SENDER_NAME, body: text(url), htmlBody: html(url) });
}

function brevoReady() {
  const p = PropertiesService.getScriptProperties();
  return !!(p.getProperty('BREVO_API_KEY') && p.getProperty('BREVO_SENDER_EMAIL'));
}

function sendBrevo(to, url) {
  const p = PropertiesService.getScriptProperties();
  const res = UrlFetchApp.fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'post',
    contentType: 'application/json',
    headers: { 'api-key': p.getProperty('BREVO_API_KEY'), accept: 'application/json' },
    payload: JSON.stringify({
      sender: { name: SENDER_NAME, email: p.getProperty('BREVO_SENDER_EMAIL') },
      to: [{ email: to }],
      subject: SUBJECT,
      htmlContent: html(url),
      textContent: text(url)
    }),
    muteHttpExceptions: true
  });
  const code = res.getResponseCode();
  if (code < 200 || code >= 300) throw new Error('Brevo 발송 실패 (' + code + '): ' + res.getContentText().slice(0, 200));
}

function text(url) {
  return '오늘 찍은 사진과 영상은 아래 링크에서 받을 수 있어요.\n\n' + url +
         '\n\n사진은 행사가 끝나면 지워질 수 있으니 미리 저장해 두세요.';
}

function html(url) {
  return '' +
    '<div style="font-family:Apple SD Gothic Neo,Malgun Gothic,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#10163F">' +
    '<h1 style="font-size:24px;margin:0 0 8px">오늘 찍은 사진이 도착했어요</h1>' +
    '<p style="font-size:15px;line-height:1.6;margin:0 0 20px;color:#4A5280">완성 사진, 움직이는 사진, 원본 사진을 모두 받을 수 있어요.</p>' +
    '<a href="' + url + '" style="display:inline-block;background:#ff4d6d;color:#fff;text-decoration:none;padding:14px 24px;border-radius:8px;font-size:17px;font-weight:700">사진 보러 가기</a>' +
    '<p style="font-size:13px;line-height:1.6;margin:24px 0 0;color:#4A5280">사진은 행사가 끝나면 지워질 수 있으니 미리 저장해 두세요.</p>' +
    '</div>';
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

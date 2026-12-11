/**
 * Lock Chrome — backend gửi mail. Dán toàn bộ file này vào script.google.com.
 * Lock Chrome — mail backend. Paste this whole file into script.google.com.
 *
 * CÁCH CÀI / HOW TO SET UP
 *   Làm theo 6 bước trong trang cài đặt của extension (Bảo mật → email).
 *   Follow the 6 steps on the extension's settings page (Security → email).
 *
 *   1. Nút "Sao chép code" trong extension tự điền TOKEN bên dưới.
 *      The "Copy code" button fills in TOKEN below for you.
 *   2. script.new -> dán code / paste -> Ctrl+S.
 *   3. Bấm Run (hàm testSendMail, hàm đầu tiên, đã được chọn sẵn) -> cho phép.
 *      Click Run (testSendMail, the first function, is preselected) -> allow.
 *   4. Deploy -> New deployment -> Web app.
 *        Execute as     : Me
 *        Who has access : Anyone     <- sai mục này là hỏng cả / get this wrong
 *                                       and nothing works
 *   5. Copy URL .../exec, dán vào ô Địa chỉ nhận cảnh báo. Extension tự kiểm.
 *      Paste the .../exec URL into the Alert address field. It checks itself.
 *
 * KIỂM TRA NHANH / QUICK CHECK: mở thẳng URL .../exec bằng một tab trình duyệt.
 *   - "LOCKCHROME:alive"     -> bản deploy đang sống và mở cho mọi người / live and public
 *   - trang đăng nhập Google -> "Who has access" còn sai / still wrong
 *   - lỗi 404                -> sai URL, hoặc đang copy URL /dev / wrong URL
 *
 * TOKEN là chuỗi ngẫu nhiên riêng của bạn, lưu trong cài đặt extension trên máy
 * này. Nó chỉ ngăn người lạ hay bot gọi bừa địa chỉ để gửi thư rác cho bạn.
 * TOKEN is your own random string, kept in the extension settings on this
 * machine. It only stops strangers or bots from using the address to spam you.
 */

// Nút Sao chép code của extension thay dòng dưới bằng mã bí mật của bạn. Dán
// tay file này thì tự đổi chuỗi này, rồi điền đúng chuỗi đó vào mục Nâng cao.
// The extension's Copy code button replaces the line below with your secret.
// Pasting this file by hand? Change it yourself and put the same string in
// the Advanced section.
var TOKEN = 'doi-chuoi-bi-mat-nay';

// Để trống thì gửi về chính tài khoản đang chạy script này.
// Leave empty to mail the account running this script.
var TO = '';

// Hàm này phải là hàm ĐẦU TIÊN trong file: trình soạn Apps Script chọn sẵn
// hàm đầu tiên, nên người dùng chỉ việc bấm Run mà không phải chọn gì.
// Keep this the FIRST function: the editor preselects it, so users just click Run.
//
// Bấm Chạy với hàm này trước tiên. Chọn nhầm hàm thì không có gì xảy ra mà
// cũng không báo lỗi: mailbox() chỉ trả về địa chỉ, doPost() cần một request
// thật. Chỉ hàm này gọi MailApp.sendEmail, nên cũng chỉ nó xin đúng quyền gửi
// mail khi Google hỏi.
//
// Run this one first. Picking the wrong function does nothing and reports no
// error: mailbox() only returns an address and doPost() needs a real request.
// This is the only function that calls MailApp.sendEmail, so it is also the
// only one that makes Google ask for the send-mail permission.
function testSendMail() {
  send('test', { time: new Date().toString(), attempts: 0, ip: '', agent: '' });
  Logger.log('OK -> ' + mailbox() + ' | quota ' + MailApp.getRemainingDailyQuota());
}

function mailbox() {
  return TO || Session.getEffectiveUser().getEmail();
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.token !== TOKEN) return ok('ignored');
    send(d.reason, d);
    return ok('sent');
  } catch (err) {
    return ok('error');
  }
}

// Nhánh này phục vụ hai việc: chrome.runtime.setUninstallURL (extension bị gỡ
// thường có nghĩa ai đó đang cố vượt qua khóa), và phép thử "alive" ở trên.
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!p.token) return ok('alive');
  if (p.token !== TOKEN) return ok('ignored');

  if (p.event === 'uninstall') {
    send('uninstall', { time: new Date().toString(), attempts: 0, ip: '', agent: '' });
  }
  return ok('sent');
}

// Tiền tố LOCKCHROME: để extension phân biệt được phản hồi thật với trang
// đăng nhập của Google — cả hai đều về với mã HTTP 200.
function ok(text) {
  return ContentService.createTextOutput('LOCKCHROME:' + text);
}

/* ------------------------------------------------------------ nội dung mail

   Email viết sẵn hai thứ tiếng trong cùng một bản, không theo ngôn ngữ đang
   chọn trong extension. Lý do: cảnh báo này có thể tới tay bạn ở một máy khác,
   một hộp thư dùng chung, hoặc người đọc không phải người đã cài — đoán sai
   ngôn ngữ ở đây thì thư trở thành vô dụng đúng lúc cần đọc nhất.            */

var EVENTS = {
  'failed-attempts': {
    vi: 'Có người nhập sai mật khẩu nhiều lần',
    en: 'Repeated wrong password attempts',
    tone: '#ff6b6b'
  },
  duress: {
    vi: 'Chrome được mở bằng MẬT KHẨU KHẨN CẤP',
    en: 'Chrome was unlocked with the EMERGENCY password',
    tone: '#ff6b6b'
  },
  recovery: {
    vi: 'Chrome được mở bằng mã khôi phục',
    en: 'Chrome was unlocked with the recovery code',
    tone: '#f0a02a'
  },
  uninstall: {
    vi: 'Lock Chrome vừa bị gỡ khỏi Chrome',
    en: 'Lock Chrome was removed from Chrome',
    tone: '#ff6b6b'
  },
  test: {
    vi: 'Thư thử từ trang cài đặt',
    en: 'Test message from the settings page',
    tone: '#46c98b'
  }
};

function send(reason, d) {
  var ev = EVENTS[reason] || {
    vi: 'Sự kiện: ' + reason,
    en: 'Event: ' + reason,
    tone: '#4f8cff'
  };

  var rows = [
    ['Thời điểm', 'Time', d.time || new Date().toString()],
    ['Số lần sai', 'Failed attempts', String(d.attempts || 0)],
    ['Địa chỉ IP', 'IP address', d.ip || '—'],
    ['Thiết bị', 'Device', d.agent || '—']
  ];

  MailApp.sendEmail({
    to: mailbox(),
    subject: '[Lock Chrome] ' + ev.vi + ' · ' + ev.en,
    body: plain(ev, rows),
    htmlBody: html(ev, rows)
  });
}

function plain(ev, rows) {
  var lines = ['LOCK CHROME', '', ev.vi, ev.en, ''];
  for (var i = 0; i < rows.length; i++) {
    lines.push(rows[i][0] + ' / ' + rows[i][1] + ': ' + rows[i][2]);
  }
  lines.push('');
  lines.push('Neu do la ban thi khong can lam gi. Neu khong phai, hay doi mat khau Lock Chrome va kiem tra may.');
  lines.push('If that was you, nothing to do. If it was not, change your Lock Chrome password and check the machine.');
  return lines.join('\n');
}

// Viết bằng bảng và style nội tuyến, không phải flexbox hay thẻ <style>:
// Gmail và Outlook đều cắt bỏ <style> trong thân thư, và không client nào
// dựng được flex cho ra hồn. Bảng thì chạy ở mọi nơi từ hai mươi năm nay.
function html(ev, rows) {
  var cells = '';
  for (var i = 0; i < rows.length; i++) {
    cells +=
      '<tr>' +
        '<td style="padding:11px 0;border-bottom:1px solid #eceef2;' +
          'font:13px -apple-system,Segoe UI,sans-serif;color:#6b7280;white-space:nowrap;' +
          'vertical-align:top">' +
          esc(rows[i][0]) + '<br><span style="font-size:11px;color:#9aa3b2">' + esc(rows[i][1]) + '</span>' +
        '</td>' +
        '<td style="padding:11px 0 11px 18px;border-bottom:1px solid #eceef2;' +
          'font:13px ui-monospace,Consolas,monospace;color:#16181d;word-break:break-word">' +
          esc(rows[i][2]) +
        '</td>' +
      '</tr>';
  }

  return '' +
  '<div style="margin:0;padding:24px 12px;background:#f2f4f7">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" ' +
      'style="width:100%;max-width:560px;margin:0 auto;background:#ffffff;' +
      'border-radius:14px;overflow:hidden;border:1px solid #e3e6ec">' +

      '<tr><td style="height:4px;background:' + ev.tone + '"></td></tr>' +

      '<tr><td style="padding:26px 30px 0">' +
        '<div style="font:700 12px -apple-system,Segoe UI,sans-serif;' +
          'letter-spacing:.14em;text-transform:uppercase;color:#9aa3b2">Lock Chrome</div>' +
        '<div style="margin-top:12px;font:700 20px/1.3 -apple-system,Segoe UI,sans-serif;' +
          'color:#16181d;letter-spacing:-.01em">' + esc(ev.vi) + '</div>' +
        '<div style="margin-top:5px;font:15px/1.4 -apple-system,Segoe UI,sans-serif;' +
          'color:#6b7280">' + esc(ev.en) + '</div>' +
      '</td></tr>' +

      '<tr><td style="padding:20px 30px 4px">' +
        '<table role="presentation" cellpadding="0" cellspacing="0" border="0" ' +
          'style="width:100%">' + cells + '</table>' +
      '</td></tr>' +

      '<tr><td style="padding:18px 30px 28px">' +
        '<div style="padding:14px 16px;background:#f7f8fa;border-radius:10px;' +
          'font:13px/1.6 -apple-system,Segoe UI,sans-serif;color:#4b5563">' +
          '<b style="color:#16181d">Nếu đó là bạn</b> thì không cần làm gì. ' +
          'Nếu không phải, hãy đổi mật khẩu Lock Chrome và kiểm tra lại máy.' +
          '<br><br>' +
          '<b style="color:#16181d">If that was you</b>, nothing to do. ' +
          'If it was not, change your Lock Chrome password and check the machine.' +
        '</div>' +
        '<div style="margin-top:16px;font:11.5px/1.5 -apple-system,Segoe UI,sans-serif;color:#9aa3b2">' +
          'Thư này do script Google Apps Script của chính bạn gửi. Không có máy chủ nào khác tham gia.' +
          '<br>Sent by your own Google Apps Script. No third-party server involved.' +
        '</div>' +
      '</td></tr>' +

    '</table>' +
  '</div>';
}

// Nội dung d.agent là chuỗi do trình duyệt gửi lên. Chèn thẳng vào HTML thì
// một user agent bịa đặt có thể nhét thẻ vào thư của bạn.
function esc(v) {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

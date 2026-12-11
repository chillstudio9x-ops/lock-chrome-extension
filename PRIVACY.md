# Chính sách riêng tư — Lock Chrome

*Cập nhật: 11/12/2026* · [English below](#privacy-policy--lock-chrome)

Lock Chrome không thu thập, không lưu trữ và không truyền dữ liệu cá nhân của bạn về bất kỳ máy chủ nào của chúng tôi. Chúng tôi không vận hành máy chủ nào cho extension này.

## Dữ liệu nằm trên máy bạn

Extension lưu trên máy: cấu hình, giá trị xác thực mật khẩu (PBKDF2, không phải mật khẩu gốc), hạn khóa tạm, và tối đa 20 dòng nhật ký sự kiện. Toàn bộ nằm trong bộ nhớ cục bộ của Chrome, không đồng bộ giữa các máy.

## Dữ liệu rời khỏi máy, chỉ khi bạn tự bật

Nếu bạn tự thiết lập cảnh báo email, extension gửi tới địa chỉ endpoint do **chính bạn** tạo trên Google Apps Script, thuộc tài khoản Google của bạn: loại sự kiện, thời điểm, số lần nhập sai, địa chỉ IP công khai, và chuỗi user agent của trình duyệt. Chúng tôi không nhận được bản sao nào.

Để lấy địa chỉ IP công khai, extension gọi `api.ipify.org`. Dịch vụ này chỉ trả về địa chỉ IP và không nhận thông tin nào khác từ extension.

Nếu bạn bật cảnh báo, việc gỡ extension sẽ gửi một thông báo tới cùng endpoint đó của bạn.

**Không bật cảnh báo thì không có kết nối ra ngoài nào.**

## Những gì extension không động tới

Nội dung trang web, lịch sử duyệt web, bookmark, cookie, mật khẩu đã lưu trong Chrome. Extension không chạy content script trên trang nào.

## Mật khẩu của bạn

Không được lưu ở bất kỳ đâu. Chỉ lưu một giá trị xác thực dẫn xuất bằng PBKDF2-HMAC-SHA256 với 250.000 vòng lặp và salt ngẫu nhiên riêng cho từng máy. Từ giá trị đó không suy ngược ra mật khẩu được.

## Liên hệ

Mở một [Issue trên GitHub](https://github.com/chillstudio9x-ops/lock-chrome-extension/issues).

---

# Privacy Policy — Lock Chrome

*Last updated: December 11, 2026*

Lock Chrome does not collect, store or transmit your personal data to any server of ours. We do not operate any server for this extension.

## Data kept on your computer

The extension stores locally: its settings, a password verifier (PBKDF2, not the password itself), temporary lockout deadlines, and up to 20 event log entries. All of it lives in Chrome's local storage and is never synced.

## Data that leaves your computer, only if you turn it on

If you set up email alerts yourself, the extension sends to an endpoint that **you** create on Google Apps Script, under your own Google account: the event type, time, number of failed attempts, public IP address, and the browser's user agent string. We never receive a copy.

To find your public IP address, the extension calls `api.ipify.org`. That service only returns the IP address and receives nothing else from the extension.

If alerts are on, uninstalling the extension sends a notice to that same endpoint of yours.

**With alerts off, the extension makes no outbound connections at all.**

## What the extension never touches

Page content, browsing history, bookmarks, cookies, and passwords saved in Chrome. The extension runs no content scripts on any page.

## Your password

It is never stored anywhere. Only a verifier derived with PBKDF2-HMAC-SHA256, 250,000 iterations and a random per-device salt is kept. The password cannot be recovered from it.

## Contact

Open an [issue on GitHub](https://github.com/chillstudio9x-ops/lock-chrome-extension/issues).

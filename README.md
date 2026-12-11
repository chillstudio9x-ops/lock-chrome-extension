<div align="center">

<img src="docs/images/marquee.png" alt="Lock Chrome — khóa Chrome bằng mật khẩu" width="100%">

# 🔒 Lock Chrome

**Khóa Chrome bằng mật khẩu mỗi lần khởi động. Chặn cả tab ẩn danh. Email báo cho bạn khi có người nhập sai.**

![Miễn phí](https://img.shields.io/badge/gi%C3%A1-mi%E1%BB%85n%20ph%C3%AD%20m%C3%A3i%20m%C3%A3i-2ea44f?style=for-the-badge)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Song ngữ](https://img.shields.io/badge/ng%C3%B4n%20ng%E1%BB%AF-Vi%E1%BB%87t%20%2F%20Anh-8a63d2?style=for-the-badge)
![Không quảng cáo](https://img.shields.io/badge/qu%E1%BA%A3ng%20c%C3%A1o-0-lightgrey?style=for-the-badge)

**Tiếng Việt** · [English](README.en.md)

[⬇️ Cài đặt](#cai-dat) · [✨ Tính năng](#tinh-nang) · [📧 Email cảnh báo](#email-canh-bao) · [☕ Ủng hộ tác giả](#ung-ho)

</div>

---

## 😬 Chuyện này đã bao giờ xảy ra với bạn?

Bạn đứng dậy đi lấy cốc nước. Máy vẫn mở. Chrome vẫn mở.

Trong Chrome có **Gmail, Facebook, Zalo Web, ngân hàng điện tử, Google Drive của công ty**, và hàng chục mật khẩu đã lưu sẵn. Ai ngồi xuống cũng đọc được hết, không cần biết mật khẩu nào.

Đồng nghiệp tò mò. Em nhỏ trong nhà mượn máy chơi game. Máy dùng chung ở văn phòng, quán net, phòng trọ.

**Lock Chrome đặt một ổ khóa ngay cửa trình duyệt.** Chrome khởi động lại là khóa. Bạn rời máy là khóa. Ai thử mở mà gõ sai thì bạn nhận email ngay, còn người ngồi trước máy không hề biết.

---

## 📸 Xem tận mắt

<table>
<tr>
<td width="50%"><img src="docs/images/shot-1.png" alt="Màn hình khóa"><br><b>Màn hình khóa</b>: mở khóa xong, mọi tab quay về đúng chỗ cũ.</td>
<td width="50%"><img src="docs/images/shot-2.png" alt="Chặn tab ẩn danh"><br><b>Chặn cả tab ẩn danh</b>: lối đi vòng mà hầu hết extension khóa trình duyệt bỏ quên.</td>
</tr>
<tr>
<td width="50%"><img src="docs/images/shot-3.png" alt="Email cảnh báo"><br><b>Email cảnh báo</b>: ai thử mở, bạn biết ngay, kèm thời điểm, IP, thiết bị.</td>
<td width="50%"><img src="docs/images/shot-4.png" alt="Thiết lập 10 giây"><br><b>Xong trong 10 giây</b>: đặt mật khẩu, cất mã khôi phục, vậy là xong.</td>
</tr>
<tr>
<td colspan="2"><img src="docs/images/shot-5.png" alt="Dữ liệu nằm trên máy bạn"><br><b>100% trên máy bạn</b>: không tài khoản, không đăng nhập, không máy chủ nào của chúng tôi.</td>
</tr>
</table>

---

<a id="tinh-nang"></a>

## ✨ Tính năng

### 🔐 Khóa chắc tay
- **Tự khóa mỗi khi Chrome khởi động lại.** Khóa ngay bằng popup hoặc phím tắt `Ctrl + Shift + L`.
- **Tự khóa khi bạn rời máy** (mặc định 15 phút không hoạt động, chỉnh được).
- **Chặn ở tầng mạng** bằng `declarativeNetRequest`: đang khóa thì không trang nào tải được.
- **Đóng ngay mọi tab và cửa sổ ẩn danh** khi đang khóa. `Ctrl + Shift + N` không cứu được ai.
- Mở khóa xong, **mọi tab quay về đúng URL cũ**. Không mất trang nào đang đọc dở.

### 🕵️ Biết ai đã thử mở
- **Email cảnh báo lặng lẽ** khi nhập sai quá số lần bạn đặt: thời điểm, số lần sai, IP công khai, thiết bị.
- **Mật khẩu ép buộc**: bị ép mở máy? Gõ mật khẩu này. Chrome mở khóa như bình thường, nhưng email báo động đã âm thầm đi rồi.
- **Cảnh báo khi extension bị gỡ.**
- Sai nhiều thì phải chờ: 30 giây → 1 → 5 → 15 → 30 phút.
- Nhật ký 20 sự kiện gần nhất.

### 🛟 Không bao giờ tự khóa mình ra ngoài
- **Mã khôi phục dùng một lần** khi quên mật khẩu.
- Gợi ý mật khẩu, chỉ hiện khi bạn bấm.
- Thước đo độ mạnh khi đặt mật khẩu mới.

### 💚 Tôn trọng bạn
- **Mật khẩu không được lưu.** Chỉ lưu một verifier PBKDF2-HMAC-SHA256, 250.000 vòng, salt ngẫu nhiên riêng cho máy bạn.
- **Không đọc nội dung trang, không đọc lịch sử, bookmark hay cookie.**
- Không tài khoản, không đăng nhập, không theo dõi, không quảng cáo.
- Song ngữ **Việt / Anh**, tự theo ngôn ngữ trình duyệt.

---

<a id="cai-dat"></a>

## ⬇️ Cài đặt trong 1 phút

> 🛍️ **Sắp có trên Chrome Web Store.** Trong lúc chờ, bạn cài thẳng từ mã nguồn, chỉ 4 bước:

1. Tải [**file zip của bản mới nhất**](https://github.com/chillstudio9x-ops/lock-chrome-extension/releases/latest) ở mục *Assets*, giải nén ra một thư mục.
2. Mở `chrome://extensions` trên Chrome.
3. Bật **Developer mode** (góc trên bên phải) → bấm **Load unpacked** → chọn thư mục vừa giải nén (thư mục có file `manifest.json`).
4. Trang thiết lập tự mở. Đặt mật khẩu và **cất mã khôi phục ở nơi an toàn**.

**Bắt buộc:** bật **Cho phép ở chế độ ẩn danh** (`chrome://extensions` → **Chi tiết** ở Lock Chrome). Không có quyền này thì ai cũng thoát khóa được bằng một phím tắt, nên trang thiết lập sẽ nhắc và có nút mở thẳng tới chỗ cần bật.

---

<a id="email-canh-bao"></a>

## 📧 Bật email cảnh báo

Email đi thẳng từ **Gmail của chính bạn**, qua một Google Apps Script do bạn tạo và sở hữu. Không có máy chủ trung gian, không ai khác đọc được.

Vào **Cài đặt → Cảnh báo bảo mật**, làm theo hướng dẫn 6 bước có sẵn. Hướng dẫn viết cho người không biết IT, không bước nào phải sửa code:

1. Bấm **Sao chép code**. Extension tự tạo mã bí mật (Token) và gắn sẵn vào code.
2. Bấm **Mở Google Apps Script**.
3. Xóa chữ có sẵn, dán code, nhấn `Ctrl + S`.
4. Bấm **▶ Run**, cấp quyền cho Google (trang cài đặt có hình minh họa từng chỗ bấm). Hộp thư nhận được "Thư thử" là đúng.
5. **Deploy → New deployment → Web app**, đổi *Who has access* thành **Anyone**.
6. Copy **Web app URL**, dán vào ô **Địa chỉ nhận cảnh báo**. Extension tự kiểm tra và báo ngay đúng hay sai.

Email gửi đi **không chứa** mật khẩu đã nhập, cũng không chứa trang bạn đang mở.

<details>
<summary><b>Gửi thử được, nhưng cảnh báo thật không tới?</b></summary>

<br>

Có hai nguyên nhân thường gặp:

1. **Chưa tick ô "Bật gửi email cảnh báo".** Nút Gửi thử không xét ô này, còn cảnh báo thật thì có.
2. **Đang trong thời gian chờ giữa hai cảnh báo** (mặc định 30 phút, chỉnh trong mục *Nâng cao*). Lưu lại cấu hình email sẽ xóa mốc chờ.

Mở **Nhật ký** trong trang cài đặt: dòng `Cảnh báo email · BỎ QUA — …` nói rõ lý do. Nút **Thử cảnh báo thật** đi qua đúng đường của cảnh báo thật và dừng ở chỗ đang hỏng.

</details>

---

<a id="ung-ho"></a>

## ☕ Mời tác giả một ly cà phê

<div align="center">

**Lock Chrome miễn phí, và sẽ luôn miễn phí.**
Không quảng cáo. Không bản trả phí. Không thu thập dữ liệu để bán. Không tính năng nào bị khóa sau nút "Pro".

</div>

Đằng sau extension nhỏ này là rất nhiều đêm thức khuya: dò từng lối thoát khóa mà người khác bỏ quên (tab ẩn danh, phím tắt, tab chưa kịp có URL), viết **hơn 150 bài kiểm tra tự động** cho máy khóa, và thử đi thử lại hướng dẫn email cho đến khi người không biết IT cũng làm được.

Nếu Lock Chrome từng giúp bạn yên tâm rời máy một lần, giữ kín được một tin nhắn, hay bắt quả tang một người tò mò, thì **một ly cà phê là lời cảm ơn tuyệt vời nhất**. Mỗi lượt ủng hộ giúp mình có thêm thời gian sửa lỗi, thêm tính năng và giữ extension miễn phí cho mọi người.

<table align="center">
<tr>
<td align="center" width="50%">
<b>📱 MoMo / Ngân hàng Việt Nam</b><br>
<sub>Quét bằng MoMo hoặc app ngân hàng bất kỳ (VietQR · Napas 247)</sub><br><br>
<img src="icons/momo-qr.png" alt="Mã QR MoMo — DUONG MINH PHUC" width="240">
</td>
<td align="center" width="50%">
<b>🌍 Buy Me a Coffee</b><br>
<sub>Visa, Mastercard, PayPal, dùng được ở mọi nơi</sub><br><br>
<a href="https://www.buymeacoffee.com/chillspace9"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy Me a Coffee"></a>
<br><br>
<sub>☕ 1 ly = một buổi tối sửa lỗi<br>🍜 1 tô phở = một tính năng mới<br>💚 Gì cũng quý, kể cả một ⭐ cho repo này</sub>
</td>
</tr>
</table>

<div align="center">

**Không có điều kiện để ủng hộ?** Không sao cả. Bấm ⭐ **Star** cho repo, hoặc giới thiệu Lock Chrome cho một người bạn hay để máy mở. Như vậy cũng là giúp mình rất nhiều rồi.

<sub>Ủng hộ hay không, extension vẫn chạy y như nhau.</sub>

</div>

---

## ⚠️ Nói thẳng về giới hạn

Lock Chrome là **lớp chắn chống người tò mò**, không phải két sắt. Người rành kỹ thuật và có quyền vào máy vẫn vượt qua được, ví dụ:

- Khởi động Chrome với tham số `--disable-extensions`.
- Dùng profile Chrome khác, chế độ khách, hoặc trình duyệt khác.
- Đọc thẳng file profile Chrome trên ổ đĩa.

Muốn bảo vệ thật sự: đặt mật khẩu tài khoản Windows, bật khóa màn hình và BitLocker. Lock Chrome bổ sung cho những lớp đó, không thay thế chúng.

<details>
<summary><b>Extension xin những quyền gì, để làm gì?</b></summary>

<br>

Từ bản 1.1, Lock Chrome **không xin quyền truy cập mọi trang web**. Lớp khóa dùng hành động `block` của `declarativeNetRequest`, loại hành động không cần quyền trên trang nào, rồi đưa tab về màn hình khóa bằng API `tabs`.

| Quyền | Để làm gì |
|---|---|
| `declarativeNetRequest` | Chặn mọi trang tải trong lúc đang khóa |
| `tabs` | Chuyển tab sang màn hình khóa, trả về đúng địa chỉ cũ sau khi mở khóa, đóng tab ẩn danh |
| `storage` | Lưu cài đặt và verifier mật khẩu trên máy |
| `idle` | Tự khóa khi bạn rời máy |
| `alarms` | Gửi lại email cảnh báo khi có mạng trở lại |
| `script.google.com`, `script.googleusercontent.com` | Gửi email cảnh báo qua Apps Script **của chính bạn** |
| `api.ipify.org` | Lấy IP công khai để ghi vào email cảnh báo |

Extension **không** đọc nội dung trang, **không** chạy content script, **không** gửi URL nào ra ngoài. Mã nguồn nằm ngay đây để bạn tự kiểm chứng.

</details>

<details>
<summary><b>Phím tắt <code>Ctrl + Shift + L</code> không hoạt động?</b></summary>

<br>

1. **Bị extension khác chiếm.** Vào Cài đặt → *Khóa tự động* → ô *Phím tắt khóa nhanh*. Nếu ghi "chưa được gán" thì bấm **Đổi phím tắt**.
2. **Đang ở tab `chrome://`.** Chrome không cho phím tắt extension chạy ở đó. Bấm vào một trang web thường rồi thử lại.
3. **Vừa Load unpacked lại.** Kiểm tra tại `chrome://extensions/shortcuts`.

</details>

---

## 🛠️ Dành cho lập trình viên

<details>
<summary><b>Test, đóng gói, cấu trúc mã nguồn</b></summary>

<br>

**Chạy test** (Node 18+, không cần cài gì thêm):

```bash
node test/lock-engine.test.mjs    # 154 kiểm tra máy khóa, chrome.* giả lập
node test/i18n.test.mjs           # 16 kiểm tra bảng ngôn ngữ và _locales
```

**Đóng gói để nộp Chrome Web Store:**

```bash
node pack.mjs                     # -> lock-chrome-<version>.zip
```

Đừng zip bằng chuột phải: thư mục `_metadata/` do Chrome sinh ra sẽ lọt vào gói và bị store từ chối. `pack.mjs` dùng danh sách cho phép và kiểm tra trước các lỗi hay gặp.

**Dựng ảnh gian hàng:**

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\store\capture.ps1
powershell -ExecutionPolicy Bypass -File .\tools\store\capture.ps1 -Lang en
```

**Cấu trúc:**

```text
manifest.json
pack.mjs                  đóng gói .zip để nộp Chrome Web Store
rules/lock.json           rule DNR chặn (block) điều hướng khi khóa
_locales/en, _locales/vi  tên, mô tả, tooltip theo ngôn ngữ trình duyệt
src/background.js         service worker, nguồn sự thật của trạng thái khóa
src/lib/crypto.js         PBKDF2, so sánh hằng định, sinh mã khôi phục
src/lib/store.js          storage.local (vĩnh viễn) + storage.session (theo phiên)
src/lib/alert.js          gửi email ẩn, cooldown, hàng đợi
src/lib/i18n.js           bảng chuỗi VI/EN
src/lock.*                trang khóa
src/setup.*               thiết lập lần đầu
src/options.*             cài đặt, có cổng xác thực mật khẩu
src/popup.*               popup trên thanh công cụ
server/apps-script.gs     backend gửi mail (Google Apps Script)
test/                     test máy khóa và bảng ngôn ngữ
tools/                    dựng icon và ảnh gian hàng
```

</details>

---

## 🤝 Góp ý và báo lỗi

Gặp lỗi, có ý tưởng hay, hay chỉ muốn khen một câu? Mở một [Issue](https://github.com/chillstudio9x-ops/lock-chrome-extension/issues). Mình đọc hết.

## 📜 Bản quyền

Copyright © 2026 Duong Minh Phuc. Bảo lưu mọi quyền.

Chính sách riêng tư: [PRIVACY.md](PRIVACY.md).

Bạn được **tải về và sử dụng miễn phí**, cho cá nhân hay công việc. Mã nguồn công khai để bạn đọc và kiểm chứng, vì đó là điều tối thiểu một sản phẩm bảo mật nợ người dùng. Repo **không kèm giấy phép mở**: muốn sao chép, sửa đổi, phân phối lại hay phát hành bản dựa trên mã này, vui lòng mở issue hỏi trước.

<div align="center">

<br>

**Nếu thấy hữu ích, hãy để lại một ⭐. Cảm ơn bạn đã ghé qua!** 💚

</div>

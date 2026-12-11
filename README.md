# Lock Chrome

Chrome extension (Manifest V3) khóa phiên duyệt web bằng mật khẩu mỗi khi Chrome khởi động lại.

## Cài đặt

1. Mở `chrome://extensions`.
2. Bật **Developer mode** (góc trên bên phải).
3. **Load unpacked** → chọn thư mục này.
4. Trang thiết lập tự mở. Đặt mật khẩu và **lưu lại mã khôi phục**.

Phím tắt khóa nhanh: `Ctrl + Shift + L` (đổi được ở `chrome://extensions/shortcuts`).

## Tính năng

- Khóa tự động mỗi khi Chrome khởi động lại, khóa thủ công bằng popup hoặc phím tắt.
- Tự khóa khi máy không hoạt động (mặc định 15 phút).
- Chuyển mọi tab sang trang khóa và **khôi phục đúng URL cũ** sau khi mở khóa.
- Chặn điều hướng khi đang khóa bằng `declarativeNetRequest`.
- Mật khẩu băm bằng PBKDF2-HMAC-SHA256, 250.000 vòng, salt ngẫu nhiên.
- Chạm ngưỡng số lần sai bạn đặt: gửi email cảnh báo và bắt chờ 30s, rồi 1p, 5p, 15p, 30p.
- Gợi ý mật khẩu, chỉ hiện khi bấm nút.
- **Mã khôi phục dùng một lần** cho trường hợp quên mật khẩu.
- **Mật khẩu ép buộc**: mở khóa bình thường nhưng lặng lẽ gửi email cảnh báo.
- **Email cảnh báo ẩn** khi nhập sai quá số lần, kèm hàng đợi gửi lại khi mất mạng.
- Nhật ký 20 sự kiện gần nhất trong trang cài đặt.
- Cảnh báo khi extension bị gỡ.
- Song ngữ Việt / Anh, mặc định theo ngôn ngữ trình duyệt, đổi bằng nút cờ ở góc mỗi trang.
- Trang cài đặt dạng ứng dụng: **menu trái 7 mục**, mỗi mục có nút (?) mở hướng dẫn chi tiết.
- Khi đang khóa: chỉ tồn tại một trang khóa, tab mới mở sẽ bị đóng, **mọi tab và cửa sổ ẩn danh bị đóng ngay**.
- **Mục Giới thiệu** mở sẵn khi vào cài đặt: tính năng, cam kết dữ liệu (mật khẩu không lưu, không truyền đi), và giới hạn nói thẳng.
- Trang khóa có đồng hồ và ngày tháng theo ngôn ngữ đang chọn.
- Thước đo độ mạnh khi đặt mật khẩu mới.

## Bật email cảnh báo

Trang cài đặt → **Cảnh báo bảo mật** → mục email có sẵn hướng dẫn 6 bước, tick được từng bước, viết cho người không biết IT. Không bước nào phải sửa code:

1. Bấm **Sao chép code**. Extension tự tạo mã bí mật (Token) ngẫu nhiên, gắn vào code và lưu luôn vào cài đặt.
2. Bấm **Mở Google Apps Script** (mở `script.new`, tức một dự án mới trên [script.google.com](https://script.google.com)).
3. Xóa chữ có sẵn, dán code, Ctrl+S.
4. Bấm **▶ Run**. Hàm `testSendMail` đứng đầu file nên đã được chọn sẵn. Google hỏi quyền → **Authorize access** → chọn tài khoản → màn hình đỏ thì **Advanced** → **Go to … (unsafe)** → **Allow**; trang cài đặt vẽ sẵn năm chỗ bấm này thành hình. Hộp thư nhận được "Thư thử" là đúng.
5. **Deploy → New deployment → Web app**; *Execute as* để nguyên Me, đổi *Who has access* thành **Anyone**.
6. Copy dòng **Web app URL** (`.../exec`), dán vào ô **Địa chỉ nhận cảnh báo**. Extension tự gọi thử địa chỉ (`doGet` không kèm token chỉ trả `LOCKCHROME:alive`, không gửi thư) và báo ngay: đúng, địa chỉ `/dev`, sai dạng, chưa mở cho mọi người, 404, không phải trạm Lock Chrome, hoặc mất mạng. Đúng thì tự tick ô bật. Bấm **Gửi thử**.

Token và khoảng cách giữa hai email nằm trong mục gập **Nâng cao**; cách xử lý lỗi thường gặp nằm trong mục gập **Gặp trục trặc?**. Bấm Sao chép code lần nữa thì dùng lại Token cũ, nên code dán đè luôn khớp với cài đặt. Dán tay [server/apps-script.gs](server/apps-script.gs) thì phải tự đổi `TOKEN` và điền đúng chuỗi đó vào Nâng cao.

Email gửi đi gồm: thời điểm, số lần sai, IP công khai, user agent. **Không** gửi mật khẩu đã nhập, không gửi URL đang mở.

Thư viết sẵn **song ngữ Việt–Anh trong cùng một bản**, không theo ngôn ngữ đang chọn trong extension: cảnh báo có thể tới tay bạn ở một máy khác, một hộp thư dùng chung, hoặc người đọc không phải người đã cài — đoán sai ngôn ngữ ở đó thì thư vô dụng đúng lúc cần đọc nhất. Có bản HTML và bản chữ thuần cho client không dựng HTML.

Extension gửi lên **mã** sự kiện (`failed-attempts`, `duress`, `recovery`, `uninstall`, `test`), Apps Script dựng câu chữ. Nên đổi ngôn ngữ trong extension không cần deploy lại script.

### Vì sao phải kiểm tra địa chỉ ở bước 6

Apps Script trả **HTTP 200 cho cả ba ca hỏng**: sai token (`ignored`), script ném lỗi (`error`), và *Who has access* chưa mở (một trang HTML đăng nhập Google). Vì vậy extension đọc cả **thân phản hồi**, không chỉ mã HTTP — script trả về tiền tố `LOCKCHROME:` để phân biệt. Nút Gửi thử nói rõ cái nào sai thay vì báo xanh rồi để hộp thư trống.

Nếu bạn đã deploy bản script cũ (trả `sent` trần, chưa có tiền tố) thì nó vẫn chạy; deploy lại bản mới để có phép thử `alive` và thông báo lỗi chính xác.

### Hai nút thử, hai việc khác nhau

| Nút | Đi đường nào | Trả lời câu gì |
|---|---|---|
| **Gửi thử** | thẳng ra mạng | endpoint và token có đúng không |
| **Thử cảnh báo thật** | qua công tắc → thời gian chờ → hàng đợi → mạng | cảnh báo thật có đi được không |

Gửi thử chạy mà gõ sai không có mail thì bấm nút thứ hai: nó dừng ở đúng chỗ đang hỏng và nói ra.

### Gửi thử chạy, nhưng cảnh báo thật không tới

Hai nguyên nhân, cả hai đều **không** nằm ở phía Google:

1. **Chưa tick ô "Bật gửi email cảnh báo".** Nút Gửi thử cố ý không xét ô này (để test được trước khi bật), còn cảnh báo thật thì có xét. Dán địa chỉ đúng ở bước 6 thì ô này tự được tick; nếu bạn bỏ tick, trang cài đặt hiện cảnh báo ngay dưới ô.
2. **Thời gian chờ giữa hai cảnh báo** (mặc định 30 phút, chỉnh ở mục Nâng cao). Lần thử thứ hai trong vòng 30 phút bị bỏ qua hoàn toàn. Lưu lại cấu hình email sẽ xóa mốc chờ, nên thử lại ngay sau khi Lưu là được.

Cả hai giờ đều được ghi vào **Nhật ký** trong trang cài đặt: dòng `Cảnh báo email · BỎ QUA — …` nói thẳng lý do. Gõ sai đủ số lần, mở Nhật ký ra xem là biết ngay đang vướng cái nào.

Ngoài ra mục *Cảnh báo email* hiện luôn **lý do lần gửi hỏng gần nhất**. Service worker vẫn nuốt lỗi ở trang khóa — người đứng trước máy không được biết có email hay không — nhưng trang cài đặt đã qua cổng mật khẩu nên nói ra được.

## Hai ngưỡng nhập sai, tách rời

| Cài đặt | Mặc định | Nghĩa |
|---|---|---|
| Số lần sai trước khi **gửi email** | 5 | chạm tới là email đi |
| Số lần sai trước khi **bắt chờ 30 giây** | 5 | chạm tới là đồng hồ đếm ngược chạy |

Tách ra vì chính chủ gõ sai vài lần là bình thường, không đáng bị bắt chờ ngay; còn email thì nên đi sớm. Đặt email = 3 và bắt chờ = 5 thì bạn biết tin trước khi người lạ kịp bị cản. Sai tiếp thì thời gian chờ tăng dần: 1 → 5 → 15 → 30 phút.

## Đóng gói để nộp store

```bash
node pack.mjs          # -> lock-chrome-<version>.zip
```

Đừng zip thư mục bằng chuột phải: `_metadata/` do Chrome sinh ra sẽ đi theo và bị store từ chối, còn `Compress-Archive` của PowerShell 5.1 ghi tên file bằng `\` trong khi đặc tả ZIP bắt buộc `/`. Script tự ghi file zip, đồng thời chặn trước vài lỗi hay gặp: manifest trỏ tới file không có trong gói, version còn `0.x`, mô tả quá 132 ký tự.

## Dựng ảnh gian hàng

```powershell
powershell -ExecutionPolicy Bypass -File toolsstorecapture.ps1
powershell -ExecutionPolicy Bypass -File toolsstorecapture.ps1 -Lang en
```

Ra `tools/store/out/<ngôn ngữ>/`: năm ảnh 1280×800, ô quảng bá 440×280, ô rộng 1400×560 và bốn cỡ biểu tượng. Tất cả dựng từ `tools/store/shots.html` bằng Chrome không giao diện, nên đúng kích thước từng pixel, và dựng lại cả bộ sau khi sửa một chữ mất mười lăm giây.

Sửa chữ: bảng `STR` ở cuối `shots.html`, hai ngôn ngữ nằm cạnh nhau nên không quên được một bên. Sửa bố cục và màu: `shots.css`. Xem trước bằng cách mở thẳng `shots.html`, thêm `?lang=en` để xem bản tiếng Anh.

Thư mục `tools/` **không đi vào gói .zip**: `pack.mjs` dùng danh sách cho phép, file nào không khai ở đó thì không lọt vào gói.

## Cấu trúc

```text
manifest.json
pack.mjs                 đóng gói .zip để nộp Chrome Web Store
rules/lock.json          rule DNR chặn điều hướng khi khóa
src/background.js        service worker, nguồn sự thật của trạng thái khóa
src/lib/crypto.js        PBKDF2, so sánh hằng định, sinh mã khôi phục
src/lib/store.js         storage.local (vĩnh viễn) + storage.session (theo phiên)
src/lib/alert.js         gửi email ẩn, cooldown, hàng đợi
src/lib/i18n.js          bảng chuỗi VI/EN, nút cờ, dịch DOM
src/lock.*               trang khóa
src/setup.*              thiết lập lần đầu
src/options.*            cài đặt, có cổng xác thực mật khẩu
src/popup.*              popup trên thanh công cụ
src/newtab.*             trang tab mới thay thế, để sẵn nhưng không bật (xem đầu file)
server/apps-script.gs    backend gửi mail — bản duy nhất, trang cài đặt đọc thẳng file này
test/lock-engine.test.mjs test máy khóa với chrome.* giả lập
test/i18n.test.mjs       test bảng ngôn ngữ và khóa dịch
tools/store/shots.html   xưởng dựng ảnh gian hàng, chữ VI/EN nằm trong file
tools/store/capture.ps1  chụp từng tấm bằng Chrome không giao diện
```

## Test

```
node test/lock-engine.test.mjs    # 138 kiểm tra máy khóa
node test/i18n.test.mjs           # 7 kiểm tra bảng ngôn ngữ
```

Test máy khóa nạp `src/background.js` thật với `chrome.*` giả lập và chạy qua toàn bộ vòng đời khóa, không cần mở Chrome. Test ngôn ngữ kiểm tra hai bảng VI/EN phủ nhau và mọi khóa dùng trong giao diện đều tồn tại.

## Chặn ẩn danh — bắt buộc

Không có quyền này thì lớp khóa có một lối đi vòng dài đúng một phím tắt: `Ctrl+Shift+N`. Chrome giấu hẳn cửa sổ ẩn danh với extension cho tới khi bạn cho phép, và không API nào tự bật hộ được. Vì vậy **trang thiết lập không cho lưu mật khẩu khi quyền này còn thiếu**.

Bật bằng: `chrome://extensions` → **Chi tiết** ở Lock Chrome → **Cho phép ở chế độ ẩn danh**. Trang thiết lập có sẵn nút mở thẳng tới đó, và nút *Kiểm tra lại* để xác nhận.

Bật rồi thì trong lúc đang khóa:

- Mở cửa sổ ẩn danh mới → đóng ngay.
- Mở tab mới trong cửa sổ ẩn danh đang có → đóng cả cửa sổ đó.
- Tab ẩn danh chưa kịp có URL cũng bị chặn. Trang ẩn danh mặc định không phát request nào nên lớp chặn mạng (DNR) không thấy nó — chỉ sự kiện tab/cửa sổ bắt được, và sự kiện đó chỉ tới khi quyền đã bật.
- Bấm Khóa lúc đang có cửa sổ ẩn danh mở → đóng cửa sổ đó, và **không lưu URL nào của nó**. Tab thường được nhớ để khôi phục sau khi mở khóa; tab ẩn danh thì không, đúng bản chất phiên ẩn danh.

Nếu máy bạn đã tắt hẳn chế độ ẩn danh bằng chính sách thì công tắc kia không tồn tại. Lúc đó trang thiết lập cho bỏ qua sau hai lần kiểm tra — lớp khóa vẫn chạy, chỉ là không còn gì để chặn.

Đã cài rồi mà thiếu quyền: sau mỗi lần mở khóa đầu tiên trong phiên, extension mở thẳng trang bật quyền. Màn hình khóa thì không nói gì về việc này — nói tức là chỉ đường thoát cho người lạ.

## Phím tắt không hoạt động?

Theo thứ tự hay gặp nhất:

1. **Bị extension khác chiếm.** Mở Cài đặt → mục *Khóa tự động* → xem ô *Phím tắt khóa nhanh*. Nếu ghi "chưa được gán" thì `Ctrl+Shift+L` đã thuộc về extension khác. Bấm **Đổi phím tắt** rồi gán tổ hợp khác.
2. **Đang đứng ở tab `chrome://`.** Chrome không cho phím tắt của bất kỳ extension nào chạy trên trang `chrome://` và Chrome Web Store. Click vào một trang web bình thường rồi bấm lại.
3. **Đang khóa sẵn.** Bấm phím tắt lúc đã khóa thì đương nhiên không có gì xảy ra.
4. **Vừa Load unpacked lại.** Chrome đôi khi giữ ràng buộc cũ; kiểm tra tại `chrome://extensions/shortcuts`.

## Giới hạn bảo mật — đọc trước khi tin tưởng

Extension này là **lớp chắn chống người tò mò**, không phải bảo mật thật. Vẫn có thể vượt qua bằng:

- Khởi động Chrome với tham số `--disable-extensions`.
- Dùng profile Chrome khác, chế độ khách, hoặc trình duyệt khác.
- Vào `chrome://extensions` tắt extension (extension không được phép chạy script trên trang `chrome://` nên chỉ đóng được tab sau khi nó đã mở).
- Đọc thẳng file profile Chrome trên ổ đĩa.

Muốn bảo mật thật: mật khẩu tài khoản Windows + khóa màn hình + BitLocker.

### Vì sao cần quyền `<all_urls>`

Hành động `redirect` của `declarativeNetRequest` yêu cầu host permission cho mọi URL. Extension không đọc nội dung trang, không chạy content script, không gửi URL nào ra ngoài.

## Bản quyền

Copyright © 2026 Duong Minh Phuc. Bảo lưu mọi quyền.

Mã nguồn công khai để bạn đọc và kiểm chứng — đó là điều tối thiểu một sản phẩm bảo mật nợ người dùng. Nhưng công khai không phải là giấy phép: repo này **không kèm giấy phép mở**, nên mặc định của luật bản quyền được áp dụng. Bạn được xem và tự build để dùng riêng; sao chép, sửa đổi, phân phối lại hay phát hành bản dựa trên mã này cần xin phép trước.

Muốn dùng cho việc gì đó, cứ mở issue hỏi.

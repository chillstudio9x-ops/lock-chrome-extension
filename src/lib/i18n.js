// Song ngữ VI/EN. Không dùng _locales của Chrome vì ngôn ngữ ở đó khóa theo
// ngôn ngữ trình duyệt, người dùng không tự đổi được.
// Mặc định: trình duyệt tiếng Việt -> vi, còn lại -> en.

export const LANGS = ['vi', 'en'];

const STRINGS = {
  vi: {
    'app.name': 'Lock Chrome',

    /* --- trang khóa --- */
    'lock.title': 'Chrome đang khóa',
    'lock.password': 'Mật khẩu',
    'lock.unlock': 'Mở khóa',
    'lock.unlocking': 'Đang mở…',
    'lock.wrong': 'Mật khẩu chưa đúng.',
    'lock.cooldown': 'Hãy chờ {time} rồi thử lại.',
    'lock.hint_btn': 'Xem gợi ý',
    'lock.hint_prefix': 'Gợi ý: {hint}',
    'lock.recovery_btn': 'Dùng mã khôi phục',
    'lock.recovery_label': 'Mã khôi phục',
    'lock.recovery_submit': 'Xác nhận',
    'lock.recovery_wrong': 'Mã khôi phục chưa đúng.',
    'lock.recovery_ok': 'Đã mở. Hãy đặt mật khẩu mới.',
    'time.ms': '{m} phút {s} giây',
    'time.s': '{s} giây',

    /* --- thiết lập lần đầu --- */
    'setup.title': 'Thiết lập Lock Chrome',
    /* --- hero + ba trụ cột, dùng chung trang thiết lập và mục Giới thiệu --- */
    'hero.badge': 'Khóa trình duyệt',
    'hero.title': 'Khóa Chrome **trong 10 giây**',
    'hero.sub': 'Chrome đang giữ sẵn mật khẩu và các phiên đăng nhập của bạn. Đặt một lớp khóa trước chúng.',

    'pillar.local_title': '100% trên máy bạn',
    'pillar.local_body': 'Mật khẩu không rời khỏi máy này, không tài khoản, không đồng bộ, không máy chủ nào của chúng tôi. Email cảnh báo cũng gửi bằng Gmail của chính bạn, do bạn tự nối.',
    'pillar.simple_title': 'Đơn giản và miễn phí',
    'pillar.simple_body': 'Gõ mật khẩu hai lần là xong, dùng được ngay. Miễn phí hoàn toàn: không quảng cáo, không bản trả phí, không tính năng nào bị khóa.',
    'pillar.whole_title': 'Toàn vẹn',
    'pillar.whole_1': 'Chặn cửa sổ và tab ẩn danh mới',
    'pillar.whole_2': 'Nhật ký ai đã thử mở, lúc nào',
    'pillar.whole_3': 'Email cảnh báo khi có người gõ sai',

    'step.password': 'Đặt mật khẩu',
    'step.code': 'Cất mã khôi phục',
    'setup.more': 'Cài đặt nâng cao — bỏ qua cũng được',

    /* --- ủng hộ tác giả --- */
    'sec.support': 'Ủng hộ tôi',
    'support.title': 'Extension này miễn phí và sẽ luôn miễn phí',
    'support.body': 'Không quảng cáo, không bản trả phí, không thu thập gì để bán. Nếu nó có ích cho bạn, một ly cà phê là quá đủ.',
    'support.momo_title': 'MoMo — chỉ dùng ở Việt Nam',
    'support.momo_name': 'DUONG MINH PHUC',
    'support.momo_hint': 'Mở MoMo hoặc app ngân hàng bất kỳ rồi quét mã trên.',
    'support.qr_missing': 'Chưa có ảnh mã QR. Lưu ảnh MoMo thành `icons/momo-qr.png` rồi tải lại extension.',
    'support.bmc_title': 'Buy Me a Coffee',
    'support.bmc_body': 'Thẻ Visa, Mastercard và PayPal — dùng được ở mọi nơi.',
    'support.bmc_btn': 'Mời tôi một ly cà phê',
    'support.note': 'Ủng hộ hay không thì extension vẫn chạy y như nhau. Không có tính năng nào bị khóa sau nút này.',

    'setup.password': 'Mật khẩu (ít nhất 6 ký tự)',
    'setup.confirm': 'Nhập lại mật khẩu',
    'setup.hint_toggle': 'Bật gợi ý mật khẩu. Gợi ý chỉ hiện khi bạn bấm nút trên trang khóa.',
    'setup.hint_ph': 'Ví dụ: tên con mèo + năm sinh',
    'setup.idle': 'Tự khóa khi không dùng',
    'setup.attempts': 'Số lần nhập sai trước khi gửi email cảnh báo',
    'setup.startup': 'Khóa mỗi lần Chrome mở lại',
    'setup.submit': 'Lưu và tạo mã khôi phục',
    'setup.code_intro': 'Mã này chỉ hiện một lần. Quên mật khẩu thì đây là cách duy nhất để vào lại.',
    'setup.copy': 'Sao chép mã',
    'setup.copy_ok': 'Đã sao chép',
    'setup.copy_fail': 'Không sao chép được, hãy chép tay',
    'setup.saved_check': 'Tôi đã lưu mã này ở nơi khác, ngoài trình duyệt.',
    'setup.done': 'Xong',
    'setup.warn': 'Đây là lớp khóa trong Chrome, không thay cho mật khẩu máy tính. Người quản trị máy vẫn có cách đi vòng.',
    /* Cổng quyền ẩn danh. Bắt buộc, vì thiếu nó thì Ctrl+Shift+N là lối đi vòng. */
    'setup.incognito_need': 'Còn một bước bắt buộc: cho phép Lock Chrome chạy ở chế độ ẩn danh. Chưa bật thì Chrome giấu hẳn cửa sổ ẩn danh với extension, và bất kỳ ai cũng mở được một cửa sổ ẩn danh để đi vòng qua màn hình khóa.',
    'setup.incognito_open': 'Mở trang bật quyền',
    'setup.incognito_recheck': 'Tôi đã bật, kiểm tra lại',
    'setup.incognito_after_open': 'Ở tab vừa mở, kéo xuống và bật "Cho phép ở chế độ ẩn danh", rồi quay lại đây bấm Kiểm tra lại.',
    'setup.incognito_ok': 'Đã bật. Cửa sổ ẩn danh sẽ bị đóng khi đang khóa.',
    'setup.incognito_still_off': 'Vẫn chưa thấy quyền này. Hãy kiểm tra đúng mục Lock Chrome trong chrome://extensions.',
    'setup.incognito_skip': 'Máy này không có công tắc đó — tiếp tục mà không chặn ẩn danh',
    'setup.incognito_acked': 'Đã ghi nhận. Lớp khóa vẫn chạy, nhưng cửa sổ ẩn danh sẽ KHÔNG bị chặn.',
    'setup.err_incognito': 'Hãy bật quyền chạy ở chế độ ẩn danh trước khi lưu.',
    'setup.err_short': 'Mật khẩu cần ít nhất 6 ký tự.',
    'setup.err_mismatch': 'Hai ô mật khẩu chưa giống nhau.',
    'setup.err_hint_empty': 'Bạn bật gợi ý nhưng chưa nhập nội dung.',
    'setup.err_hint_contains': 'Gợi ý không nên chứa chính mật khẩu.',

    'pw.label': 'Độ mạnh',
    'pw.1': 'Yếu',
    'pw.2': 'Trung bình',
    'pw.3': 'Khá',
    'pw.4': 'Mạnh',

    /* --- khung cài đặt --- */
    'opt.title': 'Cài đặt Lock Chrome',
    'opt.gate_title': 'Nhập mật khẩu',
    'opt.gate_label': 'Mật khẩu',
    'opt.gate_submit': 'Vào cài đặt',
    'opt.empty_title': 'Chưa thiết lập',
    'opt.empty_body': 'Bạn chưa đặt mật khẩu cho Lock Chrome.',
    'opt.empty_btn': 'Thiết lập ngay',
    'opt.force_note': 'Bạn vừa vào bằng mã khôi phục. Hãy đặt mật khẩu mới ở mục Mật khẩu.',
    'opt.version': 'Phiên bản {v}',

    'sec.about': 'Giới thiệu',
    'sec.lock': 'Khóa tự động',
    'sec.security': 'Cảnh báo bảo mật',
    'sec.password': 'Mật khẩu',
    'sec.recovery': 'Mã khôi phục',
    'sec.log': 'Nhật ký',
    'sec.reset': 'Đặt lại dữ liệu',

    /* --- khóa tự động --- */
    'opt.startup': 'Khóa mỗi lần Chrome mở lại',
    'opt.idle': 'Tự khóa khi không dùng',
    'opt.shortcut': 'Phím tắt khóa nhanh',
    'opt.shortcut_none': 'chưa được gán',
    'opt.shortcut_btn': 'Đổi phím tắt',
    'opt.shortcut_copied': 'Đã chép địa chỉ, dán vào thanh địa chỉ của Chrome.',
    'opt.incognito_title': 'Cửa sổ ẩn danh',
    'opt.incognito_btn': 'Mở trang bật quyền',
    'pop.incognito_warn': 'Cửa sổ ẩn danh chưa bị chặn',
    'opt.incognito_note': 'Cửa sổ ẩn danh hiện chưa bị chặn. Mở chrome://extensions, bấm Chi tiết ở Lock Chrome rồi bật "Cho phép ở chế độ ẩn danh".',

    /* --- cảnh báo bảo mật --- */
    'opt.attempts': 'Số lần nhập sai trước khi gửi email cảnh báo',
    'opt.lockout_after': 'Số lần nhập sai trước khi bắt chờ 30 giây',
    'opt.hint_toggle': 'Bật gợi ý mật khẩu',
    'opt.hint_ph': 'Nội dung gợi ý',
    'opt.email_title': 'Gửi email cho bạn khi có người nhập sai',
    'opt.email_toggle': 'Bật gửi email cảnh báo',
    'opt.email_off_warn': 'Bạn đã dán địa chỉ nhưng **chưa tick ô trên**, nên khi có người nhập sai sẽ không có thư nào được gửi. Tick ô rồi bấm Lưu cài đặt.',
    'opt.email_endpoint': 'Địa chỉ nhận cảnh báo (Web app URL)',
    'opt.email_token': 'Mã bí mật (Token). Tự tạo khi bạn bấm Sao chép code, không cần sửa',
    'opt.email_cooldown': 'Khoảng cách tối thiểu giữa hai email (phút)',
    'opt.email_advanced': 'Nâng cao',
    'opt.email_trouble': 'Gặp trục trặc?',
    'opt.test': 'Gửi thử',
    'opt.test_real': 'Thử cảnh báo thật',
    'opt.test_note': '**Gửi thử** kiểm tra địa chỉ và gửi một thư thử. **Thử cảnh báo thật** làm đúng như khi có người nhập sai: dùng khi Gửi thử có thư mà nhập sai lại không có.',
    'opt.test_real_ok': 'Cảnh báo thật đã đi. Kiểm tra hộp thư.',
    'opt.test_real_fail': 'Cảnh báo thật chưa đi được: {error}',
    'opt.copy_script': 'Sao chép code',
    'opt.copy_script_ok': 'Đã sao chép. Mã bí mật đã gắn sẵn trong code.',
    'opt.open_script': 'Mở Google Apps Script',
    'check.checking': 'Đang kiểm tra địa chỉ…',
    'check.ok': 'Địa chỉ đúng và đang chạy. Bấm Gửi thử rồi mở hộp thư.',
    'check.dev': 'Đây là địa chỉ /dev, chỉ dùng được trong trang soạn code. Copy dòng Web app URL kết thúc bằng /exec.',
    'check.shape': 'Đây không phải địa chỉ Apps Script. Địa chỉ đúng bắt đầu bằng https://script.google.com/ và kết thúc bằng /exec.',
    'check.not_public': 'Địa chỉ chưa mở cho mọi người. Trong Apps Script: Deploy → Manage deployments → Edit → Who has access = Anyone → Deploy.',
    'check.not_found': 'Không tìm thấy địa chỉ này (404). Copy lại dòng Web app URL.',
    'check.other': 'Địa chỉ có trả lời nhưng không phải trạm gửi thư Lock Chrome. Có thể code dán vào chưa đủ: xem mục Gặp trục trặc.',
    'check.offline': 'Không kết nối được tới địa chỉ này. Kiểm tra mạng rồi dán lại.',
    'opt.alert_status': 'Lần gửi gần nhất: {info}',
    'opt.alert_last_error': 'Lần gửi hỏng gần nhất ({time}): {error}',
    'opt.alert_never': 'chưa gửi lần nào',
    'opt.alert_sent': 'đã gửi lúc {time}',
    'opt.alert_queued': 'còn {n} email đang chờ gửi lại',

    'opt.save': 'Lưu cài đặt',
    'opt.saved': 'Đã lưu.',
    'opt.save_fail': 'Chưa lưu được.',
    'opt.sending': 'Đang gửi…',
    'opt.test_ok': 'Đã gửi. Kiểm tra hộp thư.',
    'opt.test_fail': 'Gửi không thành công: {error}',

    /* --- mật khẩu --- */
    'opt.old_password': 'Mật khẩu hiện tại',
    'opt.old_password_skip': 'Không cần, bạn đã dùng mã khôi phục',
    'opt.new_password': 'Mật khẩu mới',
    'opt.new_confirm': 'Nhập lại mật khẩu mới',
    'opt.change': 'Đổi mật khẩu',
    'opt.change_ok': 'Đã đổi mật khẩu. Mã khôi phục mới nằm ở mục Mã khôi phục.',
    'opt.duress_state': 'Mật khẩu khẩn cấp: {state}',
    'opt.duress_ph': 'Mật khẩu khẩn cấp',
    'opt.duress_save': 'Lưu mật khẩu khẩn cấp',
    'opt.duress_on': 'Đã bật mật khẩu khẩn cấp.',
    'opt.duress_off': 'Đã tắt mật khẩu khẩn cấp.',
    'opt.state_on': 'đang bật',
    'opt.state_off': 'chưa đặt',

    /* --- mã khôi phục --- */
    'opt.recovery_state': 'Trạng thái: {state}',
    'opt.recovery_valid': 'còn dùng được',
    'opt.recovery_used': 'đã dùng rồi, nên tạo mã mới',
    'opt.recovery_new': 'Tạo mã khôi phục mới',
    'opt.recovery_note': 'Mã cũ không còn dùng được. Hãy lưu mã này lại, nó không hiện lại lần nữa.',

    /* --- nhật ký & đặt lại --- */
    'opt.log_empty': 'Chưa có gì được ghi lại.',
    'opt.reset': 'Đặt lại extension về ban đầu',
    'opt.reset_arm': 'Bấm lần nữa để đặt lại',
    'opt.reset_warn': 'Việc này xóa mật khẩu, cài đặt và nhật ký trên máy này, rồi quay về màn hình thiết lập.',

    /* --- popup --- */
    'pop.locked': 'Đang khóa',
    'pop.unlocked': 'Đang mở',
    'pop.unconfigured': 'Chưa đặt mật khẩu',
    'pop.lock': 'Khóa ngay',
    'pop.setup': 'Thiết lập',
    'pop.options': 'Cài đặt',
    'pop.shortcut': 'Phím tắt: {key}',
    'pop.shortcut_none': 'Phím tắt chưa được gán',

    /* --- giá trị chọn --- */
    'idle.off': 'Tắt',
    'idle.5': '5 phút',
    'idle.15': '15 phút',
    'idle.30': '30 phút',
    'idle.60': '1 giờ',
    'att.3': '3 lần',
    'att.5': '5 lần',
    'att.10': '10 lần',

    /* --- nhật ký --- */
    'log.setup': 'Thiết lập lần đầu',
    'log.lock': 'Khóa',
    'log.unlock': 'Mở khóa',
    'log.failed': 'Nhập sai mật khẩu',
    'log.password-changed': 'Đổi mật khẩu',
    'log.recovery-regenerated': 'Tạo mã khôi phục mới',
    'log.alert': 'Cảnh báo email',
    'reason.startup': 'Chrome mở lại',
    'reason.idle': 'không dùng máy',
    'reason.hotkey': 'phím tắt',
    'reason.popup': 'bấm Khóa ngay',
    'reason.manual': 'thủ công',
    'reason.password': 'mật khẩu',
    'reason.recovery': 'mã khôi phục',
    /* Kết quả xếp hàng cảnh báo. Nói thẳng lý do bỏ qua, vì đây là chỗ duy
       nhất người dùng tra được khi "gõ sai đủ số lần mà không thấy mail". */
    'reason.queued': 'đã xếp hàng gửi',
    'reason.off': 'BỎ QUA — ô "Gửi email cảnh báo" chưa được tick',
    'reason.cooldown': 'BỎ QUA — còn trong thời gian chờ giữa hai cảnh báo',
    'reason.error': 'lỗi khi xếp hàng',

    /* --- lỗi --- */
    'err.password-too-short': 'Mật khẩu cần ít nhất 6 ký tự.',
    'err.wrong-current-password': 'Mật khẩu hiện tại chưa đúng.',
    'err.wrong-password': 'Mật khẩu chưa đúng.',
    'err.duress-same-as-master': 'Mật khẩu khẩn cấp phải khác mật khẩu chính.',
    'err.no-endpoint': 'Bạn chưa dán địa chỉ nhận cảnh báo.',
    'err.alert-off': 'Ô "Bật gửi email cảnh báo" chưa được tick, nên cảnh báo thật không bao giờ được xếp hàng.',
    'err.alert-cooldown': 'Còn trong thời gian chờ giữa hai cảnh báo. Mở mục Nâng cao, đặt khoảng cách tối thiểu về 0 rồi thử lại.',
    'err.alert-error': 'Không xếp hàng được, có lẽ storage đang lỗi.',
    'err.send-failed': 'Đã xếp hàng nhưng gửi không thành công.',
    /* Ba ca này Apps Script đều trả về HTTP 200, phải đọc thân phản hồi mới biết. */
    'err.bad-token': 'Sai mã bí mật: code trên Google là bản cũ. Xem cách sửa trong mục Gặp trục trặc.',
    'err.endpoint-not-public': 'Địa chỉ chưa mở cho mọi người. Trong Apps Script: Deploy → Manage deployments → Edit → Who has access = Anyone → Deploy.',
    'err.script-error': 'Trạm gửi thư gặp lỗi khi gửi. Trong Apps Script, mở mục Executions ở thanh bên trái để xem lỗi.',
    'err.bad-endpoint': 'Địa chỉ này không phải trạm gửi thư Lock Chrome. Copy lại dòng Web app URL kết thúc bằng /exec.',
    'err.locked-out': 'Phiên làm việc đã hết hạn, hãy nhập lại mật khẩu.',
    'err.unknown': 'Chưa rõ nguyên nhân.',

    /* --- hướng dẫn (?) --- */
    'help.startup': [
      'Khi bật, mọi tab sẽ chuyển sang trang khóa ngay lúc Chrome mở lại, kể cả tab được khôi phục từ lần trước.',
      'Địa chỉ từng tab được nhớ lại và trả về đúng chỗ cũ sau khi bạn mở khóa.',
      'Khi đang khóa, mở tab mới cũng không được: tab vừa mở sẽ bị đóng và bạn quay lại trang khóa.'
    ],
    'help.idle': [
      'Tính theo thời gian bạn không chạm chuột và bàn phím trên cả máy, không riêng gì Chrome.',
      'Chrome báo trạng thái này mỗi 15 giây một lần nên thời điểm khóa có thể lệch vài giây.',
      'Chọn Tắt nếu bạn hay đọc lâu mà không chạm chuột.'
    ],
    'help.shortcut': [
      'Mặc định là `Ctrl+Shift+L`. Nếu ô bên cạnh ghi "chưa được gán" thì phím này đang bị extension khác dùng.',
      'Bấm Đổi phím tắt để mở trang `chrome://extensions/shortcuts`, tìm dòng Lock Chrome, bấm vào ô phím rồi gõ tổ hợp mới.',
      'Phím tắt không chạy khi bạn đang ở tab `chrome://` hoặc Chrome Web Store. Đây là quy định của Chrome cho mọi extension. Hãy bấm vào một trang web bình thường rồi thử lại.',
      'Đang khóa sẵn thì bấm phím tắt cũng không có gì thay đổi.'
    ],
    'help.incognito': [
      'Khi đang khóa, cửa sổ ẩn danh mới mở sẽ bị đóng ngay.',
      'Việc này chỉ chạy được nếu bạn cho phép extension hoạt động ở chế độ ẩn danh.',
      'Mở `chrome://extensions`, bấm **Chi tiết** ở Lock Chrome, rồi bật **Cho phép ở chế độ ẩn danh**.'
    ],
    'help.attempts': [
      'Số lần gõ sai liên tiếp trước khi extension gửi email cảnh báo.',
      'Để thấp hơn ngưỡng bắt chờ ở dưới thì email đi sớm, trước lúc người lạ bị đồng hồ đếm ngược cản lại — bạn biết sớm hơn.',
      'Không bật email thì ô này không có tác dụng gì.'
    ],
    'help.lockout': [
      'Số lần gõ sai liên tiếp trước khi extension bắt chờ 30 giây.',
      'Tách khỏi ngưỡng email ở trên là có lý do: chính bạn cũng gõ sai vài lần là bình thường, không việc gì phải bắt chờ ngay. Còn email thì nên đi sớm.',
      'Sai tiếp thì thời gian chờ tăng dần: 1 phút, 5 phút, 15 phút, rồi 30 phút.',
      'Thời gian chờ được ghi lại trên máy, tắt Chrome mở lại vẫn phải chờ cho hết.'
    ],
    'help.hint': [
      'Gợi ý không tự hiện. Người dùng phải bấm nút Xem gợi ý trên trang khóa.',
      'Viết gợi ý chỉ mình bạn hiểu. "mật khẩu wifi nhà cũ" thì tốt, "ngày sinh của tôi" thì không.',
      'Gợi ý không phải cách khôi phục. Quên hẳn mật khẩu thì dùng mã khôi phục.'
    ],
    'help.email': [
      'Extension không tự gửi email được. Bạn dựng một "trạm gửi thư" nhỏ, miễn phí trên Google, chạy bằng chính Gmail của bạn. Làm một lần, khoảng 5 phút, không cần biết lập trình.',
      'Email gồm: thời điểm, số lần sai, địa chỉ IP, thiết bị. Không gửi mật khẩu vừa nhập, không gửi danh sách tab.',
      'Người ngồi trước máy không thấy dấu hiệu nào của việc này.'
    ],
    /* --- ảnh dựng lại hai màn hình khó nhất --- */

    'shot.deploy_title': 'Cấu hình triển khai',
    'shot.deploy_type': 'Loại triển khai',
    'shot.deploy_note': 'Chỉ cần đổi ô được đánh dấu, ô Execute as để nguyên **Me**. Để Who has access khác **Anyone** thì extension không gọi tới được, đây là lỗi hay gặp nhất.',

    'shot.incog_details': 'Chi tiết',
    'shot.incog_perm': 'Quyền của tiện ích',
    'shot.incog_toggle': 'Cho phép ở chế độ ẩn danh',
    'shot.incog_files': 'Cho phép truy cập URL tệp',
    'shot.incog_site': 'Quyền truy cập trang web',
    'shot.incog_note': 'Kéo xuống giữa trang Chi tiết. Bốn dòng ở đó trông giống nhau — dòng cần gạt là dòng được đánh dấu.',

    /* --- tiến độ hướng dẫn --- */
    'opt.steps_progress': 'Bước {n}/{total}',
    'opt.steps_done': 'Xong cả {total} bước',
    'opt.step_toggle': 'Đánh dấu bước {n} đã xong',
    'help.email_steps': [
      'Bấm nút **Sao chép code** ngay dưới đây. Mã bí mật được tạo và gắn sẵn vào code, bạn không phải sửa gì.',
      'Bấm **Mở Google Apps Script**. Đăng nhập Gmail nếu Google hỏi. Một trang soạn code mới sẽ mở ra.',
      'Trong trang đó: bấm **Ctrl+A** rồi **Delete** để xóa chữ có sẵn, bấm **Ctrl+V** để dán code, rồi bấm **Ctrl+S** để lưu.',
      'Bấm nút **▶ Run** ở thanh phía trên code. Google sẽ hỏi quyền gửi thư: bấm lần lượt 5 chỗ như hình dưới. Xong thì hộp thư của bạn nhận được một thư "Thư thử", vậy là đúng.',
      'Bấm nút xanh **Deploy** ở góc trên bên phải → **New deployment**. Bấm hình bánh răng ⚙ → chọn **Web app**. Đổi ô Who has access thành **Anyone**, rồi bấm **Deploy**.',
      'Bấm **Copy** dưới dòng Web app URL, rồi dán vào ô **Địa chỉ nhận cảnh báo** ngay bên dưới. Extension tự kiểm tra; thấy dòng báo xanh thì bấm **Gửi thử** và mở hộp thư.'
    ],
    /* --- màn hình Google hỏi quyền, bước 4 vẽ thành hình --- */
    'oauth.title': 'Màn hình hỏi quyền trông như sau',
    'oauth.lead': 'Đây là chỗ nhiều người dừng lại, vì Google hiện một màn hình đỏ trông y như đang ngăn bạn. Thứ tự bấm:',
    'oauth.url': 'accounts.google.com — Sign in with Google',
    'oauth.s1_ui': 'Authorize access',
    'oauth.s1_say': 'bấm nút xanh này',
    'oauth.s2_ui': 'Chọn tài khoản Gmail của bạn',
    'oauth.s2_say': 'tài khoản sẽ đứng tên gửi mail',
    'oauth.warn_head': 'Google hasn’t verified this app',
    'oauth.warn_body': 'Màn hình đỏ hiện ra ở đây. Đừng bấm "Back to safety".',
    'oauth.s3_ui': 'Advanced',
    'oauth.s3_say': 'bấm dòng này, ở góc dưới bên trái',
    'oauth.s3_note': 'Bấm xong mới mọc thêm một dòng ở dưới cùng:',
    'oauth.s4_ui': 'Go to <tên dự án của bạn> (unsafe)',
    'oauth.s4_say': 'bấm dòng vừa mọc ra',
    'oauth.s5_ui': 'Allow',
    'oauth.s5_say': 'xong. Màn hình này chỉ hiện một lần',
    'oauth.unsafe_head': 'Chữ (unsafe) ở đây nghĩa là gì',
    'oauth.unsafe_why': [
      'Nó chỉ có nghĩa **Google chưa duyệt** script này, không có nghĩa script có hại.',
      'Google chỉ duyệt những app công khai xin quyền của người lạ. Script của bạn không công khai, không ai ngoài bạn dùng nó.',
      '**Bạn là người viết nó** — code nằm ngay trước mắt bạn, bạn vừa dán vào.',
      'Nó **chạy bằng tài khoản của bạn** và **chỉ gửi mail cho bạn**. Không gửi đi đâu khác.'
    ],

    /* --- Gặp trục trặc? / Something not working? --- */
    'help.email_warn': [
      'Bước 4 không thấy "Thư thử": xem thư mục **Spam**. Vẫn không có thì nhìn ô cạnh nút Run: phải là **testSendMail**. Chọn lại rồi bấm Run.',
      'Báo **chưa mở cho mọi người**: trong Apps Script bấm **Deploy → Manage deployments**, bấm biểu tượng cây bút (Edit), đổi Who has access thành **Anyone**, bấm **Deploy**.',
      'Báo **không tìm thấy (404)** hoặc **địa chỉ /dev**: bạn copy nhầm dòng. Lấy dòng Web app URL kết thúc bằng `/exec`.',
      'Báo **sai mã bí mật**: code trên Google là bản cũ. Bấm **Sao chép code** lần nữa, dán đè vào Apps Script, Ctrl+S, rồi **Deploy → Manage deployments** → **Edit** → ô Version chọn **New version** → **Deploy**.',
      'Mỗi lần sửa code trên Google đều phải làm bước **New version** như trên thì mới có hiệu lực.',
      'Gửi thử có thư mà nhập sai lại không có: kiểm ô **Bật gửi email cảnh báo** đã tick chưa, rồi bấm **Thử cảnh báo thật**.',
      'Giao diện Google của bạn là tiếng Việt: các nút nằm đúng chỗ như hướng dẫn, chỉ khác chữ.',
      'Gmail thường cho gửi khoảng 100 thư mỗi ngày. Mất mạng thì thư chờ và tự gửi lại trong 5 phút sau khi có mạng.'
    ],
    'help.change_password': [
      'Đổi mật khẩu sẽ tạo mã khôi phục mới và bỏ mã cũ. Nhớ lưu mã mới.',
      'Mật khẩu khẩn cấp cũng bị xóa theo, vì nó gắn với mật khẩu cũ. Hãy đặt lại nếu bạn đang dùng.'
    ],
    'help.duress': [
      'Đây là mật khẩu thứ hai. Nhập nó thì Chrome mở khóa y như bình thường, nhưng một email cảnh báo được gửi đi lặng lẽ.',
      'Dùng khi có người đứng cạnh bắt bạn mở máy, hoặc khi bạn muốn biết có ai nhìn lúc mình gõ mật khẩu.',
      'Nhật ký cố ý không ghi lại lần mở bằng mật khẩu này, vì người vừa mở khóa sẽ đọc được nhật ký.',
      'Để trống ô rồi bấm lưu là tắt.'
    ],
    'help.recovery': [
      'Mã khôi phục là cách duy nhất vào lại khi quên mật khẩu, vì mật khẩu chỉ nằm trên máy bạn và không ai đặt lại hộ được.',
      'Mã dùng được đúng một lần. Dùng xong, extension bắt bạn đặt mật khẩu mới và cấp mã mới.',
      'Hãy lưu mã ở ngoài trình duyệt: giấy, điện thoại, hoặc nơi bạn giữ mật khẩu khác.'
    ],
    'help.log': [
      'Chỉ giữ 20 việc gần nhất, nằm trên máy và không gửi đi đâu.',
      'Dùng để xem có ai mở máy lúc bạn vắng không.'
    ],
    'help.reset': [
      'Đặt lại sẽ xóa mật khẩu, mã khôi phục, cài đặt email và nhật ký trên máy này.',
      'Extension quay về màn hình thiết lập như lúc mới cài. Không lấy lại được dữ liệu cũ.'
    ],

    /* --- trang giới thiệu --- */
    'about.lead': 'Chrome giữ sẵn mật khẩu và phiên đăng nhập của bạn. Lock Chrome thêm một lớp khóa vào đó.',
    'about.features_title': 'Extension làm gì',
    'about.features': [
      'Khóa lại mỗi lần Chrome mở lại.',
      'Khóa ngay bằng `Ctrl+Shift+L`, hoặc tự khóa khi bạn rời máy một lúc.',
      'Mọi tab chuyển sang trang khóa, không ai đọc được tiêu đề tab của bạn.',
      'Mở khóa xong, các tab quay về đúng trang cũ.',
      'Nhập sai nhiều lần thì phải chờ mới nhập tiếp được, và bạn nhận được email báo.',
      'Quên mật khẩu thì dùng mã khôi phục đã lưu lúc cài.'
    ],
    'about.privacy_title': 'Dữ liệu của bạn',
    'about.privacy': [
      'Mật khẩu **không được lưu lại**. Máy chỉ giữ một chuỗi băm, không đọc ngược ra mật khẩu được.',
      'Mật khẩu **không gửi đi đâu**: không lên đám mây, không đồng bộ giữa các máy, không tới người làm extension.',
      'Không cần tài khoản, không cần đăng nhập.',
      'Email cảnh báo gửi từ tài khoản Google của bạn, tới hộp thư của bạn. Chúng tôi không thấy nó.',
      'Nhật ký nằm trên máy và không gửi đi đâu.'
    ],
    'about.limits_title': 'Extension không làm gì',
    'about.limits': [
      'Đây là lớp khóa trong Chrome, không thay cho mật khẩu máy tính.',
      'Người rành máy vẫn có thể tắt extension hoặc mở một trình duyệt khác.',
      'Dùng kèm mật khẩu Windows và khóa màn hình thì chắc hơn.'
    ],

    /* --- nhãn trong code Apps Script sao chép ra --- */

    /* --- nội dung email --- */

    'lang.vi': 'Tiếng Việt',
    'lang.en': 'English'
  },

  en: {
    'app.name': 'Lock Chrome',

    'lock.title': 'Chrome is locked',
    'lock.password': 'Password',
    'lock.unlock': 'Unlock',
    'lock.unlocking': 'Opening…',
    'lock.wrong': 'That password is not right.',
    'lock.cooldown': 'Wait {time} and try again.',
    'lock.hint_btn': 'Show hint',
    'lock.hint_prefix': 'Hint: {hint}',
    'lock.recovery_btn': 'Use recovery code',
    'lock.recovery_label': 'Recovery code',
    'lock.recovery_submit': 'Confirm',
    'lock.recovery_wrong': 'That recovery code is not right.',
    'lock.recovery_ok': 'Unlocked. Please set a new password.',
    'time.ms': '{m}m {s}s',
    'time.s': '{s}s',

    'setup.title': 'Set up Lock Chrome',
    /* --- hero + the three pillars, shared by setup and the About section --- */
    'hero.badge': 'Browser lock',
    'hero.title': 'Lock Chrome **in 10 seconds**',
    'hero.sub': 'Chrome is holding your saved passwords and signed-in sessions right now. Put a lock in front of them.',

    'pillar.local_title': '100% on your machine',
    'pillar.local_body': 'Your password never leaves this computer. No account, no sync, no server of ours. Alert emails go through your own Gmail, wired up by you.',
    'pillar.simple_title': 'Simple and free',
    'pillar.simple_body': 'Type a password twice and you are done. Free for good: no ads, no paid tier, nothing held back behind a paywall.',
    'pillar.whole_title': 'Complete',
    'pillar.whole_1': 'Blocks new incognito windows and tabs',
    'pillar.whole_2': 'Log of who tried to open it, and when',
    'pillar.whole_3': 'Alert email when someone types it wrong',

    'step.password': 'Set a password',
    'step.code': 'Save the recovery code',
    'setup.more': 'Advanced settings — fine to skip',

    /* --- support the author --- */
    'sec.support': 'Support me',
    'support.title': 'This extension is free and always will be',
    'support.body': 'No ads, no paid tier, nothing collected to sell. If it saved you some trouble, a coffee more than covers it.',
    'support.momo_title': 'MoMo — Vietnam only',
    'support.momo_name': 'DUONG MINH PHUC',
    'support.momo_hint': 'Open MoMo or any Vietnamese banking app and scan the code above.',
    'support.qr_missing': 'QR image missing. Save the MoMo image as `icons/momo-qr.png` and reload the extension.',
    'support.bmc_title': 'Buy Me a Coffee',
    'support.bmc_body': 'Visa, Mastercard and PayPal — works from anywhere.',
    'support.bmc_btn': 'Buy me a coffee',
    'support.note': 'The extension behaves exactly the same whether you give anything or not. Nothing is locked behind this button.',

    'setup.password': 'Password (at least 6 characters)',
    'setup.confirm': 'Repeat password',
    'setup.hint_toggle': 'Enable a password hint. It only shows when you click the button on the lock screen.',
    'setup.hint_ph': 'Example: cat name + birth year',
    'setup.idle': 'Auto-lock when idle',
    'setup.attempts': 'Wrong attempts before the alert email',
    'setup.startup': 'Lock every time Chrome opens again',
    'setup.submit': 'Save and create recovery code',
    'setup.code_intro': 'This code is shown once. If you forget your password, it is the only way back in.',
    'setup.copy': 'Copy code',
    'setup.copy_ok': 'Copied',
    'setup.copy_fail': 'Copy failed, write it down',
    'setup.saved_check': 'I saved this code somewhere else, outside the browser.',
    'setup.done': 'Done',
    'setup.warn': 'This is a lock inside Chrome, not a replacement for your computer password. Someone with admin rights can still work around it.',
    /* Incognito gate. Mandatory: without it Ctrl+Shift+N walks around the lock. */
    'setup.incognito_need': 'One required step left: let Lock Chrome run in incognito mode. Until you do, Chrome hides incognito windows from the extension entirely, and anyone can open one to walk around the lock screen.',
    'setup.incognito_open': 'Open the permission page',
    'setup.incognito_recheck': 'I turned it on, check again',
    'setup.incognito_after_open': 'In the tab that just opened, scroll down and turn on "Allow in Incognito", then come back and click Check again.',
    'setup.incognito_ok': 'Enabled. Incognito windows will be closed while locked.',
    'setup.incognito_still_off': 'Still not granted. Make sure you are looking at the Lock Chrome entry in chrome://extensions.',
    'setup.incognito_skip': 'This machine has no such switch — continue without blocking incognito',
    'setup.incognito_acked': 'Noted. The lock still works, but incognito windows will NOT be blocked.',
    'setup.err_incognito': 'Turn on the incognito permission before saving.',
    'setup.err_short': 'Password needs at least 6 characters.',
    'setup.err_mismatch': 'The two passwords are not the same.',
    'setup.err_hint_empty': 'You enabled the hint but left it empty.',
    'setup.err_hint_contains': 'The hint should not contain the password itself.',

    'pw.label': 'Strength',
    'pw.1': 'Weak',
    'pw.2': 'Fair',
    'pw.3': 'Good',
    'pw.4': 'Strong',

    'opt.title': 'Lock Chrome settings',
    'opt.gate_title': 'Enter your password',
    'opt.gate_label': 'Password',
    'opt.gate_submit': 'Open settings',
    'opt.empty_title': 'Not set up yet',
    'opt.empty_body': 'You have not set a password for Lock Chrome.',
    'opt.empty_btn': 'Set up now',
    'opt.force_note': 'You came in with a recovery code. Please set a new password in the Password section.',
    'opt.version': 'Version {v}',

    'sec.about': 'About',
    'sec.lock': 'Automatic locking',
    'sec.security': 'Security alerts',
    'sec.password': 'Password',
    'sec.recovery': 'Recovery code',
    'sec.log': 'Activity',
    'sec.reset': 'Reset data',

    'opt.startup': 'Lock every time Chrome opens again',
    'opt.idle': 'Auto-lock when idle',
    'opt.shortcut': 'Quick lock shortcut',
    'opt.shortcut_none': 'not assigned',
    'opt.shortcut_btn': 'Change shortcut',
    'opt.shortcut_copied': 'Address copied, paste it into the Chrome address bar.',
    'opt.incognito_title': 'Incognito windows',
    'opt.incognito_btn': 'Open the permission page',
    'pop.incognito_warn': 'Incognito windows are not blocked',
    'opt.incognito_note': 'Incognito windows are not blocked yet. Open chrome://extensions, click Details on Lock Chrome, and turn on "Allow in Incognito".',

    'opt.attempts': 'Wrong attempts before the alert email',
    'opt.lockout_after': 'Wrong attempts before the 30-second wait',
    'opt.hint_toggle': 'Enable password hint',
    'opt.hint_ph': 'Hint text',
    'opt.email_title': 'Email you when someone gets it wrong',
    'opt.email_toggle': 'Send alert emails',
    'opt.email_off_warn': 'You pasted the address but **did not tick the box above**, so no mail goes out when someone types a wrong password. Tick it and click Save settings.',
    'opt.email_endpoint': 'Alert address (Web app URL)',
    'opt.email_token': 'Secret code (Token). Made for you when you click Copy code, no need to edit',
    'opt.email_cooldown': 'Minimum gap between two emails (minutes)',
    'opt.email_advanced': 'Advanced',
    'opt.email_trouble': 'Something not working?',
    'opt.test': 'Send test',
    'opt.test_real': 'Test a real alert',
    'opt.test_real_fail': 'The real alert did not go out: {error}',
    'opt.test_real_ok': 'The real alert went out. Check your inbox.',
    'opt.test_note': '**Send test** checks the address and sends a test message. **Test a real alert** does exactly what a wrong password does: use it when Send test arrives but wrong passwords bring no mail.',
    'opt.copy_script': 'Copy code',
    'opt.copy_script_ok': 'Copied. The secret code is already inside.',
    'opt.open_script': 'Open Google Apps Script',
    'check.checking': 'Checking the address…',
    'check.ok': 'The address is right and running. Click Send test, then open your inbox.',
    'check.dev': 'That is the /dev address, which only works inside the editor. Copy the Web app URL ending in /exec.',
    'check.shape': 'That is not an Apps Script address. The right one starts with https://script.google.com/ and ends with /exec.',
    'check.not_public': 'The address is not open to everyone. In Apps Script: Deploy → Manage deployments → Edit → Who has access = Anyone → Deploy.',
    'check.not_found': 'That address was not found (404). Copy the Web app URL again.',
    'check.other': 'The address answers, but it is not a Lock Chrome mail station. The pasted code may be incomplete: see Something not working.',
    'check.offline': 'Could not reach this address. Check your network and paste it again.',
    'opt.alert_status': 'Last send: {info}',
    'opt.alert_last_error': 'Last failure ({time}): {error}',
    'opt.alert_never': 'nothing sent yet',
    'opt.alert_sent': 'sent at {time}',
    'opt.alert_queued': '{n} email(s) waiting to be resent',

    'opt.save': 'Save settings',
    'opt.saved': 'Saved.',
    'opt.save_fail': 'Could not save.',
    'opt.sending': 'Sending…',
    'opt.test_ok': 'Sent. Check your inbox.',
    'opt.test_fail': 'Sending failed: {error}',

    'opt.old_password': 'Current password',
    'opt.old_password_skip': 'Not needed, you used a recovery code',
    'opt.new_password': 'New password',
    'opt.new_confirm': 'Repeat new password',
    'opt.change': 'Change password',
    'opt.change_ok': 'Password changed. The new recovery code is in the Recovery code section.',
    'opt.duress_state': 'Emergency password: {state}',
    'opt.duress_ph': 'Emergency password',
    'opt.duress_save': 'Save emergency password',
    'opt.duress_on': 'Emergency password is on.',
    'opt.duress_off': 'Emergency password is off.',
    'opt.state_on': 'on',
    'opt.state_off': 'not set',

    'opt.recovery_state': 'Status: {state}',
    'opt.recovery_valid': 'still usable',
    'opt.recovery_used': 'already used, create a new one',
    'opt.recovery_new': 'Create a new recovery code',
    'opt.recovery_note': 'The old code no longer works. Save this one, it will not be shown again.',

    'opt.log_empty': 'Nothing recorded yet.',
    'opt.reset': 'Reset the extension',
    'opt.reset_arm': 'Click again to reset',
    'opt.reset_warn': 'This clears the password, settings and activity on this machine, then returns to the setup screen.',

    'pop.locked': 'Locked',
    'pop.unlocked': 'Open',
    'pop.unconfigured': 'No password set',
    'pop.lock': 'Lock now',
    'pop.setup': 'Set up',
    'pop.options': 'Settings',
    'pop.shortcut': 'Shortcut: {key}',
    'pop.shortcut_none': 'Shortcut not assigned',

    'idle.off': 'Off',
    'idle.5': '5 minutes',
    'idle.15': '15 minutes',
    'idle.30': '30 minutes',
    'idle.60': '1 hour',
    'att.3': '3 times',
    'att.5': '5 times',
    'att.10': '10 times',

    'log.setup': 'First setup',
    'log.lock': 'Locked',
    'log.unlock': 'Unlocked',
    'log.failed': 'Wrong password',
    'log.password-changed': 'Password changed',
    'log.recovery-regenerated': 'New recovery code',
    'log.alert': 'Email alert',
    'reason.startup': 'Chrome reopened',
    'reason.idle': 'idle',
    'reason.hotkey': 'shortcut',
    'reason.popup': 'Lock now button',
    'reason.manual': 'manual',
    'reason.password': 'password',
    'reason.recovery': 'recovery code',
    /* Queue outcome. States the skip reason plainly: this is the only place a
       user can look when "I typed it wrong enough times and got no mail". */
    'reason.queued': 'queued for sending',
    'reason.off': 'SKIPPED — the "Send alert emails" box is not ticked',
    'reason.cooldown': 'SKIPPED — still inside the cooldown between alerts',
    'reason.error': 'error while queueing',

    'err.password-too-short': 'Password needs at least 6 characters.',
    'err.wrong-current-password': 'The current password is not right.',
    'err.wrong-password': 'That password is not right.',
    'err.duress-same-as-master': 'The emergency password must differ from the main one.',
    'err.no-endpoint': 'You have not pasted the alert address yet.',
    'err.alert-off': 'The "Send alert emails" box is not ticked, so real alerts are never queued.',
    'err.alert-cooldown': 'Still inside the wait between two alerts. Open Advanced, set the minimum gap to 0 and try again.',
    'err.alert-error': 'Could not queue it; storage may be failing.',
    'err.send-failed': 'It was queued but the send did not succeed.',
    /* Apps Script answers HTTP 200 for all three, only the body tells them apart. */
    'err.bad-token': 'Wrong secret code: the code on Google is an old copy. See Something not working for the fix.',
    'err.endpoint-not-public': 'The address is not open to everyone. In Apps Script: Deploy → Manage deployments → Edit → Who has access = Anyone → Deploy.',
    'err.script-error': 'The mail station hit an error while sending. In Apps Script, open Executions in the left bar to read it.',
    'err.bad-endpoint': 'That address is not a Lock Chrome mail station. Copy the Web app URL ending in /exec again.',
    'err.locked-out': 'Your settings session expired, please enter the password again.',
    'err.unknown': 'Reason unknown.',

    'help.startup': [
      'When on, every tab moves to the lock screen as soon as Chrome opens again, including tabs restored from last time.',
      'Each tab address is remembered and put back where it was once you unlock.',
      'While locked, opening a new tab does nothing: the new tab closes and you land back on the lock screen.'
    ],
    'help.idle': [
      'Counts the time you do not touch the mouse or keyboard anywhere on the machine, not just in Chrome.',
      'Chrome reports this every 15 seconds, so the lock can be a few seconds late.',
      'Choose Off if you often read for a long time without touching anything.'
    ],
    'help.shortcut': [
      'The default is `Ctrl+Shift+L`. If the field next to it says "not assigned", another extension is using that combination.',
      'Click Change shortcut to open `chrome://extensions/shortcuts`, find the Lock Chrome row, click the key field and press your new combination.',
      'Shortcuts do not work while you are on a `chrome://` page or the Chrome Web Store. That is a Chrome rule for every extension. Click a normal web page first, then try again.',
      'If it is already locked, pressing the shortcut changes nothing.'
    ],
    'help.incognito': [
      'While locked, a newly opened incognito window closes right away.',
      'This only works if you let the extension run in incognito mode.',
      'Open `chrome://extensions`, click **Details** on Lock Chrome, then turn on **Allow in Incognito**.'
    ],
    'help.attempts': [
      'How many wrong tries in a row before the extension sends the alert email.',
      'Setting it lower than the wait threshold below means the mail goes out early, before a stranger is slowed down by the countdown — you hear about it sooner.',
      'With email turned off this field does nothing.'
    ],
    'help.lockout': [
      'How many wrong tries in a row before the extension makes you wait 30 seconds.',
      'It is separate from the email threshold above on purpose: you yourself mistyping a few times is normal and does not deserve a countdown, while the mail should go early.',
      'Keep getting it wrong and the wait grows: 1 minute, 5 minutes, 15 minutes, then 30 minutes.',
      'The wait is stored on the machine, so closing and reopening Chrome does not skip it.'
    ],
    'help.hint': [
      'The hint never shows by itself. Someone has to click Show hint on the lock screen.',
      'Write a hint only you understand. "old flat wifi password" is good, "my birthday" is not.',
      'A hint is not a recovery method. If the password is really gone, use the recovery code.'
    ],
    'help.email': [
      'An extension cannot send email by itself. You set up a small, free "mail station" on Google that runs on your own Gmail. Once, about 5 minutes, no coding knowledge needed.',
      'The email has: time, number of wrong tries, IP address, device. It never has the typed password or your tab list.',
      'The person at the keyboard sees no sign of this.'
    ],
    /* --- drawings of the two hardest screens --- */

    'shot.deploy_title': 'Deployment configuration',
    'shot.deploy_type': 'Deployment type',
    'shot.deploy_note': 'Change only the marked field and leave Execute as on **Me**. If Who has access is anything but **Anyone**, the extension cannot reach it, and that is the most common mistake.',

    'shot.incog_details': 'Details',
    'shot.incog_perm': 'Extension permissions',
    'shot.incog_toggle': 'Allow in Incognito',
    'shot.incog_files': 'Allow access to file URLs',
    'shot.incog_site': 'Site access',
    'shot.incog_note': 'Scroll to the middle of the Details page. The four rows there look alike — the one to flip is the marked one.',

    /* --- guide progress --- */
    'opt.steps_progress': 'Step {n} of {total}',
    'opt.steps_done': 'All {total} steps done',
    'opt.step_toggle': 'Mark step {n} as done',
    'help.email_steps': [
      'Click the **Copy code** button right below. A secret code is made and put inside the code for you, nothing to edit.',
      'Click **Open Google Apps Script**. Sign in to Gmail if Google asks. A new code editor opens.',
      'In that page: press **Ctrl+A** then **Delete** to clear what is there, **Ctrl+V** to paste, then **Ctrl+S** to save.',
      'Click **▶ Run** in the bar above the code. Google asks for permission to send mail: click the 5 places shown below, in order. Then a "Test message" lands in your inbox, which means it works.',
      'Click the blue **Deploy** button at the top right → **New deployment**. Click the gear ⚙ → choose **Web app**. Set Who has access to **Anyone**, then click **Deploy**.',
      'Click **Copy** under Web app URL and paste it into the **Alert address** field right below. The extension checks it by itself; when the line turns green, click **Send test** and open your inbox.'
    ],
    /* --- the Google consent screen, step 4 drawn out --- */
    'oauth.title': 'What the permission screen looks like',
    'oauth.lead': 'This is where people stop, because Google shows a red screen that looks like it is warning you off. The order to click:',
    'oauth.url': 'accounts.google.com — Sign in with Google',
    'oauth.s1_ui': 'Authorize access',
    'oauth.s1_say': 'click this blue button',
    'oauth.s2_ui': 'Pick your Gmail account',
    'oauth.s2_say': 'this account will be the sender',
    'oauth.warn_head': 'Google hasn’t verified this app',
    'oauth.warn_body': 'The red screen appears here. Do not click "Back to safety".',
    'oauth.s3_ui': 'Advanced',
    'oauth.s3_say': 'click this, bottom left',
    'oauth.s3_note': 'Only after that does one more line appear at the very bottom:',
    'oauth.s4_ui': 'Go to <your project name> (unsafe)',
    'oauth.s4_say': 'click the line that just appeared',
    'oauth.s5_ui': 'Allow',
    'oauth.s5_say': 'done. This screen shows only once',
    'oauth.unsafe_head': 'What (unsafe) actually means here',
    'oauth.unsafe_why': [
      'It only means **Google has not reviewed** this script. It does not mean the script is harmful.',
      'Google reviews public apps that ask strangers for access. Your script is not public and nobody but you uses it.',
      '**You wrote it** — the code is right in front of you, you pasted it a minute ago.',
      'It **runs as your account** and **only mails you**. Nothing goes anywhere else.'
    ],

    /* --- Gặp trục trặc? / Something not working? --- */
    'help.email_warn': [
      'No "Test message" after step 4: look in **Spam**. Still nothing? The box next to Run must say **testSendMail**. Pick it and click Run again.',
      'It says **not open to everyone**: in Apps Script click **Deploy → Manage deployments**, click the pencil icon (Edit), set Who has access to **Anyone**, click **Deploy**.',
      'It says **not found (404)** or **/dev address**: you copied the wrong line. Take the Web app URL ending in `/exec`.',
      'It says **wrong secret code**: the code on Google is an old copy. Click **Copy code** again, paste over it in Apps Script, Ctrl+S, then **Deploy → Manage deployments** → **Edit** → Version: **New version** → **Deploy**.',
      'Whenever you change the code on Google, do the **New version** step above or the change does nothing.',
      'Send test arrives but wrong passwords bring no mail: check that **Send alert emails** is ticked, then click **Test a real alert**.',
      'Your Google screens are in another language: the buttons sit in the same places as described, only the words differ.',
      'Gmail usually allows about 100 messages a day. Offline, the mail waits and is resent within 5 minutes of coming back online.'
    ],
    'help.change_password': [
      'Changing the password creates a new recovery code and drops the old one. Save the new code.',
      'The emergency password is cleared too, because it was tied to the old password. Set it again if you use it.'
    ],
    'help.duress': [
      'This is a second password. Typing it unlocks Chrome exactly as usual, but an alert email quietly goes out.',
      'Use it when someone standing next to you makes you open the machine, or to find out whether anyone watches you type.',
      'The activity log deliberately does not record unlocks with this password, since whoever just unlocked can read the log.',
      'Leave the field empty and save to turn it off.'
    ],
    'help.recovery': [
      'The recovery code is the only way back in if you forget the password, because the password only lives on your machine and nobody can reset it for you.',
      'It works once. After you use it, the extension asks for a new password and gives you a new code.',
      'Keep it outside the browser: on paper, on your phone, or wherever you keep other passwords.'
    ],
    'help.log': [
      'Keeps only the last 20 events, on this machine, sent nowhere.',
      'Useful for checking whether anyone used the machine while you were out.'
    ],
    'help.reset': [
      'Resetting clears the password, recovery code, email settings and activity on this machine.',
      'The extension goes back to the setup screen, like a fresh install. The old data cannot be recovered.'
    ],

    'about.lead': 'Chrome keeps your passwords and your signed-in sessions ready to go. Lock Chrome adds a lock in front of them.',
    'about.features_title': 'What it does',
    'about.features': [
      'Locks again every time Chrome opens.',
      'Locks instantly with `Ctrl+Shift+L`, or by itself when you step away.',
      'Moves every tab to the lock screen, so nobody reads your tab titles.',
      'After unlocking, tabs go back to the pages they were on.',
      'Too many wrong tries means waiting, and you get an email about it.',
      'Forgot the password? Use the recovery code you saved at setup.'
    ],
    'about.privacy_title': 'Your data',
    'about.privacy': [
      'Your password is **never stored**. The machine only keeps a hash, which cannot be turned back into the password.',
      'Your password is **sent nowhere**: not to the cloud, not synced between machines, not to whoever made the extension.',
      'No account needed, no sign-in needed.',
      'Alert emails go from your own Google account to your own inbox. We never see them.',
      'The activity log stays on this machine and is sent nowhere.'
    ],
    'about.limits_title': 'What it does not do',
    'about.limits': [
      'This is a lock inside Chrome, not a replacement for your computer password.',
      'Someone who knows computers can still disable the extension or open another browser.',
      'Pairing it with your Windows password and screen lock is safer.'
    ],



    'lang.vi': 'Tiếng Việt',
    'lang.en': 'English'
  }
};

// Xuất ra cho test/i18n.test.mjs kiểm tra tính đầy đủ của hai bảng.
export const TABLES = STRINGS;

const FLAGS = {
  vi: '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#da251d"/><path fill="#ff0" d="M15 4.2l1.76 5.4h5.68l-4.6 3.34 1.76 5.4L15 14.99l-4.6 3.35 1.76-5.4-4.6-3.34h5.68z"/></svg>',
  en: '<svg viewBox="0 0 60 30" aria-hidden="true"><clipPath id="uk"><path d="M0,0 v30 h60 v-30 z"/></clipPath><g clip-path="url(#uk)"><rect width="60" height="30" fill="#00247d"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#cf142b" stroke-width="3"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10"/><path d="M30,0 v30 M0,15 h60" stroke="#cf142b" stroke-width="6"/></g></svg>'
};

let current = 'en';

export function detectLang() {
  let ui = 'en';
  try {
    ui = (chrome.i18n && chrome.i18n.getUILanguage && chrome.i18n.getUILanguage()) || navigator.language || 'en';
  } catch {
    ui = navigator.language || 'en';
  }
  return String(ui).toLowerCase().startsWith('vi') ? 'vi' : 'en';
}

export async function loadLang() {
  try {
    const { lang } = await chrome.storage.local.get('lang');
    current = LANGS.includes(lang) ? lang : detectLang();
  } catch {
    current = detectLang();
  }
  document.documentElement.lang = current;
  return current;
}

export async function setLang(lang) {
  current = LANGS.includes(lang) ? lang : 'en';
  document.documentElement.lang = current;
  await chrome.storage.local.set({ lang: current });
  return current;
}

export const getLang = () => current;

// Locale dùng cho đồng hồ và mốc thời gian trong nhật ký.
export const getLocale = () => (current === 'vi' ? 'vi-VN' : 'en-GB');

export function t(key, vars) {
  const table = STRINGS[current] || STRINGS.en;
  let value = table[key];
  if (value === undefined) value = STRINGS.en[key];
  if (value === undefined) return key;
  if (Array.isArray(value) || !vars) return value;
  return value.replace(/\{(\w+)\}/g, (m, name) => (vars[name] === undefined ? m : vars[name]));
}

// Mini markdown an toàn: `code` và **đậm**, dựng bằng DOM chứ không innerHTML.
export function richText(target, text) {
  target.textContent = '';
  const parts = String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      const el = document.createElement('code');
      el.textContent = part.slice(1, -1);
      target.append(el);
    } else if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const el = document.createElement('b');
      el.textContent = part.slice(2, -2);
      target.append(el);
    } else if (part) {
      target.append(document.createTextNode(part));
    }
  }
}

export function renderList(target, key, ordered = false) {
  target.textContent = '';
  const items = t(key);
  if (!Array.isArray(items)) return;
  const list = document.createElement(ordered ? 'ol' : 'ul');
  for (const item of items) {
    const li = document.createElement('li');
    richText(li, item);
    list.append(li);
  }
  target.append(list);
}

// Dịch toàn bộ DOM: data-i18n (nội dung), -ph (placeholder), -list / -olist (danh sách).
export function applyI18n(root = document) {
  for (const el of root.querySelectorAll('[data-i18n]')) richText(el, t(el.dataset.i18n));
  for (const el of root.querySelectorAll('[data-i18n-ph]')) el.placeholder = t(el.dataset.i18nPh);
  for (const el of root.querySelectorAll('[data-i18n-list]')) renderList(el, el.dataset.i18nList, false);
  for (const el of root.querySelectorAll('[data-i18n-olist]')) renderList(el, el.dataset.i18nOlist, true);
  const title = root.querySelector('[data-i18n-title]');
  if (title) document.title = t(title.dataset.i18nTitle);
}

// Nút cờ đổi ngôn ngữ, dùng chung cho mọi trang.
export function mountLangSwitch(container, onChange) {
  container.textContent = '';
  container.classList.add('langs');
  for (const lang of LANGS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'flag' + (lang === current ? ' on' : '');
    btn.title = t('lang.' + lang);
    btn.setAttribute('aria-label', t('lang.' + lang));
    btn.innerHTML = FLAGS[lang]; // SVG cố định trong file này, không phải dữ liệu người dùng
    btn.addEventListener('click', async () => {
      if (lang === current) return;
      await setLang(lang);
      mountLangSwitch(container, onChange);
      applyI18n();
      if (onChange) onChange(current);
    });
    container.append(btn);
  }
}

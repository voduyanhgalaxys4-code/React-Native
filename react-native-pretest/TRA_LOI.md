# PRE-TEST E1 — REACT NATIVE (E1-A)

- Mã sinh viên: CDCNTT18A04
- Mã lớp: CNTT18A-K18
- Ngày thực hiện: 2026-12-02
- Môi trường: Expo Snack
- Hình thức: Open-book / No-AI; 45 phút; 100 điểm
- Giáo trình tham khảo: https://hoctructuyencntt.github.io/ltdd.html#bai-0
- Cam kết không dùng AI: Đã xác nhận

## PHẦN 1 — PHÂN TÍCH YÊU CẦU (20 ĐIỂM)

### 1.1. Đầu vào và kết quả hiển thị

Đầu vào của ứng dụng là nội dung người dùng nhập vào ô TextInput. Giao diện cần có tiêu đề Ghi nhớ nhanh, một ô nhập nội dung, nút Lưu, nút Xóa và một phần hiển thị kết quả. Khi người dùng nhấn Lưu thì nội dung sẽ được hiển thị theo dạng "Nội dung đã lưu: ...". Nếu chưa có nội dung nào được lưu thì màn hình sẽ hiện "Chưa lưu nội dung"

### 1.2. Các state và vai trò

Hai state là content và result. State content dùng để lưu nội dung người dùng đang nhập trong ô văn bản, còn state result dùng để lưu kết quả sau khi người dùng nhấn nút Lưu. Nhờ có hai state này mà nội dung đang nhập và nội dung đã lưu có thể được quản lý riêng với nhau

### 1.3. Luồng nhập / Lưu / Xóa

Khi người dùng nhập nội dung thì content sẽ được cập nhật theo nội dung vừa nhập. Khi nhấn nút Lưu, chương trình lấy dữ liệu từ content rồi sử dụng trim() để loại bỏ khoảng trắng ở đầu và cuối. Nếu nội dung còn dữ liệu thì cập nhật vào result và hiển thị lên màn hình. Nếu người dùng nhấn nút Xóa thì cả content và result đều được đưa về rỗng, giao diện trở lại trạng thái ban đầu

### 1.4. Đầu vào không hợp lệ và cách xử lý

Một trường hợp không hợp lệ là người dùng không nhập gì hoặc chỉ nhập dấu cách rồi nhấn Lưu. Khi đó chương trình dùng trim() để kiểm tra nội dung. Nếu kết quả là chuỗi rỗng thì không lưu và thông báo cho người dùng nhập lại. Kết quả đã lưu trước đó vẫn được giữ nguyên, không bị thay thế bởi dữ liệu rỗng

## PHẦN 2 — LẬP TRÌNH (35 ĐIỂM)

- Mã nguồn React Native: xem `App.js` cùng repository
- Link Expo Snack (nếu có): https://snack.expo.dev/@voduyanh/ghinhonhanh

### Ghi chú triển khai

[Chưa trả lời]

## PHẦN 3 — PHÁT HIỆN VÀ SỬA LỖI (25 ĐIỂM)

### 3.1. Dòng / biểu thức lỗi

onPress={increase()}

### 3.2. Nguyên nhân và hiện tượng có thể xảy ra

Do viết increase() có dấu ngoặc nên hàm sẽ được gọi ngay khi component thực hiện render, thay vì chờ người dùng nhấn nút. Điều này làm cho chương trình xử lý không đúng sự kiện mà mình mong muốn

### 3.3. Cách sửa

onPress={increase}

## PHẦN 4 — KIỂM THỬ (20 ĐIỂM)

### T1 — Dữ liệu hợp lệ

**Dữ liệu/trạng thái ban đầu:**

Ô nhập nội dung đang trống, kết quả hiển thị "Chưa lưu nội dung"

**Hành động:**

Nhập "Xin chào React Native" vào ô nhập rồi nhấn nút Lưu

**Kết quả mong đợi:**

Hiển thị "Nội dung đã lưu: Xin chào React Native" trên màn hình

**Kết quả quan sát:**

Đã kiểm chứng

**Kết luận:** Đạt — đã kiểm chứng

### T2 — Chuỗi rỗng

**Dữ liệu/trạng thái ban đầu:**

Ô nhập đang trống, chưa có nội dung được lưu

**Hành động:**

Nhấn nút Lưu khi không nhập nội dung

**Kết quả mong đợi:**

Ứng dụng không lưu nội dung rỗng và vẫn hiển thị "Chưa lưu nội dung"

**Kết quả quan sát:**

Đã kiểm chứng

**Kết luận:** Đạt — đã kiểm chứng

### T3 — Chỉ có khoảng trắng

**Dữ liệu/trạng thái ban đầu:**

Ô nhập đang có một vài dấu cách, chưa có nội dung mới được lưu

**Hành động:**

Nhập vài dấu cách vào ô văn bản rồi nhấn nút Lưu

**Kết quả mong đợi:**

Ứng dụng kiểm tra bằng trim(), nhận biết nội dung rỗng và không lưu. Nếu đã có kết quả cũ thì vẫn giữ nguyên kết quả đó

**Kết quả quan sát:**

Đã kiểm chứng

**Kết luận:** Đạt — đã kiểm chứng

### T4 — Xóa

**Dữ liệu/trạng thái ban đầu:**

Ô nhập đang có nội dung "Xin chào React Native" và kết quả đã được lưu

**Hành động:**

Nhấn nút Xóa sau khi đã lưu nội dung

**Kết quả mong đợi:**

Ô nhập và kết quả đều được xóa. Màn hình trở về trạng thái "Chưa lưu nội dung"

**Kết quả quan sát:**

Đã kiểm chứng

**Kết luận:** Đạt — đã kiểm chứng

## THÔNG TIN NỘP BÀI

- GitHub repository: https://github.com/voduyanhgalaxys4-code/VoDuyAnh---CNTT18A04/tree/main/React%20Native/react-native-pretest
- Commit khi hết giờ: [Chưa trả lời]
- Đã đưa App.js: Có
- Đã đưa TRA_LOI.md: Có
- Đã bổ sung README.md: Có

> Lưu ý: ghi rõ "Chưa kiểm chứng" nếu chưa thực hiện ca kiểm thử thực tế.

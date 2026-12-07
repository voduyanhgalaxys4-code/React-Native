# Bài tập 2: ClipboardApp

**Sinh viên:** Võ Duy Anh  
**Lớp:** CNTT18A04

## 1. Thông tin ứng dụng

- **Expo Snack:** https://snack.expo.dev/@voduyanh/clipboardapp

## 2. Chức năng

- Nhập văn bản và đếm số ký tự.
- Sao chép văn bản vào Clipboard.
- Dán nội dung từ Clipboard.
- Xóa nội dung đã nhập.
- Kiểm tra trường hợp chưa nhập văn bản.
- Tự động ẩn bàn phím sau khi sao chép.

## 3. Các thành phần và API sử dụng

- `View`, `Text`, `TextInput`, `TouchableOpacity`, `ScrollView`.
- `useState` quản lý trạng thái.
- `expo-clipboard` thực hiện sao chép và dán.
- `Keyboard.dismiss()` ẩn bàn phím.
- `Alert` hiển thị thông báo.
- `StyleSheet` thiết kế giao diện.

## 4. Hình ảnh giao diện và kết quả

### Giao diện chính
![ClipboardApp](images/ClipboardApp.png)

### Nhập văn bản và đếm ký tự
![InputText](images/InputText.png)

### Sao chép văn bản
![Copy](images/Copy.png)

### Dán văn bản
![Paste](images/Paste.png)

### Xóa văn bản
![Clear](images/Clear.png)

### Kiểm tra khi chưa nhập văn bản
![EmptyText](images/EmptyText.png)

## 5. Mã nguồn

- `App.js`: Mã nguồn ứng dụng.
- `package.json`: Danh sách thư viện sử dụng.
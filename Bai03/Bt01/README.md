# Bài tập 1: Ứng dụng xác nhận thao tác (AllertApp)

**Sinh viên:** Võ Duy Anh  
**Lớp:** CNTT18A04  
**Môn học:** Bài 3 – Sử dụng các API (Application Programming Interface)

## 1. Link ứng dụng Expo

[AllertApp – Expo Snack](https://snack.expo.dev/@voduyanh/allertapp)

## 2. Giới thiệu ứng dụng

Ứng dụng AllertApp được xây dựng bằng React Native, sử dụng các thành phần giao diện và API để xác nhận thao tác của người dùng.

Các chức năng chính:

- **Lưu thông tin:** Hiển thị thông báo lưu thông tin thành công.
- **Xóa dữ liệu:** Hiển thị hộp thoại xác nhận với hai lựa chọn Đồng ý và Hủy bỏ.
- **Thoát:** Hiển thị hộp thoại xác nhận kết thúc phiên làm việc.
- **Hiển thị kết quả:** Cập nhật kết quả tương ứng với lựa chọn của người dùng.

## 3. Các thành phần và mã nguồn

- `App.js`: Thành phần chính của ứng dụng.
- `useState`: Quản lý trạng thái và kết quả thao tác.
- `TouchableOpacity`: Tạo các nút thao tác.
- `Modal`: Hiển thị hộp thoại xác nhận.
- `ScrollView`: Hỗ trợ cuộn giao diện.
- `StyleSheet`: Thiết kế giao diện ứng dụng.
- `StatusBar`, `SafeAreaView`, `View`, `Text`: Xây dựng giao diện.

## 4. Hình ảnh giao diện và kết quả

### 4.1. Giao diện chính

![AllertApp](images/AllertApp.png)

### 4.2. Thông báo lưu thông tin

![Save](images/Save.png)

### 4.3. Xác nhận xóa dữ liệu

![DeleteConfirm](images/DeleteConfirm.png)

### 4.4. Kết quả xóa dữ liệu

![DeleteResult](images/DeleteResult.png)

### 4.5. Xác nhận thoát

![ExitConfirm](images/ExitConfirm.png)

### 4.6. Kết quả thao tác

![Result](images/Result.png)
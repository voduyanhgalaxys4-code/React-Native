# Bài tập 3: ScreenApp

**Sinh viên:** Võ Duy Anh  
**Lớp:** CNTT18A04

## 1. Thông tin ứng dụng

- **Expo Snack: https://snack.expo.dev/@voduyanh/screenapp

## 2. Chức năng

- Hiển thị chiều rộng và chiều cao vùng hiển thị.
- Xác định chế độ màn hình ngang hoặc dọc.
- Hiển thị danh sách 6 thẻ sản phẩm.
- Tự động thay đổi bố cục 1, 2 hoặc 3 cột theo chiều rộng.
- Cập nhật giao diện khi kích thước cửa sổ thay đổi.
- Tách thẻ sản phẩm thành Component riêng.

## 3. Các API và Component sử dụng

- `Dimensions`: Theo dõi kích thước màn hình.
- `useWindowDimensions`: Cập nhật kích thước cửa sổ.
- `useState`, `useEffect`: Quản lý trạng thái và sự kiện.
- `ProductCard`: Component hiển thị thẻ sản phẩm.
- `ScrollView`, `View`, `Text`: Xây dựng giao diện.
- `StyleSheet`: Thiết kế giao diện.

## 4. Hình ảnh giao diện

### Giao diện chính
![ScreenApp](images/ScreenApp.png)

### Thông tin kích thước màn hình
![ScreenInfo](images/ScreenInfo.png)

### Giao diện một cột
![OneColumn](images/OneColumn.png)

### Giao diện hai cột
![TwoColumns](images/TwoColumns.png)

### Giao diện ba cột
![ThreeColumns](images/ThreeColumns.png)

### Component ProductCard
![ProductCard](images/ProductCard.png)

## 5. Mã nguồn

- `App.js`: Mã nguồn chính của ứng dụng.
- `components/ProductCard.js`: Component thẻ sản phẩm.
- `package.json`: Danh sách thư viện sử dụng.
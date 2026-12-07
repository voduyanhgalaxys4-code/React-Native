# DeviceStateApp

## 1. Link ứng dụng Expo

https://snack.expo.dev/@voduyanh/devicestateapp?platform=android

## 2. Mã nguồn và hình ảnh giao diện

### 2.1. Component DeviceStateApp

**Mã nguồn:** `App.js`

Các thành phần và API sử dụng:

- `AppState`: Theo dõi trạng thái Foreground và Background của ứng dụng.
- `NetInfo`: Theo dõi trạng thái kết nối mạng và loại kết nối.
- `useState`: Quản lý trạng thái ứng dụng, mạng và lịch sử sự kiện.
- `useEffect`: Đăng ký và hủy các listener khi Component unmount.
- `ScrollView`, `View`, `Text`: Xây dựng giao diện.
- `StyleSheet`: Thiết lập giao diện và màu sắc trạng thái.

### 2.2. Giao diện tổng thể

![DeviceStateApp](images/DeviceStateApp.png)

### 2.3. Trạng thái kết nối mạng

**Có kết nối mạng:**

![NetworkConnected](images/NetworkConnected.png)

**Mất kết nối mạng:**

![NetworkDisconnected](images/NetworkDisconnected.png)

### 2.4. Lịch sử trạng thái ứng dụng

![AppStateHistory](images/AppStateHistory.png)
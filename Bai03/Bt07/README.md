# GPSApp

## 1. Link ứng dụng từ Expo

[GPSApp – Expo Snack](https://snack.expo.dev/@voduyanh/gpsapp)

## 2. Các dòng code và hình ảnh thay đổi giao diện các thành phần trong component và các component

### 2.1. Component hiển thị vị trí hiện tại

**Code:**

```jsx
<View style={styles.coordinate}>
  <Text style={styles.label}>VĨ ĐỘ (LATITUDE)</Text>
  <Text style={styles.value}>
    {latest ? latest.latitude.toFixed(6) : '--'}
  </Text>
</View>

<View style={styles.coordinate}>
  <Text style={styles.label}>KINH ĐỘ (LONGITUDE)</Text>
  <Text style={styles.value}>
    {latest ? latest.longitude.toFixed(6) : '--'}
  </Text>
</View>
```

**Hình ảnh:**

![GPSApp](images/GPSApp.png)

### 2.2. Component theo dõi hành trình GPS

**Code:**

```jsx
function addPoint(newLocation) {
  const coordinate = {
    latitude: newLocation.coords.latitude,
    longitude: newLocation.coords.longitude,
    accuracy: newLocation.coords.accuracy,
    timestamp: newLocation.timestamp,
  };

  const updated = [...pointsRef.current, coordinate];
  pointsRef.current = updated;
  setPoints(updated);
  setLocation(newLocation);
}
```

**Hình ảnh:**

![Tracking](images/Tracking.png)

### 2.3. Component lịch sử hành trình

**Code:**

```jsx
async function saveHistory(data) {
  const updated = [data, ...history];

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updated)
  );

  setHistory(updated);
}
```

**Hình ảnh:**

![JourneyHistory](images/JourneyHistory.png)

### 2.4. Component xử lý quyền truy cập GPS

**Code:**

```jsx
const result =
  await Location.requestForegroundPermissionsAsync();

setPermission(result.status);

if (result.status !== 'granted') {
  showMessage('Bạn chưa cấp quyền vị trí.');
  return false;
}
```

**Hình ảnh:**

![Permission](images/Permission.png)
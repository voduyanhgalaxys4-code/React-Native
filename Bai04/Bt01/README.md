# SettingsApp

## 1. Link ứng dụng từ Expo

[SettingsApp](https://snack.expo.dev/@voduyanh/settingsapp)

## 2. Các component, dòng code và hình ảnh giao diện

### 2.1. App – Giao diện chính

**Quản lý trạng thái cài đặt:**

```jsx
const [settings, setSettings] = useState(DEFAULT_SETTINGS);
const [loading, setLoading] = useState(true);
const [saved, setSaved] = useState(false);
const [showReset, setShowReset] = useState(false);
```

**Khôi phục và tự động lưu cài đặt bằng AsyncStorage:**

```jsx
useEffect(() => {
  loadSettings();
}, []);

useEffect(() => {
  if (loading) return;

  const timer = setTimeout(() => {
    saveSettings();
  }, 400);

  return () => clearTimeout(timer);
}, [settings, loading]);
```

**Hình ảnh giao diện:**

![SettingsApp](images/SettingsApp.png)

### 2.2. SectionTitle, SettingRow và OptionButton

**SectionTitle – Hiển thị tiêu đề từng nhóm cài đặt:**

```jsx
function SectionTitle({ icon, title, colors }) {
  return (
    <View style={styles.sectionTitle}>
      <MaterialCommunityIcons
        name={icon}
        size={21}
        color={colors.primary}
      />
      <Text style={[styles.sectionText, { color: colors.primary }]}>
        {title}
      </Text>
    </View>
  );
}
```

**SettingRow – Hiển thị từng dòng cài đặt:**

```jsx
function SettingRow({ icon, title, colors, children }) {
  return (
    <View style={[styles.settingRow, { borderBottomColor: colors.border }]}>
      <View style={styles.rowLabel}>
        <MaterialCommunityIcons
          name={icon}
          size={21}
          color={colors.primary}
        />
        <Text style={[styles.label, { color: colors.text }]}>
          {title}
        </Text>
      </View>
      {children}
    </View>
  );
}
```

**OptionButton – Lựa chọn ngôn ngữ và cỡ chữ:**

```jsx
function OptionButton({ title, selected, onPress, colors }) {
  return (
    <TouchableOpacity
      style={[
        styles.optionButton,
        {
          backgroundColor: selected ? colors.primary : colors.input,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
      onPress={onPress}
    >
      <Text>{title}</Text>
    </TouchableOpacity>
  );
}
```

### 2.3. ProfileSettings – Thông tin cá nhân

**TextInput – Nhập họ tên và email:**

```jsx
<TextInput
  value={settings.name}
  onChangeText={value => updateSetting('name', value)}
  placeholder="Nhập họ tên"
/>

<TextInput
  value={settings.email}
  onChangeText={value => updateSetting('email', value)}
  placeholder="Nhập email"
  keyboardType="email-address"
  autoCapitalize="none"
/>
```

![ProfileSettings](images/ProfileSettings.png)

### 2.4. AppearanceSettings – Cài đặt giao diện

**Chọn ngôn ngữ và cỡ chữ:**

```jsx
{['Tiếng Việt', 'English'].map(item => (
  <OptionButton
    key={item}
    title={item === 'Tiếng Việt' ? 'VI' : 'EN'}
    selected={settings.language === item}
    onPress={() => updateSetting('language', item)}
    colors={colors}
  />
))}
```

**Chuyển đổi giao diện sáng/tối:**

```jsx
<Switch
  value={settings.darkMode}
  onValueChange={value =>
    updateSetting('darkMode', value)
  }
/>
```

![AppearanceSettings](images/AppearanceSettings.png)

### 2.5. NotificationSettings – Cài đặt thông báo

**Switch – Bật/tắt thông báo:**

```jsx
<Switch
  value={settings.notifications}
  onValueChange={value =>
    updateSetting('notifications', value)
  }
/>
```

![NotificationSettings](images/NotificationSettings.png)

### 2.6. ResetSettings – Khôi phục mặc định

**Mở hộp thoại xác nhận:**

```jsx
const resetSettings = () => {
  setShowReset(true);
};
```

**Xác nhận khôi phục và lưu cài đặt mặc định:**

```jsx
const confirmReset = async () => {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(DEFAULT_SETTINGS)
    );

    setSettings({ ...DEFAULT_SETTINGS });
    setSaved(true);
    setShowReset(false);
  } catch (error) {
    console.log('Lỗi đặt lại:', error);
  }
};
```

![ResetSettings](images/ResetSettings.png)

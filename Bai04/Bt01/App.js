import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const STORAGE_KEY = '@settings_app';

const DEFAULT_SETTINGS = {
  name: 'Võ Duy Anh',
  email: 'duyanh@gmail.com',
  language: 'Tiếng Việt',
  fontSize: 'Vừa',
  darkMode: true,
  notifications: true,
};

const COLORS = {
  dark: {
    background: '#171717',
    card: '#242424',
    input: '#303030',
    text: '#F5F5F5',
    subText: '#AAAAAA',
    primary: '#FFD700',
    border: '#444444',
    danger: '#FF6B6B',
  },
  light: {
    background: '#F1F1E8',
    card: '#FFFFFF',
    input: '#EEEEEE',
    text: '#222222',
    subText: '#666666',
    primary: '#B58A00',
    border: '#CCCCCC',
    danger: '#D94343',
  },
};

const FONT_SIZES = {
  'Nhỏ': 13,
  'Vừa': 16,
  'Lớn': 20,
};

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
      <Text
        style={{
          color: selected ? '#171717' : colors.text,
          fontWeight: 'bold',
          fontSize: 12,
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

export default function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [showReset, setShowReset] = useState(false);

  const colors = settings.darkMode ? COLORS.dark : COLORS.light;

  // Khôi phục cài đặt khi mở ứng dụng
  useEffect(() => {
    loadSettings();
  }, []);

  // Tự động lưu khi cài đặt thay đổi
  useEffect(() => {
    if (loading) return;

    const timer = setTimeout(() => {
      saveSettings();
    }, 400);

    return () => clearTimeout(timer);
  }, [settings, loading]);

  const loadSettings = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);

      if (data) {
        const parsed = JSON.parse(data);

        setSettings({
          ...DEFAULT_SETTINGS,
          ...parsed,
        });
      }
    } catch (error) {
      console.log('Lỗi tải cài đặt:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(settings)
      );
      setSaved(true);
    } catch (error) {
      setSaved(false);
      console.log('Lỗi lưu cài đặt:', error);
    }
  };

  const updateSetting = (key, value) => {
    setSaved(false);

    setSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  // Mở hộp thoại xác nhận
  const resetSettings = () => {
    setShowReset(true);
  };

  // Xác nhận khôi phục mặc định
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

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={{ color: '#FFD700', marginTop: 12 }}>
          ĐANG TẢI CÀI ĐẶT...
        </Text>
      </View>
    );
  }

  return (
    <View style={[
      styles.container,
      { backgroundColor: colors.background }
    ]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.headerSmall, { color: colors.primary }]}>
              PIXEL SYSTEM // 001
            </Text>

            <Text style={[styles.headerTitle, { color: colors.text }]}>
              CÀI ĐẶT
            </Text>

            <Text style={[styles.headerSub, { color: colors.subText }]}>
              Tùy chỉnh trải nghiệm của bạn
            </Text>
          </View>

          <View style={[
            styles.headerIcon,
            { borderColor: colors.primary }
          ]}>
            <MaterialCommunityIcons
              name="cog"
              size={32}
              color={colors.primary}
            />
          </View>
        </View>

        {/* TRẠNG THÁI LƯU */}
        <View style={[
          styles.status,
          { backgroundColor: colors.card }
        ]}>
          <View style={styles.statusLeft}>
            <View style={[
              styles.dot,
              { backgroundColor: saved ? '#65D68B' : '#E6B94A' }
            ]} />

            <Text style={[
              styles.statusText,
              { color: colors.subText }
            ]}>
              {saved ? 'ĐÃ LƯU CÀI ĐẶT' : 'ĐANG CẬP NHẬT...'}
            </Text>
          </View>

          <MaterialCommunityIcons
            name="database-check"
            size={20}
            color={colors.primary}
          />
        </View>

        {/* THÔNG TIN CÁ NHÂN */}
        <View style={[
          styles.card,
          { backgroundColor: colors.card }
        ]}>
          <SectionTitle
            icon="account-circle-outline"
            title="THÔNG TIN CÁ NHÂN"
            colors={colors}
          />

          <Text style={[
            styles.inputLabel,
            { color: colors.subText }
          ]}>
            HỌ VÀ TÊN
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.input,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            value={settings.name}
            onChangeText={value => updateSetting('name', value)}
            placeholder="Nhập họ tên"
            placeholderTextColor={colors.subText}
          />

          <Text style={[
            styles.inputLabel,
            { color: colors.subText }
          ]}>
            EMAIL
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.input,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            value={settings.email}
            onChangeText={value => updateSetting('email', value)}
            placeholder="Nhập email"
            placeholderTextColor={colors.subText}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* TÙY CHỈNH GIAO DIỆN */}
        <View style={[
          styles.card,
          { backgroundColor: colors.card }
        ]}>
          <SectionTitle
            icon="tune"
            title="TÙY CHỈNH GIAO DIỆN"
            colors={colors}
          />

          <SettingRow
            icon="translate"
            title="Ngôn ngữ"
            colors={colors}
          >
            <View style={styles.options}>
              {['Tiếng Việt', 'English'].map(item => (
                <OptionButton
                  key={item}
                  title={item === 'Tiếng Việt' ? 'VI' : 'EN'}
                  selected={settings.language === item}
                  onPress={() => updateSetting('language', item)}
                  colors={colors}
                />
              ))}
            </View>
          </SettingRow>

          <SettingRow
            icon="format-size"
            title="Cỡ chữ"
            colors={colors}
          >
            <View style={styles.options}>
              {['Nhỏ', 'Vừa', 'Lớn'].map(item => (
                <OptionButton
                  key={item}
                  title={item}
                  selected={settings.fontSize === item}
                  onPress={() => updateSetting('fontSize', item)}
                  colors={colors}
                />
              ))}
            </View>
          </SettingRow>

          <SettingRow
            icon="theme-light-dark"
            title="Giao diện tối"
            colors={colors}
          >
            <Switch
              value={settings.darkMode}
              onValueChange={value =>
                updateSetting('darkMode', value)
              }
              trackColor={{
                false: '#999999',
                true: '#B58A00',
              }}
              thumbColor={
                settings.darkMode ? '#FFD700' : '#EEEEEE'
              }
            />
          </SettingRow>

          <SettingRow
            icon="bell-outline"
            title="Thông báo"
            colors={colors}
          >
            <Switch
              value={settings.notifications}
              onValueChange={value =>
                updateSetting('notifications', value)
              }
              trackColor={{
                false: '#999999',
                true: '#B58A00',
              }}
              thumbColor={
                settings.notifications ? '#FFD700' : '#EEEEEE'
              }
            />
          </SettingRow>
        </View>

        {/* XEM TRƯỚC CỠ CHỮ */}
        <View style={[
          styles.preview,
          {
            backgroundColor: colors.card,
            borderColor: colors.primary,
          }
        ]}>
          <Text style={[
            styles.previewTitle,
            { color: colors.primary }
          ]}>
            XEM TRƯỚC CỠ CHỮ
          </Text>

          <Text style={{
            color: colors.text,
            fontSize: FONT_SIZES[settings.fontSize],
            fontWeight: 'bold',
          }}>
            {settings.name || 'Người dùng'}
          </Text>

          <Text style={{
            color: colors.subText,
            fontSize: FONT_SIZES[settings.fontSize] - 2,
          }}>
            Đây là nội dung minh họa kích thước chữ.
          </Text>
        </View>

        {/* NÚT KHÔI PHỤC */}
        <TouchableOpacity
          style={[
            styles.resetButton,
            { borderColor: colors.danger }
          ]}
          onPress={resetSettings}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="restore"
            size={21}
            color={colors.danger}
          />

          <Text style={[
            styles.resetText,
            { color: colors.danger }
          ]}>
            KHÔI PHỤC MẶC ĐỊNH
          </Text>
        </TouchableOpacity>

        <Text style={[
          styles.footer,
          { color: colors.subText }
        ]}>
          SETTINGS APP // PIXEL EDITION
        </Text>

        <Text style={[
          styles.footer,
          { color: colors.subText }
        ]}>
          LOCAL STORAGE POWERED BY ASYNCSTORAGE
        </Text>
      </ScrollView>

      {/* HỘP THOẠI XÁC NHẬN */}
      {showReset && (
        <View style={styles.overlay}>
          <View style={[
            styles.dialog,
            {
              backgroundColor: colors.card,
              borderColor: colors.primary,
            }
          ]}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={42}
              color={colors.primary}
            />

            <Text style={[
              styles.dialogTitle,
              { color: colors.text }
            ]}>
              XÁC NHẬN ĐẶT LẠI
            </Text>

            <Text style={[
              styles.dialogMessage,
              { color: colors.subText }
            ]}>
              Bạn có chắc chắn muốn khôi phục toàn bộ cài đặt mặc định?
            </Text>

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={[
                  styles.dialogButton,
                  { backgroundColor: colors.input }
                ]}
                onPress={() => setShowReset(false)}
              >
                <Text style={[
                  styles.dialogButtonText,
                  { color: colors.text }
                ]}>
                  HỦY
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.dialogButton,
                  { backgroundColor: colors.danger }
                ]}
                onPress={confirmReset}
              >
                <Text style={[
                  styles.dialogButtonText,
                  { color: '#FFFFFF' }
                ]}>
                  ĐẶT LẠI
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    padding: 20,
    paddingTop: 55,
    paddingBottom: 40,
  },

  loading: {
    flex: 1,
    backgroundColor: '#171717',
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },

  headerSmall: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  headerTitle: {
    fontSize: 30,
    fontWeight: '900',
    marginTop: 5,
    letterSpacing: 2,
  },

  headerSub: {
    fontSize: 12,
    marginTop: 5,
  },

  headerIcon: {
    borderWidth: 2,
    padding: 12,
    borderRadius: 10,
  },

  status: {
    padding: 13,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    marginRight: 9,
  },

  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  card: {
    padding: 16,
    borderRadius: 10,
    marginBottom: 16,
  },

  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    gap: 9,
  },

  sectionText: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },

  inputLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 7,
    marginTop: 8,
    letterSpacing: 1,
  },

  input: {
    height: 45,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 14,
    marginBottom: 10,
  },

  settingRow: {
    minHeight: 58,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingVertical: 10,
  },

  rowLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flexShrink: 1,
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
  },

  options: {
    flexDirection: 'row',
    gap: 5,
  },

  optionButton: {
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 5,
    borderWidth: 1,
  },

  preview: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginBottom: 18,
    gap: 9,
  },

  previewTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },

  resetButton: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 7,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
  },

  resetText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },

  footer: {
    textAlign: 'center',
    fontSize: 9,
    marginTop: 16,
    letterSpacing: 1,
  },

  // HỘP THOẠI
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
    zIndex: 100,
    elevation: 20,
  },

  dialog: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 2,
    borderRadius: 10,
    padding: 24,
    alignItems: 'center',
  },

  dialogTitle: {
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 15,
    textAlign: 'center',
  },

  dialogMessage: {
    fontSize: 13,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 22,
  },

  dialogActions: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },

  dialogButton: {
    flex: 1,
    height: 44,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },

  dialogButtonText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
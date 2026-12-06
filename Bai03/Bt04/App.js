
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'profile_data';

const emptyProfile = {
  studentId: '',
  fullName: '',
  className: '',
  email: '',
  hobbies: '',
};

export default function App() {
  const [profile, setProfile] = useState(emptyProfile);
  const [saved, setSaved] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);

      if (data) {
        setProfile(JSON.parse(data));
        setSaved(true);
      }
    } catch (error) {
      setValidationMessage('Không thể đọc hồ sơ đã lưu!');
      setShowValidation(true);
    }
  };

  const updateField = (key, value) => {
    setProfile(prev => ({ ...prev, [key]: value }));
  };

  const saveProfile = async () => {
    const {
      studentId,
      fullName,
      className,
      email,
      hobbies,
    } = profile;

    if (
      !studentId.trim() ||
      !fullName.trim() ||
      !className.trim() ||
      !email.trim() ||
      !hobbies.trim()
    ) {
      setValidationMessage(
        'Vui lòng nhập đầy đủ tất cả thông tin!'
      );
      setShowValidation(true);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setValidationMessage(
        'Email không hợp lệ. Vui lòng kiểm tra lại!'
      );
      setShowValidation(true);
      return;
    }

    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(profile)
      );

      setSaved(true);
      setValidationMessage('Hồ sơ đã được lưu thành công!');
      setShowValidation(true);
    } catch (error) {
      setValidationMessage('Không thể lưu hồ sơ!');
      setShowValidation(true);
    }
  };

  const deleteProfile = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);

      setProfile({ ...emptyProfile });
      setSaved(false);
      setShowDeleteDialog(false);

      setValidationMessage('Hồ sơ đã được xóa thành công!');
      setShowValidation(true);
    } catch (error) {
      setShowDeleteDialog(false);
      setValidationMessage('Không thể xóa hồ sơ!');
      setShowValidation(true);
    }
  };

  const fields = [
    {
      key: 'studentId',
      label: 'MÃ SINH VIÊN',
      placeholder: 'Nhập mã sinh viên',
    },
    {
      key: 'fullName',
      label: 'HỌ VÀ TÊN',
      placeholder: 'Nhập họ và tên',
    },
    {
      key: 'className',
      label: 'LỚP',
      placeholder: 'Nhập lớp',
    },
    {
      key: 'email',
      label: 'EMAIL',
      placeholder: 'Nhập địa chỉ email',
    },
    {
      key: 'hobbies',
      label: 'SỞ THÍCH',
      placeholder: 'Nhập sở thích',
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.pixel}>PROFILE_APP</Text>
        <Text style={styles.subtitle}>HỒ SƠ CÁ NHÂN</Text>

        <View style={styles.status}>
          <Text style={styles.statusText}>
            {saved
              ? '● ĐÃ CÓ HỒ SƠ LƯU'
              : '○ CHƯA CÓ HỒ SƠ'}
          </Text>
        </View>

        <View style={styles.card}>
          {fields.map(field => (
            <View key={field.key} style={styles.field}>
              <Text style={styles.label}>
                {field.label}
              </Text>

              <TextInput
                style={styles.input}
                placeholder={field.placeholder}
                placeholderTextColor="#777"
                value={profile[field.key]}
                onChangeText={value =>
                  updateField(field.key, value)
                }
                autoCapitalize={
                  field.key === 'email'
                    ? 'none'
                    : 'sentences'
                }
                keyboardType={
                  field.key === 'email'
                    ? 'email-address'
                    : 'default'
                }
              />
            </View>
          ))}

          <TouchableOpacity
            style={styles.saveButton}
            onPress={saveProfile}
          >
            <Text style={styles.buttonText}>
              [ LƯU HỒ SƠ ]
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.deleteButton,
              !saved && styles.disabled,
            ]}
            onPress={() => setShowDeleteDialog(true)}
            disabled={!saved}
          >
            <Text style={styles.deleteButtonText}>
              [ XÓA HỒ SƠ ]
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          PIXEL STUDENT SYSTEM v1.0
        </Text>
      </ScrollView>

      {/* HỘP THOẠI THÔNG BÁO */}
      <Modal
        visible={showValidation}
        transparent
        animationType="fade"
        onRequestClose={() => setShowValidation(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>
              THÔNG BÁO
            </Text>

            <Text style={styles.dialogMessage}>
              {validationMessage}
            </Text>

            <TouchableOpacity
              style={styles.okButton}
              onPress={() => setShowValidation(false)}
            >
              <Text style={styles.dialogButtonText}>
                [ ĐÃ HIỂU ]
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* HỘP THOẠI XÁC NHẬN XÓA */}
      <Modal
        visible={showDeleteDialog}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteDialog(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>
              XÁC NHẬN XÓA
            </Text>

            <Text style={styles.dialogMessage}>
              Bạn có chắc chắn muốn xóa hồ sơ cá nhân?
            </Text>

            <View style={styles.dialogButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowDeleteDialog(false)}
              >
                <Text style={styles.dialogButtonText}>
                  [ HỦY ]
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={deleteProfile}
              >
                <Text style={styles.dialogButtonText}>
                  [ XÓA ]
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#171717',
  },

  content: {
    padding: 20,
    paddingTop: 55,
    paddingBottom: 40,
  },

  pixel: {
    color: '#FFD700',
    fontSize: 27,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 2,
  },

  subtitle: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 22,
    letterSpacing: 3,
  },

  status: {
    borderWidth: 1,
    borderColor: '#FFD700',
    padding: 12,
    marginBottom: 18,
    alignItems: 'center',
  },

  statusText: {
    color: '#FFD700',
    fontWeight: 'bold',
  },

  card: {
    backgroundColor: '#242424',
    borderWidth: 2,
    borderColor: '#555',
    padding: 16,
  },

  field: {
    marginBottom: 16,
  },

  label: {
    color: '#FFD700',
    fontWeight: 'bold',
    marginBottom: 8,
    fontSize: 12,
  },

  input: {
    backgroundColor: '#171717',
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#666',
    padding: 12,
    fontSize: 14,
  },

  saveButton: {
    backgroundColor: '#FFD700',
    padding: 15,
    alignItems: 'center',
    marginTop: 8,
  },

  deleteButton: {
    backgroundColor: '#9B3030',
    padding: 15,
    alignItems: 'center',
    marginTop: 12,
  },

  disabled: {
    opacity: 0.35,
  },

  buttonText: {
    color: '#171717',
    fontWeight: '900',
  },

  deleteButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },

  footer: {
    color: '#777',
    textAlign: 'center',
    marginTop: 25,
    fontSize: 10,
    letterSpacing: 2,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  dialog: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#242424',
    borderWidth: 2,
    borderColor: '#FFD700',
    padding: 22,
  },

  dialogTitle: {
    color: '#FFD700',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 18,
  },

  dialogMessage: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 25,
  },

  dialogButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },

  cancelButton: {
    flex: 1,
    backgroundColor: '#555555',
    padding: 13,
    alignItems: 'center',
  },

  confirmButton: {
    flex: 1,
    backgroundColor: '#9B3030',
    padding: 13,
    alignItems: 'center',
  },

  okButton: {
    backgroundColor: '#FFD700',
    padding: 13,
    alignItems: 'center',
  },

  dialogButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
});

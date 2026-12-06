
import React, { useState } from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Modal,
} from 'react-native';

export default function App() {
  const [result, setResult] = useState(
    'Chưa thực hiện thao tác nào.'
  );

  const [info, setInfo] = useState(
    'Thông tin hiện đang được lưu.'
  );

  const [dialog, setDialog] = useState('');
  const [sessionEnded, setSessionEnded] = useState(false);

  // LUU THONG TIN
  const handleSave = () => {
    setInfo('Thông tin đã được lưu thành công.');
    setResult('Bạn đã lưu thông tin thành công!');
    setDialog('save');
  };

  // XAC NHAN XOA
  const handleDelete = () => {
    setDialog('delete');
  };

  // XAC NHAN THOAT
  const handleExit = () => {
    setDialog('exit');
  };

  // XU LY DONG Y
  const handleConfirm = () => {
    if (dialog === 'delete') {
      setInfo('Dữ liệu đã được xóa.');
      setResult('Bạn đã xóa dữ liệu thành công!');
    }

    if (dialog === 'exit') {
      setSessionEnded(true);
      setResult('Phiên làm việc đã kết thúc.');
    }

    if (dialog === 'save') {
      setResult('Đã xác nhận lưu thông tin.');
    }

    setDialog('');
  };

  // XU LY HUY BO
  const handleCancel = () => {
    if (dialog === 'delete') {
      setResult('Bạn đã hủy thao tác xóa dữ liệu.');
    }

    if (dialog === 'exit') {
      setResult('Bạn đã hủy thao tác thoát.');
    }

    setDialog('');
  };

  const getDialogTitle = () => {
    if (dialog === 'delete') return 'XÁC NHẬN XÓA';
    if (dialog === 'exit') return 'XÁC NHẬN THOÁT';
    return 'THÔNG BÁO';
  };

  const getDialogMessage = () => {
    if (dialog === 'delete') {
      return 'Bạn có chắc chắn muốn xóa dữ liệu không?';
    }

    if (dialog === 'exit') {
      return 'Bạn có chắc chắn muốn kết thúc phiên làm việc?';
    }

    return 'Lưu thông tin thành công!';
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={true}
      >
        <Text style={styles.title}>ALLERT APP</Text>

        <Text style={styles.subtitle}>
          ỨNG DỤNG XÁC NHẬN THAO TÁC
        </Text>

        <View style={styles.line} />

        <View style={styles.welcomeBox}>
          <Text style={styles.welcomeTitle}>
            XIN CHÀO!
          </Text>

          <Text style={styles.description}>
            Chọn thao tác bạn muốn thực hiện
          </Text>
        </View>

        {/* NUT LUU */}
        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={handleSave}
          disabled={sessionEnded}
        >
          <Text style={styles.buttonText}>
            💾 LƯU THÔNG TIN
          </Text>
        </TouchableOpacity>

        {/* NUT XOA */}
        <TouchableOpacity
          style={[styles.button, styles.deleteButton]}
          onPress={handleDelete}
          disabled={sessionEnded}
        >
          <Text style={styles.buttonText}>
            🗑 XÓA DỮ LIỆU
          </Text>
        </TouchableOpacity>

        {/* NUT THOAT */}
        <TouchableOpacity
          style={[styles.button, styles.exitButton]}
          onPress={handleExit}
          disabled={sessionEnded}
        >
          <Text style={styles.buttonText}>
            🚪 THOÁT
          </Text>
        </TouchableOpacity>

        {/* THONG TIN */}
        <View style={styles.infoBox}>
          <Text style={styles.sectionTitle}>
            THÔNG TIN HIỆN TẠI
          </Text>

          <Text style={styles.infoText}>
            {info}
          </Text>
        </View>

        {/* KET QUA */}
        <View style={styles.resultBox}>
          <Text style={styles.sectionTitle}>
            KẾT QUẢ THAO TÁC
          </Text>

          <Text style={styles.resultText}>
            {result}
          </Text>
        </View>

        {sessionEnded && (
          <Text style={styles.endedText}>
            PHIÊN LÀM VIỆC ĐÃ KẾT THÚC
          </Text>
        )}

        <Text style={styles.footer}>
          React Native API - Bài tập 1
        </Text>

        <Text style={styles.student}>
          VÕ DUY ANH - CNTT18A
        </Text>
      </ScrollView>

      {/* HOP THOAI XAC NHAN */}
      <Modal
        visible={dialog !== ''}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>

            <Text style={styles.modalTitle}>
              {getDialogTitle()}
            </Text>

            <Text style={styles.modalMessage}>
              {getDialogMessage()}
            </Text>

            <View style={styles.modalButtons}>

              {dialog !== 'save' && (
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleCancel}
                >
                  <Text style={styles.buttonText}>
                    HỦY BỎ
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirm}
              >
                <Text style={styles.buttonText}>
                  ĐỒNG Ý
                </Text>
              </TouchableOpacity>

            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#171717',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 25,
  },

  title: {
    color: '#FFD700',
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 3,
  },

  subtitle: {
    color: '#AAAAAA',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },

  line: {
    height: 3,
    backgroundColor: '#FFD700',
    marginVertical: 22,
  },

  welcomeBox: {
    backgroundColor: '#292929',
    borderWidth: 2,
    borderColor: '#FFD700',
    padding: 18,
    marginBottom: 22,
    alignItems: 'center',
  },

  welcomeTitle: {
    color: '#FFD700',
    fontSize: 21,
    fontWeight: '900',
  },

  description: {
    color: '#CCCCCC',
    fontSize: 13,
    marginTop: 8,
  },

  button: {
    padding: 17,
    marginBottom: 14,
    borderWidth: 2,
    alignItems: 'center',
  },

  saveButton: {
    backgroundColor: '#B68A00',
    borderColor: '#FFD700',
  },

  deleteButton: {
    backgroundColor: '#922F2F',
    borderColor: '#FF6666',
  },

  exitButton: {
    backgroundColor: '#414141',
    borderColor: '#888888',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },

  infoBox: {
    backgroundColor: '#292929',
    borderLeftWidth: 4,
    borderLeftColor: '#FFD700',
    padding: 14,
    marginTop: 12,
  },

  resultBox: {
    backgroundColor: '#292929',
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
    padding: 14,
    marginTop: 14,
  },

  sectionTitle: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 9,
  },

  infoText: {
    color: '#FFFFFF',
    fontSize: 13,
  },

  resultText: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 20,
  },

  endedText: {
    color: '#FF6666',
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 15,
  },

  footer: {
    color: '#888888',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 25,
  },

  student: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 5,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  modalBox: {
    width: '100%',
    backgroundColor: '#292929',
    borderWidth: 2,
    borderColor: '#FFD700',
    padding: 22,
  },

  modalTitle: {
    color: '#FFD700',
    fontSize: 19,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 18,
  },

  modalMessage: {
    color: '#FFFFFF',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 25,
  },

  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },

  cancelButton: {
    flex: 1,
    backgroundColor: '#555555',
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#AAAAAA',
  },

  confirmButton: {
    flex: 1,
    backgroundColor: '#B68A00',
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
});

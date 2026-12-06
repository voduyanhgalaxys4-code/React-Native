import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Keyboard,
  Alert,
  Platform,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';

export default function App() {
  const [text, setText] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [status, setStatus] = useState('SẴN SÀNG');

  const showMessage = (message) => {
    if (Platform.OS === 'web') {
      window.alert(message);
    } else {
      Alert.alert('CLIPBOARD APP', message);
    }
  };

  const handleCopy = async () => {
    if (text.trim() === '') {
      setStatus('CHƯA CÓ VĂN BẢN');
      showMessage('Vui lòng nhập văn bản trước khi sao chép!');
      return;
    }

    try {
      await Clipboard.setStringAsync(text);
      Keyboard.dismiss();
      setStatus('ĐÃ SAO CHÉP THÀNH CÔNG');
      showMessage('Văn bản đã được sao chép vào Clipboard!');
    } catch (error) {
      setStatus('SAO CHÉP THẤT BẠI');
      showMessage('Không thể sao chép văn bản!');
    }
  };

  const handlePaste = async () => {
    try {
      const content = await Clipboard.getStringAsync();

      if (content.trim() === '') {
        setStatus('CLIPBOARD TRỐNG');
        showMessage('Clipboard hiện chưa có nội dung!');
        return;
      }

      setPastedText(content);
      setStatus('ĐÃ DÁN THÀNH CÔNG');
    } catch (error) {
      setStatus('DÁN THẤT BẠI');
      showMessage('Không thể đọc Clipboard!');
    }
  };

  const handleClear = () => {
    setText('');
    setPastedText('');
    Keyboard.dismiss();
    setStatus('ĐÃ XÓA NỘI DUNG');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.icon}>▣</Text>
        <Text style={styles.title}>CLIPBOARD APP</Text>
        <Text style={styles.subtitle}>
          ỨNG DỤNG SAO CHÉP VĂN BẢN
        </Text>
        <View style={styles.headerLine} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>
          ▸ NHẬP VĂN BẢN
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Nhập nội dung văn bản tại đây..."
          placeholderTextColor="#777777"
          multiline
          value={text}
          onChangeText={setText}
          textAlignVertical="top"
        />

        <View style={styles.counterRow}>
          <Text style={styles.counter}>
            SỐ KÝ TỰ
          </Text>
          <Text style={styles.counterNumber}>
            {text.length}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.copyButton}
          onPress={handleCopy}
        >
          <Text style={styles.buttonText}>
            ▣  SAO CHÉP
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.pasteButton}
          onPress={handlePaste}
        >
          <Text style={styles.buttonText}>
            ▤  DÁN
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.clearButton}
          onPress={handleClear}
        >
          <Text style={styles.buttonText}>
            ✕  XÓA
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resultPanel}>
        <Text style={styles.sectionTitle}>
          ▸ NỘI DUNG ĐÃ DÁN
        </Text>

        <View style={styles.resultBox}>
          <Text style={styles.resultText}>
            {pastedText || 'Chưa có nội dung được dán...'}
          </Text>
        </View>
      </View>

      <View style={styles.statusPanel}>
        <Text style={styles.statusLabel}>
          TRẠNG THÁI HỆ THỐNG
        </Text>
        <Text style={styles.statusText}>
          {status}
        </Text>
      </View>

      <Text style={styles.footer}>
        PIXEL SYSTEM • CLIPBOARD V1.0
      </Text>
      <Text style={styles.student}>
        SINH VIÊN: VÕ DUY ANH
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
  },
  content: {
    padding: 20,
    paddingTop: 45,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 25,
  },
  icon: {
    color: '#FFD700',
    fontSize: 48,
    marginBottom: 8,
  },
  title: {
    color: '#FFD700',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 2,
  },
  subtitle: {
    color: '#AAAAAA',
    fontSize: 11,
    marginTop: 8,
    letterSpacing: 1,
  },
  headerLine: {
    height: 3,
    width: 100,
    backgroundColor: '#FFD700',
    marginTop: 18,
  },
  panel: {
    backgroundColor: '#1D1D1D',
    borderWidth: 2,
    borderColor: '#FFD700',
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#FFD700',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  input: {
    minHeight: 130,
    backgroundColor: '#292929',
    borderWidth: 1,
    borderColor: '#555555',
    color: '#FFFFFF',
    padding: 12,
    fontSize: 15,
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 15,
  },
  counter: {
    color: '#AAAAAA',
    fontSize: 12,
    fontWeight: 'bold',
  },
  counterNumber: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: '900',
  },
  copyButton: {
    backgroundColor: '#B89600',
    padding: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  pasteButton: {
    backgroundColor: '#347A50',
    padding: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  clearButton: {
    backgroundColor: '#9D3939',
    padding: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
  },
  resultPanel: {
    backgroundColor: '#1D1D1D',
    borderWidth: 2,
    borderColor: '#555555',
    padding: 16,
    marginBottom: 16,
  },
  resultBox: {
    minHeight: 90,
    backgroundColor: '#292929',
    borderWidth: 1,
    borderColor: '#555555',
    padding: 12,
  },
  resultText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 22,
  },
  statusPanel: {
    backgroundColor: '#202020',
    borderWidth: 1,
    borderColor: '#FFD700',
    padding: 14,
    alignItems: 'center',
  },
  statusLabel: {
    color: '#AAAAAA',
    fontSize: 11,
    fontWeight: 'bold',
  },
  statusText: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: '900',
    marginTop: 8,
    textAlign: 'center',
  },
  footer: {
    color: '#777777',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 22,
    letterSpacing: 1,
  },
  student: {
    color: '#FFD700',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: 'bold',
  },
});
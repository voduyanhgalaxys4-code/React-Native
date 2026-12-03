
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet
} from 'react-native';

export default function App() {
  const [inputText, setInputText] = useState('');
  const [savedText, setSavedText] = useState('');

  const handleSave = () => {
    const content = inputText.trim();

    if (content !== '') {
      setSavedText(content);
    }
  };

  const handleClear = () => {
    setInputText('');
    setSavedText('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ghi nhớ nhanh</Text>

      <TextInput
        style={styles.input}
        placeholder="Nhập nội dung..."
        value={inputText}
        onChangeText={setInputText}
      />

      <View style={styles.buttons}>
        <Button title="Lưu" onPress={handleSave} />
        <Button title="Xóa" onPress={handleClear} />
      </View>

      <Text style={styles.result}>
        {savedText
          ? `Nội dung đã lưu: ${savedText}`
          : 'Chưa lưu nội dung'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20
  },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    padding: 10,
    marginBottom: 15
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20
  },
  result: {
    fontSize: 16,
    marginTop: 10
  }
});

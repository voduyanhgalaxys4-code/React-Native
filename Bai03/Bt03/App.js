
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  useWindowDimensions,
} from 'react-native';

import ProductCard from './components/ProductCard';

const products = [
  {
    id: '1',
    icon: '🎮',
    name: 'Máy chơi game',
    description: 'Thiết bị giải trí',
    price: '2.500.000đ',
  },
  {
    id: '2',
    icon: '🎧',
    name: 'Tai nghe',
    description: 'Âm thanh chất lượng',
    price: '850.000đ',
  },
  {
    id: '3',
    icon: '⌨️',
    name: 'Bàn phím',
    description: 'Bàn phím cơ',
    price: '1.200.000đ',
  },
  {
    id: '4',
    icon: '🖱️',
    name: 'Chuột máy tính',
    description: 'Thiết kế tiện lợi',
    price: '450.000đ',
  },
  {
    id: '5',
    icon: '📱',
    name: 'Điện thoại',
    description: 'Màn hình sắc nét',
    price: '5.900.000đ',
  },
  {
    id: '6',
    icon: '💻',
    name: 'Laptop',
    description: 'Hiệu năng mạnh mẽ',
    price: '12.500.000đ',
  },
];

export default function App() {
  const { width, height } = useWindowDimensions();

  const [screen, setScreen] = useState(Dimensions.get('window'));

  useEffect(() => {
    const subscription = Dimensions.addEventListener(
      'change',
      ({ window }) => setScreen(window)
    );

    return () => subscription?.remove();
  }, []);

  const isLandscape = width > height;
  const columns = width < 600 ? 1 : width < 900 ? 2 : 3;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>▣ SCREEN APP</Text>
        <Text style={styles.subtitle}>NHẬN DIỆN KÍCH THƯỚC MÀN HÌNH</Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>THÔNG TIN MÀN HÌNH</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Chiều rộng</Text>
          <Text style={styles.infoValue}>{Math.round(width)} px</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Chiều cao</Text>
          <Text style={styles.infoValue}>{Math.round(height)} px</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Định hướng</Text>
          <Text style={styles.infoValue}>
            {isLandscape ? 'NGANG' : 'DỌC'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Số cột</Text>
          <Text style={styles.infoValue}>{columns} cột</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>DANH SÁCH SẢN PHẨM</Text>

      <View style={styles.productList}>
        {products.map((product) => (
          <View
            key={product.id}
            style={{ width: `${100 / columns}%` }}
          >
            <ProductCard product={product} />
          </View>
        ))}
      </View>

      <Text style={styles.footer}>
        VO DUY ANH • CNTT18A04
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#171717',
  },
  header: {
    backgroundColor: '#242424',
    padding: 22,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: '#FFD700',
  },
  logo: {
    color: '#FFD700',
    fontSize: 25,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#BBBBBB',
    fontSize: 10,
    marginTop: 8,
    textAlign: 'center',
  },
  infoBox: {
    margin: 14,
    padding: 15,
    backgroundColor: '#242424',
    borderWidth: 2,
    borderColor: '#FFD700',
    borderRadius: 8,
  },
  infoTitle: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#444444',
  },
  infoLabel: {
    color: '#BBBBBB',
    fontSize: 14,
  },
  infoValue: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 14,
  },
  sectionTitle: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 15,
    marginTop: 10,
    marginBottom: 8,
  },
  productList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 5,
  },
  footer: {
    color: '#888888',
    textAlign: 'center',
    padding: 20,
    fontSize: 11,
  },
});

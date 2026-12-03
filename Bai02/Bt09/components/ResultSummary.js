
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';

export default function ResultSummary({
  total,
  remembered,
  review,
  onRestart,
  onHome,
}) {
  // Giá trị điều khiển kích thước chiếc cúp
  const trophyScale = useRef(
    new Animated.Value(1)
  ).current;

  // Hiệu ứng phóng to và thu nhỏ liên tục
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(trophyScale, {
          toValue: 1.15,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(trophyScale, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [trophyScale]);

  // Tính phần trăm ghi nhớ
  const percentage = total > 0
    ? Math.round((remembered / total) * 100)
    : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.stars}>
        ★ ★ ★
      </Text>

      {/* Chiếc cúp có hiệu ứng hoạt ảnh */}
      <Animated.View
        style={[
          styles.trophyBox,
          {
            transform: [
              { scale: trophyScale },
            ],
          },
        ]}
      >
        <Text style={styles.trophy}>
          🏆
        </Text>
      </Animated.View>

      <Text style={styles.title}>
        LEVEL COMPLETE!
      </Text>

      <Text style={styles.subtitle}>
        CHÚC MỪNG BẠN!
      </Text>

      <Text style={styles.message}>
        Bạn đã hoàn thành bộ từ vựng!
      </Text>

      {/* Bảng tổng kết kết quả */}
      <View style={styles.scoreBox}>
        <Text style={styles.scoreTitle}>
          YOUR FINAL SCORE
        </Text>

        <Text style={styles.percentage}>
          {percentage}%
        </Text>

        <View style={styles.divider} />

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>
            ✓ ĐÃ NHỚ
          </Text>

          <Text style={styles.statValue}>
            {remembered}
          </Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>
            ↻ CẦN ÔN TẬP
          </Text>

          <Text style={styles.statValue}>
            {review}
          </Text>
        </View>

        <View style={styles.statRow}>
          <Text style={styles.statLabel}>
            ▣ TỔNG SỐ THẺ
          </Text>

          <Text style={styles.statValue}>
            {total}
          </Text>
        </View>
      </View>

      {/* Nút học lại */}
      <TouchableOpacity
        style={styles.restartButton}
        onPress={onRestart}
      >
        <Text style={styles.buttonText}>
          ↻ HỌC LẠI
        </Text>
      </TouchableOpacity>

      {/* Nút trở về trang chủ */}
      <TouchableOpacity
        style={styles.homeButton}
        onPress={onHome}
      >
        <Text style={styles.buttonText}>
          ⌂ TRANG CHỦ
        </Text>
      </TouchableOpacity>

      <Text style={styles.footer}>
        ★ GREAT JOB, PLAYER! ★
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF9E9',
    borderWidth: 5,
    borderColor: '#29205F',
    padding: 20,
    alignItems: 'center',
    elevation: 8,
    marginTop: 15,
  },

  stars: {
    color: '#F6C85F',
    fontSize: 26,
    fontWeight: '900',
    marginBottom: 12,
  },

  trophyBox: {
    width: 110,
    height: 110,
    backgroundColor: '#FFE5A3',
    borderWidth: 4,
    borderColor: '#29205F',
    justifyContent: 'center',
    alignItems: 'center',
  },

  trophy: {
    fontSize: 65,
  },

  title: {
    color: '#5145D8',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 20,
    textAlign: 'center',
  },

  subtitle: {
    color: '#E79B35',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 8,
  },

  message: {
    color: '#625A83',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 10,
    textAlign: 'center',
  },

  scoreBox: {
    width: '100%',
    backgroundColor: '#E9E4FF',
    borderWidth: 3,
    borderColor: '#5145D8',
    padding: 15,
    marginTop: 22,
  },

  scoreTitle: {
    color: '#5145D8',
    fontWeight: '900',
    textAlign: 'center',
    fontSize: 12,
  },

  percentage: {
    color: '#29205F',
    fontSize: 48,
    fontWeight: '900',
    textAlign: 'center',
    marginVertical: 8,
  },

  divider: {
    height: 3,
    backgroundColor: '#BBA8F5',
    marginVertical: 10,
  },

  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 8,
  },

  statLabel: {
    color: '#5145D8',
    fontWeight: '900',
    fontSize: 12,
  },

  statValue: {
    color: '#29205F',
    fontWeight: '900',
    fontSize: 15,
  },

  restartButton: {
    width: '100%',
    backgroundColor: '#69D68A',
    borderWidth: 4,
    borderColor: '#29205F',
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
  },

  homeButton: {
    width: '100%',
    backgroundColor: '#F6C85F',
    borderWidth: 4,
    borderColor: '#29205F',
    padding: 15,
    alignItems: 'center',
    marginTop: 12,
  },

  buttonText: {
    color: '#29205F',
    fontWeight: '900',
    fontSize: 14,
  },

  footer: {
    color: '#5145D8',
    fontWeight: '900',
    fontSize: 11,
    marginTop: 20,
  },
});

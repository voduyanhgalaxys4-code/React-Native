
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

export default function StudyControls({
  onBack,
  onNext,
  onRemember,
  onReview,
  isFirst,
  isLast,
  selected,
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>★ STUDY CONTROLS ★</Text>

      <View style={styles.row}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.remember,
            selected === 'remembered' && styles.selected,
          ]}
          onPress={onRemember}
          activeOpacity={0.8}
        >
          <Text style={styles.icon}>✓</Text>
          <Text style={styles.buttonText}>ĐÃ NHỚ</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.review,
            selected === 'review' && styles.selected,
          ]}
          onPress={onReview}
          activeOpacity={0.8}
        >
          <Text style={styles.icon}>↻</Text>
          <Text style={styles.buttonText}>ÔN TẬP</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.navigation}>
        <TouchableOpacity
          style={[
            styles.navButton,
            isFirst && styles.disabled,
          ]}
          onPress={onBack}
          disabled={isFirst}
        >
          <Text style={styles.navText}>◀ QUAY LẠI</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.nextButton}
          onPress={onNext}
        >
          <Text style={styles.navText}>
            {isLast ? 'HOÀN THÀNH ★' : 'TIẾP THEO ▶'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
  },
  title: {
    color: '#FFE18A',
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    minHeight: 65,
    borderWidth: 4,
    borderColor: '#29205F',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  remember: {
    backgroundColor: '#69D68A',
  },
  review: {
    backgroundColor: '#F6C85F',
  },
  selected: {
    borderColor: '#FFFFFF',
    borderWidth: 5,
  },
  icon: {
    fontSize: 20,
    fontWeight: '900',
    color: '#29205F',
  },
  buttonText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#29205F',
    marginTop: 3,
  },
  navigation: {
    flexDirection: 'row',
    gap: 10,
  },
  navButton: {
    flex: 1,
    backgroundColor: '#A9D9FF',
    borderWidth: 3,
    borderColor: '#29205F',
    paddingVertical: 15,
    alignItems: 'center',
  },
  nextButton: {
    flex: 1,
    backgroundColor: '#F58B9C',
    borderWidth: 3,
    borderColor: '#29205F',
    paddingVertical: 15,
    alignItems: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
  navText: {
    color: '#29205F',
    fontSize: 11,
    fontWeight: '900',
  },
});

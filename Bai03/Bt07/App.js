
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  AppState,
  Platform,
} from 'react-native';

import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const STORAGE_KEY = 'gps_journey_history';

const COLORS = {
  background: '#101014',
  card: '#1C1C24',
  border: '#383845',
  yellow: '#FFD166',
  green: '#70D6A0',
  red: '#FF7373',
  white: '#F4F4F5',
  muted: '#A0A0AD',
};

function calculateDistance(a, b) {
  const R = 6371000;
  const rad = (value) => (value * Math.PI) / 180;

  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);

  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

function formatTime(date) {
  return new Date(date).toLocaleString('vi-VN');
}

export default function App() {
  const [location, setLocation] = useState(null);
  const [permission, setPermission] = useState('unknown');
  const [tracking, setTracking] = useState(false);
  const [distance, setDistance] = useState(0);
  const [points, setPoints] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);

  const watchRef = useRef(null);
  const pointsRef = useRef([]);
  const distanceRef = useRef(0);
  const trackingRef = useRef(false);

  useEffect(() => {
    loadHistory();
    checkPermission();

    return () => {
      trackingRef.current = false;

      if (watchRef.current !== null) {
        if (Platform.OS === 'web') {
          navigator.geolocation?.clearWatch(watchRef.current);
        } else {
          watchRef.current.remove();
        }

        watchRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (nextState) => {
        if (nextState === 'active') {
          checkPermission();
        }
      }
    );

    return () => subscription.remove();
  }, []);

  async function loadHistory() {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);

      if (data) {
        setHistory(JSON.parse(data));
      }
    } catch (error) {
      console.log('Lỗi đọc lịch sử:', error);
    }
  }

  async function saveHistory(data) {
    try {
      const updated = [data, ...history];

      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updated)
      );

      setHistory(updated);
    } catch (error) {
      showMessage('Không thể lưu lịch sử hành trình.');
    }
  }

  function showMessage(message) {
    if (Platform.OS === 'web') {
      window.alert(message);
    } else {
      // Dùng thông báo đơn giản trên điện thoại
      const { Alert } = require('react-native');
      Alert.alert('GPSAPP', message);
    }
  }

  async function checkPermission() {
    try {
      if (Platform.OS === 'web') {
        if (!navigator.geolocation) {
          setPermission('unavailable');
          return;
        }

        if (navigator.permissions?.query) {
          const result = await navigator.permissions.query({
            name: 'geolocation',
          });

          setPermission(result.state);

          result.onchange = () => {
            setPermission(result.state);
          };
        } else {
          setPermission('prompt');
        }

        return;
      }

      const result =
        await Location.getForegroundPermissionsAsync();

      setPermission(result.status);
    } catch (error) {
      setPermission('prompt');
    }
  }

  async function requestPermission() {
    try {
      if (Platform.OS === 'web') {
        if (!navigator.geolocation) {
          setPermission('unavailable');
          showMessage('Trình duyệt không hỗ trợ định vị GPS.');
          return false;
        }

        return await new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            () => {
              setPermission('granted');
              resolve(true);
            },
            (error) => {
              if (error.code === 1) {
                setPermission('denied');
                showMessage(
                  'Bạn đã từ chối quyền vị trí. Hãy bật quyền Location cho trang Snack trong cài đặt trình duyệt.'
                );
              } else if (error.code === 2) {
                showMessage('Không xác định được vị trí thiết bị.');
              } else if (error.code === 3) {
                showMessage('Yêu cầu vị trí đã hết thời gian chờ.');
              } else {
                showMessage('Không thể truy cập vị trí.');
              }

              resolve(false);
            },
            {
              enableHighAccuracy: true,
              timeout: 20000,
              maximumAge: 0,
            }
          );
        });
      }

      const result =
        await Location.requestForegroundPermissionsAsync();

      setPermission(result.status);

      if (result.status !== 'granted') {
        showMessage('Bạn chưa cấp quyền vị trí.');
        return false;
      }

      return true;
    } catch (error) {
      showMessage('Không thể yêu cầu quyền vị trí.');
      return false;
    }
  }

  async function getCurrentLocation() {
    try {
      setLoading(true);

      const allowed = await requestPermission();

      if (!allowed) return;

      if (Platform.OS === 'web') {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const result = {
              coords: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
              },
              timestamp: position.timestamp,
            };

            setLocation(result);
            setLastUpdate(new Date().toISOString());
            setLoading(false);
          },
          (error) => {
            setLoading(false);
            showMessage('Không thể lấy vị trí GPS.');
            console.log(error.message);
          },
          {
            enableHighAccuracy: true,
            timeout: 20000,
            maximumAge: 0,
          }
        );

        return;
      }

      const result = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLocation(result);
      setLastUpdate(new Date().toISOString());
    } catch (error) {
      showMessage('Không lấy được vị trí. Hãy kiểm tra GPS.');
    } finally {
      setLoading(false);
    }
  }

  function addPoint(newLocation) {
    const coordinate = {
      latitude: newLocation.coords.latitude,
      longitude: newLocation.coords.longitude,
      accuracy: newLocation.coords.accuracy,
      timestamp: newLocation.timestamp,
    };

    const currentPoints = pointsRef.current;

    if (currentPoints.length > 0) {
      const previous = currentPoints[currentPoints.length - 1];
      const moved = calculateDistance(previous, coordinate);

      // Loại bỏ thay đổi GPS quá nhỏ và điểm bất thường.
      // Ngưỡng 3 m giúp hạn chế sai số GPS khi đứng yên.
      if (moved >= 3 && moved < 10000) {
        distanceRef.current += moved;
        setDistance(distanceRef.current);
      }
    }

    const updated = [...currentPoints, coordinate];

    pointsRef.current = updated;
    setPoints(updated);
    setLocation(newLocation);
    setLastUpdate(new Date().toISOString());
  }

  async function startJourney() {
    if (trackingRef.current) return;

    const allowed = await requestPermission();

    if (!allowed) return;

    try {
      pointsRef.current = [];
      distanceRef.current = 0;

      setPoints([]);
      setDistance(0);

      if (Platform.OS === 'web') {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const initial = {
              coords: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
              },
              timestamp: position.timestamp,
            };

            addPoint(initial);

            trackingRef.current = true;
            setTracking(true);

            watchRef.current = navigator.geolocation.watchPosition(
              (newPosition) => {
                if (!trackingRef.current) return;

                const newLocation = {
                  coords: {
                    latitude: newPosition.coords.latitude,
                    longitude: newPosition.coords.longitude,
                    accuracy: newPosition.coords.accuracy,
                  },
                  timestamp: newPosition.timestamp,
                };

                addPoint(newLocation);
              },
              (error) => {
                console.log('Lỗi theo dõi GPS:', error.message);

                trackingRef.current = false;
                setTracking(false);

                if (watchRef.current !== null) {
                  navigator.geolocation.clearWatch(
                    watchRef.current
                  );
                  watchRef.current = null;
                }

                showMessage(
                  'Mất kết nối GPS. Hãy kiểm tra quyền vị trí.'
                );
              },
              {
                enableHighAccuracy: true,
                maximumAge: 1000,
                timeout: 20000,
              }
            );
          },
          (error) => {
            console.log('GPS error:', error.message);
            showMessage(
              'Không thể lấy vị trí ban đầu để bắt đầu hành trình.'
            );
          },
          {
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 20000,
          }
        );

        return;
      }

      const initial = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      addPoint(initial);

      trackingRef.current = true;
      setTracking(true);

      watchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 3000,
          distanceInterval: 3,
        },
        (newLocation) => {
          if (trackingRef.current) {
            addPoint(newLocation);
          }
        }
      );
    } catch (error) {
      trackingRef.current = false;
      setTracking(false);

      showMessage('Không thể bắt đầu theo dõi GPS.');
      console.log(error);
    }
  }

  async function stopJourney() {
    if (!trackingRef.current) return;

    trackingRef.current = false;
    setTracking(false);

    if (watchRef.current !== null) {
      if (Platform.OS === 'web') {
        navigator.geolocation.clearWatch(watchRef.current);
      } else {
        watchRef.current.remove();
      }

      watchRef.current = null;
    }

    const finishedAt = new Date().toISOString();

    const journey = {
      id: Date.now().toString(),
      startedAt: pointsRef.current[0]
        ? new Date(pointsRef.current[0].timestamp).toISOString()
        : finishedAt,
      finishedAt,
      distance: distanceRef.current,
      totalPoints: pointsRef.current.length,
      points: pointsRef.current,
    };

    if (journey.totalPoints > 0) {
      await saveHistory(journey);
      showMessage('Đã kết thúc và lưu hành trình!');
    }
  }

  async function copyText(text) {
    try {
      if (
        Platform.OS === 'web' &&
        navigator.clipboard?.writeText
      ) {
        await navigator.clipboard.writeText(text);
      } else {
        await Clipboard.setStringAsync(text);
      }

      showMessage('Đã sao chép thông tin!');
    } catch (error) {
      showMessage('Không thể sao chép. Hãy kiểm tra quyền Clipboard.');
    }
  }

  async function copyJourney() {
    if (points.length === 0 || !location) {
      showMessage('Chưa có dữ liệu hành trình để sao chép.');
      return;
    }

    const text = [
      'GPSAPP - NHẬT KÝ HÀNH TRÌNH',
      `Quãng đường: ${formatDistance(distance)}`,
      `Số tọa độ: ${points.length}`,
      `Vĩ độ: ${location.coords.latitude}`,
      `Kinh độ: ${location.coords.longitude}`,
      `Độ chính xác: ${location.coords.accuracy ?? 'Không rõ'} m`,
      `Thời gian: ${lastUpdate ? formatTime(lastUpdate) : '--'}`,
    ].join('\n');

    await copyText(text);
  }

  async function deleteHistory(id) {
    const updated = history.filter((item) => item.id !== id);

    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updated)
      );

      setHistory(updated);
    } catch (error) {
      showMessage('Không thể xóa lịch sử.');
    }
  }

  async function copyHistory(item) {
    const text = [
      'GPSAPP - LỊCH SỬ HÀNH TRÌNH',
      `Bắt đầu: ${formatTime(item.startedAt)}`,
      `Kết thúc: ${formatTime(item.finishedAt)}`,
      `Quãng đường: ${formatDistance(item.distance)}`,
      `Số tọa độ: ${item.totalPoints}`,
    ].join('\n');

    await copyText(text);
  }

  const latest = location?.coords;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>GPSAPP</Text>
          <Text style={styles.subtitle}>
            NHẬT KÝ HÀNH TRÌNH GPS
          </Text>
        </View>

        <MaterialCommunityIcons
          name="map-marker-path"
          size={42}
          color={COLORS.yellow}
        />
      </View>

      <View style={styles.status}>
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor: tracking
                ? COLORS.green
                : COLORS.red,
            },
          ]}
        />

        <Text style={styles.statusText}>
          {tracking ? 'ĐANG THEO DÕI' : 'CHƯA BẮT ĐẦU'}
        </Text>

        <Text style={styles.permissionText}>
          {permission === 'granted'
            ? 'ĐÃ CẤP QUYỀN GPS'
            : permission === 'denied'
            ? 'ĐÃ TỪ CHỐI GPS'
            : permission === 'unavailable'
            ? 'GPS KHÔNG KHẢ DỤNG'
            : 'CHƯA CẤP QUYỀN GPS'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          ▣ VỊ TRÍ HIỆN TẠI
        </Text>

        <View style={styles.coordinate}>
          <Text style={styles.label}>
            VĨ ĐỘ (LATITUDE)
          </Text>
          <Text style={styles.value}>
            {latest ? latest.latitude.toFixed(6) : '--'}
          </Text>
        </View>

        <View style={styles.coordinate}>
          <Text style={styles.label}>
            KINH ĐỘ (LONGITUDE)
          </Text>
          <Text style={styles.value}>
            {latest ? latest.longitude.toFixed(6) : '--'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>ĐỘ CHÍNH XÁC</Text>
          <Text style={styles.infoValue}>
            {latest?.accuracy != null
              ? `${latest.accuracy.toFixed(1)} m`
              : '--'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>
            THỜI GIAN GHI NHẬN
          </Text>
          <Text style={styles.infoValue}>
            {lastUpdate ? formatTime(lastUpdate) : '--'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={getCurrentLocation}
          disabled={loading}
        >
          <MaterialCommunityIcons
            name="crosshairs-gps"
            size={19}
            color={COLORS.yellow}
          />
          <Text style={styles.secondaryText}>
            {loading
              ? 'ĐANG LẤY VỊ TRÍ...'
              : 'LẤY VỊ TRÍ HIỆN TẠI'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.distanceCard}>
        <Text style={styles.sectionTitle}>
          ▣ HÀNH TRÌNH CỦA BẠN
        </Text>

        <Text style={styles.distanceValue}>
          {formatDistance(distance)}
        </Text>

        <Text style={styles.label}>
          TỔNG QUÃNG ĐƯỜNG
        </Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>SỐ ĐIỂM GPS</Text>
          <Text style={styles.infoValue}>
            {points.length}
          </Text>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: COLORS.green },
            ]}
            onPress={startJourney}
            disabled={tracking}
          >
            <MaterialCommunityIcons
              name="play"
              size={20}
              color="#101014"
            />
            <Text style={styles.actionText}>BẮT ĐẦU</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: COLORS.red },
            ]}
            onPress={stopJourney}
            disabled={!tracking}
          >
            <MaterialCommunityIcons
              name="stop"
              size={20}
              color="#101014"
            />
            <Text style={styles.actionText}>KẾT THÚC</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={copyJourney}
        >
          <MaterialCommunityIcons
            name="content-copy"
            size={19}
            color={COLORS.yellow}
          />
          <Text style={styles.secondaryText}>
            SAO CHÉP HÀNH TRÌNH
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.historyHeader}>
          <Text style={styles.sectionTitle}>
            ▣ LỊCH SỬ HÀNH TRÌNH
          </Text>
          <Text style={styles.historyCount}>
            {history.length} chuyến
          </Text>
        </View>

        {history.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="map-search-outline"
              size={38}
              color={COLORS.muted}
            />
            <Text style={styles.emptyText}>
              Chưa có hành trình nào được lưu
            </Text>
          </View>
        ) : (
          history.map((item, index) => (
            <View key={item.id} style={styles.historyItem}>
              <Text style={styles.historyTitle}>
                HÀNH TRÌNH #{history.length - index}
              </Text>

              <Text style={styles.historyDetail}>
                {formatTime(item.startedAt)}
              </Text>

              <Text style={styles.historyDistance}>
                {formatDistance(item.distance)}
              </Text>

              <Text style={styles.historyDetail}>
                {item.totalPoints} điểm GPS
              </Text>

              <View style={styles.historyActions}>
                <TouchableOpacity
                  onPress={() => copyHistory(item)}
                  style={styles.smallButton}
                >
                  <MaterialCommunityIcons
                    name="content-copy"
                    size={17}
                    color={COLORS.yellow}
                  />
                  <Text style={styles.smallText}>
                    SAO CHÉP
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => deleteHistory(item.id)}
                  style={styles.smallButton}
                >
                  <MaterialCommunityIcons
                    name="delete-outline"
                    size={17}
                    color={COLORS.red}
                  />
                  <Text
                    style={[
                      styles.smallText,
                      { color: COLORS.red },
                    ]}
                  >
                    XÓA
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>

      <Text style={styles.footer}>
        GPSAPP • PIXEL JOURNEY TRACKER
      </Text>
      <Text style={styles.footer}>
        BÀI 7 - SỬ DỤNG CÁC API
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 45,
    paddingBottom: 20,
  },
  logo: {
    color: COLORS.yellow,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 3,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 5,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    marginBottom: 16,
    borderRadius: 8,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginRight: 9,
  },
  statusText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 11,
  },
  permissionText: {
    color: COLORS.muted,
    fontSize: 9,
    marginLeft: 'auto',
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 16,
    borderRadius: 9,
  },
  sectionTitle: {
    color: COLORS.yellow,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 17,
  },
  coordinate: {
    backgroundColor: '#13131A',
    padding: 12,
    borderRadius: 6,
    marginBottom: 10,
  },
  label: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  value: {
    color: COLORS.green,
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 7,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 13,
    gap: 8,
  },
  infoValue: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'right',
    flexShrink: 1,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: COLORS.yellow,
    padding: 12,
    borderRadius: 6,
    marginTop: 17,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  secondaryText: {
    color: COLORS.yellow,
    fontSize: 11,
    fontWeight: 'bold',
  },
  distanceCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.yellow,
    padding: 16,
    marginBottom: 16,
    borderRadius: 9,
  },
  distanceValue: {
    color: COLORS.green,
    fontSize: 36,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 5,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 13,
    borderRadius: 6,
    gap: 5,
  },
  actionText: {
    color: '#101014',
    fontSize: 11,
    fontWeight: '900',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  historyCount: {
    color: COLORS.muted,
    fontSize: 11,
  },
  empty: {
    alignItems: 'center',
    padding: 25,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 10,
    textAlign: 'center',
  },
  historyItem: {
    backgroundColor: '#13131A',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    marginBottom: 10,
    borderRadius: 6,
  },
  historyTitle: {
    color: COLORS.yellow,
    fontSize: 12,
    fontWeight: 'bold',
  },
  historyDetail: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 7,
  },
  historyDistance: {
    color: COLORS.green,
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 7,
  },
  historyActions: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 12,
  },
  smallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  smallText: {
    color: COLORS.yellow,
    fontSize: 10,
    fontWeight: 'bold',
  },
  footer: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 9,
    letterSpacing: 1,
    marginBottom: 8,
  },
});

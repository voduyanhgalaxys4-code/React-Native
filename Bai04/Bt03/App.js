
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';

import {
  initDatabase,
  getClasses,
  addClass,
  updateClass,
  deleteClass,
  getStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  getClassStatistics,
} from './database';

const GOLD = '#FFD700';
const BG = '#111111';
const CARD = '#1D1D1D';
const MUTED = '#999999';
const GREEN = '#65D98B';
const RED = '#FF6868';

const EMPTY_STUDENT = {
  class_id: '',
  code: '',
  fullname: '',
  email: '',
  phone: '',
  score: '',
};

export default function App() {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);

  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [statistics, setStatistics] = useState([]);

  const [keyword, setKeyword] = useState('');
  const [selectedClass, setSelectedClass] = useState(null);
  const [sortBy, setSortBy] = useState('fullname');
  const [descending, setDescending] = useState(false);

  const [studentModal, setStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentForm, setStudentForm] = useState(EMPTY_STUDENT);

  const [classModal, setClassModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [className, setClassName] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [classData, studentData, statData] =
        await Promise.all([
          getClasses(),
          getStudents({
            keyword,
            classId: selectedClass,
            sortBy,
            order: descending ? 'DESC' : 'ASC',
          }),
          getClassStatistics(),
        ]);

      setClasses(classData);
      setStudents(studentData);
      setStatistics(statData);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải dữ liệu: ' + error.message);
    }
  }, [keyword, selectedClass, sortBy, descending]);

  // Khởi tạo SQLite một lần khi ứng dụng mở
  useEffect(() => {
    async function startApp() {
      try {
        await initDatabase();
        setReady(true);
      } catch (error) {
        Alert.alert(
          'Lỗi cơ sở dữ liệu',
          'Không thể khởi tạo SQLite: ' + error.message
        );
      }
    }

    startApp();
  }, []);

  // Tải dữ liệu khi SQLite sẵn sàng hoặc bộ lọc thay đổi
  useEffect(() => {
    if (ready) {
      loadData();
    }
  }, [ready, loadData]);

  function openAddStudent() {
    if (classes.length === 0) {
      Alert.alert('Thông báo', 'Hãy tạo lớp học trước.');
      return;
    }

    setEditingStudent(null);
    setStudentForm({
      ...EMPTY_STUDENT,
      class_id: String(classes[0].id),
    });
    setStudentModal(true);
  }

  function openEditStudent(item) {
    setEditingStudent(item);
    setStudentForm({
      class_id: String(item.class_id),
      code: item.code,
      fullname: item.fullname,
      email: item.email || '',
      phone: item.phone || '',
      score: String(item.score),
    });
    setStudentModal(true);
  }

  function changeStudentField(field, value) {
    setStudentForm(previous => ({
      ...previous,
      [field]: value,
    }));
  }

  async function saveStudent() {
    const {
      class_id,
      code,
      fullname,
      email,
      phone,
      score,
    } = studentForm;

    if (
      !class_id ||
      !code.trim() ||
      !fullname.trim() ||
      !score.trim()
    ) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập các trường bắt buộc.');
      return;
    }

    const numericScore = Number(score);

    if (
      !Number.isFinite(numericScore) ||
      numericScore < 0 ||
      numericScore > 10
    ) {
      Alert.alert('Điểm không hợp lệ', 'Điểm phải nằm trong khoảng 0 đến 10.');
      return;
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Email không hợp lệ', 'Vui lòng kiểm tra lại email.');
      return;
    }

    const data = {
      class_id: Number(class_id),
      code: code.trim(),
      fullname: fullname.trim(),
      email: email.trim(),
      phone: phone.trim(),
      score: numericScore,
    };

    setLoading(true);

    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, data);
      } else {
        await addStudent(data);
      }

      setStudentModal(false);
      await loadData();

      Alert.alert(
        'Thành công',
        editingStudent ? 'Đã cập nhật sinh viên.' : 'Đã thêm sinh viên.'
      );
    } catch (error) {
      if (String(error.message).toLowerCase().includes('unique')) {
        Alert.alert('Trùng mã sinh viên', 'Mã sinh viên đã tồn tại.');
      } else {
        Alert.alert('Lỗi', error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  function confirmDeleteStudent(item) {
    Alert.alert(
      'Xóa sinh viên',
      `Bạn có chắc muốn xóa ${item.fullname}?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteStudent(item.id);
              await loadData();
            } catch (error) {
              Alert.alert('Lỗi', error.message);
            }
          },
        },
      ]
    );
  }

  function openAddClass() {
    setEditingClass(null);
    setClassName('');
    setClassModal(true);
  }

  function openEditClass(item) {
    setEditingClass(item);
    setClassName(item.name);
    setClassModal(true);
  }

  async function saveClass() {
    if (!className.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên lớp.');
      return;
    }

    setLoading(true);

    try {
      if (editingClass) {
        await updateClass(editingClass.id, className);
      } else {
        await addClass(className);
      }

      setClassModal(false);
      await loadData();

      Alert.alert(
        'Thành công',
        editingClass ? 'Đã cập nhật lớp học.' : 'Đã thêm lớp học.'
      );
    } catch (error) {
      if (String(error.message).toLowerCase().includes('unique')) {
        Alert.alert('Tên lớp đã tồn tại', 'Vui lòng nhập tên lớp khác.');
      } else {
        Alert.alert('Lỗi', error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  function confirmDeleteClass(item) {
    Alert.alert(
      'Xóa lớp học',
      `Xóa lớp "${item.name}" sẽ xóa toàn bộ sinh viên thuộc lớp này. Bạn có chắc không?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteClass(item.id);

              if (selectedClass === item.id) {
                setSelectedClass(null);
              }

              await loadData();
            } catch (error) {
              Alert.alert('Lỗi', error.message);
            }
          },
        },
      ]
    );
  }

  function renderStudent({ item, index }) {
    return (
      <View style={styles.studentCard}>
        <View style={styles.studentTop}>
          <View style={styles.studentNumber}>
            <Text style={styles.numberText}>
              {String(index + 1).padStart(2, '0')}
            </Text>
          </View>

          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>{item.fullname}</Text>
            <Text style={styles.studentCode}>{item.code}</Text>
          </View>

          <View style={styles.scoreBadge}>
            <Text style={styles.scoreText}>
              {Number(item.score).toFixed(1)}
            </Text>
          </View>
        </View>

        <View style={styles.studentDetails}>
          <Text style={styles.detailText}>
            <MaterialCommunityIcons name="school-outline" size={13} color={GOLD} />
            {' '}{item.class_name}
          </Text>
          <Text style={styles.detailText}>
            <MaterialCommunityIcons name="email-outline" size={13} color={MUTED} />
            {' '}{item.email || 'Chưa có email'}
          </Text>
          <Text style={styles.detailText}>
            <MaterialCommunityIcons name="phone-outline" size={13} color={MUTED} />
            {' '}{item.phone || 'Chưa có số điện thoại'}
          </Text>
        </View>

        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => openEditStudent(item)}
          >
            <MaterialCommunityIcons name="pencil" size={16} color={GOLD} />
            <Text style={styles.editText}>Sửa</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => confirmDeleteStudent(item)}
          >
            <MaterialCommunityIcons name="trash-can-outline" size={16} color={RED} />
            <Text style={styles.deleteText}>Xóa</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  function renderHeader() {
    return (
      <View>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>STUDENT MANAGEMENT</Text>
            <Text style={styles.heading}>STUDENT<Text style={styles.gold}>APP.</Text></Text>
            <Text style={styles.subtitle}>Quản lý sinh viên của bạn</Text>
          </View>

          <View style={styles.logo}>
            <MaterialCommunityIcons name="school" size={30} color={GOLD} />
          </View>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <MaterialCommunityIcons name="account-group" size={24} color={GOLD} />
            <Text style={styles.summaryNumber}>{students.length}</Text>
            <Text style={styles.summaryLabel}>Sinh viên</Text>
          </View>

          <View style={styles.summaryCard}>
            <MaterialCommunityIcons name="google-classroom" size={24} color={GREEN} />
            <Text style={styles.summaryNumber}>{classes.length}</Text>
            <Text style={styles.summaryLabel}>Lớp học</Text>
          </View>

          <View style={styles.summaryCard}>
            <MaterialCommunityIcons name="chart-line" size={24} color="#65B9FF" />
            <Text style={styles.summaryNumber}>
              {students.length
                ? (
                    students.reduce((sum, s) => sum + Number(s.score), 0) /
                    students.length
                  ).toFixed(1)
                : '0.0'}
            </Text>
            <Text style={styles.summaryLabel}>Điểm TB</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>QUẢN LÝ LỚP HỌC</Text>
          <TouchableOpacity style={styles.smallAddButton} onPress={openAddClass}>
            <MaterialCommunityIcons name="plus" size={17} color={BG} />
            <Text style={styles.smallAddText}>Thêm lớp</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.classList}
        >
          <TouchableOpacity
            style={[
              styles.classChip,
              selectedClass === null && styles.classChipActive,
            ]}
            onPress={() => setSelectedClass(null)}
          >
            <Text style={[
              styles.classChipText,
              selectedClass === null && styles.classChipTextActive,
            ]}>
              Tất cả
            </Text>
          </TouchableOpacity>

          {classes.map(item => (
            <View key={item.id} style={styles.classItem}>
              <TouchableOpacity
                style={[
                  styles.classChip,
                  selectedClass === item.id && styles.classChipActive,
                ]}
                onPress={() => setSelectedClass(item.id)}
              >
                <Text style={[
                  styles.classChipText,
                  selectedClass === item.id && styles.classChipTextActive,
                ]}>
                  {item.name}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.classIconButton}
                onPress={() => openEditClass(item)}
              >
                <MaterialCommunityIcons name="pencil-outline" size={13} color={GOLD} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.classIconButton}
                onPress={() => confirmDeleteClass(item)}
              >
                <MaterialCommunityIcons name="close" size={13} color={RED} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>THỐNG KÊ THEO LỚP</Text>
        </View>

        {statistics.map(item => (
          <View key={item.id} style={styles.statCard}>
            <View style={styles.statNameWrap}>
              <MaterialCommunityIcons name="school-outline" size={18} color={GOLD} />
              <Text style={styles.statName}>{item.name}</Text>
            </View>
            <View style={styles.statNumbers}>
              <Text style={styles.statCount}>
                {item.student_count} SV
              </Text>
              <Text style={styles.statAverage}>
                TB: {Number(item.average_score || 0).toFixed(2)}
              </Text>
            </View>
          </View>
        ))}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>DANH SÁCH SINH VIÊN</Text>
          <Text style={styles.resultCount}>{students.length} kết quả</Text>
        </View>

        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={21} color={MUTED} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm mã hoặc họ tên sinh viên..."
            placeholderTextColor="#777777"
            value={keyword}
            onChangeText={setKeyword}
          />
          {keyword.length > 0 && (
            <TouchableOpacity onPress={() => setKeyword('')}>
              <MaterialCommunityIcons name="close-circle" size={19} color={MUTED} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.sortRow}>
          <Text style={styles.sortLabel}>SẮP XẾP:</Text>

          <TouchableOpacity
            style={[styles.sortButton, sortBy === 'fullname' && styles.sortActive]}
            onPress={() => setSortBy('fullname')}
          >
            <Text style={[styles.sortText, sortBy === 'fullname' && styles.sortTextActive]}>
              Họ tên
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sortButton, sortBy === 'score' && styles.sortActive]}
            onPress={() => setSortBy('score')}
          >
            <Text style={[styles.sortText, sortBy === 'score' && styles.sortTextActive]}>
              Điểm
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.orderButton}
            onPress={() => setDescending(!descending)}
          >
            <MaterialCommunityIcons
              name={descending ? 'sort-descending' : 'sort-ascending'}
              size={18}
              color={GOLD}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.loadingScreen}>
        <StatusBar barStyle="light-content" backgroundColor={BG} />
        <ActivityIndicator size="large" color={GOLD} />
        <Text style={styles.loadingText}>ĐANG KHỞI TẠO STUDENTAPP...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      <FlatList
        data={students}
        keyExtractor={item => String(item.id)}
        renderItem={renderStudent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <MaterialCommunityIcons name="account-search-outline" size={45} color="#555555" />
            <Text style={styles.emptyTitle}>Không tìm thấy sinh viên</Text>
            <Text style={styles.emptyText}>Thử thay đổi từ khóa hoặc bộ lọc lớp.</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />

      <TouchableOpacity style={styles.fab} onPress={openAddStudent}>
        <MaterialCommunityIcons name="account-plus" size={23} color={BG} />
        <Text style={styles.fabText}>THÊM SINH VIÊN</Text>
      </TouchableOpacity>

      <Modal
        visible={studentModal}
        transparent
        animationType="slide"
        onRequestClose={() => setStudentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalKeyboard}
          >
            <ScrollView
              style={styles.modalCard}
              contentContainerStyle={styles.modalContent}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingStudent ? 'SỬA SINH VIÊN' : 'THÊM SINH VIÊN'}
                </Text>
                <TouchableOpacity onPress={() => setStudentModal(false)}>
                  <MaterialCommunityIcons name="close" size={24} color={MUTED} />
                </TouchableOpacity>
              </View>

              <Text style={styles.fieldLabel}>MÃ SINH VIÊN *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ví dụ: SV021"
                placeholderTextColor="#777"
                value={studentForm.code}
                onChangeText={v => changeStudentField('code', v)}
                autoCapitalize="characters"
              />

              <Text style={styles.fieldLabel}>HỌ VÀ TÊN *</Text>
              <TextInput
                style={styles.input}
                placeholder="Nhập họ và tên"
                placeholderTextColor="#777"
                value={studentForm.fullname}
                onChangeText={v => changeStudentField('fullname', v)}
              />

              <Text style={styles.fieldLabel}>LỚP HỌC *</Text>
              <View style={styles.formClassList}>
                {classes.map(item => (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      styles.formClassChip,
                      Number(studentForm.class_id) === item.id && styles.formClassActive,
                    ]}
                    onPress={() => changeStudentField('class_id', String(item.id))}
                  >
                    <Text style={[
                      styles.formClassText,
                      Number(studentForm.class_id) === item.id && styles.formClassTextActive,
                    ]}>
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>EMAIL</Text>
              <TextInput
                style={styles.input}
                placeholder="example@gmail.com"
                placeholderTextColor="#777"
                value={studentForm.email}
                onChangeText={v => changeStudentField('email', v)}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={styles.fieldLabel}>SỐ ĐIỆN THOẠI</Text>
              <TextInput
                style={styles.input}
                placeholder="Nhập số điện thoại"
                placeholderTextColor="#777"
                value={studentForm.phone}
                onChangeText={v => changeStudentField('phone', v)}
                keyboardType="phone-pad"
              />

              <Text style={styles.fieldLabel}>ĐIỂM (0 - 10) *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ví dụ: 8.5"
                placeholderTextColor="#777"
                value={studentForm.score}
                onChangeText={v => changeStudentField('score', v)}
                keyboardType="decimal-pad"
              />

              <TouchableOpacity
                style={styles.saveButton}
                onPress={saveStudent}
                disabled={loading}
              >
                {loading
                  ? <ActivityIndicator color={BG} />
                  : <Text style={styles.saveButtonText}>
                      {editingStudent ? 'CẬP NHẬT SINH VIÊN' : 'LƯU SINH VIÊN'}
                    </Text>
                }
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setStudentModal(false)}
              >
                <Text style={styles.cancelText}>HỦY</Text>
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal
        visible={classModal}
        transparent
        animationType="fade"
        onRequestClose={() => setClassModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.classModalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingClass ? 'SỬA LỚP HỌC' : 'THÊM LỚP HỌC'}
              </Text>
              <TouchableOpacity onPress={() => setClassModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color={MUTED} />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>TÊN LỚP *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập tên lớp"
              placeholderTextColor="#777"
              value={className}
              onChangeText={setClassName}
            />

            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveClass}
              disabled={loading}
            >
              <Text style={styles.saveButtonText}>
                {editingClass ? 'CẬP NHẬT LỚP' : 'LƯU LỚP'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setClassModal(false)}
            >
              <Text style={styles.cancelText}>HỦY</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: GOLD,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 18,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 110,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },
  eyebrow: {
    color: GOLD,
    fontSize: 10,
    letterSpacing: 3,
    fontWeight: 'bold',
  },
  heading: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 5,
  },
  gold: {
    color: GOLD,
  },
  subtitle: {
    color: MUTED,
    fontSize: 12,
    marginTop: 5,
  },
  logo: {
    width: 55,
    height: 55,
    borderWidth: 2,
    borderColor: GOLD,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#29240C',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 25,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: CARD,
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#303030',
  },
  summaryNumber: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 7,
  },
  summaryLabel: {
    color: MUTED,
    fontSize: 10,
    marginTop: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitle: {
    color: GOLD,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  smallAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: GOLD,
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 4,
  },
  smallAddText: {
    color: BG,
    fontSize: 11,
    fontWeight: 'bold',
  },
  classList: {
    gap: 8,
    paddingBottom: 12,
  },
  classItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: CARD,
    borderRadius: 9,
    padding: 4,
  },
  classChip: {
    backgroundColor: '#292929',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 7,
  },
  classChipActive: {
    backgroundColor: GOLD,
  },
  classChipText: {
    color: '#CCCCCC',
    fontSize: 11,
    fontWeight: 'bold',
  },
  classChipTextActive: {
    color: BG,
  },
  classIconButton: {
    padding: 5,
  },
  statCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: '#303030',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  statNameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statName: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    flex: 1,
  },
  statNumbers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 9,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  statCount: {
    color: GREEN,
    fontSize: 11,
    fontWeight: 'bold',
  },
  statAverage: {
    color: GOLD,
    fontSize: 11,
    fontWeight: 'bold',
  },
  resultCount: {
    color: MUTED,
    fontSize: 11,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: '#393939',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    paddingVertical: 13,
    paddingHorizontal: 9,
    fontSize: 12,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 12,
  },
  sortLabel: {
    color: MUTED,
    fontSize: 9,
    fontWeight: 'bold',
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 7,
    backgroundColor: CARD,
  },
  sortActive: {
    backgroundColor: '#4A3E08',
    borderWidth: 1,
    borderColor: GOLD,
  },
  sortText: {
    color: MUTED,
    fontSize: 10,
    fontWeight: 'bold',
  },
  sortTextActive: {
    color: GOLD,
  },
  orderButton: {
    padding: 7,
    backgroundColor: CARD,
    borderRadius: 7,
  },
  studentCard: {
    backgroundColor: CARD,
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 12,
    padding: 13,
    marginBottom: 10,
  },
  studentTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  studentNumber: {
    width: 37,
    height: 37,
    backgroundColor: '#39300C',
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  numberText: {
    color: GOLD,
    fontWeight: '900',
    fontSize: 12,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  studentCode: {
    color: MUTED,
    fontSize: 10,
    marginTop: 4,
  },
  scoreBadge: {
    backgroundColor: '#173D27',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  scoreText: {
    color: GREEN,
    fontWeight: '900',
    fontSize: 14,
  },
  studentDetails: {
    marginTop: 12,
    gap: 6,
    paddingLeft: 3,
  },
  detailText: {
    color: '#BBBBBB',
    fontSize: 10,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 9,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#333333',
    paddingTop: 10,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#39300C',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 7,
  },
  editText: {
    color: GOLD,
    fontSize: 11,
    fontWeight: 'bold',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#3B1C1C',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 7,
  },
  deleteText: {
    color: RED,
    fontSize: 11,
    fontWeight: 'bold',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 35,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 12,
  },
  emptyText: {
    color: MUTED,
    fontSize: 11,
    marginTop: 6,
  },
  fab: {
    position: 'absolute',
    bottom: 18,
    left: 16,
    right: 16,
    height: 52,
    backgroundColor: GOLD,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    elevation: 7,
  },
  fabText: {
    color: BG,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'center',
    padding: 16,
  },
  modalKeyboard: {
    maxHeight: '92%',
    justifyContent: 'center',
  },
  modalCard: {
    backgroundColor: '#202020',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#494016',
  },
  modalContent: {
    padding: 19,
  },
  classModalCard: {
    backgroundColor: '#202020',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#494016',
    padding: 19,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  modalTitle: {
    color: GOLD,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
  },
  fieldLabel: {
    color: '#CCCCCC',
    fontSize: 10,
    fontWeight: 'bold',
    marginBottom: 7,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#121212',
    borderWidth: 1,
    borderColor: '#3C3C3C',
    borderRadius: 8,
    color: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 12,
  },
  formClassList: {
    gap: 7,
  },
  formClassChip: {
    backgroundColor: '#303030',
    padding: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#444444',
  },
  formClassActive: {
    borderColor: GOLD,
    backgroundColor: '#39300C',
  },
  formClassText: {
    color: '#CCCCCC',
    fontSize: 11,
  },
  formClassTextActive: {
    color: GOLD,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: GOLD,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 22,
  },
  saveButtonText: {
    color: BG,
    fontSize: 12,
    fontWeight: '900',
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  cancelText: {
    color: MUTED,
    fontSize: 11,
    fontWeight: 'bold',
  },
});


import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from 'react-native';

import * as FileSystem from 'expo-file-system/legacy';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const NOTES_FILE = FileSystem.documentDirectory
  ? FileSystem.documentDirectory + 'notes.json'
  : null;

const BACKUP_FILE = FileSystem.documentDirectory
  ? FileSystem.documentDirectory + 'notes_backup.json'
  : null;

const CATEGORIES = [
  'Tất cả',
  'Cá nhân',
  'Học tập',
  'Công việc',
  'Ý tưởng',
  'Khác',
];

const COLORS = {
  background: '#171717',
  card: '#242424',
  input: '#303030',
  text: '#F5F5F5',
  subText: '#AAAAAA',
  primary: '#FFD700',
  border: '#444444',
  danger: '#FF6B6B',
  green: '#65D68B',
};

const EMPTY_FORM = {
  title: '',
  content: '',
  category: 'Cá nhân',
};

function formatDate(date) {
  return new Date(date).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function ActionButton({ icon, title, color, onPress, disabled }) {
  return (
    <TouchableOpacity
      style={[
        styles.actionButton,
        { borderColor: color || COLORS.border },
        disabled && { opacity: 0.4 },
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <MaterialCommunityIcons
        name={icon}
        size={19}
        color={color || COLORS.primary}
      />
      <Text style={[styles.actionText, { color: color || COLORS.text }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

function CategoryButton({ title, selected, count, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.categoryButton,
        selected && styles.categorySelected,
      ]}
    >
      <Text
        style={[
          styles.categoryText,
          selected && styles.categoryTextSelected,
        ]}
      >
        {title} {count !== undefined ? `(${count})` : ''}
      </Text>
    </TouchableOpacity>
  );
}

export default function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Tất cả');

  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const [confirmAction, setConfirmAction] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadNotes();
  }, []);

  // Tự động lưu danh sách ghi chú
  useEffect(() => {
    if (!loading) {
      saveNotes(notes);
    }
  }, [notes, loading]);

  const validateNotes = (data) => {
    return (
      Array.isArray(data) &&
      data.every(
        item =>
          item &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.content === 'string' &&
          typeof item.category === 'string' &&
          typeof item.updatedAt === 'string'
      )
    );
  };

  const checkFileSystem = () => {
    if (!NOTES_FILE || !BACKUP_FILE) {
      throw new Error(
        'Không tìm thấy thư mục lưu trữ. Hãy chạy ứng dụng trên Expo Go.'
      );
    }
  };

  // Đọc dữ liệu khi mở ứng dụng
  const loadNotes = async () => {
    try {
      checkFileSystem();

      const info = await FileSystem.getInfoAsync(NOTES_FILE);

      if (!info.exists) {
        await FileSystem.writeAsStringAsync(
          NOTES_FILE,
          JSON.stringify([], null, 2)
        );
        setNotes([]);
        return;
      }

      const content = await FileSystem.readAsStringAsync(NOTES_FILE);
      const data = JSON.parse(content);

      if (!validateNotes(data)) {
        setNotes([]);
        setMessage('Dữ liệu không hợp lệ. Đã tạo danh sách mới.');
        return;
      }

      setNotes(data);
    } catch (error) {
      console.log('Lỗi đọc ghi chú:', error);
      setNotes([]);
      setMessage('Không đọc được dữ liệu: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Lưu danh sách vào notes.json
  const saveNotes = async (data) => {
    try {
      checkFileSystem();

      await FileSystem.writeAsStringAsync(
        NOTES_FILE,
        JSON.stringify(data, null, 2)
      );
    } catch (error) {
      console.log('Lỗi lưu ghi chú:', error);
      setMessage('Lỗi lưu dữ liệu: ' + error.message);
    }
  };

  // Thêm ghi chú
  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setModalVisible(true);
  };

  // Chỉnh sửa ghi chú
  const openEdit = (note) => {
    setEditingId(note.id);
    setForm({
      title: note.title,
      content: note.content,
      category: note.category,
    });
    setModalVisible(true);
  };

  // Lưu ghi chú
  const handleSave = () => {
    if (!form.title.trim()) {
      setMessage('Vui lòng nhập tiêu đề ghi chú.');
      return;
    }

    if (!form.content.trim()) {
      setMessage('Vui lòng nhập nội dung ghi chú.');
      return;
    }

    const now = new Date().toISOString();

    if (editingId) {
      setNotes(previous =>
        previous.map(note =>
          note.id === editingId
            ? {
                ...note,
                title: form.title.trim(),
                content: form.content.trim(),
                category: form.category,
                updatedAt: now,
              }
            : note
        )
      );

      setMessage('Đã cập nhật ghi chú.');
    } else {
      const newNote = {
        id: Date.now().toString(),
        title: form.title.trim(),
        content: form.content.trim(),
        category: form.category,
        updatedAt: now,
      };

      setNotes(previous => [newNote, ...previous]);
      setMessage('Đã thêm ghi chú mới.');
    }

    setModalVisible(false);
  };

  // Xóa một ghi chú
  const deleteNote = (id) => {
    setNotes(previous => previous.filter(note => note.id !== id));
    setConfirmAction(null);
    setMessage('Đã xóa ghi chú.');
  };

  // SAO LƯU DỮ LIỆU
  const backupNotes = async () => {
    if (busy) return;

    setBusy(true);
    setMessage('ĐANG SAO LƯU DỮ LIỆU...');

    try {
      checkFileSystem();

      const data = JSON.stringify(notes, null, 2);

      await FileSystem.writeAsStringAsync(BACKUP_FILE, data);

      // Kiểm tra file sao lưu vừa tạo
      const info = await FileSystem.getInfoAsync(BACKUP_FILE);

      if (!info.exists) {
        throw new Error('Không tìm thấy file sao lưu sau khi ghi.');
      }

      console.log('Sao lưu thành công:', BACKUP_FILE);
      setMessage(`SAO LƯU THÀNH CÔNG! (${notes.length} ghi chú)`);
    } catch (error) {
      console.log('LỖI SAO LƯU:', error);
      setMessage('LỖI SAO LƯU: ' + error.message);
    } finally {
      setBusy(false);
    }
  };

  // KHÔI PHỤC DỮ LIỆU
  const restoreNotes = async () => {
    if (busy) return;

    setBusy(true);
    setMessage('ĐANG KHÔI PHỤC DỮ LIỆU...');

    try {
      checkFileSystem();

      const info = await FileSystem.getInfoAsync(BACKUP_FILE);

      if (!info.exists) {
        setMessage('Chưa có bản sao lưu để khôi phục.');
        setConfirmAction(null);
        return;
      }

      const content = await FileSystem.readAsStringAsync(BACKUP_FILE);
      const data = JSON.parse(content);

      if (!validateNotes(data)) {
        throw new Error('Nội dung file sao lưu không hợp lệ.');
      }

      // Lưu file dữ liệu trước khi cập nhật giao diện
      await FileSystem.writeAsStringAsync(
        NOTES_FILE,
        JSON.stringify(data, null, 2)
      );

      setNotes(data);
      setConfirmAction(null);
      setMessage(`KHÔI PHỤC THÀNH CÔNG! (${data.length} ghi chú)`);
    } catch (error) {
      console.log('LỖI KHÔI PHỤC:', error);
      setConfirmAction(null);
      setMessage('LỖI KHÔI PHỤC: ' + error.message);
    } finally {
      setBusy(false);
    }
  };

  // XÓA TOÀN BỘ GHI CHÚ
  const clearAllNotes = async () => {
    if (busy) return;

    setBusy(true);

    try {
      checkFileSystem();

      await FileSystem.writeAsStringAsync(
        NOTES_FILE,
        JSON.stringify([], null, 2)
      );

      setNotes([]);
      setConfirmAction(null);
      setMessage('Đã xóa toàn bộ ghi chú.');
    } catch (error) {
      console.log('LỖI XÓA DỮ LIỆU:', error);
      setMessage('Không thể xóa dữ liệu: ' + error.message);
    } finally {
      setBusy(false);
    }
  };

  // Thống kê danh mục
  const getCount = (name) => {
    if (name === 'Tất cả') return notes.length;

    return notes.filter(note => note.category === name).length;
  };

  // Tìm kiếm và lọc
  const filteredNotes = notes.filter(note => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      note.title.toLowerCase().includes(keyword) ||
      note.content.toLowerCase().includes(keyword);

    const matchesCategory =
      category === 'Tất cả' || note.category === category;

    return matchesSearch && matchesCategory;
  });

  // Giao diện từng ghi chú
  const renderNote = ({ item }) => (
    <View style={styles.noteCard}>
      <View style={styles.noteHeader}>
        <View style={styles.noteCategory}>
          <MaterialCommunityIcons
            name="bookmark-outline"
            size={14}
            color={COLORS.primary}
          />
          <Text style={styles.noteCategoryText}>
            {item.category.toUpperCase()}
          </Text>
        </View>

        <Text style={styles.noteId}>#{item.id.slice(-6)}</Text>
      </View>

      <Text style={styles.noteTitle}>{item.title}</Text>

      <Text style={styles.noteContent} numberOfLines={3}>
        {item.content}
      </Text>

      <View style={styles.noteFooter}>
        <View style={styles.dateRow}>
          <MaterialCommunityIcons
            name="clock-outline"
            size={14}
            color={COLORS.subText}
          />
          <Text style={styles.dateText}>
            {formatDate(item.updatedAt)}
          </Text>
        </View>

        <View style={styles.noteActions}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => openEdit(item)}
          >
            <MaterialCommunityIcons
              name="pencil-outline"
              size={20}
              color={COLORS.primary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.iconButton}
            onPress={() =>
              setConfirmAction({ type: 'delete', id: item.id })
            }
          >
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={20}
              color={COLORS.danger}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>ĐANG TẢI SỔ TAY...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSmall}>PIXEL SYSTEM // 002</Text>
          <Text style={styles.headerTitle}>SỔ TAY CÁ NHÂN</Text>
          <Text style={styles.headerSub}>
            Lưu giữ những điều quan trọng
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <MaterialCommunityIcons
            name="notebook-edit-outline"
            size={30}
            color={COLORS.primary}
          />
        </View>
      </View>

      {/* THỐNG KÊ */}
      <View style={styles.statsCard}>
        <View>
          <Text style={styles.statsLabel}>TỔNG SỐ GHI CHÚ</Text>
          <Text style={styles.statsNumber}>{notes.length}</Text>
        </View>

        <MaterialCommunityIcons
          name="database-check"
          size={32}
          color={COLORS.primary}
        />
      </View>

      {/* TÌM KIẾM */}
      <View style={styles.searchBox}>
        <MaterialCommunityIcons
          name="magnify"
          size={22}
          color={COLORS.primary}
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Tìm tiêu đề hoặc nội dung..."
          placeholderTextColor={COLORS.subText}
          value={search}
          onChangeText={setSearch}
        />

        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <MaterialCommunityIcons
              name="close-circle"
              size={20}
              color={COLORS.subText}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* DANH MỤC */}
      <Text style={styles.sectionLabel}>DANH MỤC GHI CHÚ</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
      >
        {CATEGORIES.map(item => (
          <CategoryButton
            key={item}
            title={item}
            count={getCount(item)}
            selected={category === item}
            onPress={() => setCategory(item)}
          />
        ))}
      </ScrollView>

      {/* DANH SÁCH */}
      <View style={styles.listHeader}>
        <Text style={styles.sectionLabel}>DANH SÁCH GHI CHÚ</Text>
        <Text style={styles.resultText}>
          {filteredNotes.length} kết quả
        </Text>
      </View>

      <FlatList
        data={filteredNotes}
        keyExtractor={item => item.id}
        renderItem={renderNote}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="notebook-outline"
              size={48}
              color={COLORS.subText}
            />
            <Text style={styles.emptyTitle}>CHƯA CÓ GHI CHÚ</Text>
            <Text style={styles.emptyText}>
              Hãy thêm ghi chú đầu tiên của bạn.
            </Text>
          </View>
        }
      />

      {/* THÔNG BÁO - ĐẶT TRÊN CÁC NÚT */}
      {message !== '' && (
        <View style={styles.messageBox}>
          <Text style={styles.messageText}>{message}</Text>
          <TouchableOpacity onPress={() => setMessage('')}>
            <MaterialCommunityIcons
              name="close"
              size={18}
              color={COLORS.text}
            />
          </TouchableOpacity>
        </View>
      )}

      {/* CÁC CHỨC NĂNG */}
      <View style={styles.bottomActions}>
        <ActionButton
          icon="plus"
          title="THÊM"
          color={COLORS.primary}
          onPress={openAdd}
        />

        <ActionButton
          icon="content-save-outline"
          title="SAO LƯU"
          color={COLORS.green}
          onPress={backupNotes}
          disabled={busy}
        />

        <ActionButton
          icon="backup-restore"
          title="KHÔI PHỤC"
          color="#69B7FF"
          onPress={() => setConfirmAction({ type: 'restore' })}
          disabled={busy}
        />

        <ActionButton
          icon="delete-sweep-outline"
          title="XÓA HẾT"
          color={COLORS.danger}
          onPress={() => setConfirmAction({ type: 'clear' })}
          disabled={busy}
        />
      </View>

      {busy && (
        <View style={styles.busyRow}>
          <ActivityIndicator color={COLORS.primary} size="small" />
          <Text style={styles.busyText}>ĐANG XỬ LÝ...</Text>
        </View>
      )}

      {/* FORM THÊM / SỬA */}
      {modalVisible && (
        <View style={styles.overlay}>
          <ScrollView
            style={styles.formScroll}
            contentContainerStyle={styles.formScrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.dialog}>
              <Text style={styles.dialogTitle}>
                {editingId ? 'CHỈNH SỬA GHI CHÚ' : 'GHI CHÚ MỚI'}
              </Text>

              <Text style={styles.inputLabel}>TIÊU ĐỀ</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Nhập tiêu đề..."
                placeholderTextColor={COLORS.subText}
                value={form.title}
                onChangeText={value =>
                  setForm(previous => ({ ...previous, title: value }))
                }
              />

              <Text style={styles.inputLabel}>NỘI DUNG</Text>
              <TextInput
                style={[styles.formInput, styles.contentInput]}
                placeholder="Nhập nội dung ghi chú..."
                placeholderTextColor={COLORS.subText}
                multiline
                textAlignVertical="top"
                value={form.content}
                onChangeText={value =>
                  setForm(previous => ({ ...previous, content: value }))
                }
              />

              <Text style={styles.inputLabel}>DANH MỤC</Text>

              <View style={styles.formCategories}>
                {CATEGORIES.filter(item => item !== 'Tất cả').map(item => (
                  <CategoryButton
                    key={item}
                    title={item}
                    selected={form.category === item}
                    onPress={() =>
                      setForm(previous => ({
                        ...previous,
                        category: item,
                      }))
                    }
                  />
                ))}
              </View>

              <View style={styles.dialogActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cancelText}>HỦY</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSave}
                >
                  <Text style={styles.saveText}>LƯU GHI CHÚ</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      )}

      {/* XÁC NHẬN XÓA / KHÔI PHỤC */}
      {confirmAction && (
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <MaterialCommunityIcons
              name="alert-circle-outline"
              size={42}
              color={COLORS.primary}
            />

            <Text style={styles.dialogTitle}>
              {confirmAction.type === 'delete'
                ? 'XÓA GHI CHÚ?'
                : confirmAction.type === 'clear'
                ? 'XÓA TOÀN BỘ?'
                : 'KHÔI PHỤC DỮ LIỆU?'}
            </Text>

            <Text style={styles.dialogMessage}>
              {confirmAction.type === 'delete'
                ? 'Bạn có chắc chắn muốn xóa ghi chú này?'
                : confirmAction.type === 'clear'
                ? 'Toàn bộ ghi chú hiện tại sẽ bị xóa. Hãy sao lưu trước nếu cần khôi phục.'
                : 'Dữ liệu hiện tại sẽ được thay thế bằng bản sao lưu.'}
            </Text>

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setConfirmAction(null)}
                disabled={busy}
              >
                <Text style={styles.cancelText}>HỦY</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  {
                    backgroundColor:
                      confirmAction.type === 'delete' ||
                      confirmAction.type === 'clear'
                        ? COLORS.danger
                        : COLORS.green,
                  },
                ]}
                disabled={busy}
                onPress={() => {
                  if (confirmAction.type === 'delete') {
                    deleteNote(confirmAction.id);
                  } else if (confirmAction.type === 'clear') {
                    clearAllNotes();
                  } else {
                    restoreNotes();
                  }
                }}
              >
                <Text style={styles.saveText}>
                  {confirmAction.type === 'restore'
                    ? 'KHÔI PHỤC'
                    : 'XÁC NHẬN'}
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
    backgroundColor: COLORS.background,
    paddingTop: 45,
    paddingHorizontal: 18,
  },

  loading: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: COLORS.primary,
    marginTop: 14,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 17,
  },

  headerSmall: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: '900',
    marginTop: 5,
    letterSpacing: 1,
  },

  headerSub: {
    color: COLORS.subText,
    fontSize: 11,
    marginTop: 5,
  },

  headerIcon: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    padding: 11,
    borderRadius: 9,
  },

  statsCard: {
    backgroundColor: COLORS.card,
    padding: 15,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },

  statsLabel: {
    color: COLORS.subText,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  statsNumber: {
    color: COLORS.primary,
    fontSize: 27,
    fontWeight: '900',
    marginTop: 3,
  },

  searchBox: {
    height: 46,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 7,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
  },

  sectionLabel: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 17,
    marginBottom: 9,
  },

  categoryScroll: {
    flexGrow: 0,
  },

  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    marginRight: 7,
    marginBottom: 4,
  },

  categorySelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  categoryText: {
    color: COLORS.subText,
    fontSize: 11,
    fontWeight: 'bold',
  },

  categoryTextSelected: {
    color: COLORS.background,
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  resultText: {
    color: COLORS.subText,
    fontSize: 10,
    marginTop: 17,
  },

  listContent: {
    paddingBottom: 10,
    flexGrow: 1,
  },

  noteCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
  },

  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  noteCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  noteCategoryText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },

  noteId: {
    color: COLORS.subText,
    fontSize: 9,
  },

  noteTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },

  noteContent: {
    color: COLORS.subText,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
  },

  noteFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 12,
    paddingTop: 9,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
  },

  dateText: {
    color: COLORS.subText,
    fontSize: 9,
  },

  noteActions: {
    flexDirection: 'row',
    gap: 12,
  },

  iconButton: {
    padding: 3,
  },

  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 45,
  },

  emptyTitle: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 12,
  },

  emptyText: {
    color: COLORS.subText,
    fontSize: 11,
    marginTop: 6,
  },

  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  actionButton: {
    flex: 1,
    minHeight: 47,
    borderWidth: 1,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },

  actionText: {
    fontSize: 8,
    fontWeight: '900',
  },

  messageBox: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 7,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
  },

  messageText: {
    color: COLORS.text,
    fontSize: 11,
    flex: 1,
  },

  busyRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 8,
  },

  busyText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: 'bold',
  },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 100,
    elevation: 20,
  },

  formScroll: {
    width: '100%',
    maxHeight: '90%',
  },

  formScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },

  dialog: {
    width: '100%',
    maxWidth: 390,
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },

  dialogTitle: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 17,
    textAlign: 'center',
  },

  inputLabel: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: 'bold',
    alignSelf: 'flex-start',
    marginTop: 10,
    marginBottom: 6,
    letterSpacing: 1,
  },

  formInput: {
    width: '100%',
    minHeight: 43,
    backgroundColor: COLORS.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 11,
    color: COLORS.text,
    fontSize: 12,
  },

  contentInput: {
    minHeight: 110,
    paddingTop: 10,
  },

  formCategories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5,
  },

  dialogMessage: {
    color: COLORS.subText,
    fontSize: 12,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },

  dialogActions: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    marginTop: 20,
  },

  cancelButton: {
    flex: 1,
    height: 43,
    backgroundColor: COLORS.input,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },

  cancelText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '900',
  },

  saveButton: {
    flex: 1,
    height: 43,
    backgroundColor: COLORS.primary,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },

  saveText: {
    color: COLORS.background,
    fontSize: 11,
    fontWeight: '900',
  },
});

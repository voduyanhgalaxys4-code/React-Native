
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  AppState,
  Keyboard,
  PanResponder,
  Platform,
  StatusBar,
  Modal,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';

const NOTES_KEY = 'offline_notes';
const DRAFT_KEY = 'offline_note_draft';

const categories = ['Tất cả', 'Cá nhân', 'Học tập', 'Công việc', 'Khác'];

const initialDraft = {
  title: '',
  content: '',
  category: 'Cá nhân',
};

export default function App() {
  const [notes, setNotes] = useState([]);
  const [draft, setDraft] = useState(initialDraft);
  const [editingId, setEditingId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [search, setSearch] = useState('');
  const [showEditor, setShowEditor] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const draftRef = useRef(draft);
  const editorRef = useRef(showEditor);
  const editingIdRef = useRef(editingId);
  const notesRef = useRef(notes);
  const contentInputRef = useRef(null);

  useEffect(() => {
    draftRef.current = draft;
    editorRef.current = showEditor;
    editingIdRef.current = editingId;
    notesRef.current = notes;
  }, [draft, showEditor, editingId, notes]);

  // Tải ghi chú và bản nháp khi mở ứng dụng
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedNotes = await AsyncStorage.getItem(NOTES_KEY);

        if (savedNotes) {
          const parsedNotes = JSON.parse(savedNotes);
          setNotes(Array.isArray(parsedNotes) ? parsedNotes : []);
        }

        const savedDraft = await AsyncStorage.getItem(DRAFT_KEY);

        if (savedDraft) {
          const parsed = JSON.parse(savedDraft);

          if (parsed.showEditor) {
            setDraft({
              title: parsed.title || '',
              content: parsed.content || '',
              category: parsed.category || 'Cá nhân',
            });

            setEditingId(parsed.editingId || null);
            setShowEditor(true);
          }
        }
      } catch (error) {
        console.log('Lỗi tải dữ liệu:', error);
      } finally {
        setLoaded(true);
      }
    };

    loadData();
  }, []);

  // Lưu danh sách ghi chú
  useEffect(() => {
    if (!loaded) return;

    AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes))
      .catch((error) => console.log('Lỗi lưu ghi chú:', error));
  }, [notes, loaded]);

  // Lưu bản nháp
  const saveDraft = async () => {
    try {
      if (editorRef.current) {
        const data = {
          ...draftRef.current,
          editingId: editingIdRef.current,
          showEditor: true,
        };

        await AsyncStorage.setItem(
          DRAFT_KEY,
          JSON.stringify(data)
        );
      }
    } catch (error) {
      console.log('Lỗi lưu bản nháp:', error);
    }
  };

  useEffect(() => {
    if (!loaded) return;
    saveDraft();
  }, [draft, editingId, showEditor, loaded]);

  // Theo dõi trạng thái ứng dụng và tab trình duyệt
  useEffect(() => {
    const appSubscription = AppState.addEventListener(
      'change',
      (state) => {
        if (state === 'background' || state === 'inactive') {
          saveDraft();
        }
      }
    );

    let handleVisibilityChange;

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      handleVisibilityChange = () => {
        if (document.visibilityState === 'hidden') {
          saveDraft();
        }
      };

      document.addEventListener(
        'visibilitychange',
        handleVisibilityChange
      );
    }

    return () => {
      appSubscription.remove();

      if (
        Platform.OS === 'web' &&
        typeof document !== 'undefined' &&
        handleVisibilityChange
      ) {
        document.removeEventListener(
          'visibilitychange',
          handleVisibilityChange
        );
      }
    };
  }, []);

  const showMessage = (text) => {
    setMessage(text);
  };

  // Đóng trình soạn thảo và xóa bản nháp
  const resetEditor = async () => {
    setDraft(initialDraft);
    setEditingId(null);
    setShowEditor(false);
    setMessage('');

    try {
      await AsyncStorage.removeItem(DRAFT_KEY);
    } catch (error) {
      console.log('Lỗi xóa bản nháp:', error);
    }

    Keyboard.dismiss();
  };

  const openNewNote = () => {
    setDraft(initialDraft);
    setEditingId(null);
    setShowEditor(true);
    setMessage('');
  };

  const openEditNote = (note) => {
    setDraft({
      title: note.title,
      content: note.content,
      category: note.category,
    });

    setEditingId(note.id);
    setShowEditor(true);
    setMessage('');
  };

  // Thêm hoặc cập nhật ghi chú
  const saveNote = async () => {
    const title = draft.title.trim();
    const content = draft.content.trim();

    if (!title || !content) {
      showMessage('Vui lòng nhập đầy đủ tiêu đề và nội dung.');
      return;
    }

    let updated;

    if (editingId) {
      updated = notes.map((note) =>
        note.id === editingId
          ? {
              ...note,
              title,
              content,
              category: draft.category,
              updatedAt: new Date().toISOString(),
            }
          : note
      );

      setNotes(updated);
      showMessage('Đã cập nhật ghi chú.');
    } else {
      const newNote = {
        id: Date.now().toString(),
        title,
        content,
        category: draft.category,
        important: false,
        updatedAt: new Date().toISOString(),
      };

      updated = [newNote, ...notes];
      setNotes(updated);
      showMessage('Đã thêm ghi chú mới.');
    }

    try {
      await AsyncStorage.setItem(
        NOTES_KEY,
        JSON.stringify(updated)
      );

      await AsyncStorage.removeItem(DRAFT_KEY);

      setDraft(initialDraft);
      setEditingId(null);
      setShowEditor(false);
      Keyboard.dismiss();
    } catch (error) {
      showMessage('Không thể lưu ghi chú. Hãy thử lại.');
      console.log('Lỗi lưu ghi chú:', error);
    }
  };

  // Mở hộp thoại xác nhận xóa
  const askDeleteNote = (id) => {
    setDeleteId(id);
    setShowDeleteModal(true);
  };

  // Xóa ghi chú sau khi xác nhận
  const confirmDeleteNote = async () => {
    if (!deleteId) return;

    const updated = notesRef.current.filter(
      (note) => note.id !== deleteId
    );

    setNotes(updated);
    setShowDeleteModal(false);
    setDeleteId(null);

    try {
      await AsyncStorage.setItem(
        NOTES_KEY,
        JSON.stringify(updated)
      );

      showMessage('Đã xóa ghi chú.');
    } catch (error) {
      showMessage('Không thể xóa ghi chú.');
      console.log('Lỗi xóa ghi chú:', error);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteId(null);
  };

  // Sao chép nội dung ghi chú
  const copyNote = (content) => {
    if (!content || !content.trim()) {
      showMessage('Không có nội dung để sao chép.');
      return;
    }

    // Snack Web: thử sao chép đồng bộ trong thao tác nhấn nút
    if (
      Platform.OS === 'web' &&
      typeof document !== 'undefined'
    ) {
      let textArea;

      try {
        textArea = document.createElement('textarea');
        textArea.value = content;
        textArea.setAttribute('readonly', '');
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        textArea.style.top = '0';

        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const copied = document.execCommand('copy');

        document.body.removeChild(textArea);

        if (copied) {
          showMessage('✓ Đã sao chép nội dung ghi chú.');
        } else {
          showMessage(
            'Trình duyệt không cho phép sao chép. Hãy thử chọn nội dung và Ctrl + C.'
          );
        }
      } catch (error) {
        if (textArea && textArea.parentNode) {
          textArea.parentNode.removeChild(textArea);
        }

        console.log('Lỗi sao chép:', error);
        showMessage('Không thể sao chép nội dung.');
      }

      return;
    }

    // Android / iOS
    Clipboard.setStringAsync(content)
      .then(() => {
        showMessage('✓ Đã sao chép nội dung ghi chú.');
      })
      .catch((error) => {
        console.log('Lỗi Clipboard:', error);
        showMessage('Không thể sao chép nội dung.');
      });
  };

  // Dán nội dung Clipboard
  const pasteClipboard = async () => {
    // Trình duyệt có thể chặn quyền đọc Clipboard.
    // Đưa con trỏ vào ô nội dung để người dùng Ctrl + V.
    if (Platform.OS === 'web') {
      contentInputRef.current?.focus();
      showMessage('Đã chọn ô nội dung. Nhấn Ctrl + V để dán.');
      return;
    }

    try {
      const clipboardText = await Clipboard.getStringAsync();

      if (!clipboardText || !clipboardText.trim()) {
        showMessage('Clipboard đang trống.');
        return;
      }

      setDraft((previous) => ({
        ...previous,
        content: previous.content
          ? previous.content + '\n' + clipboardText
          : clipboardText,
      }));

      showMessage('✓ Đã dán nội dung từ Clipboard.');
    } catch (error) {
      console.log('Lỗi dán Clipboard:', error);
      showMessage('Không thể đọc Clipboard.');
    }
  };

  // Đánh dấu hoặc bỏ đánh dấu quan trọng
  const toggleImportant = async (id) => {
    const updated = notesRef.current.map((note) =>
      note.id === id
        ? { ...note, important: !note.important }
        : note
    );

    setNotes(updated);

    try {
      await AsyncStorage.setItem(
        NOTES_KEY,
        JSON.stringify(updated)
      );

      showMessage('Đã cập nhật trạng thái quan trọng.');
    } catch (error) {
      showMessage('Không thể cập nhật ghi chú.');
      console.log(error);
    }
  };

  // Tìm kiếm và lọc ghi chú
  const filteredNotes = notes.filter((note) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      note.title.toLowerCase().includes(keyword) ||
      note.content.toLowerCase().includes(keyword);

    const matchesCategory =
      selectedCategory === 'Tất cả' ||
      note.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Vuốt trái để xóa, vuốt phải để đánh dấu quan trọng
  const createPanResponder = (note) =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 20 &&
        Math.abs(gesture.dx) > Math.abs(gesture.dy),

      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx < -80) {
          askDeleteNote(note.id);
        } else if (gesture.dx > 80) {
          toggleImportant(note.id);
        }
      },
    });

  // Hiển thị từng ghi chú
  const renderNote = (note) => {
    const responder = createPanResponder(note);

    return (
      <View
        key={note.id}
        style={[
          styles.noteCard,
          note.important && styles.importantCard,
        ]}
        {...responder.panHandlers}
      >
        <View style={styles.noteTop}>
          <Text style={styles.noteCategory}>
            {note.category.toUpperCase()}
          </Text>

          {note.important && (
            <Text style={styles.importantLabel}>
              ★ QUAN TRỌNG
            </Text>
          )}
        </View>

        <TouchableOpacity onPress={() => openEditNote(note)}>
          <Text style={styles.noteTitle}>{note.title}</Text>

          <Text style={styles.noteContent} numberOfLines={3}>
            {note.content}
          </Text>
        </TouchableOpacity>

        <View style={styles.noteActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => openEditNote(note)}
          >
            <Text style={styles.actionText}>SỬA</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => copyNote(note.content)}
          >
            <Text style={styles.actionText}>SAO CHÉP</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => askDeleteNote(note.id)}
          >
            <Text style={styles.deleteText}>XÓA</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (!loaded) {
    return (
      <View style={styles.loading}>
        <Text style={styles.logo}>OFFLINE NOTE</Text>
        <Text style={styles.muted}>ĐANG TẢI DỮ LIỆU...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>OFFLINE NOTE</Text>
            <Text style={styles.subtitle}>
              YOUR PERSONAL NOTE MANAGER
            </Text>
          </View>

          <TouchableOpacity
            style={styles.addButton}
            onPress={openNewNote}
          >
            <Text style={styles.addButtonText}>+ MỚI</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        {/* TÌM KIẾM */}
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm ghi chú..."
          placeholderTextColor="#777777"
          value={search}
          onChangeText={setSearch}
        />

        {!!message && (
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        )}

        {/* PHÂN LOẠI */}
        <Text style={styles.sectionTitle}>
          PHÂN LOẠI GHI CHÚ
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryList}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category &&
                  styles.categoryActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === category &&
                    styles.categoryTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* FORM GHI CHÚ */}
        {showEditor && (
          <View style={styles.editor}>
            <Text style={styles.sectionTitle}>
              {editingId ? 'CHỈNH SỬA GHI CHÚ' : 'TẠO GHI CHÚ MỚI'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Tiêu đề ghi chú"
              placeholderTextColor="#777777"
              value={draft.title}
              onChangeText={(text) =>
                setDraft((previous) => ({
                  ...previous,
                  title: text,
                }))
              }
            />

            <Text style={styles.fieldLabel}>DANH MỤC</Text>

            <View style={styles.categoryPicker}>
              {categories.slice(1).map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryButton,
                    draft.category === category &&
                      styles.categoryActive,
                  ]}
                  onPress={() =>
                    setDraft((previous) => ({
                      ...previous,
                      category,
                    }))
                  }
                >
                  <Text
                    style={[
                      styles.categoryText,
                      draft.category === category &&
                        styles.categoryTextActive,
                    ]}
                  >
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              ref={contentInputRef}
              style={[styles.input, styles.contentInput]}
              placeholder="Nhập nội dung ghi chú..."
              placeholderTextColor="#777777"
              multiline
              value={draft.content}
              onChangeText={(text) =>
                setDraft((previous) => ({
                  ...previous,
                  content: text,
                }))
              }
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={styles.clipboardButton}
              onPress={pasteClipboard}
            >
              <Text style={styles.clipboardText}>
                DÁN TỪ CLIPBOARD
              </Text>
            </TouchableOpacity>

            <View style={styles.editorActions}>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={saveNote}
              >
                <Text style={styles.saveText}>LƯU GHI CHÚ</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={resetEditor}
              >
                <Text style={styles.cancelText}>ĐÓNG</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.draftHint}>
              Bản nháp tự động lưu khi ứng dụng chuyển xuống nền.
            </Text>
          </View>
        )}

        {/* DANH SÁCH GHI CHÚ */}
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>DANH SÁCH GHI CHÚ</Text>

          <Text style={styles.countText}>
            {filteredNotes.length} GHI CHÚ
          </Text>
        </View>

        {filteredNotes.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>▤</Text>
            <Text style={styles.emptyTitle}>CHƯA CÓ GHI CHÚ</Text>
            <Text style={styles.muted}>
              Tạo ghi chú đầu tiên của bạn.
            </Text>
          </View>
        ) : (
          filteredNotes.map(renderNote)
        )}

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerTitle}>
            OFFLINE NOTE SYSTEM
          </Text>

          <Text style={styles.muted}>
            ASYNC STORAGE • APP STATE • CLIPBOARD
          </Text>

          <Text style={styles.swipeHint}>
            ← VUỐT TRÁI: XÓA | VUỐT PHẢI: QUAN TRỌNG →
          </Text>
        </View>
      </ScrollView>

      {/* HỘP THOẠI XÁC NHẬN XÓA */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={cancelDelete}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>XÁC NHẬN XÓA</Text>

            <Text style={styles.modalMessage}>
              Bạn có chắc chắn muốn xóa ghi chú này không?
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={cancelDelete}
              >
                <Text style={styles.modalCancelText}>HỦY</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalDelete}
                onPress={confirmDeleteNote}
              >
                <Text style={styles.modalDeleteText}>XÓA</Text>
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
    padding: 18,
    paddingTop: Platform.OS === 'android' ? 35 : 50,
    paddingBottom: 40,
  },
  loading: {
    flex: 1,
    backgroundColor: '#171717',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    color: '#FFD700',
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 2,
  },
  subtitle: {
    color: '#888888',
    fontSize: 9,
    marginTop: 5,
    letterSpacing: 1,
  },
  addButton: {
    backgroundColor: '#FFD700',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  addButtonText: {
    color: '#171717',
    fontWeight: '900',
    fontSize: 12,
  },
  divider: {
    height: 2,
    backgroundColor: '#FFD700',
    marginVertical: 20,
  },
  searchInput: {
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#444444',
    color: '#FFFFFF',
    padding: 14,
    fontSize: 13,
    marginBottom: 15,
  },
  messageBox: {
    backgroundColor: '#302900',
    borderWidth: 1,
    borderColor: '#FFD700',
    padding: 11,
    marginBottom: 18,
  },
  messageText: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  sectionTitle: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  categoryList: {
    marginTop: 12,
    marginBottom: 20,
  },
  categoryPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
    marginTop: 10,
  },
  categoryButton: {
    borderWidth: 1,
    borderColor: '#555555',
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 5,
  },
  categoryActive: {
    backgroundColor: '#FFD700',
    borderColor: '#FFD700',
  },
  categoryText: {
    color: '#AAAAAA',
    fontSize: 11,
    fontWeight: 'bold',
  },
  categoryTextActive: {
    color: '#171717',
  },
  editor: {
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#FFD700',
    padding: 15,
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#171717',
    borderWidth: 1,
    borderColor: '#444444',
    color: '#FFFFFF',
    padding: 13,
    fontSize: 13,
    marginTop: 12,
  },
  fieldLabel: {
    color: '#AAAAAA',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 16,
  },
  contentInput: {
    minHeight: 130,
  },
  clipboardButton: {
    borderWidth: 1,
    borderColor: '#FFD700',
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  clipboardText: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: 'bold',
  },
  editorActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#FFD700',
    padding: 14,
    alignItems: 'center',
  },
  saveText: {
    color: '#171717',
    fontWeight: '900',
    fontSize: 11,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#666666',
    padding: 14,
    alignItems: 'center',
  },
  cancelText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  draftHint: {
    color: '#888888',
    fontSize: 10,
    marginTop: 12,
    textAlign: 'center',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  countText: {
    color: '#888888',
    fontSize: 10,
  },
  noteCard: {
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#444444',
    padding: 14,
    marginBottom: 12,
  },
  importantCard: {
    borderColor: '#FFD700',
  },
  noteTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  noteCategory: {
    color: '#FFD700',
    fontSize: 9,
    fontWeight: 'bold',
  },
  importantLabel: {
    color: '#FFD700',
    fontSize: 9,
    fontWeight: 'bold',
  },
  noteTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 8,
  },
  noteContent: {
    color: '#AAAAAA',
    fontSize: 12,
    lineHeight: 19,
  },
  noteActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#444444',
    marginTop: 14,
    paddingTop: 10,
    gap: 18,
  },
  actionButton: {
    paddingVertical: 5,
  },
  actionText: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: 'bold',
  },
  deleteText: {
    color: '#FF5252',
    fontSize: 10,
    fontWeight: 'bold',
  },
  emptyBox: {
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#444444',
    padding: 30,
    alignItems: 'center',
  },
  emptyIcon: {
    color: '#FFD700',
    fontSize: 35,
    marginBottom: 12,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  muted: {
    color: '#888888',
    fontSize: 10,
  },
  footer: {
    alignItems: 'center',
    marginTop: 25,
    gap: 7,
  },
  footerTitle: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  swipeHint: {
    color: '#888888',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#242424',
    borderWidth: 2,
    borderColor: '#FFD700',
    padding: 22,
  },
  modalTitle: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 14,
  },
  modalMessage: {
    color: '#FFFFFF',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 22,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  modalCancel: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#777777',
    padding: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  modalDelete: {
    flex: 1,
    backgroundColor: '#FF5252',
    padding: 12,
    alignItems: 'center',
  },
  modalDeleteText: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
});

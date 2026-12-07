# OfflineNoteApp

## 1. Link ứng dụng từ Expo

[https://snack.expo.dev/@voduyanh/offlinenoteapp](https://snack.expo.dev/@voduyanh/offlinenoteapp)

## 2. Các dòng code và hình ảnh sự thay đổi giao diện của các thành phần trong component và các component

### 2.1. Component App và quản lý dữ liệu

```jsx
const NOTES_KEY = 'offline_notes';
const DRAFT_KEY = 'offline_note_draft';

const categories = [
  'Tất cả',
  'Cá nhân',
  'Học tập',
  'Công việc',
  'Khác'
];

export default function App() {
  const [notes, setNotes] = useState([]);
  const [draft, setDraft] = useState(initialDraft);
  const [editingId, setEditingId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [search, setSearch] = useState('');
  const [showEditor, setShowEditor] = useState(false);
```

### 2.2. Lưu và khôi phục dữ liệu bằng AsyncStorage

```jsx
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
```

### 2.3. Tự động lưu bản nháp và theo dõi trạng thái ứng dụng

```jsx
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
```

```jsx
const appSubscription = AppState.addEventListener(
  'change',
  (state) => {
    if (state === 'background' || state === 'inactive') {
      saveDraft();
    }
  }
);
```

### 2.4. Thêm và cập nhật ghi chú

```jsx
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
  }

  await AsyncStorage.setItem(
    NOTES_KEY,
    JSON.stringify(updated)
  );

  await AsyncStorage.removeItem(DRAFT_KEY);
};
```

### 2.5. Tìm kiếm và phân loại ghi chú

```jsx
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
```

### 2.6. Sao chép và dán nội dung bằng Clipboard

```jsx
const copyNote = (content) => {
  Clipboard.setStringAsync(content)
    .then(() => {
      showMessage('✓ Đã sao chép nội dung ghi chú.');
    })
    .catch((error) => {
      console.log('Lỗi Clipboard:', error);
      showMessage('Không thể sao chép nội dung.');
    });
};
```

```jsx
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
```

### 2.7. Vuốt ghi chú bằng PanResponder

```jsx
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
```

### 2.8. Thành phần hiển thị ghi chú

```jsx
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
      <Text style={styles.noteCategory}>
        {note.category.toUpperCase()}
      </Text>

      <TouchableOpacity onPress={() => openEditNote(note)}>
        <Text style={styles.noteTitle}>{note.title}</Text>
        <Text style={styles.noteContent}>
          {note.content}
        </Text>
      </TouchableOpacity>
    </View>
  );
};
```

### 2.9. Hình ảnh giao diện chính

![OfflineNoteApp](images/OfflineNoteApp.png)

### 2.10. Hình ảnh giao diện thêm ghi chú

![CreateNote](images/CreateNote.png)

### 2.11. Hình ảnh giao diện tìm kiếm ghi chú

![SearchNote](images/SearchNote.png)

### 2.12. Hình ảnh giao diện phân loại ghi chú

![NoteCategory](images/NoteCategory.png)
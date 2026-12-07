# NotebookApp

## 1. Link ứng dụng Expo

**Tên bài nộp:** NotebookApp

**Link Expo:** https://snack.expo.dev/@voduyanh/notebookapp

## 2. Các dòng code và hình ảnh giao diện

### 2.1. Giao diện chính

![NotebookApp](images/NotebookApp.png)

### 2.2. Component thêm ghi chú

![AddNote](images/AddNote.png)

### 2.3. Component chỉnh sửa ghi chú

![EditNote](images/EditNote.png)

### 2.4. Component tìm kiếm ghi chú

![SearchNotes](images/SearchNotes.png)

### 2.5. Component danh mục và thống kê

![CategoryNotes](images/CategoryNotes.png)

### 2.6. Component sao lưu và khôi phục

![BackupRestore](images/BackupRestore.png)

![RestoreSuccess](images/RestoreSuccess.png)

### 2.7. Component xóa ghi chú

![DeleteNotes](images/DeleteNotes.png)

## 3. Các đoạn code chính

### 3.1. Khai báo thư viện

```javascript
import * as FileSystem from 'expo-file-system/legacy';
```

### 3.2. Khai báo đường dẫn lưu dữ liệu

```javascript
const NOTES_FILE = FileSystem.documentDirectory + 'notes.json';
const BACKUP_FILE = FileSystem.documentDirectory + 'notes_backup.json';
```

### 3.3. Hiển thị danh sách ghi chú

```javascript
<FlatList
  data={filteredNotes}
  keyExtractor={(item) => item.id}
  renderItem={renderNote}
/>
```

### 3.4. Lưu dữ liệu ghi chú

```javascript
await FileSystem.writeAsStringAsync(
  NOTES_FILE,
  JSON.stringify(notes)
);
```

### 3.5. Sao lưu và khôi phục dữ liệu

```javascript
await FileSystem.writeAsStringAsync(
  BACKUP_FILE,
  JSON.stringify(notes)
);
```

```javascript
const data = await FileSystem.readAsStringAsync(BACKUP_FILE);
const restoredNotes = JSON.parse(data);
setNotes(restoredNotes);
```
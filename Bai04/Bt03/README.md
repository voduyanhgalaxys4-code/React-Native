# StudentApp

**Link ứng dụng Expo:** https://snack.expo.dev/@voduyanh/studentapp

## 1. Các dòng code

### 1.1. Khởi tạo cơ sở dữ liệu SQLite

File `database.js`:

```javascript
export async function initDatabase() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('student_manager.db');
  }
}
```

### 1.2. Quản lý lớp học

```javascript
export async function addClass(name) {
  return await db.runAsync(
    'INSERT INTO classes (name) VALUES (?)',
    [name.trim()]
  );
}
```

### 1.3. Quản lý sinh viên

```javascript
export async function addStudent(student) {
  return await db.runAsync(
    `INSERT INTO students
     (class_id, code, fullname, email, phone, score)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      student.class_id,
      student.code.trim(),
      student.fullname.trim(),
      student.email.trim(),
      student.phone.trim(),
      Number(student.score),
    ]
  );
}
```

### 1.4. Tìm kiếm, lọc và sắp xếp sinh viên

```javascript
export async function getStudents({
  keyword = '',
  classId = null,
  sortBy = 'fullname',
  order = 'ASC',
} = {}) {
  const allowedSort = {
    fullname: 's.fullname',
    score: 's.score',
  };

  const column = allowedSort[sortBy] || 's.fullname';
  const direction = order === 'DESC' ? 'DESC' : 'ASC';

  // Truy vấn danh sách sinh viên theo điều kiện
}
```

### 1.5. Thống kê theo lớp

```javascript
export async function getClassStatistics() {
  return await db.getAllAsync(`
    SELECT
      c.id,
      c.name,
      COUNT(s.id) AS student_count,
      ROUND(AVG(s.score), 2) AS average_score
    FROM classes c
    LEFT JOIN students s ON c.id = s.class_id
    GROUP BY c.id, c.name
    ORDER BY c.name
  `);
}
```

## 2. Hình ảnh giao diện các thành phần trong component và các component

### 2.1. Giao diện chính

![StudentApp](images/StudentApp.png)

### 2.2. Quản lý lớp học

![ClassManagement](images/ClassManagement.png)

### 2.3. Danh sách sinh viên

![StudentList](images/StudentList.png)

### 2.4. Thêm sinh viên

![AddStudent](images/AddStudent.png)

### 2.5. Sửa sinh viên

![EditStudent](images/EditStudent.png)

### 2.6. Tìm kiếm sinh viên

![SearchStudent](images/SearchStudent.png)

### 2.7. Lọc sinh viên theo lớp

![FilterStudent](images/FilterStudent.png)

### 2.8. Sắp xếp sinh viên

![SortStudent](images/SortStudent.png)

### 2.9. Thống kê theo lớp

![ClassStatistics](images/ClassStatistics.png)
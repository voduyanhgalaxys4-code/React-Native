
import * as SQLite from 'expo-sqlite';

let db;

export async function initDatabase() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('student_manager.db');
  }

  await db.execAsync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      class_id INTEGER NOT NULL,
      code TEXT NOT NULL UNIQUE,
      fullname TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      score REAL NOT NULL DEFAULT 0,
      FOREIGN KEY (class_id)
        REFERENCES classes(id)
        ON DELETE CASCADE
    );
  `);

  const result = await db.getFirstAsync(
    'SELECT COUNT(*) AS total FROM classes'
  );

  if (result.total === 0) {
    await db.withTransactionAsync(async () => {
      const classNames = [
        'Công nghệ thông tin 1',
        'Công nghệ thông tin 2',
        'Thiết kế đồ họa',
      ];

      for (const name of classNames) {
        await db.runAsync(
          'INSERT INTO classes (name) VALUES (?)',
          [name]
        );
      }

      const sampleStudents = [
        ['SV001', 'Nguyễn Văn An', 'an@gmail.com', '0901000001', 8.5, 1],
        ['SV002', 'Trần Thị Bình', 'binh@gmail.com', '0901000002', 7.5, 1],
        ['SV003', 'Lê Hoàng Nam', 'nam@gmail.com', '0901000003', 9.0, 1],
        ['SV004', 'Phạm Minh Tuấn', 'tuan@gmail.com', '0901000004', 1, 1],
        ['SV005', 'Võ Thị Lan', 'lan@gmail.com', '0901000005', 8.0, 1],
        ['SV006', 'Đặng Quốc Bảo', 'bao@gmail.com', '0901000006', 7.0, 1],
        ['SV007', 'Bùi Ngọc Mai', 'mai@gmail.com', '0901000007', 8.8, 1],

        ['SV008', 'Hoàng Đức Long', 'long@gmail.com', '0901000008', 8.2, 2],
        ['SV009', 'Ngô Thùy Dương', 'duong@gmail.com', '0901000009', 9.2, 2],
        ['SV010', 'Đỗ Thành Công', 'cong@gmail.com', '0901000010', 6.5, 2],
        ['SV011', 'Dương Hải Yến', 'yen@gmail.com', '0901000011', 7.8, 2],
        ['SV012', 'Lý Minh Khang', 'khang@gmail.com', '0901000012', 8.6, 2],
        ['SV013', 'Mai Phương Thảo', 'thao@gmail.com', '0901000013', 9.5, 2],
        ['SV014', 'Trương Gia Huy', 'huy@gmail.com', '0901000014', 7.2, 2],

        ['SV015', 'Nguyễn Khánh Linh', 'linh@gmail.com', '0901000015', 8.7, 3],
        ['SV016', 'Phan Nhật Minh', 'minh@gmail.com', '0901000016', 7.9, 3],
        ['SV017', 'Cao Mỹ Hạnh', 'hanh@gmail.com', '0901000017', 9.1, 3],
        ['SV018', 'Vũ Anh Kiệt', 'kiet@gmail.com', '0901000018', 6.8, 3],
        ['SV019', 'Đinh Thu Hà', 'ha@gmail.com', '0901000019', 8.4, 3],
        ['SV020', 'Tạ Quốc Khánh', 'khanh@gmail.com', '0901000020', 7.6, 3],
      ];

      for (const s of sampleStudents) {
        await db.runAsync(
          `INSERT INTO students
           (code, fullname, email, phone, score, class_id)
           VALUES (?, ?, ?, ?, ?, ?)`,
          s
        );
      }
    });
  }

  return db;
}

export async function getClasses() {
  return await db.getAllAsync(
    'SELECT * FROM classes ORDER BY name'
  );
}

export async function addClass(name) {
  return await db.runAsync(
    'INSERT INTO classes (name) VALUES (?)',
    [name.trim()]
  );
}

export async function updateClass(id, name) {
  return await db.runAsync(
    'UPDATE classes SET name = ? WHERE id = ?',
    [name.trim(), id]
  );
}

export async function deleteClass(id) {
  return await db.runAsync(
    'DELETE FROM classes WHERE id = ?',
    [id]
  );
}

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

  let sql = `
    SELECT s.*, c.name AS class_name
    FROM students s
    JOIN classes c ON s.class_id = c.id
    WHERE (
      s.code LIKE ? OR s.fullname LIKE ?
    )
  `;

  const params = [`%${keyword}%`, `%${keyword}%`];

  if (classId !== null) {
    sql += ' AND s.class_id = ?';
    params.push(classId);
  }

  sql += ` ORDER BY ${column} ${direction}`;

  return await db.getAllAsync(sql, params);
}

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

export async function updateStudent(id, student) {
  return await db.runAsync(
    `UPDATE students
     SET class_id = ?, code = ?, fullname = ?,
         email = ?, phone = ?, score = ?
     WHERE id = ?`,
    [
      student.class_id,
      student.code.trim(),
      student.fullname.trim(),
      student.email.trim(),
      student.phone.trim(),
      Number(student.score),
      id,
    ]
  );
}

export async function deleteStudent(id) {
  return await db.runAsync(
    'DELETE FROM students WHERE id = ?',
    [id]
  );
}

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

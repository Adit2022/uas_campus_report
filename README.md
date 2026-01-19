# Campus Issue Reporting App (Split: React + Express + MariaDB/XAMPP)

## Struktur
- backend/ (Express API)
- frontend/ (React Vite)

## 1) Import DB (phpMyAdmin)
Import file: `backend/database/campus_issue_db.sql`

## 2) Jalankan Backend
```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

## 3) Jalankan Frontend
```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

## Akun dummy
- Admin: admin / admin123
- Mahasiswa: mhs.hidayat / mhs123

## Logo Kampus
Logo sudah dimasukkan di `frontend/public/logo-kampus.png` dan otomatis tampil di header.

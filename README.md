<p align="center">
  <img src="./docs/hero-banner.svg" alt="Smart Hostel Management System Animated Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-0.88.1-4F46E5?style=for-the-badge&logo=react" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo-SDK_58-0F172A?style=for-the-badge&logo=expo" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/Node.js-Express_API-059669?style=for-the-badge&logo=node.js" alt="Node.js Express" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-10B981?style=for-the-badge&logo=mongodb" alt="MongoDB Atlas" />
  <img src="https://img.shields.io/badge/Deployed-Render-6D28D9?style=for-the-badge&logo=render" alt="Render" />
</p>

A full-stack, cross-platform **Smart Hostel Management System** built with **React Native (Expo SDK 58)**, **Redux Toolkit**, **React Native Reanimated**, **Node.js / Express**, and **MongoDB Atlas**. Designed for three roles—**Student**, **Admin (Warden)**, and **Maintenance Staff**—to digitize rooms, Indian hostel assets, complaints with photo proof, mess operations, fee billing, attendance/outpass leaves, and CSV monthly reports.

---

## Animated Rooms & Student Residents Showcase

<p align="center">
  <img src="./docs/student-rooms.svg" alt="Animated Hostel Rooms and Student Characters" width="100%" />
</p>

---

## 3 Role-Based Portals & Demo Accounts

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Student** (`Sachin Patel`) | `student@hostel.com` | `password123` | Room & roommate info, Room Swap requests, Mess menu + Meal Opt-In + Dish Ratings, Photo-backed Complaints, Monthly Dues, Outpass Leave requests, Camera/Gallery Profile Photo & 10-digit Phone edit |
| **Admin / Warden** (`Rajesh Sharma`) | `admin@hostel.com` | `password123` | Live KPI Dashboard, Room CRUD & Swap auto-reallocation, Indian Asset lifecycle (repairs & replacements), Complaint assignment, Mess Menu & Expense sync, Notice Board, Daily Attendance & Leave approval, **Exportable CSV Monthly Reports** |
| **Maintenance Staff** (`Ramesh Kumar`) | `maintenance@hostel.com` | `password123` | Assigned complaint queue, uploaded photo inspection, live status updates (`In Progress` → `Resolved`) with resolution notes |

---

## Key Features Implemented

### Core Modules (1–10)
1. **Authentication & RBAC:** JWT tokens, `bcryptjs` password hashing, and role-protected Express routes.
2. **Student Dashboard:** Royal Indigo gradient header, quick actions, occupancy/dues/complaints stat cards, today's mess menu, and Light/Dark theme support.
3. **Room Management:** Full CRUD, capacity tracking, and student allocation/deallocation.
4. **Indian Hostel Asset Management:** Tracks *Havells* fans, *Godrej* almirahs, *Nilkamal* chairs, *Kurlon* mattresses, *Voltas* ACs, *Bajaj* geysers, plus repair & replacement histories.
5. **Complaint Workflow:** Student raises issue with photo (`expo-image-picker` + `multer`) → Admin assigns Maintenance Staff → Worker updates status & resolution notes → Student sees live progress.
6. **Mess Management:** Daily & November weekly menu (`WeeklyMenuScreen`), monthly mess expenses, and Admin menu edits synced live to Students.
7. **Expense & Fee Management:** Monthly student billing (hostel fee, mess charge, electricity, maintenance) and payment status tracking.
8. **Notice Board:** Priority announcements (`Urgent` / `Info`) with unread badge tracking.
9. **Attendance & Leave Requests:** Daily warden roster, student attendance percentage, quick-preset outpass requests, and automatic `On Leave` attendance sync on Admin approval.
10. **Admin Dashboard:** Live KPI metrics, damaged asset alerts, pending complaint queue, and pending leave review banner.

### Bonus Features
- **Meal Opt-In / Skip Tracking:** Students opt in or skip upcoming meals so the kitchen gets live headcounts (`MealOptInCard`).
- **Meal-Specific Dish Ratings:** Rate individual dishes and view top/lowest-rated dish analytics (`DishRatingModal`).
- **Room Swap Request Workflow:** Student requests a room change; Admin approval automatically moves the student in MongoDB.
- **Exportable Monthly Reports (CSV / Share):** Preview Fee Collection, Mess Expenses, Asset Costs, and Attendance reports by month and share `.csv` files via `expo-file-system` + `expo-sharing` (`ExportReportsModal`).

---

## Architecture

```mermaid
flowchart LR
  A["Expo Mobile App (React Native + Redux Toolkit)"] -->|HTTPS + JWT| B["Express REST API (Render)"]
  B -->|Mongoose ODM| C["MongoDB Atlas (hostel_management)"]
  B -->|Multer Disk| D["Uploaded Photos (/uploads)"]
```

---

## Project Structure

```text
hostel-management/
├── docs/                                # Animated SVG banners for README
│   ├── hero-banner.svg
│   └── student-rooms.svg
│
├── server/                              # Node.js + Express + MongoDB Backend
│   ├── src/
│   │   ├── config/db.js                 # MongoDB Atlas / local connection
│   │   ├── controllers/                 # 10 domain controllers (auth, student, room, asset, complaint, mess, expense, notice, attendance, admin)
│   │   ├── middleware/                  # authMiddleware.js, roleMiddleware.js, uploadMiddleware.js
│   │   ├── models/                      # 13 Mongoose schemas
│   │   ├── routes/                      # 10 Express route modules
│   │   └── server.js                    # Express entrypoint & /api/health
│   └── package.json
│
└── client/                              # React Native + Expo SDK 58 App (JSX)
    ├── App.jsx
    ├── app.json                         # Expo config & permissions
    ├── eas.json                         # EAS APK/IPA build profiles
    ├── assets/                          # App icon, adaptive icon, favicon
    └── src/
        ├── components/                  # admin/, common/, mess/, student/
        ├── config/                      # axiosInstance.js + API modules
        ├── constants/                   # colors.js (Light/Dark), spacing.js, messMenu.js, mockData.js
        ├── navigation/                  # AppNavigator.jsx, StudentNavigator.jsx, AdminNavigator.jsx
        ├── screens/                     # 17 Student, Admin & Maintenance screens
        └── store/                       # Redux store + 10 async slices
```

---

## Running Locally & Building

### 1. Start the Backend (`server/`)
```powershell
cd server
npm install
npm start
```
*(API runs on `http://localhost:5000`; health check at `/api/health`.)*

### 2. Start the Mobile App (`client/`)
```powershell
cd client
npm install
npx expo start
```
Scan the QR code using **Expo Go (SDK 58)** on iOS or Android.

### 3. Build Android APK (EAS)
```powershell
cd client
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

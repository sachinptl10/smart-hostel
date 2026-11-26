# Smart Hostel Management System

A full-stack, cross-platform Smart Hostel Management application built with **React Native (Expo)**, **Redux Toolkit**, **Axios**, **Node.js**, **Express.js**, and **MongoDB**.

---

## 🏛️ System Architecture

```
hostel-management/
├── server/                      # Node.js + Express + MongoDB Backend
│   ├── src/
│   │   ├── config/              # MongoDB Connection (db.js)
│   │   ├── models/              # Mongoose Schemas (User.js, etc.)
│   │   ├── middleware/          # JWT Protect & Role Authorize Middlewares
│   │   ├── controllers/         # Authentication Logic (authController.js)
│   │   ├── routes/              # Express API Routes (authRoutes.js)
│   │   └── server.js            # Express Entrypoint & Health Endpoints
│   ├── .env                     # Server environment variables
│   └── package.json
│
└── client/                      # React Native + Expo App (JSX)
    ├── App.jsx                  # Main Entry with Redux & SafeArea Providers
    ├── app.json                 # Expo Application Configuration
    └── src/
        ├── api/                 # Axios configuration & API callers
        │   ├── axiosInstance.js # Dynamic baseUrl & JWT interceptors
        │   └── authApi.js       # Auth endpoints (login, register, me)
        ├── store/               # Redux Toolkit Global State
        │   ├── index.js         # Redux store
        │   └── slices/
        │       └── authSlice.js # Auth reducer & async thunks
        ├── navigation/          # React Navigation v7
        │   ├── AppNavigator.jsx # Auth & Role conditional router
        │   └── AuthNavigator.jsx# Stack navigator (Login & Register)
        ├── components/
        │   └── common/          # Reusable UI Components
        │       ├── CustomButton.jsx
        │       ├── CustomInput.jsx
        │       ├── RoleSelector.jsx
        │       ├── Header.jsx
        │       └── Card.jsx
        ├── modules/
        │   ├── auth/            # Module 1: Authentication
        │   │   └── screens/
        │   │       ├── LoginScreen.jsx
        │   │       └── RegisterScreen.jsx
        │   ├── student/         # Module 2: Student Dashboard (Prepared)
        │   ├── admin/           # Module 10: Admin Control (Prepared)
        │   └── maintenance/     # Maintenance Staff Portal (Prepared)
        └── theme/
            └── colors.js        # Design tokens & color system
```

---

## 🚀 Module 1: Authentication (Implemented)

### Features:
1. **Multi-Role Authentication**:
   - 🎓 **Student**: Room number, roll number, hostel block.
   - 🛡️ **Admin**: Administrative privileges, employee ID.
   - 🔧 **Maintenance Staff**: Trade specializations (Electrical, Plumbing, AC/HVAC, Carpentry, etc.).
2. **Role-Based Login & Verification**:
   - Interactive role selector chip tabs.
   - Server-enforced role consistency (prevents students from accessing admin privileges).
   - One-touch **Quick Demo Credentials** autofill for instant testing of any role.
3. **Registration Screen**:
   - Context-aware fields that dynamically appear based on the selected role.
   - Real-time client-side input validation and error feedback.
4. **State Management & Persistence**:
   - Built with **Redux Toolkit** (`authSlice.js`).
   - Secure token & user profile persistence with `@react-native-async-storage/async-storage`.
   - Automatic session restoration on app startup.
5. **Backend Security**:
   - Password encryption with `bcryptjs`.
   - Signed JSON Web Tokens (`jwt`).
   - Authorization middleware (`protect` and `authorizeRoles`).

---

## 🔑 Quick Demo Credentials

Use the **"Autofill Demo Credentials"** button on the Login screen, or manually test:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@hostel.com` | `password123` |
| **Admin** | `admin@hostel.com` | `password123` |
| **Maintenance Staff** | `maintenance@hostel.com` | `password123` |

*(To seed these demo accounts into your local MongoDB, call `POST /api/auth/seed`)*

---

## 💻 How to Run

### 1. Start the Backend Server:
```bash
cd server
npm start
# Server starts at http://localhost:5000
```

### 2. Start the React Native App:
```bash
cd client
npx expo start
```
- Press `a` for Android Emulator.
- Press `i` for iOS Simulator.
- Press `w` for Web preview.
- Or scan the QR code with the **Expo Go** app on your physical device.

---

## 📋 Implementation Roadmap

- [x] **Module 1: Authentication** (Login, Register, Role-based Auth)
- [x] **Module 2: Student Dashboard** (Profile, Room, Roommates, Mess Menu, Notices, Expenses, Complaints)
- [x] **Module 3: Room Management** (Add, Allocate, Capacity, Occupancy)
- [ ] **Module 4: Hostel Asset Management** (Inventory, Condition, Warranty, Replacement Logs)
- [ ] **Module 5: Complaint Management** (Register, Photos, Staff Assignment, Status Tracking)
- [ ] **Module 6: Mess Management** (Daily & Weekly Menus, Expenses, Feedback)
- [ ] **Module 7: Expense Management** (Hostel Fees, Mess, Electricity, Maintenance)
- [ ] **Module 8: Notice Board** (Notices, Updates, Broadcasts)
- [ ] **Module 9: Attendance & Leaves** (Daily Attendance, Leaves)
- [ ] **Module 10: Admin Dashboard** (KPI Metrics, Asset Summary, Room Allocations)

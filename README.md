# 🏆 StudentOS 2.0 — Unified Developer Portfolio & AI Coach

<div align="center">

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![GSSoC 2026](https://img.shields.io/badge/GSSoC-2026-orange?style=for-the-badge)](https://gssoc.girlscript.tech/)

🔗 **Live Demo:** [https://student-os-2-0.vercel.app](https://student-os-2-0.vercel.app)

</div>

---

StudentOS 2.0 is a modern, full-stack developer hub that dynamically aggregates your coding statistics from **LeetCode**, **Codeforces**, and **GitHub** into a unified, glassmorphism-themed dashboard. It features deep analytics, active community leaderboards, achievement tracking, and a context-aware **AI Coding Coach** powered by Groq.

---

## 📸 Product Showcase

Here is a visual walk-through of the StudentOS 2.0 experience, ordered from your main landing view to your deep stats and coaching panels.

### 1. 🏠 Unified Developer Dashboard
*Your central command center. Provides a clean breakdown of overall problem counts, unified activity feed events, active daily coding streak tracking, and platform breakdowns.*

<div align="center">
  <img src="assets/dashboard.png" alt="StudentOS Dashboard Overview" width="900" style="border-radius: 12px; border: 1px solid #1e293b; margin: 15px 0;"/>
</div>

---

### 2. 📊 Multi-Platform Analytics
*Inspect your performance trends in real-time. Features interactive rating trend charts for Codeforces, LeetCode rating curves, and aggregated coding heatmaps mapping active hours.*

<div align="center">
  <img src="assets/analytics.png" alt="Multi-Platform Analytics & Heatmaps" width="900" style="border-radius: 12px; border: 1px solid #1e293b; margin: 15px 0;"/>
</div>

---

### 3. 👥 Social Leaderboards & Badging
*Compete and share progress with friends. Add friends by their platform handles to compare metrics on the dynamically sorting leaderboard. Earn milestone achievements (Common, Rare, Epic, Legendary).*

<div align="center">
  <img src="assets/leaderboard.png" alt="Interactive Friend Leaderboard" width="900" style="border-radius: 12px; border: 1px solid #1e293b; margin: 15px 0;"/>
</div>

---

### 4. 🤖 Context-Aware AI Coaching (Powered by Groq)
*An intelligent algorithm coach that knows your level. Paste code for Big-O validation and debugging, request custom problem lists for your weak tags, or debrief your latest Codeforces contest failures.*

<div align="center">
  <img src="assets/ai_coach.png" alt="AI Coding Coach Panel" width="900" style="border-radius: 12px; border: 1px solid #1e293b; margin: 15px 0;"/>
</div>

---

## 🌟 Key Features

* **Multi-Platform Integration:** Automated stats scraping and sync schedules for GitHub, LeetCode, and Codeforces.
* **Dynamic Streak Tracking:** Monitors active days, combined daily submissions, and peak longest streaks.
* **Premium Glassmorphism Aesthetic:** Modern, sleek interface utilizing smooth scroll animations (`framer-motion`) and dynamic counting utilities.
* **Leaderboards:** Sortable filters to compare total solved, rating trajectory, or GitHub repository statistics.
* **Context-Aware AI:** Uses `Llama 3.3 70B` via **Groq API** with real-time prompt injection of your actual competitive programming levels.

---

## 🛠️ Technology Stack

* **Frontend:** React.js, Vite, Tailwind CSS, Framer Motion, Zustand, Recharts, Lucide React.
* **Backend:** Node.js, Express.js, JWT Auth, Mongoose.
* **Cache & Workers:** Redis & BullMQ (handles background periodic synchronization of stats).
* **AI Integration:** Groq SDK / API.

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18+)
* MongoDB (Local or Atlas cloud database)
* Redis (Local server or Upstash Redis cloud instance)
* Groq API Key (Get a free API key at [console.groq.com](https://console.groq.com))

---

### 📦 Installation & Setup

#### 1. Clone the repository
```bash
git clone https://github.com/rajkumar0932/StudentOS-2.0.git
cd StudentOS-2.0
```

#### 2. Configure the Backend (Server)
```bash
cd server
npm install
```
Create a `.env` file inside the `server/` directory:
```env
# Database & Redis
MONGO_URI=mongodb://localhost:27017/studentos
REDIS_URL=redis://localhost:6379

# Authentication Secrets
JWT_ACCESS_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret

# AI Integration
GROQ_API_KEY=your_groq_api_key

# Configuration
PORT=5000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```
Start the backend server:
```bash
npm run dev
```

#### 3. Configure the Frontend (Client)
Open a new terminal window:
```bash
cd client
npm install
```
Create a `.env` file inside the `client/` directory:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the frontend dev environment:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser!

---

## 🤝 Contribution Guidelines

This repository is open to **GSSoC 2026** contributors! 

* Please read our **[Contributing Guidelines](CONTRIBUTING.md)** for absolute clarity on setup, commit styling, and PR submission rules.
* We expect all community interactions to remain respectful and inclusive according to our **[Code of Conduct](CODE_OF_CONDUCT.md)**.

---

## 📄 License
This project is open-source and licensed under the [MIT License](LICENSE) (if applicable).

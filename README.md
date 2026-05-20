# StudentOS 2.0 — Unified Developer Portfolio & AI Coach

🔗 **Live Demo:** [https://student-os-2-0.vercel.app](https://student-os-2-0.vercel.app)

A modern, full-stack web application that combines your coding stats from LeetCode, Codeforces, and GitHub into a single, beautiful dashboard. It features deep analytics, social leaderboards, dynamic achievements, and a context-aware AI coach powered by Groq.

## 🌟 Key Features

### 🏠 Unified Dashboard
- **Multi-Platform Integration:** Automatically fetches and syncs stats from LeetCode, Codeforces, and GitHub.
- **Modern Aesthetics:** Glassmorphism UI, smooth scroll-triggered animations (`useInView`), and dynamic count-ups.
- **Unified Activity Feed:** A single timeline merging LeetCode submissions, Codeforces contests, and GitHub commits.

### 📊 Deep Analytics
- **Problem Tag Breakdown:** Radar and bar charts visualizing your LeetCode weak areas (DP, Graphs, Trees, etc.).
- **Productivity Heatmap:** Visual grid showing your most active coding hours.
- **Rating Trends:** Line charts mapping your Codeforces rating trajectory over time.

### 🏆 Social & Motivation
- **Dynamic Badges:** Earn milestone rewards based on your peak performance (e.g., automatically unlocking Pupil/Specialist badges based on max CF rating).
- **Custom Leaderboards:** Add friends by platform username (not email) and compare stats using filterable tabs (Total Solved, LC Solved, CF Rating, GitHub Stars).
- **Public Profiles:** Shareable `/u/username` portfolio pages that require no login to view.

### 🤖 Context-Aware AI Assistant
Powered by **Groq (Llama 3.3 70B)** for lightning-fast, streaming responses.
- **Problem Recommender:** Reads your actual LC tag breakdown and skill level to suggest exact, targeted problems to solve next.
- **Code Review:** Paste code to get Big-O complexity analysis, bug identification, and optimized rewrites.
- **Contest Debrief:** Fetches your latest Codeforces contest submissions to analyze where you lost time and identify strategic weaknesses.
- **Resilient Streaming:** Built-in auto-retry, exponential backoff, and fallback models to handle rate limits gracefully.

---

## 🛠️ Tech Stack

**Frontend:**
- React (Vite)
- Tailwind CSS
- Framer Motion (Animations)
- Lucide React (Icons)
- Zustand (State Management)
- Recharts (Data Visualization)

**Backend:**
- Node.js & Express
- MongoDB & Mongoose
- BullMQ & Redis (Background workers for stat syncing)
- Groq API (AI Integration)
- JWT Authentication

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (Local or Atlas)
- Redis (Local or Upstash)
- Groq API Key (Get a free one at [console.groq.com](https://console.groq.com))

### 1. Clone the repository
\`\`\`bash
git clone https://github.com/rajkumar0932/StudentOS-2.0.git
cd StudentOS-2.0
\`\`\`

### 2. Set up the Server
Navigate to the server directory and install dependencies:
\`\`\`bash
cd server
npm install
\`\`\`

Create a \`.env\` file in the \`server\` directory:
\`\`\`env
# Database & Redis
MONGO_URI=your_mongodb_connection_string
REDIS_URL=your_redis_connection_string

# Authentication Secrets
JWT_ACCESS_SECRET=your_super_secret_access_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key

# AI Integration
GROQ_API_KEY=your_groq_api_key_here

# Config
PORT=5000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
\`\`\`

Run the server:
\`\`\`bash
npm run dev
\`\`\`

### 3. Set up the Client
Open a new terminal, navigate to the client directory, and install dependencies:
\`\`\`bash
cd client
npm install
\`\`\`

Create a \`.env\` file in the \`client\` directory:
\`\`\`env
VITE_API_URL=http://localhost:5000/api
\`\`\`

Run the client:
\`\`\`bash
npm run dev
\`\`\`

### 4. Visit the App
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 💡 Architecture Notes
- **Background Jobs:** The server uses `BullMQ` to periodically sync user stats in the background without blocking the main event loop, ensuring the dashboard loads instantly.
- **AI Context Injection:** The AI controller fetches real-time database stats (CF rating, LC tags) and dynamically prefixes the user's prompt so the LLM acts as a personalized coach.

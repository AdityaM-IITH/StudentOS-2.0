# 🏆 GSSoC 2026: Good First Issues for Beginners
**Welcome, GirlScript Summer of Code Contributors!** 🚀

As the **Project Admin** of **StudentOS 2.0**, I have curated and documented the first set of beginner-friendly issues. These issues are structured to help you get familiar with our stack: **React (Vite), Tailwind CSS, Node.js, Express, MongoDB, and Redis**.

Each issue below contains a detailed description, the specific files you need to modify, step-by-step guidance, and acceptance criteria. 

---

## 🗺️ Quick Navigation
1. [Issue #1: Codeforces Rating-Based Colorization (Frontend/UI)](#-issue-1-codeforces-rating-based-colorization-frontendui)
2. [Issue #2: GitHub Personal Access Token Support to Prevent Rate Limits (Backend/API)](#-issue-2-github-personal-access-token-support-to-prevent-rate-limits-backendapi)
3. [Issue #3: Beautiful Glassmorphism Skeleton Loader for the Activity Feed (Frontend/CSS)](#-issue-3-beautiful-glassmorphism-skeleton-loader-for-the-activity-feed-frontendcss)
4. [Issue #4: Graceful Form Validation & Handle Existence Check on Settings Save (Fullstack)](#-issue-4-graceful-form-validation--handle-existence-check-on-settings-save-fullstack)

---

## 🎨 Issue #1: Codeforces Rating-Based Colorization (Frontend/UI)
* **Labels:** `good first issue`, `gssoc`, `frontend`, `styling`
* **Difficulty:** Easy 🌟

### 📝 Context
Currently, Codeforces ratings and ranks (like `expert`, `pupil`, or `candidate master`) are displayed as plain text without any matching color representation. On Codeforces, a user's identity is defined by their rank color. We want to bring that authentic look to StudentOS!

### 🔧 Target Files
- **Utility / Component:** Create `client/src/utils/codeforcesColors.ts`
- **Pages to Modify:**
  - `client/src/pages/Dashboard.tsx` (Codeforces Card)
  - `client/src/pages/Social.tsx` (Leaderboards)
  - `client/src/pages/PublicProfile.tsx` (Public Portfolios)

### 💡 Step-by-Step Guidance
1. **Create the color mapper utility**: 
   Map ranks to standard Codeforces Tailwind classes:
   ```typescript
   export const getCFColorClass = (rank: string): string => {
     const normalized = rank.toLowerCase().replace(/\s+/g, ' ');
     switch (normalized) {
       case 'newbie': return 'text-gray-400 font-medium';
       case 'pupil': return 'text-green-500 font-medium';
       case 'specialist': return 'text-cyan-400 font-medium';
       case 'expert': return 'text-blue-500 font-medium font-semibold';
       case 'candidate master': return 'text-purple-400 font-semibold';
       case 'master':
       case 'international master': return 'text-orange-400 font-bold';
       case 'grandmaster':
       case 'international grandmaster':
       case 'legendary grandmaster': return 'text-red-500 font-bold';
       default: return 'text-slate-300';
     }
   };
   ```
2. **Apply in components**: 
   Wrap the displayed Codeforces rank or handle inside a span styled with the output of `getCFColorClass(rank)`.

### ✅ Acceptance Criteria
* The user's Codeforces rank displays in the correct standard color.
* Works seamlessly on the **Dashboard** card, the **Social Leaderboard**, and the **Public Profiles**.

---

## 🔑 Issue #2: GitHub Personal Access Token Support to Prevent Rate Limits (Backend/API)
* **Labels:** `good first issue`, `gssoc`, `backend`, `api`
* **Difficulty:** Easy-Medium 🌟🌟

### 📝 Context
Currently, StudentOS calls the GitHub API *without credentials* to fetch statistics. The unauthenticated GitHub API rate limit is extremely low (**60 requests per hour per IP**). Once multiple users register, the app hits the rate limit and stats fail to load. We need to support an optional `GITHUB_TOKEN` in the `.env` configuration to increase this limit to **5000 requests/hour**.

### 🔧 Target Files
- `server/src/services/fetchStats.ts`
- `README.md` (or `.env` documentation)

### 💡 Step-by-Step Guidance
1. Open `server/src/services/fetchStats.ts`.
2. Locate the two `fetch` requests inside the `fetchGitHubStats` function (lines 137 and 149).
3. Check if `process.env.GITHUB_TOKEN` is configured. If it exists, append the `Authorization` header to the requests.
   ```typescript
   const headers: HeadersInit = {
     'Accept': 'application/vnd.github.v3+json',
   };
   if (process.env.GITHUB_TOKEN) {
     headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
   }
   ```
4. Update the `README.md` file under the server `.env` section to document the optional `GITHUB_TOKEN` parameter.

### ✅ Acceptance Criteria
* The backend continues to work perfectly if `GITHUB_TOKEN` is *not* provided in `.env` (fallback graceful unauthenticated mode).
* When `GITHUB_TOKEN` is present in `.env`, it is attached to both GitHub API requests (`/users/:username` and `/repos`).

---

## 🦴 Issue #3: Beautiful Glassmorphism Skeleton Loader for the Activity Feed (Frontend/CSS)
* **Labels:** `good first issue`, `gssoc`, `frontend`, `ux`
* **Difficulty:** Easy 🌟

### 📝 Context
Currently, when the unified Activity Feed loads stats or background updates, it exhibits a sudden layout shift or displays a generic loading text. To make the interface feel premium and state-of-the-art, we should replace it with a sleek, pulse-animated Glassmorphism skeleton loader that matches the existing UI design.

### 🔧 Target Files
- `client/src/components/ActivityFeed.tsx`

### 💡 Step-by-Step Guidance
1. Open `ActivityFeed.tsx`.
2. Locate the loading state check (usually near the top of the component render).
3. Instead of returning `<div>Loading activity...</div>`, design a mock layout of the timeline using Tailwind's `animate-pulse` class.
4. Style the loader lines using `bg-slate-800/40 border border-slate-700/50 rounded-xl` to keep the glassmorphism aesthetic intact.
5. Create a loop showing 3 loading blocks of varying widths.

### ✅ Acceptance Criteria
* The transition between loading and data is smooth and layout shifts are minimized.
* The loader adheres to the premium glassmorphism visual standard of the dashboard.

---

## 🛡️ Issue #4: Graceful Form Validation & Handle Existence Check on Settings Save (Fullstack)
* **Labels:** `gssoc`, `fullstack`, `ux`, `validation`
* **Difficulty:** Medium 🌟🌟🌟

### 📝 Context
When users register or input their handles in the Settings panel, there is no validation to verify if the profile handle is valid or even exists. If a user inputs an invalid handle (e.g. typos, symbols), the background sync worker silently fails, and the dashboard remains empty. 

We need to add validation:
1. **Frontend:** Client-side Regex checks for usernames (e.g. GitHub usernames cannot contain consecutive hyphens, etc.).
2. **Backend:** Before updating the profile, ping a lightweight route that checks if the username handles are valid on the platform APIs.

### 🔧 Target Files
- **Frontend Settings:** `client/src/pages/Settings.tsx`
- **Backend Auth Controller:** `server/src/controllers/authController.ts` (or corresponding middleware)

### 💡 Step-by-Step Guidance
1. **Add client-side checks** in `client/src/pages/Settings.tsx` inside the `handleSave` function to trim inputs and check they match basic length and character constraints.
2. **Implement validation helper** in backend:
   - When a handle is updated, trigger a quick verify fetch request to:
     - LeetCode: GraphQL request for user exists.
     - Codeforces: `/api/user.info?handles=username`.
     - GitHub: `/users/username`.
   - If any API returns a 404, send a friendly error message back to the frontend (e.g., `"Codeforces user 'tourist_123' does not exist."`).

### ✅ Acceptance Criteria
* Invalid handles are stopped at the settings page with a clear descriptive message.
* Valid handles are saved correctly, and caching triggers smoothly.

---

### 💬 Contribution Guidelines for GSSoC Contributors
* **Always create a new branch** from the `main` branch before writing your code (e.g., `git checkout -b feature/cf-colors`).
* **Do not edit package files** (like `package.json`) unless requested in the issue instructions.
* Make sure your code is linted and clean before raising a Pull Request.

**We are excited to see your contributions! Happy Hacking! 💻✨**

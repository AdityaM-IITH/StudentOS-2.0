# 🤝 Contributing to StudentOS 2.0

First off, thank you for taking the time to contribute! 🎉 Contributions make the open-source community an amazing place to learn, inspire, and create.

This project is participating in **GirlScript Summer of Code (GSSoC) 2026**. Please read this guide to understand our workflow and expectations.

---

## 🗺️ How to Contribute

### 1. Find or Create an Issue
* Browse the [open issues](https://github.com/rajkumar0932/StudentOS-2.0/issues).
* Look for labels like `good first issue` or `gssoc`.
* Comment on the issue asking to be assigned (e.g., *"Please assign this issue to me under GSSoC 2026"*). 
* **Do not work on an issue unless you are officially assigned by a project maintainer.**

### 2. Set Up Your Local Workspace
1. **Fork the repository** on GitHub.
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/StudentOS-2.0.git
   cd StudentOS-2.0
   ```
3. **Configure upstream remote** to stay updated with the main repository:
   ```bash
   git remote add upstream https://github.com/rajkumar0932/StudentOS-2.0.git
   ```

### 3. Setup and Run the Application

#### 🖥️ Setting up the Server (Backend)
1. Navigate to the server folder and install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Create a `.env` file based on the environment template (refer to the `README.md` for required keys like `MONGO_URI`, `REDIS_URL`, and `GROQ_API_KEY`).
3. Run the development server:
   ```bash
   npm run dev
   ```

#### 💻 Setting up the Client (Frontend)
1. Open a new terminal, navigate to the client folder, and install dependencies:
   ```bash
   cd client
   npm install
   ```
2. Create a `.env` file and set the API url:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
3. Run the client development server:
   ```bash
   npm run dev
   ```

---

## 🌿 Branching & Committing Rules

* **Create a new feature branch** before making your changes. Never commit directly to the `main` branch:
  ```bash
  git checkout -b feature/your-feature-name
  # Or for bug fixes:
  git checkout -b fix/bug-description
  ```
* **Keep your commits clean and descriptive:**
  * `feat(ui): add search input to social leaderboard`
  * `fix(backend): patch github rate limit bug`
  * `docs: update setup steps in readme`

---

## 🚀 Creating a Pull Request (PR)

1. Sync your local `main` branch with the upstream repository:
   ```bash
   git checkout main
   git pull upstream main
   ```
2. Rebase or merge `main` into your feature branch to resolve any potential conflicts:
   ```bash
   git checkout feature/your-feature-name
   git merge main
   ```
3. Push your branch to your forked repository:
   ```bash
   git push origin feature/your-feature-name
   ```
4. Navigate to the original [StudentOS 2.0 repository](https://github.com/rajkumar0932/StudentOS-2.0) on GitHub and click **"New Pull Request"**.
5. Fill out the PR template completely (including issue number references, summary of changes, and screenshots if applicable).

---

## 📝 Code Quality & Conventions

* **Linting:** Run any linting scripts configured in the package directories to ensure uniform formatting.
* **Keep PRs Focused:** A Pull Request should only solve the single issue it is linked to. Avoid combining multiple unrelated features into one PR.
* **Be respectful:** Adhere to our [Code of Conduct](CODE_OF_CONDUCT.md) during discussions, code reviews, and issue reporting.

Happy coding, and thank you for building StudentOS 2.0 with us! 🚀

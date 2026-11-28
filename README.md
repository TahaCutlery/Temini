# 🌟 Temini — Intelligent Personalized AI Chatbot

Temini is a modern, responsive, and personalized AI chat application powered by **Google Gemini**, built with **Next.js 16 (App Router & Turbopack)**, **Tailwind CSS v4**, and **MongoDB**.

---

## ✨ Features

- **⚡ Multi-Model Intelligence**: Switch on the fly between:
  - **Temini 3.8 Flash** (`gemini-3.8-flash`): High-speed everyday reasoning (Default).
  - **Temini 3.1 Pro** (`gemini-3.1-pro-preview`): In-depth reasoning, complex mathematics, and coding.
  - **Temini 3.5 Flash** (`gemini-3.5-flash`): Ultra-low latency and lightweight responses.
- **📷 Multimodal Image Understanding**: Upload screenshots, diagrams, and photos for real-time visual analysis and explanation.
- **💻 Rich Markdown & Code Blocks**: Clean markdown rendering with GitHub syntax highlighting, language badges, and 1-click clipboard copying.
- **🔄 Response Regeneration**: Easily re-prompt the AI without creating duplicate user messages.
- **🌓 Adaptive Theme Engine**: Smooth Light and Dark mode switching with `[data-theme]` support, system sync, and zero flash-of-unstyled-content (FOUC).
- **🔒 Authentication & Account Management**:
  - Secure registration and sign-in with **bcrypt** password hashing (10 salt rounds).
  - IDOR-protected user profile management (`/account/[id]`) for updating name, email, and password.
  - Automatic migration and password upgrade for legacy accounts.
  - Safe session persistence via `SameSite` cookies and local storage.
- **💬 Real-Time Conversation Management**:
  - Thread persistence in MongoDB linked to user accounts.
  - Dynamic sidebar conversation history with quick switching and deletion modals.
  - **Guest Mode**: Start chatting immediately with conversation caching in browser storage.
- **🎙️ Voice Dictation**: Voice-to-text input powered by the native browser Web Speech API.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Turbopack, React 19)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **AI SDK**: [`@google/genai`](https://www.npmjs.com/package/@google/genai) (Google Gemini API `v1beta`)
- **Database & ODM**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/) (connection pooling)
- **Security**: [Bcrypt](https://www.npmjs.com/package/bcrypt)
- **Markdown & Highlighting**: `react-markdown`, `remark-gfm`, `rehype-highlight`

---

## 📁 Project Structure

```text
temini/
├── app/
│   ├── account/              # User profile & account settings page
│   │   └── [id]/             # Dynamic user account route
│   ├── api/
│   │   ├── chats/            # CRUD operations for chat threads
│   │   ├── login/            # User sign-in with bcrypt & cookie session
│   │   ├── register/         # User registration with password hashing
│   │   ├── response/         # Gemini AI multimodal prompt execution
│   │   └── user/[id]/        # Profile update & password modification
│   ├── globals.css           # Tailwind v4 theme & custom variant styling
│   ├── layout.tsx            # Root layout with early theme detection
│   └── page.tsx              # Main chat interface and layout container
├── components/
│   ├── AiContentRenderer.tsx # Markdown & code block parser
│   ├── ChatSuggestions.tsx  # Welcome prompt suggestions grid
│   ├── ChatWindow.tsx        # Central chat stream, input, and state
│   ├── Chats.tsx             # Message bubbles & AI typing simulator
│   ├── InputField.tsx        # Auto-resizing prompt capsule with upload & voice
│   ├── Navbar.tsx            # Top header with model & theme selector
│   └── SideBar.tsx           # Collapsible chat history sidebar
├── lib/
│   └── mongodb.ts            # Serverless Mongoose connection pool cache
├── models/
│   ├── chats.model.ts        # Chat and message collection schema
│   └── user.model.ts         # User account schema with pre-save bcrypt hook
└── public/                   # SVG icons and PWA web manifest
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.18.0 or later
- **MongoDB**: A running MongoDB instance or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- **Google Gemini API Key**: Obtainable from [Google AI Studio](https://aistudio.google.com/)

---

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/TahaCutlery/Temini.git
   cd Temini
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   # MongoDB Atlas Connection URI
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/temini?retryWrites=true&w=majority

   # Google Gemini API Key
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open the app**:
   Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌐 Production Deployment

### Deploy to Vercel (Recommended)

1. Push your changes to your GitHub repository:
   ```bash
   git push origin main
   ```
2. Import the repository in [Vercel](https://vercel.com/new).
3. Under **Environment Variables**, add:
   - `MONGODB_URI`
   - `GEMINI_API_KEY`
4. In your **MongoDB Atlas** dashboard, go to **Network Access** and ensure `0.0.0.0/0` (allow access from anywhere) is configured so Vercel serverless functions can connect.
5. Click **Deploy**.

---

## 📜 Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts local Next.js dev server with Turbopack |
| `npm run build` | Compiles optimized production build |
| `npm run start` | Starts production server |
| `npm run lint` | Runs ESLint static analysis |

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

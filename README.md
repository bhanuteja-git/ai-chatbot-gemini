
# Responsive AI Chat App (React + Gemini)

A responsive AI chat application built with **React + TypeScript + TailwindCSS** that supports **multiple persistent chat sessions** and integrates with a **free LLM API (Google Gemini: `gemini-2.5-flash`)**.

https://ai.google.dev/gemini-api

---

## ✨ Features

- **Responsive layout**: sidebar + chat on desktop; hamburger/drawer on mobile.
- **Multiple sessions**: create, rename, delete, switch.
- **Persistent storage**: sessions, messages, and active session stored in `localStorage`.
- **LLM integration**: sends full conversation context to the Gemini API and renders the model’s response.
- **Typing indicator** and loading state.
- **Enter to send / Shift+Enter for newline**.
- **Timestamps** on messages.
- **Retry failed messages**.
- **Export chat history** (JSON per session).
- **Markdown rendering** for AI messages (tables, lists, code fences).

---

## 🚀 Getting Started

### 1) Clone & Install
```bash
npm i
```

### 2) Create `.env` and set your Gemini API key
Get a free API key from Google AI Studio: <https://ai.google.dev/>

Create `.env` at the project root:
```bash
echo "VITE_GEMINI_API_KEY=YOUR_API_KEY_HERE" > .env
# (Optional) Choose a model; default is gemini-2.5-flash
echo "VITE_GEMINI_MODEL=gemini-2.5-flash" >> .env
```

### 3) Run
```bash
npm run dev
```

Open the printed local URL (usually <http://localhost:5173>).

---

## 🧠 How it Works (Design Notes)

- **State management**: A `ChatProvider` (React Context) stores `sessions`, `activeId`, and loading/error flags.
- **Persistence**: `localStorage` keys `ai-chat.sessions.v1` and `ai-chat.activeId.v1`.
- **Session shape**:
  ```ts
  interface ChatSession {
    id: string
    title: string
    createdAt: number
    updatedAt: number
    messages: {
      id: string
      role: 'user' | 'assistant'
      content: string
      createdAt: number
      status: 'sent' | 'pending' | 'error'
    }[]
  }
  ```
- **Gemini client**: `src/api/gemini.ts` composes the `contents` array from the conversation history and uses the REST endpoint:
  ```
  POST https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={API_KEY}
  ```
- **Error handling**: Failed responses mark the assistant message `status='error'`; a **Retry** action re-issues the request using history up to that point.
- **Markdown**: AI messages render with `react-markdown` + `remark-gfm`.

---

## 📱 Responsive Behavior

- **Desktop**: persistent left sidebar (session list) and chat to the right.
- **Mobile**: top bar with **hamburger** to open a session drawer; chat is full width.

---

## 🙋‍♀️ What to Demo in Your Loom

1. Creating new chat sessions.
2. Sending messages and receiving AI responses.
3. Switching between sessions.
4. Mobile responsive behavior (open/close the drawer).
5. Bonus features you used (rename, delete, retry, export JSON).
6. Your thought process for component & state structure.

---

## 🧩 Tech Stack

- React 18, TypeScript, Vite
- Tailwind CSS
- react-markdown + remark-gfm
- nanoid for IDs

---

## ✅ Assignment Checklist (Implemented)
- React components:
  - App (with mobile shell)
  - Sidebar (session list)
  - ChatWindow (active conversation)
  - MessageList
  - MessageItem
  - ChatInput
- CSS/Styling:
  - Tailwind-based responsive UI (desktop sidebar + mobile drawer)
  - Distinct styling for user vs AI messages
- State Management:
  - React hooks + Context
  - `localStorage` for sessions/messages/active session
- API Integration:
  - Google Gemini (`gemini-2.5-flash` by default) via REST
  - Loading states + typing indicators
- Core Functionality:
  - Create, switch sessions
  - Send messages & receive AI responses
  - Typing indicator
  - Download session history as JSON
  - Enter to send, Shift+Enter for newline
- Data Persistence:
  - Save all sessions/messages/active session automatically
  - Restore on reload
- Bonus:
  - Rename sessions
  - Delete sessions
  - Retry failed messages
  - Export session as JSON
  - TypeScript
  - Show timestamps
  - React Context API
  - Error handling
  - Markdown parser for AI messages

---

## Notes

- This project stores all data locally in your browser. Clearing site data will remove chats.
- If the model name you choose isn't enabled for your key, set `VITE_GEMINI_MODEL` accordingly (e.g., `gemini-1.5-flash`).

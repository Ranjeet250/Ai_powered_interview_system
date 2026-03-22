# 🎯 InterviewAI — AI-Powered Interview Simulator

An intelligent interview simulator that uses **Google Gemini AI** to conduct realistic mock interviews with real-time evaluation, voice interaction, and detailed performance reports.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react) ![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js) ![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb) ![Gemini](https://img.shields.io/badge/Google_Gemini-2.0_Flash-4285F4?logo=google)

---

## ✨ Features

- **🤖 AI Interviewer** — Powered by Google Gemini 2.0 Flash for intelligent, context-aware questions
- **🎙️ Voice Input & Output** — Speak your answers and hear the interviewer using Web Speech API
- **📊 Real-Time Scoring** — Get scored (1-10) on correctness, depth, and communication after each answer
- **🎭 Multiple Interviewer Styles** — Choose from Friendly, Strict (FAANG), or HR Interviewer personalities
- **📚 4 Interview Domains** — DSA, MERN Stack, System Design, HR/Behavioral
- **⏱️ Timed Sessions** — Easy (3 min), Moderate (5 min), Professional (10 min) difficulty levels
- **📝 Comprehensive Reports** — Detailed final report with strengths, weaknesses, and study suggestions
- **🌊 Premium UI** — Aurora gradient theme with particle animations and glassmorphism design
- **💾 Data Persistence** — Interview history saved to MongoDB for review

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite, Tailwind CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB |
| **AI Engine** | Google Gemini 2.0 Flash API |
| **Voice** | Web Speech API (SpeechRecognition + SpeechSynthesis) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+)
- **MongoDB** (local or Atlas)
- **Google Gemini API Key** — [Get one free](https://aistudio.google.com/apikey)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Ranjeet250/Ai_powered_interview_system.git
   cd Ai_powered_interview_system
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

4. **Configure environment variables**
   
   Create `backend/.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/interviewai
   PORT=5000
   API_KEY=your_gemini_api_key_here
   ```

5. **Start the backend server**
   ```bash
   cd backend
   node server.js
   ```

6. **Start the frontend dev server** (in a new terminal)
   ```bash
   npm run dev
   ```

7. **Open** [http://localhost:5173](http://localhost:5173) in your browser

---

## 📁 Project Structure

```
├── backend/
│   ├── models/
│   │   ├── Config.js          # Config schema (MongoDB)
│   │   └── Interview.js       # Interview history schema
│   ├── server.js              # Express API server
│   ├── .env.example           # Environment template
│   └── package.json
├── src/
│   ├── components/
│   │   ├── ChatMessage.jsx    # Chat bubble with evaluation display
│   │   ├── ParticleBackground.jsx  # Animated particle canvas
│   │   ├── ScoreGauge.jsx     # Circular score visualization
│   │   ├── Timer.jsx          # Countdown timer
│   │   └── VoiceControls.jsx  # Mic button with speech recognition
│   ├── context/
│   │   └── InterviewContext.jsx  # Global state management (useReducer)
│   ├── pages/
│   │   ├── SetupPage.jsx      # Domain, style, difficulty selection
│   │   ├── InterviewPage.jsx  # Chat interface with AI interviewer
│   │   └── ReportPage.jsx     # Final performance report
│   ├── services/
│   │   ├── api.js             # Backend API calls
│   │   ├── gemini.js          # Gemini AI integration
│   │   └── voice.js           # Text-to-speech service
│   ├── App.jsx                # Root component with page routing
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles & design system
├── index.html
├── vite.config.js
└── package.json
```

---

## 🎮 How It Works

1. **Setup** — Choose your interview domain, interviewer personality, and difficulty level
2. **Interview** — The AI asks questions one at a time, evaluates your answers in real-time with scores and feedback
3. **Voice** — Optionally use your microphone to speak answers and hear questions read aloud
4. **Report** — After 7 questions or when time expires, get a comprehensive performance report with actionable improvement suggestions

---

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/config` | Retrieve saved configuration |
| `POST` | `/api/config` | Save configuration |
| `GET` | `/api/interviews` | Get interview history (last 20) |
| `POST` | `/api/interviews` | Save interview results |
| `GET` | `/api/gemini-key` | Get Gemini API key from server |
| `GET` | `/api/health` | Health check |

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 🙏 Acknowledgements

- [Google Gemini API](https://ai.google.dev/) for AI capabilities
- [Vite](https://vitejs.dev/) for blazing fast development
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling

---

<p align="center">
  Built with ❤️ by <a href="https://github.com/Ranjeet250">Ranjeet</a>
</p>

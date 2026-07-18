# 🧠 MoodOS

> An AI-powered Human State Operating System that understands focus, attention, fatigue, and emotions in real time using on-device computer vision.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Overview

MoodOS is an experimental Human-Computer Interaction (HCI) platform that transforms webcam signals into meaningful cognitive insights.

Unlike traditional dashboards, MoodOS continuously analyzes a user's attention, eye movement, posture, blink behavior, and emotional state to provide intelligent feedback through a modern operating-system-inspired interface.

Everything runs **locally in the browser**, keeping user data private.

---

## 🚀 Features

### 🧠 Human State Engine
- Real-time face tracking
- Blink detection
- Head pose estimation
- Attention estimation
- Focus scoring
- Fatigue estimation
- Emotion tracking

---

### 📊 Analytics Dashboard

- Focus timeline
- Blink timeline
- Emotion history
- Weekly statistics
- Session summaries
- Performance trends

---

### 🤖 AI Assistant

An on-device assistant capable of:

- Explaining your current cognitive state
- Summarizing sessions
- Answering questions about your focus
- Providing productivity insights
- Voice interaction using browser speech APIs

*(Current implementation uses a local rule-based responder designed to be replaceable with future LLM integrations.)*

---

### 🎙 Voice Mode

- Speech Recognition
- Speech Synthesis
- Hands-free interaction

---

### 🎨 Modern UI

- Glassmorphism
- Animated Aurora Background
- Dynamic Grid Overlay
- Particle Effects
- Responsive Layout
- Smooth Page Transitions

---

## 🛠 Tech Stack

### Frontend

- React 18
- TypeScript
- Vite

### State Management

- Zustand

### Animation

- Framer Motion

### 3D Graphics

- Three.js
- React Three Fiber
- Drei

### Computer Vision

- MediaPipe Tasks Vision

### Charts

- Recharts

### Styling

- Tailwind CSS

---

## 📂 Project Structure

```
src/
│
├── components/
│   ├── assistant/
│   ├── analytics/
│   ├── background/
│   ├── camera/
│   ├── dashboard/
│   ├── humanState/
│   ├── navigation/
│   └── ui/
│
├── hooks/
├── pages/
├── services/
├── store/
├── types/
└── App.tsx
```

---

## ⚙️ Installation

Clone the repository

```bash
git clone https://github.com/zerolagheart/moodos.git
```

Move into the project

```bash
cd moodos
```

Install dependencies

```bash
npm install
```

Run the development server

```bash
npm run dev
```

Build for production

```bash
npm run build
```

Preview production build

```bash
npm run preview
```

---

## 🔒 Privacy

MoodOS is designed with privacy first.

- No cloud processing
- No image uploads
- No user account required
- Webcam processing happens locally in the browser

---

## 📄 License

This project is licensed under the MIT License.

# COGNIFY – AI-Powered Student Productivity & Wellbeing Companion

> **Think Smarter. Study Better. Live Balanced.**

COGNIFY is a modern, mobile-first web application (PWA) that helps college students manage academic tasks, build realistic study plans around their real energy levels, and prevent burnout.

---

## Inspiration
College students don't just struggle with *what* to study—they struggle with burnout, rigid to-do lists, and guilt when a day doesn't go as planned. Traditional planners pile overdue tasks onto the next day without considering how tired or stressed a student actually feels. We built **COGNIFY** to create a calm, adaptive study companion that works *with* a student's real energy levels instead of against them.

## What It Does
- **Adaptive Study Planner (Core Innovation):** Generates realistic daily study schedules based on subjects, deadlines, available study hours, and self-reported energy levels (**Low / Medium / High**). If a student misses a task, a single click (**"Missed" → "Adapt & Replan"**) redistributes the remaining day without overloading it.
- **Mood & Energy Tracker:** Quick daily check-ins for mood (emoji selector), energy level, and stress level (1–5) with weekly history and actionable pacing tips.
- **Live Gemini AI Study Assistant:** Powered by **Google Gemini (`gemini-2.5-flash`)**, it answers real subject-related questions (DSA, DBMS, Python, Java, OS, CN, Discrete Maths, and more) while staying aware of the student's active deadlines and logged mood.
- **Pomodoro Focus Timer:** Distraction-free **25m Focus / 5m Short Break / 15m Long Break** timer linked directly to scheduled study tasks.
- **Productivity Analytics:** Interactive **Recharts** visualizations for completed vs. pending tasks, total focus sessions, and mood/energy trends over time.
- **Realistic User Flow & Privacy:** Full Sign Up / Login, a 2-step onboarding wizard, isolated `localStorage` persistence per account, and an optional **"Explore with Demo Data"** mode on the login screen.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS
- **Icons & Charts:** Lucide React, Recharts
- **AI Integration:** Google Gemini API (`gemini-2.5-flash`)
- **Storage:** Client-side `localStorage` (per-user isolation)
- **Format:** Responsive Web App / PWA

**Devpost Built With Tags:**
`react`, `vite`, `tailwindcss`, `gemini-api`, `recharts`, `lucide-react`, `javascript`, `pwa`

## Challenges We Ran Into
Balancing realism with demo-readiness was a key challenge—ensuring new accounts open with clean empty states instead of mock data while still giving judges an instant way to test the app. We also tuned the adaptive replanning logic so missed tasks smoothly shift to lighter blocks or tomorrow instead of cramming the user's day.

## Accomplishments We're Proud Of
- Building a **missed-task rescue flow** that prevents student guilt and burnout.
- Delivering a clean, installable app experience across both desktop and mobile screens.
- Connecting live Gemini AI to answer real academic questions with full awareness of the student's schedule.

## What's Next for COGNIFY
- **Cloud Sync & Auth:** Integrating Supabase or Firebase for cross-device syncing.
- **Calendar Integration:** Two-way sync with Google Calendar for automatic deadline imports.
- **Voice Check-ins:** Hands-free mood logging and quick study queries.

---

## Getting Started (Local Setup)

1. **Clone the repository**
   git clone https://github.com/kanishka-313/COGNIFY.git
   cd COGNIFY

2. **Install dependencies**
   npm install

3. **Run locally**
   npm run dev

4. **Enable Live Gemini AI (Optional)**
   - Get a free API key from Google AI Studio (https://aistudio.google.com/).
   - Either add it in a `.env` file:
     VITE_GEMINI_API_KEY=your_gemini_api_key_here
   - Or paste it directly inside the app's **Settings** modal.

## Links & Author
- **GitHub:** https://github.com/kanishka-313/COGNIFY
- **Author:** Kanishka N (@kanishka-313)

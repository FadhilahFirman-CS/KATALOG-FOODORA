# AGENTS.md — FOODORA

Panduan implementasi proyek **FOODORA (Restaurant & Cafe Digital Experience Platform)** sesuai `PRD_FOODORA_v1.1.pdf` dan `FOODORA_FRONTEND_DESIGN_MOTION_GUIDELINES.pdf`.

## Arsitektur & Tech Stack
- **Frontend:** React + TypeScript + Vite (`src/`)
- **Styling:** Tailwind CSS 4 + Design Tokens (`src/styles/tokens.css`, `globals.css`, `motion.css`)
- **Motion:** GSAP (hero timeline) + Motion for React (interaksi UI, modal, drawer, toast) + CSS micro-motion
- **Backend (Tahap 3–4):** Hono + TypeScript (Vercel Functions `/api`), Drizzle ORM, Neon PostgreSQL, Better Auth
- **Hosting:** Vercel

## Aturan Desain & Motion
- **Identitas Visual:** Modern Gen Z Creative × Food Editorial × Warm Glassmorphism (`Warm Cream #F5E9D8`, `Terracotta #D97843`, `Coffee Brown #49352C`, `Sage Green #A9B79A`, `Warm White #FFFDF9`).
- **Glassmorphism:** Gunakan hanya sebagai aksen pada navbar, floating filter bar, atau badge overlay (jangan pada semua kartu).
- **Aksesibilitas:** Hormati `prefers-reduced-motion`, jaga kontras, fokus keyboard, dan target sentuh minimal `~44px`.
- **Keamanan:** Jangan menaruh secret database/auth di frontend atau variabel `VITE_*`. Hitung ulang harga final di backend saat API pesanan diaktifkan.

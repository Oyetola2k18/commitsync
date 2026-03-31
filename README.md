# CommitSync 🚀

> The social accountability platform for content creators. Challenge friends, track progress, and never miss a posting goal.

![CommitSync](https://via.placeholder.com/800x400/0a0a14/a855f7?text=CommitSync)

---

## ✨ Features

- **Google Authentication** — Sign in instantly via Firebase
- **Friend System** — Search users, send/accept friend requests
- **Weekly Challenges** — Challenge friends to post N times/week
- **Daily Progress Logging** — Track posts + follower counts manually
- **Loser Badge System** — Miss your target? Wear the badge until you fix it
- **Win Streaks** — Consecutive weekly wins build your streak
- **Weekly Reset** — Automated Monday reset with visual animation
- **Head-to-Head Stats** — Compare weekly performance with your challenger
- **Analytics** — Win/loss charts, follower growth, best weeks

---

## 🧱 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 14 (App Router), TypeScript |
| Styling | Tailwind CSS + custom neon theme |
| Animations | Framer Motion |
| Charts | Recharts |
| Auth | Firebase Authentication (Google) |
| Database | MongoDB + Mongoose |
| Storage | Cloudinary (profile pictures) |
| Hosting | Vercel |

---

## 🚀 Setup

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/commitsync.git
cd commitsync
npm install
```

### 2. Environment Variables

```bash
cp .env.local.example .env.local
```

Fill in all values in `.env.local`:

#### Firebase Setup
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Google Authentication** in Auth → Sign-in methods
4. Go to Project Settings → General → Your apps → Add Web App
5. Copy the config values to your `.env.local`
6. Go to Project Settings → Service Accounts → Generate New Private Key
7. Use those values for `FIREBASE_ADMIN_*` variables

#### MongoDB Setup
1. Create a free cluster at [MongoDB Atlas](https://mongodb.com/atlas)
2. Create a database user
3. Get the connection string and add to `MONGODB_URI`

#### Cloudinary Setup
1. Create account at [Cloudinary](https://cloudinary.com)
2. Go to Settings → Upload → Add upload preset
3. Name it `commitsync_avatars`, set to **Unsigned**
4. Copy your cloud name, API key, and API secret

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
commitsync/
├── app/                    # Next.js App Router
│   ├── api/                # API routes
│   │   ├── auth/           # Firebase sync + user setup
│   │   ├── users/          # User profiles + search
│   │   ├── friends/        # Friend requests
│   │   ├── challenges/     # Challenge CRUD
│   │   ├── progress/       # Daily progress logging
│   │   └── weekly/         # Reset + results
│   ├── dashboard/          # Main dashboard
│   ├── challenges/         # Challenge list + detail
│   ├── friends/            # Friends management
│   └── profile/            # Public profiles
├── components/
│   ├── ui/                 # Design system (GlassCard, NeonButton, etc.)
│   ├── challenge/          # Challenge-specific components
│   └── dashboard/          # Charts and dashboard widgets
├── models/                 # Mongoose schemas
├── lib/                    # Firebase, MongoDB, Cloudinary helpers
├── hooks/                  # useAuth context
└── types/                  # TypeScript interfaces
```

---

## 🔄 Weekly Reset

The weekly reset runs automatically every Monday at 00:00 UTC via Vercel Cron (`vercel.json`).

It:
1. Calculates each participant's total posts for the past week
2. Records a `WeeklyResult` document
3. Updates user `hasLoserBadge`, `streakCount`, `totalWins/Losses`
4. Resets `currentWeekPosts` to 0 for all active challenges

To test manually:
```bash
curl -X POST http://localhost:3000/api/weekly/reset \
  -H "x-cron-secret: YOUR_CRON_SECRET"
```

---

## 🚢 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Add all environment variables in Vercel Dashboard → Project Settings → Environment Variables.

---

## 🎨 Design System

The UI uses a custom dark neon theme:

- **Colors**: Purple (#a855f7), Blue (#3b82f6), Cyan (#22d3ee)
- **Typography**: Syne (display/headings) + Space Grotesk (body) + JetBrains Mono (code/labels)
- **Effects**: Glassmorphism, neon glow, grid background
- **Animations**: Framer Motion throughout — card reveals, progress bars, modals

---

## 📝 License

MIT — build on top of this freely.

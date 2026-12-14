# Bachaa ❤️ Birthday Surprise — Setup Guide

## 1. Add Your Media Files

Place your files inside the `public/` folder:

### Photos
```
public/images/girlfriend.jpg    ← Her solo photo (shown in birthday reveal)
public/images/couple.jpg        ← Your couple photo (shown in final scene)
public/images/photo1.jpg        ← Gallery photo 1
public/images/photo2.jpg        ← Gallery photo 2
public/images/photo3.jpg        ← Gallery photo 3
public/images/photo4.jpg        ← Gallery photo 4
public/images/photo5.jpg        ← Gallery photo 5
```

You can add more photos by editing `src/config/media.ts` → `photos` array.

### Videos
```
public/videos/romantic-birthday-garden.mp4   ← Your carrying video (primary)
public/videos/birthday-carry.mp4             ← Fallback video
```

### Audio
```
public/audio/myvoice.mp3        ← Your recorded voice message
public/audio/background.mp3     ← Background romantic music
```

> **Note:** If a file is missing, the app shows a graceful fallback instead of crashing.

---

## 2. Customise Messages

Edit `src/config/media.ts` to change any text — captions, the love letter, button labels, etc.

---

## 3. Run Locally

```bash
cd frontend
npm run dev
```

---

## 4. Deploy to Vercel

1. Push your project to GitHub.
2. Import the repo on [vercel.com](https://vercel.com).
3. Set **Root Directory** to `frontend`.
4. Framework: **Vite**.
5. Click **Deploy**.

The `vercel.json` is already configured for SPA routing and media caching.

---

## 5. Scene Order

| # | Scene | Trigger to advance |
|---|-------|--------------------|
| 1 | Intro Screen | Tap "OPEN YOUR GIFT ❤️" |
| 2 | Birthday Reveal | Auto (6s) or tap Continue |
| 3 | Cinematic Entry (video + voice) | Tap "Our Love Story ❤️" |
| 4 | Love Story Gallery | Tap "Make a Wish 🎂" |
| 5 | 3D Birthday Cake | Tap "Read My Letter ❤️" |
| 6 | Love Letter | Tap "Our Final Celebration ❤️" |
| 7 | Final Celebration | Tap "RELIVE OUR MAGIC ❤️" to restart |

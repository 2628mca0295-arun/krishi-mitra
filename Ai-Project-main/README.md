# Krishi Mitra — Web Application

A 1-to-1 web conversion of the **Krishi Mitra** Android (Kotlin + Firebase Realtime Database) mobile application, built with React, Vite, Tailwind CSS, Firebase Web SDK, Lottie animations, and TensorFlow.js.

## Features Implemented (Same as Mobile App)

1. **Splash Screen (`/`)** — Animated Krishi Mitra logo, title, and tagline with automatic auth routing.
2. **Login (`/login`) & Sign Up (`/register`)** — Firebase Email/Password authentication and user profile registration (`users/{uid}`) with village selection (`Meru`, `Silwar`, `Muradnagar`).
3. **Dashboard (`/home`)** — Same 7 feature cards (`LIVE`, `Crops`, `Sell`, `Weather`, `Market`, `Animals`, `Profile`), corner leaf animations, and floating **Farmer Helper AI** Botpress chatbot (`farmer_helper.html`).
4. **Live Animal Guard (`/live`)** — Real-time camera & photo object detection (`elephant`, `cow`, `bird`, `sheep`, `horse`) with bounding-box overlay, emergency siren (`emergency_siren.mp3`), Cloudinary capture upload, and Firebase RTDB logging (`Img`).
5. **Smart Crop Planner (`/crop-planner`)** — Monthly crop recommendations loaded live from `cropPlanner/{Month}/crops`.
6. **Sell Your Crop (`/sell-crop`)** — Camera/Gallery crop photo upload to Cloudinary and listing creation in Firebase RTDB (`crops`).
7. **Weather Forecast (`/weather`)** — Reads user's village (`users/{uid}/village`) and WeatherAPI key (`api/apiCode`) from Firebase RTDB, with 3-day tabs, hourly forecast strip, and green/yellow/red field advisory stages.
8. **Crop Market (`/market`)** — Live produce search, crop filters (`All`, `Potato`, `Tomato`, `Wheat`, `Corn`), `All Items` & `My Listed` tabs, crop details modal, and Edit/Delete for your own listings.
9. **Image History (`/animals`)** — Live view of captured animal detection records (`Img`) with refresh and delete support.
10. **Profile (`/profile`)** — Farmer details (`name`, `email`, `phone`, `village`) and logout.

## Run Locally

```bash
npm install
npm run dev
```

## Get a Shareable Live Link (for Teacher / Examiner)

`firebase.json` and `.firebaserc` are already configured for your Firebase project (`krishi-mitra-dbbbc`):

```bash
npm run build
npx firebase-tools login
npx firebase-tools deploy --only hosting
```

That gives you a public URL at `https://krishi-mitra-dbbbc.web.app`.

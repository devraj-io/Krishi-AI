# AgriSense AI - React Native Mobile App

This is the mobile application frontend for the AgriSense AI platform, built with React Native and Expo. It provides farmers with AI-driven crop and fertilizer recommendations based on real-time weather and soil data.

## Features
- **Onboarding Flow**: Beautiful animated onboarding.
- **Live Weather Integration**: Uses OpenWeatherMap API and device GPS to auto-fill form fields.
- **AI Predictions**: Connects to the Flask ML backend to predict the best crops and fertilizers.
- **History Store**: Saves predictions locally using Zustand and SecureStore.
- **Interactive UI**: Includes Reanimated animations, Haptic feedback, Gifted Charts for NPK values, and Swipe-to-delete history items.

## Setup Instructions

### 1. Install Dependencies
Make sure you have Node.js and npm installed.
```bash
npm install
```

### 2. Environment Variables
Rename `.env.example` to `.env` and fill in your actual values:
```env
EXPO_PUBLIC_WEATHER_API_KEY=your_openweathermap_api_key
EXPO_PUBLIC_FLASK_API_URL=http://your_flask_ip:5000
```
> **Note**: If you are testing on a physical device, make sure `EXPO_PUBLIC_FLASK_API_URL` points to your computer's local IP address (e.g., `http://192.168.1.5:5000`) rather than `localhost`.

### 3. Run the App
Start the Expo development server:
```bash
npx expo start
```
Scan the QR code with your Expo Go app (Android/iOS) to test on a physical device.

## Tech Stack
- React Native / Expo Router
- Zustand (State Management)
- Expo SecureStore (Local Storage)
- React Native Reanimated (Animations)
- OpenWeatherMap API (Weather Data)
- Axios (API Client)

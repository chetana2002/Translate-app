# Translate App

A React translate application with real-time debounced translation, language switching, text-to-speech, and copy support. Built with Vite for easy deployment on Vercel, Netlify, or any static host.

## Features

- Default translation: **"Hello, how are you"** from English to French
- Up to **500 characters** of input
- **Translate** button plus optional **real-time** updates with debounce (500ms)
- Source languages: **Detect Language**, **English**, **French**, and **90+ worldwide languages**
- **Switch** source and target languages
- **Listen** to source and translated text (Web Speech API)
- **Copy** source and translated text
- Uses the [MyMemory Translation API](https://mymemory.translated.net/doc/spec.php)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer

### Install and run locally

```bash
cd translate-app
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

### Build for production

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this folder to GitHub, GitLab, or Bitbucket.
2. Go to [vercel.com](https://vercel.com) and import the repository.
3. Vercel will detect Vite automatically:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**.

You can also deploy from the CLI:

```bash
npm i -g vercel
vercel
```

## Deploy to Netlify

1. Import the repo in [Netlify](https://www.netlify.com/).
2. Use these settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. Deploy.

## Project Structure

```
src/
  components/
    TranslateApp.jsx    # Page layout
    TranslateForm.jsx   # Form, API calls, TTS, copy
  utils/
    translate.js        # API, debounce, helpers
  App.jsx
  main.jsx
```

## API Notes

The app sends a POST request to `https://api.mymemory.translated.net/get` as specified in the challenge, and falls back to the documented GET endpoint if needed.

## License

MIT

Chinese 80/20 - home screen app (PWA)

What is in this folder
- index.html            the whole app (lessons, review, tools, options)
- manifest.webmanifest  app name, icon and full-screen setting
- sw.js                 lets the app open with no internet
- icons/                app icons (iPhone, Android, browser)
- audio/                recorded voices, one file per lesson
- .nojekyll             tells GitHub Pages to serve every file as it is

Put the whole folder online (for example on GitHub Pages). Open the link on a
phone, then "Add to Home Screen". Each person's progress stays on their own phone.

All voices are included (A1, A2, B1 and the bar lessons: 4,014 recordings).
The first open downloads them all (about 75 MB), so use Wi-Fi.

Adding new voice files later
1. Copy the new files into the audio folder and upload them.
2. That's all. The app picks them up the next time it opens with internet.
If you REPLACE a voice file that already exists, open sw.js and change
AUDIO_V (for example "audio-1" to "audio-2").

Updating the lessons later
1. Replace index.html.
2. Open sw.js and change APP_V (for example "app-2026-12-23a" to "app-2026-12-30a").

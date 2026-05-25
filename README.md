# Next.js Firebase Google Login

This app logs in with a Google account, collects name, age, and mail, saves the data in Firestore, then opens the dashboard.

## Run locally

1. Install packages:

```bash
npm install
```

2. Copy `.env.local.example` to `.env.local` and fill the Firebase values.

3. Start Next.js:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Firebase setup

1. Create a Firebase project at `https://console.firebase.google.com`.
2. Go to **Project settings > General > Your apps** and create a Web app.
3. Copy the Firebase config values into `.env.local`.
4. Go to **Authentication > Sign-in method** and enable **Google**.
5. Add `localhost` in **Authentication > Settings > Authorized domains** if it is not already there.
6. Go to **Firestore Database** and create a database.
7. Add the rules from `firestore.rules` in **Firestore Database > Rules** and publish them.

Do not paste these rules in **Realtime Database > Rules**. Realtime Database uses JSON rules, but this app uses Cloud Firestore.

The user profile is saved at:

```text
users/{firebaseUserUid}
```

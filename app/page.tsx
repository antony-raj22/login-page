"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { onAuthStateChanged, signInWithPopup, User } from "firebase/auth";
import { LogIn, Send } from "lucide-react";
import { auth, db, googleProvider, isFirebaseConfigured } from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [mail, setMail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (currentUser) {
        setName(currentUser.displayName ?? "");
        setMail(currentUser.email ?? "");

        try {
          const profile = await getDoc(doc(db, "users", currentUser.uid));
          if (profile.exists()) {
            router.push("/dashboard");
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : "Unknown Firebase error";
          setError(`Firestore permission check failed: ${message}`);
        }
      }
    });
  }, [router]);

  async function loginWithGoogle() {
    setError("");

    if (!isFirebaseConfigured) {
      setError(
        "Firebase is not configured yet. Create .env.local and add your Firebase web app values."
      );
      return;
    }

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown Firebase error";
      setError(`Google login failed: ${message}`);
    }
  }

  async function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      setError("Please login with Google first.");
      return;
    }

    if (!isFirebaseConfigured) {
      setError(
        "Firebase is not configured yet. Create .env.local and add your Firebase web app values."
      );
      return;
    }

    setError("");
    setSaving(true);

    try {
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: name.trim(),
        age: Number(age),
        mail: mail.trim(),
        googleEmail: user.email,
        photoURL: user.photoURL,
        updatedAt: serverTimestamp()
      });

      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown Firebase error";
      setError(`Could not save your data in Firebase: ${message}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="auth-panel">
        <p className="eyebrow">Firebase Google Login</p>
        <h1>Login to continue</h1>
        <p>
          Sign in with your Google account, then submit your profile details to
          Firestore.
        </p>

        <div className="stack">
          {!user ? (
            <button className="button" disabled={loading} onClick={loginWithGoogle}>
              <LogIn size={19} />
              {loading ? "Checking login..." : "Login with Google"}
            </button>
          ) : (
            <form className="stack" onSubmit={submitProfile}>
              <div className="field">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  minLength={2}
                  onChange={(event) => setName(event.target.value)}
                  required
                  type="text"
                  value={name}
                />
              </div>

              <div className="field">
                <label htmlFor="age">Age</label>
                <input
                  id="age"
                  min={1}
                  onChange={(event) => setAge(event.target.value)}
                  required
                  type="number"
                  value={age}
                />
              </div>

              <div className="field">
                <label htmlFor="mail">Mail</label>
                <input
                  id="mail"
                  onChange={(event) => setMail(event.target.value)}
                  required
                  type="email"
                  value={mail}
                />
              </div>

              <button className="button" disabled={saving} type="submit">
                <Send size={18} />
                {saving ? "Saving..." : "Submit and go dashboard"}
              </button>
            </form>
          )}

          {error ? <div className="message error">{error}</div> : null}
        </div>
      </section>
    </main>
  );
}

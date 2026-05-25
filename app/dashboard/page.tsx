"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { LogOut } from "lucide-react";
import { auth, db } from "@/lib/firebase";

type Profile = {
  name: string;
  age: number;
  mail: string;
  googleEmail?: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    return onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.push("/");
        return;
      }

      setUser(currentUser);

      try {
        const snapshot = await getDoc(doc(db, "users", currentUser.uid));

        if (!snapshot.exists()) {
          router.push("/");
          return;
        }

        setProfile(snapshot.data() as Profile);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown Firebase error";
        setError(`Could not load dashboard data: ${message}`);
      } finally {
        setLoading(false);
      }
    });
  }, [router]);

  async function logout() {
    await signOut(auth);
    router.push("/");
  }

  return (
    <main className="page-shell">
      <section className="dashboard-panel">
        <div className="topbar">
          <div>
            <p className="eyebrow">Dashboard</p>
            <h1>Welcome{profile?.name ? `, ${profile.name}` : ""}</h1>
          </div>
          <button className="button secondary" onClick={logout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {error ? <div className="message error">{error}</div> : null}

        {loading ? (
          <p>Loading your saved profile...</p>
        ) : profile ? (
          <div className="profile-card">
            <div className="profile-row">
              <span>Name</span>
              <strong>{profile?.name}</strong>
            </div>
            <div className="profile-row">
              <span>Age</span>
              <strong>{profile?.age}</strong>
            </div>
            <div className="profile-row">
              <span>Mail</span>
              <strong>{profile?.mail}</strong>
            </div>
            <div className="profile-row">
              <span>Google account</span>
              <strong>{user?.email}</strong>
            </div>
          </div>
        ) : (
          <p>Your profile was not found. Please return to login and submit the form.</p>
        )}
      </section>
    </main>
  );
}

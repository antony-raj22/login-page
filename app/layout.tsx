import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Google Login",
  description: "Next.js Google login with Firebase profile storage"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VocaVerse — Learn. Speak. Explore.",
  description:
    "Full-stack AI-powered immersive language-learning platform with an animated companion and country-based interactive worlds.",
  icons: {
    icon: "/images/vocaverse-logo.webp",
    apple: "/images/vocaverse-logo.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased min-h-screen bg-[#f5f8ff] text-slate-900">
        {children}
      </body>
    </html>
  );
}

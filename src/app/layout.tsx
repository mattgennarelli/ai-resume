import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://matthewgennarelli.com"),
  title: "Matt Gennarelli — AI Engineer",
  description:
    "AI engineer who builds and ships LLM-powered products. Chat with my AI resume to learn about my background.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
  },
  openGraph: {
    title: "Matt Gennarelli — AI Engineer",
    description:
      "AI engineer who builds and ships LLM-powered products. Chat with my AI resume to learn about my background.",
    url: "https://matthewgennarelli.com",
    siteName: "Matt Gennarelli",
    images: [{ url: "/headshot.jpg", width: 800, height: 800 }],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Matt Gennarelli — AI Engineer",
    description:
      "AI engineer who builds and ships LLM-powered products. Chat with my AI resume to learn about my background.",
    images: ["/headshot.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

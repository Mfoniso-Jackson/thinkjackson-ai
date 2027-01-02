import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
  metadataBase: new URL("https://thinkjackson.com"),
  title: {
    default: "Mfoniso Jackson | AI Engineer, Researcher, Founder",
    template: "%s | ThinkJackson"
  },
  description:
    "Mfoniso Jackson builds adaptive intelligence systems through research, engineering and entrepreneurship: pre-registered reinforcement learning research, AI agent infrastructure, and ventures including OmniQuantAI.",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "Mfoniso Jackson | AI Engineer, Researcher, Founder",
    description:
      "Building adaptive intelligence systems through research, engineering and entrepreneurship.",
    url: "https://thinkjackson.com",
    siteName: "ThinkJackson",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Mfoniso Jackson: building adaptive intelligence systems"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Mfoniso Jackson | AI Engineer, Researcher, Founder",
    description:
      "Building adaptive intelligence systems through research, engineering and entrepreneurship.",
    images: ["/twitter-image"]
  },
  icons: {
    icon: "/icon",
    apple: "/apple-icon"
  },
  robots: {
    index: true,
    follow: true
  }
};

const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://thinkjackson.com/#person",
        name: "Mfoniso Jackson",
        url: "https://thinkjackson.com",
        jobTitle: "AI Engineer, Independent Researcher and Founder",
        description: "Building adaptive intelligence systems through research, engineering and entrepreneurship.",
        sameAs: [
          "https://www.linkedin.com/in/mfoniso-jackson/",
          "https://x.com/mrjacksonsays",
          "https://github.com/Mfoniso-Jackson"
        ],
        knowsAbout: [
          "Artificial intelligence",
          "Autonomous agents",
          "Agent economy",
          "Financial engineering",
          "Reinforcement learning",
          "AI safety",
          "Portfolio intelligence",
          "Web3 coordination",
          "Economic coordination"
        ]
      },
      {
        "@type": "WebSite",
        "@id": "https://thinkjackson.com/#website",
        name: "ThinkJackson",
        url: "https://thinkjackson.com",
        description:
          "The research, engineering and venture portfolio of Mfoniso Jackson.",
        author: { "@id": "https://thinkjackson.com/#person" }
      }
    ]
  };

  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Applies a saved theme choice before first paint. With none saved,
            CSS follows the system setting. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <div className="pointer-events-none fixed inset-0 grid-mask opacity-70" />
        <div className="relative z-10 flex min-h-screen flex-col">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <Analytics />
      </body>
    </html>
  );
}

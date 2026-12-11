import type { Metadata } from "next";
import { Nav } from "@/components/nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Merch Studio (working title)",
  description: "Turn an idea into merchandise you can sell. No design skills, no inventory."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <Nav />
        <main>
          <div className="container">{children}</div>
        </main>
      </body>
    </html>
  );
}

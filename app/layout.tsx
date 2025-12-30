import type { Metadata } from "next";
import { Inter, Patrick_Hand } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    display: "swap",
});

const patrickHand = Patrick_Hand({
    weight: "400",
    subsets: ["latin"],
    variable: "--font-patrick-hand",
    display: "swap",
});

export const metadata: Metadata = {
    title: "SyncTeacha - AI-Powered Interactive Lessons",
    description: "Create engaging, synchronized audio-visual lessons with AI-generated content, diagrams, and visualizations",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className={`${inter.variable} ${patrickHand.variable}`}>
            <head>
                {/* Mermaid.js for diagrams */}
                <Script
                    src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"
                    strategy="beforeInteractive"
                />
                <Script id="mermaid-init" strategy="afterInteractive">
                    {`
            if (typeof mermaid !== 'undefined') {
              mermaid.initialize({ startOnLoad: false, theme: 'default' });
            }
          `}
                </Script>
                {/* Plotly.js for interactive graphs */}
                <Script
                    src="https://cdn.plot.ly/plotly-2.35.2.min.js"
                    strategy="beforeInteractive"
                />
            </head>
            <body className={`${inter.className} antialiased`}>
                {children}
            </body>
        </html>
    );
}

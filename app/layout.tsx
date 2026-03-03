import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppQueryProvider } from "../components/providers/QueryProvider";
import { ToastProvider } from "../components/providers/ToastProvider";
import { GlobalLoadingBar } from "../components/providers/GlobalLoadingBar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Molbozor Admin",
  description: "Molbozor platformasi uchun admin panel",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AppQueryProvider>
          <GlobalLoadingBar />
          {children}
          <ToastProvider />
        </AppQueryProvider>
      </body>
    </html>
  );
}

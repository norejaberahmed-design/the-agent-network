import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "التوأم الرقمي | Digital Human Twin",
  description: "شخصيتك الرقمية تحت سيطرتك: هوية وذاكرة وأسلوب وتفويض آمن.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IELTS বাংলা — শূন্য থেকে ব্যান্ড ৭+",
  description: "বাংলা ভাষায় ১৮টি পূর্ণাঙ্গ IELTS শেখার ক্লাস, কুইজ, নোটবুক ও ব্যান্ড ক্যালকুলেটর।",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}

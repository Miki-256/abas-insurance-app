import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Abas Insurance | Corporate & Workmen's Compensation Insurance — UAE",
  description:
    "Licensed UAE corporate and labour insurance provider offering Workmen's Compensation, Employer's Liability certificates, and instant QR-code verification.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-white text-slate-900">{children}</body>
    </html>
  );
}

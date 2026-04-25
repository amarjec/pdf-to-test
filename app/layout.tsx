import type { Metadata } from "next";
import { ExamProvider } from "@/context/ExamContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "PYQ Exam Simulator",
  description: "Upload previous year question PDFs and simulate a timed exam environment locally."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <ExamProvider>{children}</ExamProvider>
      </body>
    </html>
  );
}

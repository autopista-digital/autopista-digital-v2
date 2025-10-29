import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster";
import './globals.css';
import { cn } from '@/lib/utils';
import { Inter as FontSans } from "next/font/google";

export const metadata: Metadata = {
  title: 'Autopista Digital',
  description: 'Your Digital Transformation Co-pilot',
};

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Source+Code+Pro&display=swap" rel="stylesheet" />
      </head>
      <body className={cn(
        "font-body antialiased dark",
        fontSans.variable
      )}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}

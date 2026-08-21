import type { Metadata } from "next";

import "./globals.css";

import {
  AppProviders,
} from "@/components/providers/app-providers";

export const metadata: Metadata = {
  title: "GoCare Admin",
  description: "GoCare Administration",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppProviders>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
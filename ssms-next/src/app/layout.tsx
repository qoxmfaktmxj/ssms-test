import type { Metadata } from "next";

import "@vibe/core/tokens";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "SSMS Next",
  description: "Enterprise HR operator console",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}

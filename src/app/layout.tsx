import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MyFavorite - 가격비교",
  description: "계란, 콜라 등 생필품 가격을 마트/편의점별로 한눈에 비교",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased min-h-screen">
        <div className="max-w-lg mx-auto lg:max-w-6xl">
          {children}
        </div>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const montserrat = localFont({
  src: [
    { path: "../public/fonts/Montserrat-Light.woff2", weight: "300", style: "normal" },
    { path: "../public/fonts/Montserrat-Medium.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/Montserrat-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI under the hood",
  description:
    "An interactive explainer of how a harness changes what the same model can do, told with one car and a trip from Dharwad to Bengaluru.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={montserrat.variable}>{children}</body>
    </html>
  );
}

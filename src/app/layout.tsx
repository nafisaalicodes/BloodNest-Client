import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Plus_Jakarta_Sans,
  Red_Hat_Mono,
  Rubik,
} from "next/font/google";
import "./globals.css";
import BloodDonationChatbot from "@/components/chatbot/BloodDonationChatbot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const redHatMono = Red_Hat_Mono({
  variable: "--font-redhat-mono",
  subsets: ["latin"],
  weight: ["700"],
});

export const metadata: Metadata = {
  title: "BloodNest — Every Drop Builds Hope",
  description:
    "Join BloodNest to connect with generous blood donors, respond to urgent hospital requests, and help save lives across all 64 districts.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${plusJakartaSans.variable} ${rubik.variable} ${redHatMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-light-background text-light-on-background font-body selection:bg-light-primary-container selection:text-light-on-primary-container">
        {children}
        <BloodDonationChatbot />
      </body>
    </html>
  );
}

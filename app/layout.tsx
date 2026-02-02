import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { cookies } from "next/headers";
import { verifyJwt } from "@/lib/auth-utils";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DealRadar | Hyperlocal Shopping Assistant",
  description: "Find the best deals near you with DealRadar.",
};

async function getUser() {
  const token = (await cookies()).get('token')?.value;
  if (!token) return null;
  return verifyJwt(token);
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUser();

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <Navbar user={user ? { name: user.email.split('@')[0], role: user.role } : null} />
        <main>{children}</main>
      </body>
    </html>
  );
}

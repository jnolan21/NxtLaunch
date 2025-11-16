import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "./Nav";
import AmplifyProvider from "./providers/AmplifyProvider";
import ApolloRoot from "@/lib/ApolloRoot";
import { AuthProvider } from "../context/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "My App",
  description: "S3 Upload Demo",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
        <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
          <AuthProvider>
            <ApolloRoot>
              <Nav /> {/* Always include our nav on all pages */}
              <AmplifyProvider> {/* Connect to AWS Cognito for all pages */}
                <main>{children}</main>
              </AmplifyProvider>
            </ApolloRoot>
          </AuthProvider>
        </body>
    </html>
  );
}

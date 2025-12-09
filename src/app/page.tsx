"use client";

import Image from "next/image";
import Link from "next/link";

import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const auth = useAuth();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 dark:bg-white font-sans px-6">
      <main className="flex w-full max-w-4xl flex-col items-center justify-center gap-12 py-10">
        {/* Logo */}
        {/*
        <Image
          className="dark:invert"
          src="/chestnuts.jpeg"
          alt="NxtLaunch Logo"
          width={250}
          height={40}
          priority
        />
        */}


        {/* Hero Section */}
        <div className="flex flex-col items-center text-center gap-6 sm:items-start sm:text-left">
          <h1 className="text-4xl font-bold text-black  leading-snug">
            Connect, Learn, and Launch Your Future
          </h1>
          <p className="max-w-lg text-lg text-zinc-600 dark:text-zinc-400">
            NxtLaunch is a platform for students and aspiring professionals to connect, 
            collaborate, and pursue their dreams. Build your network, explore opportunities, 
            and take your first steps toward your career goals.
          </p>
        </div>

        <Image
          src="/tuffflick.png"
          alt="tuffflick"
          width={300}
          height={200}
        />


      </main>

      {/* Footer */}
      <footer className="mt-auto py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        &copy; {new Date().getFullYear()} NxtLaunch. All rights reserved.
      </footer>
    </div>
  );
}

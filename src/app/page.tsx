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

        {!auth.user && (
          <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-0 relative border-2 py-15">

            {/* Vertical Divider (Desktop) */}
            <div className="hidden md:block absolute left-1/2 top-0 h-full w-px bg-zinc-300 dark:bg-zinc-700"></div>

            {/* LEFT SIDE — COMPANIES */}
            <div className="flex flex-col items-center md:items-start text-center md:text-left gap-6 px-10">
              <span className="text-xs font-semibold tracking-widest bg-zinc-200 dark:bg-zinc-700 px-3 py-1 rounded-full">
                BUSINESS
              </span>

              <h1 className="text-3xl font-bold text-black dark:text-white">
                For <span className="italic">Companies</span>
              </h1>

              <p className="text-zinc-600 dark:text-zinc-400 max-w-md">
                Streamline your hiring, evaluate candidates efficiently, and find the best 
                talent for your organization with NxtLaunch.
              </p>

              <Link
                href="/company/login"
                className="mt-4 px-6 py-3 bg-black text-white rounded-md font-medium hover:bg-zinc-800 dark:hover:bg-zinc-900"
              >
                Login
              </Link>

              <p className="text-sm mt-6 text-zinc-600 dark:text-zinc-400">
                Don't have an account?{" "}
                <Link href="/company/signup" className="text-green-600 font-medium">
                  Create one
                </Link>
              </p>
            </div>

            {/* RIGHT SIDE — APPLICANTS */}
            <div className="flex flex-col items-center md:items-start text-center md:text-left gap-6 px-10">
              <span className="text-xs font-semibold tracking-widest bg-zinc-200 dark:bg-zinc-700 px-3 py-1 rounded-full">
                Applicants
              </span>

              <h1 className="text-3xl font-bold text-black dark:text-white">
                For <span className="italic">Applicants</span>
              </h1>

              <p className="text-zinc-600 dark:text-zinc-400 max-w-md">
                Join NxtLaunch to explore job opportunities, track applications, and grow 
                your career with resources designed for emerging talent.
              </p>

              <Link
                href="/applicant/login"
                className="mt-4 px-6 py-3 bg-black text-white rounded-md font-medium hover:bg-zinc-800 dark:hover:bg-zinc-900"
              >
                Login
              </Link>

              <p className="text-sm mt-6 text-zinc-600 dark:text-zinc-400">
                Don't have an account?{" "}
                <Link href="/applicant/signup" className="text-green-600 font-medium">
                  Sign up
                </Link>
              </p>
            </div>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="mt-auto py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        &copy; {new Date().getFullYear()} NxtLaunch. All rights reserved.
      </footer>
    </div>
  );
}

"use client";

import Link from "next/link";

import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const auth = useAuth();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-linear-to-b from-blue-50 to-white font-sans px-6">
      <main className="flex w-full max-w-4xl flex-col items-center justify-center gap-12 py-10">
      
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
          <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-0 relative bg-white rounded-2xl shadow-lg overflow-hidden">

            {/* Vertical Divider (Desktop) */}
            <div className="hidden md:block absolute left-1/2 top-10 bottom-10 w-px bg-blue-100"></div>

            {/* LEFT SIDE — COMPANIES */}
            <div className="hover:shadow-md transition-shadow flex flex-col items-center md:items-start text-center md:text-left gap-6 px-10 py-12">
              <span className="text-xs font-semibold tracking-widest bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                BUSINESS
              </span>

              <h1 className="text-3xl font-bold text-gray-900">
                For <span className="italic">Companies</span>
              </h1>

              <p className="text-zinc-600 dark:text-zinc-400 max-w-md">
                Login to streamline your hiring, evaluate candidates efficiently, and find the best 
                talent for your organization with NxtLaunch.
              </p>

              <Link
                href="/login/company"
                className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Login
              </Link>

              <p className="text-sm mt-6 text-zinc-600 dark:text-zinc-400">
                Don&apos;t have an account?{" "}
                <Link href="/signup/company" className="text-blue-600 font-medium hover:underline">
                  Create one
                </Link>
              </p>
            </div>

            {/* RIGHT SIDE — APPLICANTS */}
            <div className="hover:shadow-md transition-shadow flex flex-col items-center md:items-start text-center md:text-left gap-6 px-10 py-12">
              <span className="text-xs font-semibold tracking-widest bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                Applicants
              </span>

              <h1 className="text-3xl font-bold text-gray-900">
                For <span className="italic">Applicants</span>
              </h1>

              <p className="text-zinc-600 dark:text-zinc-400 max-w-md">
                Login to explore job opportunities, track applications, and grow 
                your career with resources designed for emerging talent.
              </p>

              <Link
                href="/login/applicant"
                className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Login
              </Link>

              <p className="text-sm mt-6 text-zinc-600 dark:text-zinc-400">
                Don&apos;t have an account?{" "}
                <Link href="/signup/applicant" className="text-blue-600 font-medium hover:underline">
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

"use client";

// Animation source: https://motion.dev/
// https://motion.dev/docs/react
// https://motion.dev/docs/react-animation

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const {user} = useAuth();

  // Function to cycle through user testimonies! Generates the JSX
  function TestimonialCarousel() {
    const testimonials = [
      {src: '/jack.png', name: 'Jack, Stevens Institute of Technology 2026', text: "NxtLaunch helped me stay organized and confident during recruiting."},
      {src: '/jenn.png', name: 'Jennifer, Stevens Institute of Technology 2026', text: "I finally stopped using spreadsheets and never missed an interview."},
      {src: '/aj.png', name: 'AJ, Stevens Institute of Technology 2027', text: "The discussion hub gave me real insight before applying."},
      {src: '/elina.png', name: 'Elina, Stevens Institute of Technology 2026', text: "Everything I needed for internships - in one place."}
    ]

    // Set the index for cycling
    const [index, setIndex] = useState(0);
    // Set a progress bar to show testminoy cycle progress
    const [progress, setProgress] = useState(0);

    // useEffect to set the timer for automatic cycling
    useEffect(() => {
      const timer = setInterval(() => {
        setIndex((prev) => (prev + 1) % testimonials.length);
      }, 4000);
      return () => clearInterval(timer);
    }, []);

    // useEffect to set the progress bar
    useEffect(() => {
      setProgress(0);
      const interval = setInterval(() => {
        setProgress((p) => {
          // Reset the progress bar
          if (p >= 100) {
            setIndex((i) => (i + 1) % testimonials.length);
            return 0;
          }
          // Add 2.5 to the current progress every 100 ms
          return p + 2.5;
        })
      }, 100);
      // Clear the interval to prevent overflow
      return () => clearInterval(interval);
    }, [index]);

    // Return the JSX
    return (
      <div className="relative w-[320px] h-[460px] flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div key={index} className="flex flex-col items-center text-center gap-4"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="relative w-[280px] h-[360px]">
              <Image src={testimonials[index].src} alt={testimonials[index].name} fill className="rounded-2xl object-cover shadow-xl" />
            </div>

            {/* TESTIMONY TEXT */}
            <p className="text-sm text-gray-600 max-w-xs italic">&quot;{testimonials[index].text}&quot;</p>
            {/* TESTIMONY NAME */}
            <span className="text-sm font-semibold text-gray-900">- {testimonials[index].name}</span>
            {/* PROGRESS BAR */}
            <div className="w-40 h-1 bg-blue-100 rounded-full overflow-hidden mt-2">
              <motion.div className="h-full bg-blue-600"
                initial={{ width: "0%"}}
                animate={{width: `${progress}%` }}
                transition={{ ease: "linear", duration: 0.1 }}/>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    )
  }

  // Function to cycle through the site's features! Generates the JSX
  function FeatureCarousel() {
    const features = [
      {
        title: "Track Applications",
        text: "Manage all your job and internship applications in one clean dashboard."
      },
      {
        title: "Verified Job Board",
        text: "Discover real opportunities posted directly by verified companies.",
      },
      {
        title: "Learn from Others",
        text: "Read discussions, interview tips, and insights from students and professionals.",
      },
    ];

    // Determine which feature to show
    const [active, setActive] = useState(0);

    // Return the JSX
    return (
      <div className="flex flex-col items-center gap-6 max-w-xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div key={active} className="w-full rounded-xl bg-white p-8 shadow"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.4 }}
          >
            <h3 className="text-2xl font-semibold text-gray-900 mb-2">{features[active].title}</h3>
            <p className="text-gray-600">{features[active].text}</p>
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-3">
          {features.map((_, i) => (
            <button key={i} onClick={() => setActive(i)}
              className={`h-3 w-3 rounded-full transition ${i === active ? "bg-blue-600" : "bg-blue-200 hover:bg-blue-400"}`}
            />
          ))}
        </div>
      </div>
    )
  }

  // Function to display the companies using our site
  function CompanyTrust() {
    const companies = [
      { name: "Google", url: "https://www.google.com" },
      { name: "Meta", url: "https://about.meta.com" },
      { name: "Amazon", url: "https://www.amazon.com" },
      { name: "JPMorgan Chase", url: "https://www.jpmorganchase.com" },
      { name: "Microsoft", url: "https://www.microsoft.com" },
      { name: "Goldman Sachs", url: "https://www.goldmansachs.com" },
    ];

    return (
      <motion.section
        className="py-16 text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <p className="text-sm uppercase tracking-wide text-gray-500 mb-6">
          Used by candidates applying to roles at
        </p>

        <div className="flex flex-wrap justify-center gap-x-10 gap-y-6 text-lg font-semibold text-gray-700">
          {companies.map((company) => (
            <a
              key={company.name}
              href={company.url}
              target="_blank"
              rel="noopener noreferrer"
              className="opacity-80 hover:opacity-100 hover:text-blue-600 transition underline-offset-4 hover:underline"
            >
              {company.name}
            </a>
          ))}
        </div>
      </motion.section>
    );
  }


  // Function to display the schools of students using our site
  function UniversityTrust() {
    const schools = [
      { name: "Stevens Institute of Technology", url: "https://www.stevens.edu" },
      { name: "Harvard University", url: "https://www.harvard.edu" },
      { name: "University of Pennsylvania", url: "https://www.upenn.edu" },
      { name: "Columbia University", url: "https://www.columbia.edu" },
      { name: "NYU", url: "https://www.nyu.edu" },
      { name: "MIT", url: "https://www.mit.edu" },
    ];

    return (
      <motion.section
        className="py-16 bg-blue-50/50 text-center rounded-2xl mx-auto max-w-6xl"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <h3 className="text-2xl font-bold text-gray-900 mb-6">
          Trusted by Students At
        </h3>

        <div className="flex flex-wrap justify-center gap-x-10 gap-y-6 text-gray-700 font-medium">
          {schools.map((school) => (
            <a
              key={school.name}
              href={school.url}
              target="_blank"
              rel="noopener noreferrer"
              className="opacity-80 hover:opacity-100 hover:text-blue-600 transition underline-offset-4 hover:underline"
            >
              {school.name}
            </a>
          ))}
        </div>
      </motion.section>
    );
  }


  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white px-6">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-4xl py-24 flex flex-col items-center text-center gap-10">

        {/* LEFT */}
        <motion.div className="flex flex-col gap-6 items-center max-w-3xl"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <motion.h1 className="text-5xl font-extrabold leading-tight text-gray-900"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
          >
            Connect. Learn.
            <br/><span className="text-blue-600"> Launch Your Future.</span>
          </motion.h1>
          <motion.p className="text-lg text-gray-600 max-w-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            NxtLaunch helps students and early professionals track applications,
            discover opportunities, and learn from a community that has been there
            before.
          </motion.p>
        </motion.div>


        <motion.div className="flex gap-4 justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          {/* BUTTONS TO SIGNUP/LOGIN */}
          {!user ? (
            <>
              <Link href="/signup"
                className="rounded-lg bg-blue-600 px-6 py-3 text-white font-semibold shadow hover:bg-blue-700 transition"
              >Get Started</Link>
              <Link href="/login"
                className="rounded-lg border border-blue-600 px-6 py-3 text-blue-600 font-semibold hover:bg-blue-50 transition"
              >Log In</Link>
            </>
          ) : (
            <Link href={`/applications`}
              className="rounded-lg bg-blue-600 px-6 py-3 text-white font-semibold shadow hover:bg-blue-700 transition"
            >Checkout Job Listings
            </Link>
          )}
        </motion.div>


        {/* USER TESTIMONIES */}
        <motion.div className="mt-8"
          initial={{opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <TestimonialCarousel />
        </motion.div>

      </section>

      <section className="mx-auto max-w-7xl py-24 grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        {/* ALL COMPANIES */}
        <CompanyTrust />
        {/* ALL SCHOOLS */}
        <UniversityTrust />
      </section>

      {/* FEATURES */}
      <section className="mx-auto max-w-4xl py-24 text-center">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
          Everything you Need to Launch Your Career
        </h2>
        <FeatureCarousel />
      </section>

      {/* Footer */}
      <footer className="py-10 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} NxtLaunch. All rights reserved.
      </footer>
    </div>
  );
}

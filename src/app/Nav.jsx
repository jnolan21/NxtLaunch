'use client';

import Link from 'next/link';
import Image from 'next/image';
import {usePathname} from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import {useState} from 'react'
import dynamic from 'next/dynamic';

function Nav () {
    const pathName = usePathname(); // use this to highlight the active link, like NavLink
    const {user, loading, logout} = useAuth();
    // 'links' will store all of the links, titles of said links, and who should view them to display in Nav
    const links = [
        {link: "/", label: "Home", auth: "any"},
        {link: "/profile", label: "Profile", auth: "auth", dynamic: true},
        {link: "/admin", label: "Admin", auth: "admin"},
        {link: "/signup", label: "Sign Up", auth: "guest"},
        {link: "/login", label: "Login", auth: "guest"},
        {link: "/applications", label: "Job Postings", auth: "auth"},
        {link: "/discussionHub", label: "Discussions", auth: "auth"},
        {link: "/notifications", label: "Notifications", auth: "auth"},
    ];

    console.log("NAV BAR:")
    console.log(user)
    console.log(loading)
    const [open, setOpen] = useState(false);

    // Helper function to get the links visible to the current user based on auth status
    const getVisibleLinks = () => {
       if (loading) return [];

        return links
            .filter(link => {
                // Hide notifications for companies
                if (link.link === "/notifications" && user?.role === "COMPANY") {
                    return false;
                }
                
                return (
                    link.auth === "any" ||
                    (link.auth === "auth" && user) ||
                    (link.auth === "guest" && !user) ||
                    (link.auth === "admin" && user?.isAdmin === true)
                );
            })
            .map(link => {
                if (link.dynamic && user?.isAdmin) {
                    return null;
                }
                // Dynamic profile link modification
                if (link.dynamic && user) {
                    // Company profile
                    if (user.role === "COMPANY") {
                        return {
                            ...link,
                            label: "Company Profile",
                            link: `/companyProfile/${user.companyId}`
                        };
                    }
                    // Applicant profile
                    return {
                        ...link,
                        label: "Profile",
                        link: `/profile/${user.userId}`
                    };
                }
                return link;
            })
            .filter(Boolean);
    };


    // Check errors occuring from getting user profile
    if (loading) {
        return (
            <Image
                className="profile-page max-w-4xl mx-auto p-6 dark:invert"
                src="/loading.gif"
                alt="NxtLaunch Logo"
                width={250}
                height={40}
                priority
            />
        );
    }

    const visibleLinks = getVisibleLinks();

    // Helper to make the 'NavLink' effect appear for the selected link
    const isSelectedLink = (linkHref) => {
        return pathName === linkHref ? "active" : "";
    };

    return (
        <nav className="nav">
            {/* Left part of the nav bar */}
            <div className="nav-logo">
                <Image src="/nxtlaunch.png" alt="logo" className="nav-logo-img" width={60} height={60} />
                <Link href="/" className="nav-title">NxtLaunch</Link>
            </div>

            {/* Mobile toggle BUTTON */}
            <button className="nav-toggle" aria-label="Toggle menu"
                onClick={() => setOpen(!open)}
            >☰</button>

            {/* Right */}
            <ul className={`nav-list ${open ? "open" : ""}`}>
                {visibleLinks.map(({link, label}) => (
                    <li key={link}>
                        <Link href={link} className={`nav-link ${isSelectedLink(link)}`}>{label}</Link>
                    </li>
                ))}

                {user && (
                    <li>
                        <button onClick={logout} className="nav-link btn-link">Logout</button>
                    </li>
                )}
            </ul>
        </nav>
    );
    }

export default Nav;
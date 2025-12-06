'use client';

import Link from 'next/link';
import Image from 'next/image';
import {usePathname} from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import dynamic from 'next/dynamic';

function Nav () {
    const pathName = usePathname(); // use this to highlight the active link, like NavLink
    const {user, loading, logout} = useAuth();
    // 'links' will store all of the links, titles of said links, and who should view them to display in Nav
    const links = [
        {link: "/", label: "Home", auth: "any"},
        {link: "/profile", label: "Profile", auth: "auth", dynamic: true},
        
        {link: "/company/login", label: "Log In (Company)", auth: "guest"},
        {link: "/company/signup", label: "Sign Up (Company)", auth: "guest"},
        {link: "/applicant/login", label: "Log In (Applicant)", auth: "guest"},
        {link: "/applicant/signup", label: "Sign Up (Applicant)", auth: "guest"},
        {link: "/applications", label: "Applications", auth: "auth"},
        {link: "/discussionHub", label: "Discussions", auth: "auth"},
    ];

    console.log("NAV BAR:")
    console.log(user)
    console.log(loading)

    // Helper function to get the links visible to the current user based on auth status
    const getVisibleLinks = () => {
       if (loading) return [];

        return links
            .filter(link =>
                link.auth === "any" ||
                (link.auth === "auth" && user) ||
                (link.auth === "guest" && !user)
            )
            .map(link => {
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
            });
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
            {/* Left side of Nav will have our logo */}
            <div className="nav-logo">
                <Image src="/logo.jpg" alt="logo" width={50} height={50} className="logo-img" />
                <Link href="/">NxtLaunch</Link>
            </div>

            {/* Right side of Nav will have our navigation links */}
            <ul className="nav-list">
                {/* Mimic 'NavLink' from React by setting the className according to current pathName */}
                {visibleLinks.map(({link, label}) => (
                    <li key={link}>
                        <Link href={link} className={`nav-link ${isSelectedLink(link)}`}>
                            {label}
                        </Link>
                    </li>
                ))}

                {/* Show logout button only if user is logged in */}
                {user && (
                    <li>
                        <button 
                            onClick={logout} 
                            className="nav-link" 
                            style={{ cursor: "pointer", background: "none", border: "none" }}
                        >
                            Logout
                        </button>
                    </li>
                )}
            </ul>
        </nav>
    )
}

export default Nav;
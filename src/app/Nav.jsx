'use client';

import Link from 'next/link';
import Image from 'next/image';
import {usePathname} from 'next/navigation';
import { useAuth } from '../context/AuthContext';

function Nav () {
    const pathName = usePathname(); // use this to highlight the active link, like NavLink
    const {user, loading, logout} = useAuth();
    // 'links' will store all of the links, titles of said links, and who should view them to display in Nav
    const links = [
        {link: "/", label: "Home", auth: "any"},
        {link: "/profile", label: "Profile", auth: "auth"},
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
        // Three filters applied:
        // 1) link.auth === "any", this is always true, so everyone will see these
        // 2) link.auth === "auth" && user, only displays 'auth' links if user logged in
        // 3) link.auth === "guest" && !user, only displays "guest" links if user not logged in
        return links.filter(link =>
            link.auth === "any" ||
            (link.auth === "auth" && user) ||
            (link.auth === "guest" && !user)
        )
        // Now, dynamically make the '/profile' link, link to '/profile/:id' based on the user
        .map(link => {
            if (link.link === '/profile' && user) {
                // Just change the link dynamically
                return {... link, link: `/profile/${user.userId}`};
            }
            return link;
        });
    }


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
    const isSelectedLink = (link) => {
        // Check if the "/profile/:id" link is selected - only select it if it's this user's page
        if (user && link.startsWith("/profile")) {
            const urlId = link.split('/').pop();
            const usersProfilePath = `/profile/${user.userId}`;
            if (user.userId === urlId && pathName.startsWith(usersProfilePath)) return "active";
            else return "";
        }
        // Check which other links are selected
        return pathName === link ? "active" : "";
    }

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
                        <button onClick={logout} className="nav-link" style={{ cursor: "pointer", background: "none", border: "none" }}>Logout</button>
                    </li>
                )}
            </ul>
        </nav>
    )
}

export default Nav;
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

// Read the secret JWT
const JWT_SECRET = process.env.JWT_SECRET;

// Get the user from the JWT
function getUserFromToken(token) {
    // Token not found
    if (!token) return null;
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch {
        return null;
    }
}

// Middleware funtion
export function proxy(req) {
    // Get the current url
    const url = req.nextUrl.clone();
    // Get the JWT authentication token
    const token = req.cookies.get("auth_token")?.value;
    // Get the user from the JWT
    const user = getUserFromToken(token);

    // Get the current pathname
    const pathname = req.nextUrl.pathname;

    console.log("--Middleware--");
    console.log(`url: ${url}`);
    console.log(`token: ${token !== null && token !== undefined}`);
    console.log(`user: ${user !== null && user !== undefined}`);

    // 1) BLOCK /login and /signup for authorized users
    if (user && (pathname === "/login" || pathname === "/signup")) {
        url.pathname = `/profile/${user.userId}`;
        // Redirect a user to their profile is they try to access /login or /signup
        return NextResponse.redirect(url);
    }

    // 2) Protect /profile/:id - only authorized users can access it
    if (pathname.startsWith("/profile/")) {
        if (!user) {
            url.pathname = "/login";
            // Redirect to '/login' if the user isn't logged in
            return NextResponse.redirect(url);
        }
    }
    
    // 3) Protect /admin - only let admins view it
    if (pathname.startsWith("/admin")) {
        if (!user) {
            url.pathname = "/login";
            // Redirect to '/login' if the user isn't logged in
            return NextResponse.redirect(url);
        }
        // Logged in, but not admin
        if (user.isAdmin !== true) {
            url.pathname = "/";
            // Redirect to home
            return NextResponse.redirect(url);
        }
    }

    // 4) Protect all /discussionHub routes - only authorized users can access it
    if (pathname.startsWith("/discussionHub") || pathname.startsWith("/discussionHub/")) {
        if (!user) {
            url.pathname = "/login";
            // Redirect to '/login' if the user isn't logged in
            return NextResponse.redirect(url);
        }
    }

    // 5) Protect all /applications routes - only authorized users can access it
    if (pathname.startsWith("/applications")) {
        if (!user) {
            url.pathname = "/login";
            // Redirect to '/login' if the user isn't logged in
            return NextResponse.redirect(url);
        }
    }

    if (pathname.startsWith("/notifications")) {
        if (!user) {
            url.pathname = "/login";
            // Redirect to '/login' if the user isn't logged in
            return NextResponse.redirect(url);
        }
        if (user.role === "COMPANY") {
            url.pathname = "/";
            // Redirect to home if the user is a company
            return NextResponse.redirect(url);
        }
    }

    return NextResponse.next();
}


// These are the paths the middleware will run on!
export const config = {
  matcher: [
    "/",
    "/profile/:id*",
    "/login",
    "/signup",
    "/admin",
    "/notifications",
    "/discussionHub",
    "/discussionHub/:id*",
    "/applications"
  ]
};

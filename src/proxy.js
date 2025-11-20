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

    // 2. Protect /profile/:id - only authorized users can access it
    if (pathname.startsWith("/profile/")) {
        if (!user) {
            url.pathname = "/login";
            // Redirect to '/login' if the user isn't logged in
            return NextResponse.redirect(url);
        }

        // Get the 'id' whos profile is being requested; i.e. '/profile/123' -> '123'
        const requestedId = pathname.split("/")[2];

        // Return unauthorized if the user tries to access someone else's profile! 
        if (requestedId !== String(user.userId)) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
            );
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
    "/signup"
  ]
};

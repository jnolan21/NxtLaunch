"use server";

import {NextResponse} from 'next/server';
import bcrypt from "bcryptjs";
import validation from '@/app/data/validation';
import {userData} from '@/app/data/index.js';
import redis from "@/config/redis";

// This is your table name
const TABLE_NAME = "Users";

export async function POST(req) {
  try {
    let { email, password } = await req.json();
    let errors = [];

    // Valid email and password
    try {
      email = validation.checkEmail(email);
    } catch (e) {
      errors.push(e.message);
    }
    try {
      password = validation.checkPassword(password);
    } catch (e) {
      errors.push(e.message);
    }

    if (errors.length > 0) {
      return NextResponse.json(
        {error: errors},
        {status: 400}
      );
    }
    
    // Get the user
    let user;
    try {
      user = await userData.getUserByEmail(email);
    } catch (e) {
      return NextResponse.json(
        {error: "Invalid login credentials."},
        {status: 401}
      );
    }
    
    // Could not get user from DynamoDB
    if (!user) {
      return NextResponse.json(
        {error: "Invalid login credentials."},
        {status: 401}
      );
    }

    // Check password and confirmPassword
    const passwordsMatch = await bcrypt.compare(password, user.password);
    if (!passwordsMatch) {
      return NextResponse.json(
        {error: "Invalid login credentials."},
        {status: 401}
      )
    }

    // Successful login - redirect to profile page
    console.log(user);
    const sessionKey = `session:${user.userId}`;
    const sessionValue = {
      userId: user.userId,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName
    };
    await redis.set(sessionKey, JSON.stringify(sessionValue), "EX", 60 * 60 * 24); // set key-value in redis to expire in 24 hours
    return NextResponse.redirect(new URL(`/profile/${user.userId}`, req.url));
  } catch (e) {
    return NextResponse.json(
      {error: e.message},
      {status: 500}
    )
  }
}

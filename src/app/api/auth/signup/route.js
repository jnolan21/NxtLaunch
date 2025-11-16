"use server";

import {NextResponse} from 'next/server';
import bcrypt from "bcryptjs";
import validation from '@/app/data/validation';
import {userData} from '@/app/data/index.js';

// This is your table name
const TABLE_NAME = "Users";

export async function POST(req) {
  try {
    let { email, username, firstName, lastName, password } = await req.json();

    // Valid email and password
    try {
      email = validation.checkEmail(email);
      password = validation.checkPassword(password);
    } catch (e) {
      return NextResponse.json(
        {error: e.message},
        {status: 400}
      );
    }
    
    // Get the user
    let user;
    try {
      user = await userData.getUserByEmail(email);
    } catch (e) {
      return NextResponse.json(
        {error: "Invalid login credentials"},
        {status: 401}
      );
    }
    
    if (!user) {
      return NextResponse.json(
        {error: "Invalid login credentials."},
        {status: 401}
      );
    }

    // Check password
    const passwordsMatch = await bcrypt.compare(password, user.password);
    if (!passwordsMatch) {
      return NextResponse.json(
        {error: "Invalid login credentials"},
        {status: 401}
      )
    }

    // Successful signup
    return NextResponse.json({ message: "Login successful", userId: user.userId }, {status: 200});
  } catch (e) {
    return NextResponse.json.json(
      {error: e.message},
      {status: 500}
    )
  }
}

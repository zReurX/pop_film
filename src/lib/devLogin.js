"use server";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

const EMAIL = "dev@popfilm.test";
const SESSION_DAYS = 30;

// Development-only sign in: creates (or reuses) a local test user and opens a
// database session the same way Auth.js does after an OAuth login.
// Server actions are reachable by direct POST, so the guard lives here, not
// only in the button that calls it.
export async function devLogin() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Dev login is available only with `next dev`");
  }

  const user = await prisma.user.upsert({
    where: { email: EMAIL },
    update: {},
    create: { email: EMAIL, name: "Utente di test" },
  });
  const sessionToken = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  await prisma.session.create({ data: { sessionToken, userId: user.id, expires } });

  // Auth.js cookie name on http://localhost (the __Secure- prefix is https only)
  (await cookies()).set("authjs.session-token", sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires,
  });
  redirect("/");
}

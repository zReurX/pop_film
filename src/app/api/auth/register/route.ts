import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name } = body ?? {};

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email e password sono obbligatori" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "La password deve contenere almeno 8 caratteri" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Inserisci un indirizzo email valido" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing && existing.passwordHash) {
      return NextResponse.json(
        { error: "Esiste già un account con questa email. Accedi con le tue credenziali." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    let user;
    if (existing) {
      user = await prisma.user.update({
        where: { email },
        data: {
          passwordHash,
          name: name && !existing.name ? name : undefined,
        },
      });
    } else {
      user = await prisma.user.create({
        data: {
          email,
          passwordHash,
          name: name || undefined,
        },
      });
    }

    return NextResponse.json(
      {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in /api/auth/register", error);
    return NextResponse.json(
      { error: "Errore durante la registrazione" },
      { status: 500 }
    );
  }
}


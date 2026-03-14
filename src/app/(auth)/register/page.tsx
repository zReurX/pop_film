import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { signIn } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  return (
    <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link
          href="/"
          className="flex items-center gap-2 self-center font-medium"
        >
          PopFilm
        </Link>
        <div className={cn("flex flex-col gap-6")}>
          <Card>
            <CardContent>
              {/* Registrazione veloce */}
              <form
                className="flex flex-col gap-4"
                action={async (formData) => {
                  "use server";
                  const email = formData.get("reg-email") as string;
                  const password = formData.get("reg-password") as string;
                  const name = formData.get("reg-name") as string;
                  if (!email || !password) return;

                  const existing = await prisma.user.findUnique({
                    where: { email },
                  });

                  if (existing && existing.passwordHash) {
                    return;
                  }

                  const passwordHash = await hashPassword(password);

                  await prisma.user.upsert({
                    where: { email },
                    update: { passwordHash, name: name || undefined },
                    create: { email, passwordHash, name: name || undefined },
                  });

                  await signIn("credentials", {
                    redirectTo: "/",
                    email,
                    password,
                  });
                }}
              >
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium" htmlFor="reg-name">
                    Nome (opzionale)
                  </label>
                  <input
                    id="reg-name"
                    name="reg-name"
                    type="text"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium" htmlFor="reg-email">
                    Email
                  </label>
                  <input
                    id="reg-email"
                    name="reg-email"
                    type="email"
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium" htmlFor="reg-password">
                    Password
                  </label>
                  <input
                    id="reg-password"
                    name="reg-password"
                    type="password"
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                </div>
                <Button type="submit" variant="outline" className="w-full">
                  Registrati
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

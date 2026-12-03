import { signIn } from "@/lib/auth";
import { devLogin } from "@/lib/devLogin";
import { FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";


const BUTTON =
  "pop-press inline-flex h-12 w-full items-center justify-center gap-3 rounded-full text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[var(--pop-red)] focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 focus-visible:outline-none";

export function LoginForm() {
  return (
    <div className="flex flex-col gap-3">
      <form
        action={async () => {
          "use server";
          await signIn("github", { redirectTo: "/" });
        }}
      >
        <button type="submit" className={`${BUTTON} bg-white text-black hover:bg-white/85`}>
          <FaGithub className="size-5" aria-hidden /> Continua con GitHub
        </button>
      </form>
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/" });
        }}
      >
        <button type="submit" className={`${BUTTON} bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15`}>
          <FcGoogle className="size-5" aria-hidden /> Continua con Google
        </button>
      </form>
      {process.env.NODE_ENV === "development" && (
        <form action={devLogin} className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-5">
          <button type="submit" className={`${BUTTON} border border-dashed border-white/25 text-white/85 hover:bg-white/5`}>
            Entra come utente di test
          </button>
          <p className="text-center text-xs text-white/50">Solo in sviluppo · dev@popfilm.test</p>
        </form>
      )}
    </div>
  );
}

"use client";

import { ThemeProvider } from "@/components/theme-provider";
import { SidebarProvider } from "@/components/ui/sidebar";

/**
 * RootProvider centralizza tutti i provider Client-side dell'applicazione.
 * Questo permette ai Layout di rimanere Server Components per default,
 * migliorando le performance e la SEO.
 */
export function RootProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <SidebarProvider defaultOpen={false}>
        {children}
      </SidebarProvider>
    </ThemeProvider>
  );
}

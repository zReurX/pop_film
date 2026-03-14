"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

interface DashboardErrorProps {
  error: Error;
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    // Log l'errore a un servizio di monitoraggio (opzionale)
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <h2 className="text-2xl font-bold tracking-tight mb-2">
        Ops, qualcosa è andato storto!
      </h2>
      <p className="text-muted-foreground mb-6 max-w-md">
        Non siamo riusciti a caricare i contenuti in questa sezione. 
        Potrebbe essere un problema di connessione o del servizio TMDB.
      </p>
      <p className="text-red-500">
        {error.message}
      </p>
      <div className="flex gap-4">
        <Button onClick={() => reset()} variant="default">
          Riprova
        </Button>
        <Button onClick={() => (window.location.href = "/")} variant="outline">
          Torna alla Home
        </Button>
      </div>
    </div>
  );
}

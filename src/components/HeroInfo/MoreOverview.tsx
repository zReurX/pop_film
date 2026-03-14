"use client";
import { useState } from "react";
import { Button } from "../ui/button";

interface MoreOverviewProps {
  children: React.ReactNode;
}

export default function MoreOverview({ children }: MoreOverviewProps) {
  const [show, setShow] = useState(false);

  return (
    <div className="space-y-1">
      <p className={`text-xs ${!show && "line-clamp-3"}`}>{children}</p>
      <Button variant="ghost" onClick={() => setShow(!show)}>
        {!show ? "Leggi tutto" : "Leggi meno"}
      </Button>
    </div>
  );
}

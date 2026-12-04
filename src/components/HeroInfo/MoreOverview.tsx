"use client";
import { PropsWithChildren, useState } from "react";
import { Button } from "../ui/button";

export default function MoreOverview({ children }: Readonly<PropsWithChildren>) {
  const [show, setShow] = useState(false);

  return (
    <div className="space-y-1">
      <p className={`text-xs ${!show && "line-clamp-3"}`}>{children}</p>
      <Button variant="link" onClick={() => setShow(!show)}>
        {show ? "Leggi meno" : "Leggi tutto"}
      </Button>
    </div>
  );
}

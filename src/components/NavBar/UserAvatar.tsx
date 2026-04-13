"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "../ui/button";
import Link from "next/link";
import { useSession, useSignOut } from "@/lib/auth-client";

export default function UserAvatar() {
  const { data, isPending } = useSession();

  if (!data?.user)
    return (
      <Button asChild>
        <Link href="/login">Login</Link>
      </Button>
    );

  const user = data.user;

  const nameFallback = user.name
    .split(" ")
    .map((n) => n.charAt(0).toUpperCase())
    .join("");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="cursor-pointer" asChild>
        <Avatar>
          {isPending ? (
            <span>loading...</span>
          ) : (
            <AvatarImage src={user?.image ?? undefined} />
          )}
          <AvatarFallback>{nameFallback}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>{user?.name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="justify-center">
          <button onClick={useSignOut}>Logout</button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

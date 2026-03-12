"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  function handleLogout() {
    signOut({ callbackUrl: "/login" });
  }

  return (
    <Button variant="outline" onClick={handleLogout}>
      ログアウト
    </Button>
  );
}

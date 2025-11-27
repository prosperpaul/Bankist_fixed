"use client";

import { useState } from "react";
import { initialAccounts } from "../lib/data";
import type { Account } from "../lib/types";

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<Account | null>(null);

  const login = (username: string, pin: number) => {
    const user = initialAccounts.find(
      acc => acc.username === username && acc.pin === pin
    );

    if (!user) {
      return { success: false, message: "Invalid username or PIN" };
    }

    setCurrentUser(user);
    return { success: true, message: "Login successful!" };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return {
    currentUser,
    isAuthenticated: !!currentUser,
    login,
    logout,
  };
}

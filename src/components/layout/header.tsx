"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, LogOut, Menu, X } from "lucide-react";

interface HeaderProps {
  userEmail: string;
}

export function Header({ userEmail }: HeaderProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await fetch("/api/auth/signout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      setIsSigningOut(false);
    }
  };

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/dashboard"
          className="text-xl font-bold tracking-tight hover:opacity-80 transition-opacity"
        >
          AI Learning Hub
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-4 sm:flex">
          <Link href="/projects/new">
            <Button size="sm">
              <Plus />
              New Project
            </Button>
          </Link>
          <span className="text-sm text-muted-foreground truncate max-w-[200px]">
            {userEmail}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            disabled={isSigningOut}
          >
            <LogOut />
            {isSigningOut ? "Signing out..." : "Sign out"}
          </Button>
        </div>

        {/* Mobile menu toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="sm:hidden"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {/* Mobile navigation */}
      {isMobileMenuOpen && (
        <div className="border-t px-4 py-4 sm:hidden">
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted-foreground truncate">
              {userEmail}
            </p>
            <Link
              href="/projects/new"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Button size="sm" className="w-full">
                <Plus />
                New Project
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              <LogOut />
              {isSigningOut ? "Signing out..." : "Sign out"}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}

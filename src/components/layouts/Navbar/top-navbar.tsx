"use client";

import Link from "next/link";
import { Menu, Bell, Search, ShoppingBag, User } from "lucide-react";
import { Button } from "../../ui/button";
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from "../../ui/sheet";
import { t, type Locale } from "@/libs/i18n";
import { LocaleSwitcher } from "@/components/layouts/Navbar/locale-switcher";
import { cn } from "@/libs/utils";
import { useEffect, useState } from "react";
import { AuthSheet } from "@/components/modules/auth-sheet";
import { getSession } from "@/apis/auth";

export function TopNavbar({
  locale,
  initialLoggedIn = false,
}: {
  locale: Locale;
  initialLoggedIn?: boolean;
}) {
  const L = (key: string) => t(locale, key);
  const withLc = (path: string) => `/${locale}${path}`;

  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(Boolean(initialLoggedIn));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let mounted = true;
    // If SSR said logged in, trust it; otherwise check session once
    if (!initialLoggedIn) {
      getSession()
        .then((s) => {
          if (mounted) setLoggedIn(Boolean(s.isLoggedIn));
        })
        .catch(() => {});
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === "userId") setLoggedIn(Boolean(e.newValue));
    };
    const onAuthChanged = (e: Event) => {
      try {
        const detail = (e as CustomEvent).detail as { loggedIn?: boolean };
        if (typeof detail?.loggedIn === "boolean") setLoggedIn(detail.loggedIn);
      } catch {}
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("auth:changed", onAuthChanged);
    return () => {
      mounted = false;
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("auth:changed", onAuthChanged);
    };
  }, [initialLoggedIn]);

  return (
    <nav
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled ? "bg-background/80" : "bg-transparent"
      )}
    >
      <div className="container flex h-12 items-center justify-between px-5 md:px-6">
        <div className="hidden md:flex items-center gap-4 text-sm">
          <Link
            href={withLc("/collections/men")}
            className={cn(
              scrolled ? "text-black" : "text-white",
              "hover:opacity-80"
            )}
          >
            {L("navbar.man")}
          </Link>
          <Link
            href={withLc("/collections/women")}
            className={cn(
              scrolled ? "text-black" : "text-white",
              "hover:opacity-80"
            )}
          >
            {L("navbar.woman")}
          </Link>
        </div>

        <Link
          href={withLc("")}
          className={cn(
            "absolute left-1/2 -translate-x-1/2 text-base font-semibold tracking-widest transition-colors",
            scrolled ? "text-foreground" : "text-white"
          )}
        >
          CBOY
        </Link>

        <div className="hidden md:flex items-center gap-4 text-sm">
          {loggedIn ? (
            <Link
              href={withLc("/profile")}
              className={cn(
                scrolled ? "text-black" : "text-white",
                "hover:opacity-80"
              )}
            >
              Member area
            </Link>
          ) : null}
          <LocaleSwitcher current={locale} onDark={!scrolled} />
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              scrolled ? "text-black" : "text-white",
              "hover:opacity-80"
            )}
            aria-label="Notifications"
          >
            <Bell className="size-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              scrolled ? "text-black" : "text-white",
              "hover:opacity-80"
            )}
            aria-label="Search"
          >
            <Search className="size-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              scrolled ? "text-black" : "text-white",
              "hover:opacity-80"
            )}
            aria-label="Cart"
          >
            <ShoppingBag className="size-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              scrolled ? "text-black" : "text-white",
              "hover:opacity-80"
            )}
            aria-label="Profile"
            onClick={() => setProfileOpen(true)}
          >
            <User className="size-6" />
          </Button>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 sm:w-96">
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <div className="m-5 grid gap-3 text-sm">
              <Link href={withLc("/collections/men")}>{L("navbar.man")}</Link>
              <Link href={withLc("/collections/women")}>
                {L("navbar.woman")}
              </Link>
              {loggedIn ? (
                <Link href={withLc("/profile")} className="hover:opacity-80">
                  Member area
                </Link>
              ) : null}
              <div className="h-px bg-border my-2" />
              <LocaleSwitcher current={locale} />
            </div>
          </SheetContent>
        </Sheet>

        <Button
          variant="ghost"
          size="icon"
          className={cn(scrolled ? "text-black" : "text-white", "md:hidden")}
          aria-label="Account"
          onClick={() => setProfileOpen(true)}
        >
          <User className="size-6" />
        </Button>

        <AuthSheet
          open={profileOpen}
          onOpenChange={setProfileOpen}
          locale={locale}
        />
      </div>
    </nav>
  );
}

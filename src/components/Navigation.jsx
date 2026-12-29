/* eslint-disable react/prop-types */

import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { Bot, ChevronDown, ClipboardList, Compass, NotepadText, Star } from "@/lib/icons";
import { Github } from "lucide-react";

import { M3eIcon } from "@m3e/react/icon";
import { M3eIconButton } from "@m3e/react/icon-button";

import ThemePicker from "./ThemePicker";
import { useGithubStars } from "../hooks/useGithubStars";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const utilityItems = [
  {
    label: "ChatGPT",
    icon: Bot,
    action: () =>
      window.open("https://chat.openai.com", "_blank", "noopener,noreferrer"),
  },
  {
    label: "GitHub",
    icon: Github,
    action: () =>
      window.open(
        "https://github.com/dath2006/RVCE-Utility",
        "_blank",
        "noopener,noreferrer",
      ),
  },
  {
    label: "Notion",
    icon: NotepadText,
    action: () =>
      window.open("https://www.notion.so/", "_blank", "noopener,noreferrer"),
  },
];

const GITHUB_STAR_PROMPT_KEY = "rvce-github-star-prompt-done";

// Brand mark: a nine-lobed M3 Expressive "cookie" in the theme colour.
const cookie = Array.from({ length: 90 }, (_, i) => {
  const angle = (i / 90) * 2 * Math.PI;
  const radius = 22 + 1.6 * Math.cos(9 * angle);
  const x = 24 + radius * Math.cos(angle);
  return `${x.toFixed(2)},${(24 + radius * Math.sin(angle)).toFixed(2)}`;
}).join(" ");

function Navigation({
  theme,
  toggleTheme,
  showTodoMenu,
  setShowTodoMenu,
  showAuthCard,
  setShowAuthCard,
  seed,
  setSeed,
}) {
  const location = useLocation();
  const currentPath = location.pathname;
  const { user, isAuthenticated } = useAuth0();
  const { stars } = useGithubStars();
  const [showStarPrompt, setShowStarPrompt] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [isMobileUtilityOpen, setIsMobileUtilityOpen] = useState(false);
  const headerRef = useRef(null);
  const mobilePromptAutoOpenedRef = useRef(false);

  useEffect(() => {
    const promptDone = localStorage.getItem(GITHUB_STAR_PROMPT_KEY) === "true";
    setShowStarPrompt(!promptDone);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handleChange = (event) => setIsMobile(event.matches);

    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleChange);

    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const updateNavOffset = () => {
      if (!headerRef.current) return;

      const { bottom } = headerRef.current.getBoundingClientRect();
      document.documentElement.style.setProperty(
        "--app-nav-offset",
        `${Math.ceil(bottom + 8)}px`,
      );
    };

    updateNavOffset();
    window.addEventListener("resize", updateNavOffset);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateNavOffset)
        : null;

    if (observer && headerRef.current) {
      observer.observe(headerRef.current);
    }

    return () => {
      window.removeEventListener("resize", updateNavOffset);
      observer?.disconnect();
    };
  }, []);

  const dismissStarPrompt = () => {
    localStorage.setItem(GITHUB_STAR_PROMPT_KEY, "true");
    setShowStarPrompt(false);
    setIsMobileUtilityOpen(false);
    mobilePromptAutoOpenedRef.current = false;
  };

  const isAfterVisitScreen =
    currentPath === "/" && Boolean(localStorage.getItem("filters"));

  const shouldShowStarPrompt = showStarPrompt && isAfterVisitScreen;

  const shouldShowMobileStarPrompt = isMobile && shouldShowStarPrompt;

  useEffect(() => {
    if (shouldShowMobileStarPrompt) {
      setIsMobileUtilityOpen(true);
      mobilePromptAutoOpenedRef.current = true;
      return;
    }

    if (mobilePromptAutoOpenedRef.current) {
      setIsMobileUtilityOpen(false);
      mobilePromptAutoOpenedRef.current = false;
    }
  }, [shouldShowMobileStarPrompt]);

  return (
    <>
      {shouldShowStarPrompt && (
        <div className="pointer-events-none fixed inset-0 z-[80] hidden bg-black/[0.32] backdrop-blur-[1px] sm:block" />
      )}

      <header ref={headerRef} className="s-nav">
        <div className="s-nav-in">
          <Link to="/" className="s-brand" aria-label="RV Utility home">
            <svg className="s-mark" viewBox="0 0 48 48" aria-hidden="true">
              <polygon points={cookie} />
              <text x="24" y="24" textAnchor="middle" dominantBaseline="central">
                RV
              </text>
            </svg>
            <span className="s-brand-name">Utility</span>
          </Link>

          <div className="s-tools">
            {stars !== null && (
              <div
                className={cn(
                  "relative hidden sm:block",
                  shouldShowStarPrompt && "z-[95]",
                )}
              >
                <a
                  href="https://github.com/dath2006/RVCE-Utility"
                  target="_blank"
                  rel="noreferrer"
                  onClick={dismissStarPrompt}
                  className={cn(
                    "s-chip",
                    shouldShowStarPrompt &&
                      "ring-2 ring-ring ring-offset-2 ring-offset-background",
                  )}
                >
                  <Github className="h-4 w-4" />
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-500" />
                    <span>{stars}</span>
                  </span>
                </a>

                {shouldShowStarPrompt && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl">
                    <div className="absolute -top-1 right-8 h-2 w-2 rotate-45 border-l border-t border-border bg-popover" />
                    <p className="text-sm font-medium">Finding this useful?</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Please star the GitHub repo to support the project.
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Button size="sm" className="h-8" asChild>
                        <a
                          href="https://github.com/dath2006/RVCE-Utility"
                          target="_blank"
                          rel="noreferrer"
                          onClick={dismissStarPrompt}
                        >
                          Star now
                        </a>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8"
                        onClick={dismissStarPrompt}
                      >
                        Already starred
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="hidden md:inline-flex"
                >
                  Utility
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Quick tools</DropdownMenuLabel>
                {utilityItems.map((item) => (
                  <DropdownMenuItem key={item.label} onClick={item.action}>
                    {item.label}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setShowTodoMenu(!showTodoMenu)}
                >
                  Todo list
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu
              open={isMobileUtilityOpen}
              onOpenChange={setIsMobileUtilityOpen}
            >
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden [&_svg]:size-6"
                  aria-label="Open mobile utilities"
                >
                  <Compass />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-[19rem] p-3 md:hidden"
              >
                <DropdownMenuLabel>Quick tools</DropdownMenuLabel>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {utilityItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={item.action}
                        className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-accent"
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setShowTodoMenu(!showTodoMenu)}
                    className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/30 px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    <ClipboardList className="h-4 w-4" />
                    <span>Todo list</span>
                  </button>

                  <a
                    href="https://github.com/dath2006/RVCE-Utility"
                    target="_blank"
                    rel="noreferrer"
                    onClick={dismissStarPrompt}
                    className={cn(
                      "relative flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-secondary/40 px-2.5 py-2 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent",
                      shouldShowMobileStarPrompt &&
                        "ring-2 ring-yellow-400/90 ring-offset-2 ring-offset-background shadow-[0_0_0_4px_rgba(250,204,21,0.22)]",
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Github className="h-4 w-4" />
                      GitHub Stars
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-500" />
                      <span>{stars ?? "--"}</span>
                    </span>
                  </a>
                </div>

                {shouldShowMobileStarPrompt && (
                  <div className="relative mt-3 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl">
                    <div className="absolute -top-1 right-10 h-2 w-2 rotate-45 border-l border-t border-border bg-popover" />
                    <p className="text-sm font-medium">Finding this useful?</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Please star the GitHub repo to support the project.
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Button size="sm" className="h-8" asChild>
                        <a
                          href="https://github.com/dath2006/RVCE-Utility"
                          target="_blank"
                          rel="noreferrer"
                          onClick={dismissStarPrompt}
                        >
                          Star now
                        </a>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8"
                        onClick={dismissStarPrompt}
                      >
                        Already starred
                      </Button>
                    </div>
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <ThemePicker seed={seed} setSeed={setSeed} scheme={theme} />

            <M3eIconButton
              onClick={(event) => toggleTheme(event.currentTarget)}
              aria-label="Toggle theme"
            >
              <M3eIcon
                variant="rounded"
                name={theme === "dark" ? "light_mode" : "dark_mode"}
              />
            </M3eIconButton>

            <M3eIconButton
              variant="tonal"
              onClick={() => setShowAuthCard(!showAuthCard)}
              aria-label={
                isAuthenticated
                  ? `Open profile for ${user?.name || "user"}`
                  : "Open sign in"
              }
            >
              {isAuthenticated && user?.picture ? (
                <img
                  src={user.picture}
                  alt={user?.name || "User profile"}
                  className="h-full w-full rounded-full object-cover"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <M3eIcon variant="rounded" name="account_circle" />
              )}
            </M3eIconButton>
          </div>
        </div>
      </header>
    </>
  );
}

export default Navigation;

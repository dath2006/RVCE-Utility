/* eslint-disable react/prop-types */

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { M3eIcon } from "@m3e/react/icon";
import { M3eNavBar, M3eNavItem } from "@m3e/react/nav-bar";
import { M3eNavRail } from "@m3e/react/nav-rail";

import { useNavigation } from "../contexts/NavigationContext";

const navItems = [
  { to: "/", label: "Home", icon: "home" },
  { to: "/resources", label: "Resources", icon: "menu_book" },
  { to: "/contributors", label: "Contribute", icon: "group" },
  { to: "/attendance", label: "Attendance", icon: "event_available", auth: true },
  { to: "/essentials", label: "Essentials", icon: "construction" },
];

const blockingOverlays = new Set([
  "fileViewer",
  "resourcesFileViewer",
  "workspace",
  "todoMenu",
  "authCard",
  "mobileMenu",
  "essentials",
  "filterDialog",
]);

// M3 window classes: navigation bar below 600px, navigation rail from 600px up.
const wide = window.matchMedia("(min-width: 600px)");
const subscribe = (onChange) => {
  wide.addEventListener("change", onChange);
  return () => wide.removeEventListener("change", onChange);
};

function BottomBar({ setShowAuthCard, showAuthCard }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth0();
  const { hideNavigation, activeOverlays } = useNavigation();
  const isWide = useSyncExternalStore(subscribe, () => wide.matches);

  // Phones also drop the bar on pages with their own navigation and under overlays.
  const hideBar =
    pathname.startsWith("/attendance") ||
    pathname.startsWith("/contribute") ||
    activeOverlays.some((id) => blockingOverlays.has(id));

  // The wide-screen rail never hides: dialogs and sheets simply cover it.
  if (!isWide && (hideNavigation || hideBar)) return null;

  // Capture phase: cancelling here stops the element selecting itself, so the route decides.
  const go = (item) => (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (item.auth && !isAuthenticated) setShowAuthCard(!showAuthCard);
    else navigate(item.to);
  };

  const Container = isWide ? M3eNavRail : M3eNavBar;

  const nav = (
    <nav aria-label="Primary" className={isWide ? "app-rail" : "app-bar-bottom"}>
      <Container>
        {navItems.map((item) => (
          <M3eNavItem
            key={item.to}
            href={item.to}
            selected={
              item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)
            }
            onClickCapture={go(item)}
          >
            <M3eIcon slot="icon" variant="rounded" name={item.icon} />
            <M3eIcon slot="selected-icon" variant="rounded" name={item.icon} filled />
            {item.label}
          </M3eNavItem>
        ))}
      </Container>
    </nav>
  );

  // The rail stays in the app tree so windows and dialogs layer above it.
  return isWide ? nav : createPortal(nav, document.body);
}

export default BottomBar;

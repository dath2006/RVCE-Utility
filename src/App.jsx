import { useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navigation from "./components/Navigation";
import Home from "./pages/Home";
import Resources from "./pages/Resources/index";
import Contributors from "./pages/Contributors";
import Workspace from "./components/Workspace";
import FileViewer from "./components/FileViewer";
import { motion, AnimatePresence } from "framer-motion";
import Todo from "./components/Todo";
import { ReactLenis } from "lenis/react";
import { Analytics } from "@vercel/analytics/react";
import FloatingDrawer from "./components/FloatingDrawer";
import MainContribution from "./pages/MainContribution";
import { Toaster } from "@/components/ui/sonner";
import Attendance from "./pages/Attendance";
import PopupCard from "./components/AuthCard";
import { useAuth0 } from "@auth0/auth0-react";
import { Helmet } from "react-helmet";
import Essentials from "./pages/Essentials";
import BottomBar from "./components/BottomBar";
import { NavigationProvider, useOverlay } from "./contexts/NavigationContext";

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const setThemeTransitionOrigin = (triggerElement) => {
  if (typeof window === "undefined") {
    return;
  }

  const rect = triggerElement?.getBoundingClientRect?.();
  const centerX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const centerY = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  const startRadius = rect ? Math.max(rect.width, rect.height) * 0.55 : 0;
  const endRadius = Math.hypot(
    Math.max(centerX, window.innerWidth - centerX),
    Math.max(centerY, window.innerHeight - centerY),
  );

  document.documentElement.style.setProperty(
    "--theme-transition-x",
    `${centerX}px`,
  );
  document.documentElement.style.setProperty(
    "--theme-transition-y",
    `${centerY}px`,
  );
  document.documentElement.style.setProperty(
    "--theme-transition-start-radius",
    `${startRadius}px`,
  );
  document.documentElement.style.setProperty(
    "--theme-transition-end-radius",
    `${endRadius}px`,
  );
};

// The circular reveal is the only theme animation: jump every colour fade to its end,
// including those in web components' shadow roots, which CSS can't reach.
const finishTransitions = (root = document) => {
  root.getAnimations().forEach((a) => a.transitionProperty && a.finish());
  root
    .querySelectorAll("*")
    .forEach((el) => el.shadowRoot && finishTransitions(el.shadowRoot));
};

function AppContent() {
  const [theme, setTheme] = useState(
    () =>
      localStorage.getItem("theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"),
  );
  // Dynamic colour: every M3 role is generated from this one seed.
  const [seed, setSeed] = useState(
    () => localStorage.getItem("seed") || "#292f61",
  );
  const { isAuthenticated, isLoading, user } = useAuth0();
  const [showWorkspace, setShowWorkspace] = useState(false);
  const [showTodoMenu, setShowTodoMenu] = useState(false);
  const [viewerFile, setViewerFile] = useState(null);
  const [showAuthCard, setShowAuthCard] = useState(false);
  const [disableWorkSpace, setDisableWorkSpace] = useState(false);
  const screenSize = window.screen.width;

  // Register overlays with navigation context
  useOverlay("workspace", showWorkspace);
  useOverlay("todoMenu", showTodoMenu);
  useOverlay("authCard", showAuthCard);
  useOverlay("fileViewer", !!viewerFile);

  useEffect(() => {
    // Syncs DOM dark class on initial mount / hydration.
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, []);

  useLayoutEffect(() => {
    const m3 = document.querySelector("m3e-theme");
    m3.color = seed;
    m3.scheme = theme;
    localStorage.setItem("seed", seed);
    // Android tints the browser and PWA status bar with this
    m3.updateComplete.then(() => {
      document.querySelector("meta[name=theme-color]").content =
        getComputedStyle(document.documentElement).getPropertyValue(
          "--md-sys-color-surface",
        );
    });
  }, [seed, theme]);

  const toggleTheme = (triggerElement) => {
    setThemeTransitionOrigin(triggerElement);

    const applyThemeToggle = () => {
      const newTheme = theme === "light" ? "dark" : "light";
      // Synchronously flip the Tailwind dark-class AND React state in the same
      // tick � View Transition must never capture a frame where one system has
      // flipped but the other has not (that gap is the visible blink).
      document.documentElement.classList.toggle("dark", newTheme === "dark");
      localStorage.setItem("theme", newTheme);
      flushSync(() => setTheme(newTheme));
      const m3 = document.querySelector("m3e-theme");
      m3.scheme = newTheme;
      // view transition waits for this; a second pass catches fades that children
      // only start once their parent's colour has landed
      return m3.updateComplete.then(() => {
        finishTransitions();
        finishTransitions();
      });
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!document.startViewTransition || reduceMotion) {
      applyThemeToggle();
      return;
    }

    document.startViewTransition(applyThemeToggle);
  };

  const handleWorkspaceClose = () => {
    setShowWorkspace(false);
  };

  return (
    <>
      {/* <CustomCursor /> */}
      <Helmet>
        <link rel="canonical" href={window.location.href} />
      </Helmet>

      {/* <LoadingScreen
        isLoading={loading}
        onLoadingComplete={() => setLoading(false)}
        screenSize={screenSize}
      /> */}
      <Toaster position="bottom-center" closeButton duration={3000} />
      <div className="app-canvas fixed inset-0" />

      <div className="relative z-10 min-h-screen">
        <Router>
          <div className="app-root">
            <Analytics />
            <div className="w-screen h-screen flex flex-col overflow-x-hidden">
              <Navigation
                theme={theme}
                toggleTheme={toggleTheme}
                showTodoMenu={showTodoMenu}
                setShowTodoMenu={setShowTodoMenu}
                showAuthCard={showAuthCard}
                setShowAuthCard={setShowAuthCard}
                seed={seed}
                setSeed={setSeed}
              />
              <ReactLenis
                className="flex-1 overflow-y-auto overflow-x-hidden"
                id="main-scroll-container"
                data-scroll-container
                options={{
                  duration: 1,
                  smoothWheel: true,
                  smoothTouch: false,
                  wheelMultiplier: 0.95,
                }}
              >
                <Routes>
                  <Route
                    path="/"
                    element={
                      <Home
                        setDisableWorkSpace={setDisableWorkSpace}
                        showAuthCard={showAuthCard}
                        setShowAuthCard={setShowAuthCard}
                      />
                    }
                  />

                  <Route
                    path="/resources"
                    element={
                      <Resources
                        screenSize={screenSize}
                        setDisableWorkSpace={setDisableWorkSpace}
                      />
                    }
                  />
                  <Route
                    path="/contributors"
                    element={
                      <Contributors
                        setDisableWorkSpace={setDisableWorkSpace}
                        showAuthCard={showAuthCard}
                        setShowAuthCard={setShowAuthCard}
                      />
                    }
                  />
                  <Route
                    path="/contribute"
                    element={
                      <>
                        {!isLoading && isAuthenticated && (
                          <MainContribution
                            setDisableWorkSpace={setDisableWorkSpace}
                          />
                        )}
                      </>
                    }
                  />
                  <Route
                    path="/attendance"
                    element={
                      <Attendance setDisableWorkSpace={setDisableWorkSpace} />
                    }
                  />
                  <Route path="/essentials" element={<Essentials />} />
                </Routes>
              </ReactLenis>
              <BottomBar
                setShowAuthCard={setShowAuthCard}
                showAuthCard={showAuthCard}
              />
              <AnimatePresence mode="wait">
                {showAuthCard &&
                  (!isAuthenticated ? (
                    <PopupCard
                      onClose={() => setShowAuthCard(false)}
                      title="Welcome Back"
                      description="Sign in with your RVCE mail id only"
                    >
                      <p>
                        Access your account to enjoy all the features we offer.
                      </p>
                    </PopupCard>
                  ) : (
                    <PopupCard
                      onClose={() => setShowAuthCard(false)}
                      title={`Come Back Soon ${user?.name || ""}`.trim()}
                      description="You can logout from the portal"
                    >
                      <p>
                        Access to Attendance Management System and Resourse
                        Contribution will be restricted
                      </p>
                    </PopupCard>
                  ))}
                {viewerFile && (
                  <FileViewer
                    key="file-viewer"
                    url={viewerFile.webViewLink}
                    title={viewerFile.name}
                    onClose={() => setViewerFile(null)}
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                    }}
                  />
                )}
              </AnimatePresence>

              {/* <WorkspaceButton
                whilehover={{ scale: 1.1 }}
                whiletap={{ scale: 0.9 }}
                onClick={() => setShowWorkspace(!showWorkspace)}
              >
                <WorkspacesIcon />
              </WorkspaceButton> */}

              {!disableWorkSpace && (
                <FloatingDrawer setShowWorkspace={setShowWorkspace} />
              )}
            </div>
            <AnimatePresence mode="wait">
              {showWorkspace && (
                <>
                  <motion.div
                    className="app-scrim app-scrim--workspace"
                    key="overlay"
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={overlayVariants}
                    transition={{ duration: 0.3 }}
                    onClick={() => {
                      handleWorkspaceClose();
                    }}
                  >
                    <motion.div
                      className="app-workspace"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Workspace
                        onClose={() => {
                          handleWorkspaceClose();
                        }}
                        setViewerFile={setViewerFile}
                      />
                    </motion.div>
                  </motion.div>
                </>
              )}

              {showTodoMenu && (
                <motion.div
                  className="app-scrim app-scrim--todo"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowTodoMenu(false)}
                >
                  <motion.div
                    className="app-todo"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Todo onClose={() => setShowTodoMenu(false)} />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Router>
      </div>
    </>
  );
}

// Main App component with NavigationProvider
function App() {
  return (
    <NavigationProvider>
      <AppContent />
    </NavigationProvider>
  );
}

export default App;

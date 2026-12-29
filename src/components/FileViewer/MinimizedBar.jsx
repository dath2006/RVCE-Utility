import { AnimatePresence, motion } from "framer-motion";

import { useWindowContext } from "./WindowContext";
import { FileImage, FileText, X } from "@/lib/icons";

const pop = {
  initial: { opacity: 0, scale: 0.8 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.8 },
};

const MinimizedBar = () => {
  const { windows, updateWindowState, activateWindow, removeWindow } =
    useWindowContext();

  const minimized = windows.filter((window) => window.state === "minimized");

  const restore = (id) => {
    updateWindowState(id, "normal");
    activateWindow(id);
  };

  return (
    <AnimatePresence>
      {minimized.length > 0 && (
        <motion.div
          className="window-dock"
          role="toolbar"
          aria-label="Minimised documents"
          initial={{ opacity: 0, y: 96 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 96 }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {minimized.map(({ id, title }) => {
              const Icon = /\.(png|jpe?g|gif|webp)$/i.test(title)
                ? FileImage
                : FileText;
              return (
                <motion.div key={id} layout className="window-chip" {...pop}>
                  <button
                    type="button"
                    className="window-chip-open"
                    title={`Restore ${title}`}
                    onClick={() => restore(id)}
                  >
                    <span className="window-chip-icon">
                      <Icon size={20} />
                    </span>
                    <span className="truncate">{title}</span>
                  </button>
                  <button
                    type="button"
                    className="window-chip-close"
                    aria-label={`Close ${title}`}
                    onClick={() => removeWindow(id)}
                  >
                    <X size={18} />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MinimizedBar;

/* eslint-disable react/prop-types */

import { createPortal } from "react-dom";
import { M3eFab } from "@m3e/react/fab";
import { M3eIcon } from "@m3e/react/icon";
import { useNavigation } from "../contexts/NavigationContext";

const FloatingDrawer = ({ setShowWorkspace }) => {
  const { hideNavigation, activeOverlays } = useNavigation();

  // Hide if navigation should be hidden due to active overlays
  if (hideNavigation || activeOverlays.length > 0) return null;

  return createPortal(
    <div className="app-fab">
      <M3eFab
        size="small"
        variant="primary-container"
        onClick={() => setShowWorkspace(true)}
        aria-label="Open workspace"
        title="Open workspace"
      >
        <M3eIcon variant="rounded" name="layers" />
      </M3eFab>
    </div>,
    document.body,
  );
};

export default FloatingDrawer;

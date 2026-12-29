import { M3eLoadingIndicator } from "@m3e/react/loading-indicator";

// M3 Expressive shape-morphing loader.
const WaveLoader = () => (
  <div
    className="flex h-full w-full items-center justify-center"
    role="status"
    aria-live="polite"
  >
    <M3eLoadingIndicator variant="contained" aria-label="Loading" />
  </div>
);

export default WaveLoader;

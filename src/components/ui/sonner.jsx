import { Toaster as Sonner } from "sonner";

// Sonner keeps its API; study.css dresses it as an M3 snackbar.
const Toaster = (props) => <Sonner className="toaster" {...props} />;

export { Toaster };

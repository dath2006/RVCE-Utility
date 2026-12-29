// styled-components theme. Values are M3 roles, so light/dark and the chosen seed colour apply automatically.
const c = (role) => `var(--md-sys-color-${role})`;

export const theme = {
  cardTheme: c("surface-container-low"),
  background: c("surface"),
  text: c("on-surface"),
  primary: c("primary"),
  secondary: c("secondary-container"),
  accent: c("tertiary"),
  surface: c("surface-container"),
  border: c("outline-variant"),
  gradient: c("primary"),
  glassbgc: c("surface-container"),
  shadow: "rgb(0 0 0 / 0.2)",
  shadowHover: c("primary"),
  gold: "#FFD700",
  silver: "#C0C0C0",
  bronze: "#CD7F32",
  tagNotes: "#3B82F6",
  tagQP: "#10B981",
  tagTextbook: "#8B5CF6",
  tagLab: "#F59E0B",
  tagOther: "#F59E0B",
};

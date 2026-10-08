import { Icon } from "./ui.jsx";

export default function ThemeControl({ dark, onToggle }) {
  const label = dark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button
      type="button"
      className="icon-btn h-10 w-10 border border-border bg-surface text-secondary hover:bg-accent-soft hover:text-accent"
      onClick={onToggle}
      aria-label={label}
      title={label}
    >
      <Icon name={dark ? "sun" : "moon"} size={19} />
    </button>
  );
}

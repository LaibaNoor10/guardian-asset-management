import "./SkeletonBlock.css";

export function SkeletonBlock({ className = "" }) {
  return (
    <span
      className={`skeleton-block ${className}`.trim()}
      aria-hidden="true"
    />
  );
}

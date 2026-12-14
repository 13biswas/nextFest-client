import "@/styles/shared/Loader.css";

export default function Loader({
  label = "Loading...",
  className = "",
  ...props
}) {
  return (
    <div
      className={`loader ${className}`.trim()}
      role="status"
      aria-label={label}
      {...props}
    >
      <svg
        className="loader__track"
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
      >
        <rect
          className="loader__dots"
          x="2"
          y="2"
          width="12"
          height="12"
          pathLength="48"
        />
      </svg>
      <span className="loader__label">{label}</span>
    </div>
  );
}
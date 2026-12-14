import { useEffect, useState } from "react";

const TRANSITION = "0.3s cubic-bezier(0.43, 0.27, 0.36, 0.83)";

// col / row: resting grid position (row counts up from the bottom)
// x / y: offset, in dot units, while the arrow is hidden
const DOTS = [
  // First chevron
  { col: 0, row: 4, x: 1, y: -1 },
  { col: 1, row: 3, x: -3, y: 1 },
  { col: 2, row: 2, x: 1, y: 2 },
  { col: 1, row: 1, x: -3, y: -2 },
  { col: 0, row: 0, x: 1, y: -3 },
  // Second chevron
  { col: 3, row: 4, x: -3, y: 2 },
  { col: 4, row: 3, x: -2, y: 2 },
  { col: 5, row: 2, x: -1, y: -2 },
  { col: 4, row: 1, x: 1, y: -1 },
  { col: 3, row: 0, x: -3, y: 1 },
  // Third chevron
  { col: 6, row: 4, x: 1, y: 1 },
  { col: 7, row: 3, x: -1, y: -3 },
  { col: 8, row: 2, x: 2, y: -1 },
  { col: 7, row: 1, x: -2, y: -2 },
  { col: 6, row: 0, x: 2, y: 1 },
];

export default function ArrowAnimation({
  height = 125,
  interval = 1750,
  color = "var(--theme-accent-bright)",
  background = "#edf7f600",
}) {
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const id = setInterval(() => setHidden((value) => !value), interval);
    return () => clearInterval(id);
  }, [interval]);

  const dotSize = height / 6;

  return (
    <div
      style={{
        display: "grid",
        placeItems: "center start",
        height: "17vh",
        width: "17vw",
        background,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "relative",
          height,
          width: dotSize * 9,
          opacity: hidden ? 0 : 1,
          transform: hidden ? `translateX(${dotSize * -2}px)` : "none",
          transition: `opacity ${TRANSITION}, transform ${TRANSITION}`,
          willChange: "opacity, transform",
        }}
      >
        {DOTS.map(({ col, row, x, y }) => (
          <div
            key={`${col}-${row}`}
            style={{
              position: "absolute",
              left: col * dotSize,
              bottom: row * dotSize,
              width: dotSize,
              height: dotSize,
              transform: hidden
                ? `translate(${x * dotSize}px, ${y * dotSize}px)`
                : "none",
              transition: `transform ${TRANSITION}`,
              willChange: "transform",
            }}
          >
            {/* Replaces the original ::after pseudo-element */}
            <span
              style={{
                position: "absolute",
                top: "20%",
                left: "20%",
                width: "60%",
                height: "60%",
                background: color,
              }}
            />
          </div>
        ))}
        <span style={{ fontSize: "1.25rem" }}>nextFest</span>
      </div>
    </div>
  );
}

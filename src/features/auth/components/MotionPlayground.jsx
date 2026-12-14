import { Fragment, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import "@/features/auth/styles/MotionPlayground.css";

gsap.registerPlugin(SplitText, useGSAP);

const BASE_COLOR = "#f1efe9";

export default function MotionPlayground({
  lines = ["nextFest", "EVENTS, GROUPS & FUN"],
  radius = 120, // px: how close the cursor must be to affect a letter
  lift = 24, // px: how far a letter rises at the cursor
}) {
  const root = useRef(null);
  const split = useRef(null);
  const intro = useRef(null);
  const seen = useRef(false);

  useGSAP(
    (_, safe) => {
      const el = root.current;

      split.current = SplitText.create(el.querySelector(".motion-pg__title"), {
        type: "chars, words",
        charsClass: "motion-pg__char",
        autoSplit: true,
        onSplit: (self) => {
          intro.current = gsap.from(self.chars, {
            yPercent: 120,
            rotationX: -90,
            opacity: 0,
            transformOrigin: "50% 100% -40px",
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.035,
            delay: 0.2,
            repeat: -1,
            repeatDelay: 10,
            paused: !seen.current,
          });
          return intro.current;
        },
      });

      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          seen.current = true;
          io.disconnect();
          intro.current?.play();
        },
        { threshold: 0.4 },
      );
      io.observe(el);

      let removeHover = () => {};
      if (window.matchMedia("(pointer: fine)").matches) {
        const onMove = safe((e) => {
          const accentColor = getComputedStyle(el)
            .getPropertyValue("--mp-hover-accent")
            .trim();

          split.current?.chars.forEach((c) => {
            const r = c.getBoundingClientRect();
            const d = Math.hypot(
              e.clientX - (r.left + r.width / 2),
              e.clientY - (r.top + r.height / 2),
            );
            const p = Math.max(0, 1 - d / radius);
            gsap.to(c, {
              y: -p * lift,
              color: p > 0.45 ? accentColor : BASE_COLOR,
              duration: 0.5,
              ease: "power3.out",
              overwrite: "auto",
            });
          });
        });
        const onLeave = safe(() => {
          gsap.to(split.current?.chars ?? [], {
            y: 0,
            color: BASE_COLOR,
            duration: 0.8,
            ease: "elastic.out(1, 0.4)",
          });
        });

        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        removeHover = () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        };
      }

      return () => {
        io.disconnect();
        removeHover();
      };
    },
    { scope: root },
  );

  return (
    <div className="motion-pg" ref={root}>
      <div className="motion-pg__blob motion-pg__blob--a" />
      <div className="motion-pg__blob motion-pg__blob--b" />
      <h2 className="motion-pg__title">
        {lines.map((line, i) => (
          <Fragment key={line}>
            {i > 0 && <br />}
            {line}
          </Fragment>
        ))}
      </h2>
    </div>
  );
}

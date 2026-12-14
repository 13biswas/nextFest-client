import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import HeroPlayground from "@/features/auth/components/HeroPlayground";
import OutroPlayground from "@/features/auth/components/OutroPlayground";
import "@/features/auth/styles/AuthArt.css";

gsap.registerPlugin(ScrollTrigger);

const HEADLINES = ["EVENTS", "GROUPS", "FESTS"];
const ABOUT_TEXT =
  "A community platform for students to discover events, join groups, and connect with their peers. Offering a seamless experience for managing fests.";
const SERVICES_TEXT =
  "Discover events, join groups, and connect with your peers. A complete experience for managing fests, all in one place. Join the community and start exploring today!";
function RevealText({ children }) {
  return (
    <p className="auth-art__text" data-text={children}>
      {children}
    </p>
  );
}

export default function AuthArt() {
  const scrollerRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const content = contentRef.current;
    const media = gsap.matchMedia();

    media.add("(min-width: 901px)", () => {
      let active = true;

      const lenis = new Lenis({ wrapper: scroller, content });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      const track = (vars, render) =>
        ScrollTrigger.create({
          scroller,
          scrub: 1,
          onUpdate: (self) => render(self.progress),
          onRefresh: (self) => render(self.progress),
          ...vars,
        });

      // Text fill reveal
      scroller.querySelectorAll(".auth-art__text").forEach((text) => {
        track(
          { trigger: text, start: "top 50%", end: "bottom 50%" },
          (progress) => {
            text.style.setProperty("--clip-value", `${100 - progress * 100}%`);
          },
        );
      });

      const stage = scroller.querySelector(".auth-art__stage");
      const headers = gsap.utils.toArray(".auth-art__header", scroller);
      const [top, middle, bottom] = headers;

      gsap.set([top, bottom], { xPercent: 100, yPercent: 0, scale: 1 });
      gsap.set(middle, { xPercent: -100, yPercent: 0, scale: 1 });

      // Phase 1: the three headlines slide in from opposite sides
      track(
        { trigger: stage, start: "top bottom", end: "top top" },
        (progress) => {
          const offset = 100 - progress * 100;
          gsap.set([top, bottom], { xPercent: offset });
          gsap.set(middle, { xPercent: -offset });
        },
      );

      // Phase 2: while held in view (CSS sticky), stack them, then scale down
      track(
        { trigger: stage, start: "top top", end: "bottom bottom" },
        (progress) => {
          const stack = Math.min(progress / 0.5, 1);
          const shrink = Math.max((progress - 0.5) / 0.5, 0);
          const minScale = window.innerWidth <= 1000 ? 0.3 : 0.1;

          gsap.set(top, { yPercent: stack * 100 });
          gsap.set(bottom, { yPercent: stack * -100 });
          gsap.set(headers, { scale: 1 - shrink * (1 - minScale) });
        },
      );

      // The panel's height follows the card (login and signup differ)
      let frame;
      const observer = new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          lenis.resize();
          ScrollTrigger.refresh();
        });
      });
      observer.observe(scroller);
      observer.observe(content);

      // Web fonts change the text height once they arrive
      document.fonts.ready.then(() => active && ScrollTrigger.refresh());

      return () => {
        active = false;
        cancelAnimationFrame(frame);
        observer.disconnect();
        gsap.ticker.remove(raf);
        gsap.ticker.lagSmoothing(500, 33); // GSAP's default
        lenis.destroy();
      };
    });

    return () => media.revert();
  }, []);

  return (
    <div className="auth-art">
      <div className="auth-art__scroller" ref={scrollerRef} tabIndex={-1}>
        <div ref={contentRef}>
          <section className="auth-art__section">
            <div className="auth-art__playground">
              <HeroPlayground />
            </div>
          </section>

          <section className="auth-art__section">
            <RevealText>{ABOUT_TEXT}</RevealText>
          </section>

          <div className="auth-art__stage">
            <section className="auth-art__services">
              {HEADLINES.map((headline) => (
                <div className="auth-art__header" key={headline}>
                  <svg className="auth-art__svg" viewBox="0 0 1000 150">
                    <text
                      x="50%"
                      y="54%"
                      dominantBaseline="central"
                      textAnchor="middle"
                    >
                      {headline}
                    </text>
                  </svg>
                </div>
              ))}
            </section>
          </div>

          <section className="auth-art__copy">
            <RevealText>{SERVICES_TEXT}</RevealText>
          </section>

          <section className="auth-art__section">
            <div className="auth-art__playground">
              <OutroPlayground />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

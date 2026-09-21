import { useEffect, useRef } from "react";
import "./plane3d.css";

/** One six-sided box. All the 3D magic in the plane is built from these. */
function Cuboid({ variant }: { variant: string }) {
  return (
    <div className={`cuboid cuboid--${variant}`}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="cuboid__side" />
      ))}
    </div>
  );
}

function Cloud({ id }: { id: "one" | "two" | "three" }) {
  return (
    <div className={`cloud cloud--${id}`}>
      <div className="cloud__shift">
        <div className="cloud__body">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <Cuboid variant="cloud" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const map = (v: number, inMin: number, inMax: number, outMin: number, outMax: number) =>
  outMin + ((v - inMin) * (outMax - outMin)) / (inMax - inMin);

/**
 * Full-screen, click-through 3D plane scene meant to sit behind your content.
 * The parent element must set the CSS variable `--dark` (0 = day, 1 = night).
 */
export default function Plane3D() {
  const worldRef = useRef<HTMLDivElement>(null);

  // Smooth mouse / touch parallax + a gentle idle sway (replaces GSAP).
  useEffect(() => {
    const el = worldRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const BOUNDS = 26;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      targetX = map(e.clientX, 0, window.innerWidth, -BOUNDS, BOUNDS);
      targetY = map(e.clientY, 0, window.innerHeight, BOUNDS, -BOUNDS);
    };

    const tick = (t: number) => {
      const swayX = Math.sin(t / 2600) * 5;
      const swayY = Math.cos(t / 3200) * 3;
      curX += (targetX + swayX - curX) * 0.05;
      curY += (targetY + swayY - curY) * 0.05;
      el.style.setProperty("--rotate-x", curY.toFixed(2));
      el.style.setProperty("--rotate-y", curX.toFixed(2));
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={worldRef} className="plane-world" aria-hidden="true">
      <div className="plane-scene">
        <Cloud id="one" />
        <Cloud id="two" />
        <Cloud id="three" />

        <div className="plane__floater">
          <div className="plane__looper">
            <div className="plane">
              <div className="plane__wheels">
                <div className="plane__axle">
                  <Cuboid variant="axle" />
                </div>
                <div className="plane__wheel plane__wheel--left">
                  <Cuboid variant="wheel-left" />
                </div>
                <div className="plane__wheel plane__wheel--right">
                  <Cuboid variant="wheel-right" />
                </div>
              </div>

              <div className="plane__body">
                <Cuboid variant="body" />
              </div>

              <div className="plane__nose">
                <Cuboid variant="nose" />
              </div>

              <div className="plane__propellor">
                <div className="propellor" />
              </div>

              <div className="plane__screen">
                <Cuboid variant="screen" />
              </div>

              <div className="plane__wings wings">
                <div className="wings__top">
                  <Cuboid variant="wings-top" />
                </div>
                <div className="wings__ghost">
                  <Cuboid variant="wings-ghost" />
                </div>
                <div className="wings__bottom">
                  <Cuboid variant="wings-bottom" />
                </div>
                <div className="wings__strobe wings__strobe--left">
                  <Cuboid variant="strobe" />
                </div>
                <div className="wings__strobe wings__strobe--right">
                  <Cuboid variant="strobe" />
                </div>
              </div>

              <div className="plane__tail">
                <Cuboid variant="tail" />
              </div>

              <div className="plane__stabilizer plane__stabilizer--horizontal">
                <Cuboid variant="horizontal-stabilizer" />
              </div>
              <div className="plane__stabilizer plane__stabilizer--vertical">
                <Cuboid variant="vertical-stabilizer" />
              </div>

              <div className="plane__beacon">
                <Cuboid variant="beacon" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

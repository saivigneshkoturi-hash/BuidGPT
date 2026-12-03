import { useEffect, useState } from "react";

/** CSS dismisses the overlay even if React is slow. This only unmounts it. */
export function BrandIntro() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const done = window.setTimeout(() => setGone(true), 1600);
    return () => window.clearTimeout(done);
  }, []);

  if (gone) return null;

  return (
    <div className="intro-screen" aria-hidden="true">
      <img
        src="/brand/buildgpt-logo.png"
        alt=""
        className="brand-intro h-16 w-auto sm:h-24 dark:invert"
      />
    </div>
  );
}

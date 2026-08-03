"use client";

import { useEffect, useState, type ComponentType } from "react";

export function OwnerTokenLaunchLoader() {
  const [LaunchConsole, setLaunchConsole] = useState<ComponentType | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    import("./owner-token-launch")
      .then((module) => {
        if (active) setLaunchConsole(() => module.OwnerTokenLaunch);
      })
      .catch((error: unknown) => {
        console.error("PACT owner module failed to load", error);
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loadError) {
    return (
      <div className="launch-module-state" role="alert">
        The secure wallet module could not load. Refresh the page without opening a private-key or seed-phrase prompt.
      </div>
    );
  }

  if (!LaunchConsole) {
    return (
      <div className="launch-module-state" role="status" aria-live="polite">
        Loading the owner-signed Solana module…
      </div>
    );
  }

  return <LaunchConsole />;
}

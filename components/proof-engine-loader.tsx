"use client";

import { useEffect, useState, type ComponentType } from "react";

export function ProofEngineLoader() {
  const [ProofEngine, setProofEngine] = useState<ComponentType | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    import("./proof-engine")
      .then((module) => {
        if (active) setProofEngine(() => module.ProofEngine);
      })
      .catch((error: unknown) => {
        console.error("PactVerity Proof Engine failed to load", error);
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loadError) {
    return <div className="proof-module-state" role="alert">The Proof Engine could not load. Refresh this page; never enter a wallet recovery phrase.</div>;
  }

  if (!ProofEngine) {
    return <div className="proof-module-state" role="status" aria-live="polite">Loading the deterministic verification engine…</div>;
  }

  return <ProofEngine />;
}

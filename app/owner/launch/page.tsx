import type { Metadata } from "next";
import { OwnerTokenLaunchLoader } from "../../../components/owner-token-launch-loader";
import { PageFrame } from "../../../components/page-elements";

export const metadata: Metadata = {
  title: "Owner token administration",
  description: "Finalized PVTY mint verification and restricted owner-signed metadata migration.",
  robots: { index: false, follow: false, nocache: true },
};

export default function OwnerLaunchPage() {
  return (
    <PageFrame>
      <div className="owner-launch-page shell">
        <div className="owner-launch-intro">
          <p className="section-index">Finalized record</p>
          <h1>PVTY mainnet mint verification.</h1>
          <p>The authorised owner completed both mainnet transactions on 4 August 2026. Exactly 50,000,000 PVTY are finalized at the canonical mint, the full supply is held in the published treasury token account, and mint and freeze authorities are removed.</p>
          <p>This console reconciles the finalized mint and, while metadata remains mutable, permits only the published owner to migrate the on-chain name and symbol to PactVerity / PVTY. It cannot mint more tokens or restore the removed authorities. The unaudited escrow and sale candidates are not deployed on mainnet, and public purchasing remains disabled.</p>
        </div>
        <OwnerTokenLaunchLoader />
      </div>
    </PageFrame>
  );
}

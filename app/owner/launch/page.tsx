import type { Metadata } from "next";
import { OwnerTokenLaunchLoader } from "../../../components/owner-token-launch-loader";
import { PageFrame } from "../../../components/page-elements";

export const metadata: Metadata = {
  title: "Owner token launch",
  description: "Read-only reconciliation record for the finalized fixed-supply PACT mint.",
  robots: { index: false, follow: false, nocache: true },
};

export default function OwnerLaunchPage() {
  return (
    <PageFrame>
      <div className="owner-launch-page shell">
        <div className="owner-launch-intro">
          <p className="section-index">Finalized record</p>
          <h1>PACT mainnet mint verification.</h1>
          <p>The authorised owner completed both mainnet transactions on 4 August 2026. Exactly 50,000,000 PACT are finalized at the canonical mint, the full supply is held in the published treasury token account, and mint and freeze authorities are removed.</p>
          <p>This console now reconciles and displays the finalized mint only. The unaudited escrow and sale candidates are not deployed on mainnet, and public purchasing remains disabled.</p>
        </div>
        <OwnerTokenLaunchLoader />
      </div>
    </PageFrame>
  );
}

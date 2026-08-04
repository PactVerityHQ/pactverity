import type { Metadata } from "next";
import { OwnerTokenLaunchLoader } from "../../../components/owner-token-launch-loader";
import { PageFrame } from "../../../components/page-elements";

export const metadata: Metadata = {
  title: "Owner token launch",
  description: "Authorised PactLayer owner action for creating the fixed-supply PACT mint.",
  robots: { index: false, follow: false, nocache: true },
};

export default function OwnerLaunchPage() {
  return (
    <PageFrame>
      <div className="owner-launch-page shell">
        <div className="owner-launch-intro">
          <p className="section-index">Restricted operation</p>
          <h1>PACT mainnet launch console.</h1>
          <p>Only the pre-authorised treasury wallet can create the exactly 50,000,000 PACT supply. The canonical address derivation, metadata creation, fixed-supply lock, prefunded-address recovery and duplicate-finalization rejection have passed isolated local-validator checks with a test owner. Your wallet must now review and approve both irreversible mainnet transactions.</p>
          <p>This console creates the token only. The unaudited escrow and sale candidates are not deployed on mainnet, and public purchasing remains disabled.</p>
        </div>
        <OwnerTokenLaunchLoader />
      </div>
    </PageFrame>
  );
}

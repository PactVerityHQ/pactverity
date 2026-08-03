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
          <p>Only the pre-authorised treasury wallet can create the exactly 50,000,000 PACT supply after the published release gates pass. A public address is not enough; the wallet must approve every transaction.</p>
        </div>
        <OwnerTokenLaunchLoader />
      </div>
    </PageFrame>
  );
}

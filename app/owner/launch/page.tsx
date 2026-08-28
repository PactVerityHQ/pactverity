import { OwnerTokenLaunchLoader } from "../../../components/owner-token-launch-loader";
import { PageFrame } from "../../../components/page-elements";
import { metadataFor } from "../../../lib/seo";

export const metadata = metadataFor({
  title: "Owner Token Administration",
  description: "Restricted owner console for finalized PVTY mint verification and metadata maintenance.",
  path: "/owner/launch",
  noIndex: true,
});

export default function OwnerLaunchPage() {
  return (
    <PageFrame>
      <div className="owner-launch-page shell">
        <div className="owner-launch-intro">
          <p className="section-index">Finalized record</p>
          <h1>PVTY mainnet mint verification.</h1>
          <p>The authorised owner completed both mainnet transactions on 4 August 2026. Exactly 50,000,000 PVTY are finalized at the canonical mint, the initial supply was delivered to the published treasury token account, and mint and freeze authorities are removed.</p>
          <p>This console reconciles the finalized mint and, while metadata remains mutable, permits only the published owner to maintain PactVerity / PVTY metadata. It cannot mint more tokens or restore removed authorities. Independent DEX market access is separate from the historical undeployed direct-sale candidate.</p>
        </div>
        <OwnerTokenLaunchLoader />
      </div>
    </PageFrame>
  );
}

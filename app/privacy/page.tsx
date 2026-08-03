import type { Metadata } from "next";
import { PageFrame, PageHero } from "../../components/page-elements";

export const metadata: Metadata = { title: "Privacy", description: "PactLayer website privacy notice." };

export default function PrivacyPage() {
  return (
    <PageFrame>
      <PageHero
        index="10"
        label="Privacy"
        title="Minimal data by design."
        intro="This informational website does not offer accounts, analytics tracking, token purchases or a mailing-list form. A separate owner-only launch console can connect the pre-authorised treasury wallet to create the PACT mint."
      />
      <article className="content-section shell legal-copy">
        <p><strong>Last updated: 4 August 2026.</strong></p>
        <h2>Information currently processed</h2>
        <p>The website hosting infrastructure may process ordinary technical request data required to deliver and protect pages, such as IP address, device and browser information, request time and security logs. The public wallet-readiness check stays in the browser and does not request an address or signature.</p>
        <p>When the owner launch console is used, it requests the connected public wallet address, reads its SOL balance through Solana RPC and asks that wallet to sign mainnet transactions. Owner authorization remains inside the wallet. The page never asks for or stores the owner&apos;s seed phrase, private key or recovery words. A separate one-time mint-account signer is generated in browser memory for account creation and is not saved.</p>
        <h2>Responsible operator and contact</h2>
        <p>No production operator or privacy contact is represented as active today. The responsible entity, contact method, processing purposes, retention periods and relevant service providers must be published before PactLayer introduces buyer accounts, forms, a sale or production protocol features.</p>
        <h2>Blockchain information</h2>
        <p>The owner wallet, mint and token-account addresses, balances, transaction signatures and transactions may be sent to Solana RPC services and recorded publicly on Solana. Public blockchain records cannot generally be removed by clearing this website&apos;s data.</p>
        <h2>Cookies and local storage</h2>
        <p>No non-essential analytics or advertising cookies are intentionally used. The owner console disables automatic wallet persistence. It stores a public recovery record in browser localStorage containing the mint address, launch stage, attempt times and available transaction signatures so an interrupted launch can be reconciled. It also creates a downloadable JSON recovery file containing those public identifiers, and offers a field for the owner to re-import a public mint address after browser data is lost. Neither mechanism stores wallet secrets. Clearing site data removes only the local record, not a downloaded file or blockchain records.</p>
        <h2>Third-party services and links</h2>
        <p>The owner console can interact with the connected Wallet Standard provider and Solana&apos;s public mainnet RPC. Links to Solana, x402 or future exchange services are governed by those providers&apos; own policies. Opening an external link may reveal ordinary request information to that provider.</p>
        <h2>Changes</h2>
        <p>This notice will be updated before any buyer-facing wallet connection, account, form, analytics feature or production protocol service is introduced.</p>
      </article>
    </PageFrame>
  );
}

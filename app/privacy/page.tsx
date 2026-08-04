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
        intro="This website provides a stateless browser Proof Engine and does not offer accounts, analytics tracking, token purchases or a mailing-list form. A separate owner-only console can connect the pre-authorised treasury wallet."
      />
      <article className="content-section shell legal-copy">
        <p><strong>Last updated: 4 August 2026.</strong></p>
        <h2>Information currently processed</h2>
        <p>The website hosting infrastructure may process ordinary technical request data required to deliver and protect pages, such as IP address, device and browser information, request time and security logs.</p>
        <p>The public Proof Engine processes agreement terms, supplied evidence, output text and imported receipts in the browser. Raw output text is hashed locally and is not included in the generated receipt. PactLayer does not intentionally upload or store Proof Engine inputs or receipts in an application database. Users can download a receipt to their own device. Receipts should not contain secrets or personal information.</p>
        <p>If a user chooses optional wallet authorship, the page requests the connected public Solana address and asks the wallet to sign the receipt digest as an off-chain message. The signature, public address and signed message are included in the receipt. This action does not require SOL or submit a blockchain transaction. The engine disables automatic wallet persistence.</p>
        <p>When the owner launch console is used, it requests the connected public wallet address, reads its SOL balance through Solana RPC and asks that wallet to sign mainnet transactions. Owner authorization remains inside the wallet. The page never asks for or stores the owner&apos;s seed phrase, private key or recovery words. A separate one-time mint-account signer is generated in browser memory for account creation and is not saved.</p>
        <h2>Responsible operator and contact</h2>
        <p>No production operator or privacy contact is represented as active today. The responsible entity, contact method, processing purposes, retention periods and relevant service providers must be published before PactLayer introduces buyer accounts, forms, a sale or production protocol features.</p>
        <h2>Blockchain information</h2>
        <p>The owner wallet, mint and token-account addresses, balances, transaction signatures and transactions may be sent to Solana RPC services and recorded publicly on Solana. Public blockchain records cannot generally be removed by clearing this website&apos;s data.</p>
        <h2>Cookies and local storage</h2>
        <p>No non-essential analytics or advertising cookies are intentionally used. The Proof Engine stores no receipt in localStorage. The owner console disables automatic wallet persistence and stores a public recovery record in browser localStorage containing the mint address, launch stage, attempt times and available transaction signatures so an interrupted launch can be reconciled. It also creates a downloadable JSON recovery file containing those public identifiers, and offers a field for the owner to re-import a public mint address after browser data is lost. Neither mechanism stores wallet secrets. Clearing site data removes only the local record, not a downloaded file or blockchain records.</p>
        <h2>Third-party services and links</h2>
        <p>The owner console can interact with the connected Wallet Standard provider and Solana&apos;s public mainnet RPC. Links to Solana, x402 or future exchange services are governed by those providers&apos; own policies. Opening an external link may reveal ordinary request information to that provider.</p>
        <h2>Changes</h2>
        <p>This notice will be updated before any account, form, analytics feature, token purchase or production settlement service is introduced.</p>
      </article>
    </PageFrame>
  );
}

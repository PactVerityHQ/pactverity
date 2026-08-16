import { PageFrame, PageHero, SectionTitle, StatusBanner } from "../../components/page-elements";
import { metadataFor } from "../../lib/seo";

export const metadata = metadataFor({
  title: "Contact PactVerity for Integrations, Media and Partnerships",
  description: "Contact PactVerity about Receipt API testing, AI-service verification pilots, technical integrations, media enquiries and responsible security reports.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <PageFrame>
      <PageHero
        index="13"
        label="Contact"
        title="Build, test or report with evidence."
        intro="PactVerity welcomes technical evaluation, API pilot discussions, integration proposals, accurate media enquiries and responsible security reports."
      />
      <StatusBanner tone="blue"><strong>Official contact:</strong><span>Use contact@pactverity.com. PactVerity will never request a recovery phrase, private key or wallet secret by email, social media or direct message.</span></StatusBanner>

      <section className="content-section shell">
        <SectionTitle index="01 / Enquiries" title="Choose the right starting point." />
        <div className="content-grid-3">
          <article className="content-card highlight"><div className="card-kicker"><span>API</span><span>Beta</span></div><h3>Integration pilot</h3><p>Evaluate assurance receipts for an API, software agent or measurable digital service.</p><p><a className="text-link" href="mailto:contact@pactverity.com?subject=PactVerity%20integration%20pilot">Request a technical discussion <span aria-hidden="true">→</span></a></p></article>
          <article className="content-card blue"><div className="card-kicker"><span>Media</span><i /></div><h3>Press and research</h3><p>Request factual project information, technical clarification or approved visual assets.</p><p><a className="text-link" href="mailto:contact@pactverity.com?subject=PactVerity%20media%20enquiry">Contact the project <span aria-hidden="true">→</span></a></p></article>
          <article className="content-card"><div className="card-kicker"><span>Security</span><i /></div><h3>Responsible disclosure</h3><p>Report a reproducible vulnerability without exposing sensitive data or attempting to access third-party information.</p><p><a className="text-link" href="mailto:contact@pactverity.com?subject=PactVerity%20responsible%20security%20report">Submit a security report <span aria-hidden="true">→</span></a></p></article>
        </div>
      </section>

      <section className="content-section shell">
        <SectionTitle index="02 / Useful details" title="Include enough context for a useful reply." />
        <ul className="check-list">
          <li>Your organisation or project and a public reference link.</li>
          <li>The API, agent or digital-service outcome you want to verify.</li>
          <li>The evidence signals available and the proposed success thresholds.</li>
          <li>Whether the request concerns the working product, PVTY token facts or a future protocol proposal.</li>
          <li>No passwords, secrets, private keys, recovery phrases or personal customer data.</li>
        </ul>
      </section>
    </PageFrame>
  );
}

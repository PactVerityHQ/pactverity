"use client";

import { FormEvent, useState } from "react";

type FormState = { tone: "idle" | "working" | "success" | "error"; message: string };
const idle: FormState = { tone: "idle", message: "" };

async function submitJson(endpoint: string, data: Record<string, unknown>) {
  const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const result = await response.json() as { ok?: boolean; error?: string; application?: { reference?: string } };
  if (!response.ok || !result.ok) throw new Error(result.error || "The request could not be submitted.");
  return result;
}

export function DeveloperApplicationForm() {
  const [state, setState] = useState<FormState>(idle);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setState({ tone: "working", message: "Submitting application…" });
    try {
      const result = await submitJson("/api/v1/developer-applications", {
        name: values.get("name"), email: values.get("email"), projectName: values.get("projectName"),
        publicUrl: values.get("publicUrl"), track: values.get("track"), proposal: values.get("proposal"),
        evidencePlan: values.get("evidencePlan"), website: values.get("website"), consent: values.get("consent") === "on",
      });
      form.reset();
      setState({ tone: "success", message: `Application received. Reference: ${result.application?.reference ?? "recorded"}.` });
    } catch (error) {
      setState({ tone: "error", message: error instanceof Error ? error.message : "The application could not be submitted." });
    }
  }

  return <form className="growth-form" onSubmit={submit}>
    <div className="growth-form-grid">
      <label>Name<input name="name" autoComplete="name" minLength={1} maxLength={120} required /></label>
      <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      <label>Project or organisation<input name="projectName" maxLength={160} required /></label>
      <label>Public project URL<input name="publicUrl" type="url" placeholder="https://" maxLength={500} required /></label>
    </div>
    <label>Challenge track<select name="track" required defaultValue=""><option value="" disabled>Select one</option><option value="ai-agent">AI-agent outcome receipt</option><option value="api-sla">API or SLA verification</option><option value="evidence-adapter">Evidence adapter or developer tooling</option></select></label>
    <label>What will you integrate?<textarea name="proposal" minLength={80} maxLength={3000} rows={6} required placeholder="Describe the real service, proposed workflow and public deliverable." /></label>
    <label>How will another developer reproduce the evidence?<textarea name="evidencePlan" minLength={80} maxLength={3000} rows={6} required placeholder="List data sources, test steps, expected receipt output and known limitations." /></label>
    <label className="growth-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <label className="growth-consent"><input name="consent" type="checkbox" required /><span>I agree that PactVerity may store these details to evaluate and contact me about this application. I have not included secrets or private customer data.</span></label>
    <button className="button button-primary" type="submit" disabled={state.tone === "working"}>{state.tone === "working" ? "Submitting…" : "Submit integration proposal"}</button>
    <p className={`growth-form-status growth-form-status-${state.tone}`} role="status" aria-live="polite">{state.message}</p>
  </form>;
}

export function NewsletterForm({ source = "website" }: { source?: string }) {
  const [state, setState] = useState<FormState>(idle);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setState({ tone: "working", message: "Joining…" });
    try {
      await submitJson("/api/v1/newsletter", { email: values.get("email"), website: values.get("website"), consent: values.get("consent") === "on", source });
      form.reset();
      setState({ tone: "success", message: "You are on the PactVerity evidence update list." });
    } catch (error) {
      setState({ tone: "error", message: error instanceof Error ? error.message : "The subscription could not be saved." });
    }
  }

  return <form className="newsletter-form" onSubmit={submit}>
    <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required placeholder="you@example.com" /></label>
    <label className="growth-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    <label className="growth-consent"><input name="consent" type="checkbox" required /><span>Send me weekly product, integration and transparency updates. No token-price promotion.</span></label>
    <button className="button button-dark" type="submit" disabled={state.tone === "working"}>{state.tone === "working" ? "Joining…" : "Join the evidence update"}</button>
    <p className={`growth-form-status growth-form-status-${state.tone}`} role="status" aria-live="polite">{state.message}</p>
  </form>;
}

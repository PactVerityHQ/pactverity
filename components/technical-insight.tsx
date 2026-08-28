import { NextLink, PageFrame, PageHero, SectionTitle, StatusBanner } from "./page-elements";
import { StructuredData, breadcrumbStructuredData, techArticleStructuredData } from "./structured-data";

export type InsightSection = {
  index: string;
  title: string;
  text?: string;
  paragraphs: string[];
  bullets?: string[];
};

export type TechnicalInsightProps = {
  slug: string;
  index: string;
  title: string;
  description: string;
  intro: string;
  boundary: string;
  sections: InsightSection[];
  next: { href: string; label: string };
  related?: { href: string; title: string; description: string }[];
  structuredData?: Record<string, unknown>;
  datePublished?: string;
  dateModified?: string;
};

export function TechnicalInsight({
  slug,
  index,
  title,
  description,
  intro,
  boundary,
  sections,
  next,
  related,
  structuredData,
  datePublished = "2026-08-16",
  dateModified,
}: TechnicalInsightProps) {
  const path = `/insights/${slug}`;
  const article = techArticleStructuredData({
    headline: title,
    description,
    path,
    datePublished,
    dateModified,
  });

  return (
    <PageFrame>
      <StructuredData
        data={[
          article,
          ...(structuredData ? [structuredData] : []),
          breadcrumbStructuredData(title, path, { name: "Insights", path: "/insights" }),
        ]}
      />
      <PageHero index={index} label="Technical insight" title={title} intro={intro} />
      <StatusBanner tone="dark"><strong>Scope:</strong><span>{boundary}</span></StatusBanner>
      {sections.map((section) => (
        <section className="content-section shell" key={section.index}>
          <SectionTitle index={section.index} title={section.title} text={section.text} />
          <div className="article-copy">
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
          {section.bullets ? (
            <ul className="check-list">
              {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
            </ul>
          ) : null}
        </section>
      ))}
      {related?.length ? <section className="content-section shell">
        <SectionTitle index="06 / Resource hub" title="Continue through the verification stack." text="Follow the evidence path from agent audit trails and measurable service rules to receipt anatomy, reproducible benchmarks and the working browser tools." />
        <div className="content-grid-3">{related.map((item) => <article className="content-card" key={item.href}><h3>{item.title}</h3><p>{item.description}</p><NextLink href={item.href}>Open resource</NextLink></article>)}</div>
      </section> : null}
      <section className="page-end">
        <div className="shell page-end-inner">
          <div><p className="section-index">Continue researching</p><h2>Test the model against a working implementation.</h2></div>
          <NextLink href={next.href}>{next.label}</NextLink>
        </div>
      </section>
    </PageFrame>
  );
}

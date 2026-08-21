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
      <section className="page-end">
        <div className="shell page-end-inner">
          <div><p className="section-index">Continue researching</p><h2>Test the model against a working implementation.</h2></div>
          <NextLink href={next.href}>{next.label}</NextLink>
        </div>
      </section>
    </PageFrame>
  );
}

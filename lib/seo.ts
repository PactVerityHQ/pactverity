import type { Metadata } from "next";

export const SITE_NAME = "PactVerity";
export const SITE_URL = "https://pactverity.com";
export const DEFAULT_DESCRIPTION =
  "PactVerity is a live AI-service evidence verification project with a working Proof Engine, Receipt API beta and portable cryptographic receipts.";

const SOCIAL_IMAGE = {
  url: "/proof-not-promises.png",
  width: 1672,
  height: 941,
  alt: "PactVerity Proof Not Promises campaign - verify the claim and inspect the evidence",
};

type MetadataOptions = {
  title: string;
  description: string;
  path: `/${string}` | "/";
  absoluteTitle?: boolean;
  noIndex?: boolean;
};

export function metadataFor({
  title,
  description,
  path,
  absoluteTitle = false,
  noIndex = false,
}: MetadataOptions): Metadata {
  const canonical = new URL(path, SITE_URL).toString();
  const socialTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical },
    openGraph: {
      title: socialTitle,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "en_GB",
      type: "website",
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      site: "@PactVerityHQ",
      creator: "@PactVerityHQ",
      title: socialTitle,
      description,
      images: [SOCIAL_IMAGE.url],
    },
    robots: noIndex
      ? { index: false, follow: false, nocache: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}

export function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).toString();
}

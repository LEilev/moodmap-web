import {
  CONTENT_UPDATES,
  PRODUCT,
  PRODUCT_FEATURES,
} from "../lib/product";

export const SITE_NAME = PRODUCT.brand;
export const SITE_URL = PRODUCT.siteUrl;
export const SITE_TITLE = `${PRODUCT.name} for Men`;
export const BRAND_MARK_SRC = "/brand/moodmap-mark.png";
export const OG_IMAGE_SRC = "/og/moodmap-og.jpg";
export const OG_IMAGE_ALT = "MoodMap — a daily read of cycle context for your response.";
export const OFFICIAL_APP_NAME = PRODUCT.name;
export const APPLE_APP_ID = PRODUCT.appleAppId;
export const APP_BUNDLE_ID = PRODUCT.bundleId;
export const ANDROID_PACKAGE_ID = PRODUCT.androidPackage;
export const SUPPORT_EMAIL = PRODUCT.supportEmail;
export const DISAMBIGUATION_DESCRIPTION =
  "MoodMap at moodmap-app.com is a cycle-aware relationship timing app for men. It models possible cycle context without recording a partner’s actual mood.";
export const ENTITY_ALTERNATE_NAMES = [
  PRODUCT.name,
  "MoodMap Relationship Timing",
  "MoodMap menstrual cycle guidance for men",
];
export const APPSTORE_URL = PRODUCT.appStoreUrl;
export const PLAYSTORE_URL = PRODUCT.playStoreUrl;
export const DEFAULT_META_DESCRIPTION = PRODUCT.summary;

// Next.js inherits each nested social metadata object as a whole. Keep a page's
// canonical URL and sharing identity together instead of inheriting the home page.
export function pageMetadata({ title, description, path }) {
  const socialTitle = `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description,
      url: path,
      type: "website",
      siteName: SITE_NAME,
      images: [{ url: OG_IMAGE_SRC, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [{ url: OG_IMAGE_SRC, alt: OG_IMAGE_ALT }],
    },
  };
}

export function absoluteUrl(path = "/") {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  if (path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}#organization`,
    name: SITE_NAME,
    alternateName: ENTITY_ALTERNATE_NAMES,
    disambiguatingDescription: DISAMBIGUATION_DESCRIPTION,
    url: SITE_URL,
    logo: absoluteUrl(BRAND_MARK_SRC),
    email: SUPPORT_EMAIL,
    founder: { "@type": "Person", name: PRODUCT.founder, url: absoluteUrl("/about#maker") },
    areaServed: "Worldwide",
    knowsAbout: [
      "Relationship timing",
      "Menstrual cycle context",
      "PMS support for partners",
      "Period tracking for men",
      "Menstrual cycle phases and hormone patterns",
      "Capacity and stress sensitivity",
    ],
    sameAs: [APPSTORE_URL, PLAYSTORE_URL],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}#website`,
    url: SITE_URL,
    name: SITE_NAME,
    publisher: { "@id": `${SITE_URL}#organization` },
    inLanguage: "en",
  };
}

export function mobileApplicationJsonLd(path = "/") {
  return {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    "@id": `${SITE_URL}#mobile-application`,
    name: OFFICIAL_APP_NAME,
    alternateName: ENTITY_ALTERNATE_NAMES,
    disambiguatingDescription: DISAMBIGUATION_DESCRIPTION,
    url: absoluteUrl("/"),
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(path) },
    description: DEFAULT_META_DESCRIPTION,
    operatingSystem: "iOS, Android",
    applicationCategory: "HealthApplication",
    applicationSubCategory: "Period tracking and guidance for partners",
    inLanguage: PRODUCT.languages.map(({ code }) => code),
    audience: {
      "@type": "Audience",
      audienceType: "Men in relationships",
    },
    identifier: [
      {
        "@type": "PropertyValue",
        propertyID: "iOS Bundle ID",
        value: APP_BUNDLE_ID,
      },
      {
        "@type": "PropertyValue",
        propertyID: "Android Package",
        value: ANDROID_PACKAGE_ID,
      },
      {
        "@type": "PropertyValue",
        propertyID: "Apple App ID",
        value: APPLE_APP_ID,
      },
    ],
    featureList: PRODUCT_FEATURES,
    offers: {
      "@type": "Offer",
      name: "Free app download",
      description: PRODUCT.purchaseSummary,
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    publisher: { "@id": `${SITE_URL}#organization` },
    installUrl: [APPSTORE_URL, PLAYSTORE_URL],
    sameAs: [APPSTORE_URL, PLAYSTORE_URL],
  };
}

export function articleJsonLd({
  path,
  headline,
  description,
  datePublished,
  dateModified = CONTENT_UPDATES[path],
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    inLanguage: "en",
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    url,
    image: absoluteUrl(OG_IMAGE_SRC),
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: absoluteUrl("/about#maker"),
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl(BRAND_MARK_SRC),
      },
    },
    isAccessibleForFree: true,
  };
}

export function breadcrumbJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, href }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absoluteUrl(href),
    })),
  };
}

export function faqJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

export function aboutPageJsonLd() {
  const path = "/about";
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${absoluteUrl(path)}#about-page`,
    name: "About MoodMap: Official Relationship Timing App",
    description: DISAMBIGUATION_DESCRIPTION,
    url: absoluteUrl(path),
    inLanguage: "en",
    isPartOf: { "@id": `${SITE_URL}#website` },
    publisher: { "@id": `${SITE_URL}#organization` },
    about: { "@id": `${SITE_URL}#mobile-application` },
    mainEntity: {
      "@type": "MobileApplication",
      "@id": `${SITE_URL}#mobile-application`,
      name: OFFICIAL_APP_NAME,
      alternateName: ENTITY_ALTERNATE_NAMES,
      disambiguatingDescription: DISAMBIGUATION_DESCRIPTION,
      operatingSystem: "iOS, Android",
      applicationCategory: "HealthApplication",
      applicationSubCategory: "Period tracking and guidance for partners",
      identifier: [
        { "@type": "PropertyValue", propertyID: "iOS Bundle ID", value: APP_BUNDLE_ID },
        { "@type": "PropertyValue", propertyID: "Android Package", value: ANDROID_PACKAGE_ID },
        { "@type": "PropertyValue", propertyID: "Apple App ID", value: APPLE_APP_ID },
      ],
      url: SITE_URL,
      sameAs: [APPSTORE_URL, PLAYSTORE_URL],
    },
  };
}

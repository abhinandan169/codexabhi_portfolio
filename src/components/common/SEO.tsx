import React, { useEffect, useState } from 'react';
import { api, defaultProfile, defaultSeo, defaultSocialLinks } from '../../services/api';
import { Profile, SeoSettings, SocialLink } from '../../types';
import { withCacheBust } from '../../lib/storage';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article' | 'profile';
  profile?: Profile;
  seoSettings?: SeoSettings;
  socialLinks?: SocialLink[];
  articleMeta?: {
    publishedTime?: string;
    author?: string;
    tags?: string[];
  };
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  image,
  type = 'website',
  profile: propProfile,
  seoSettings: propSeo,
  socialLinks,
  articleMeta,
}) => {
  const [fetchedProfile, setFetchedProfile] = useState<Profile>(propProfile || defaultProfile);
  const [fetchedSeo, setFetchedSeo] = useState<SeoSettings>(propSeo || defaultSeo);

  useEffect(() => {
    if (propProfile && propSeo) return;
    let active = true;
    void (async () => {
      try {
        const [p, s] = await Promise.all([
          propProfile ? Promise.resolve(propProfile) : api.getProfile(),
          propSeo ? Promise.resolve(propSeo) : api.getSeo(),
        ]);
        if (!active) return;
        setFetchedProfile(p);
        setFetchedSeo(s);
      } catch {
        // Keep default SEO values if public fetch fails
      }
    })();
    return () => {
      active = false;
    };
  }, [propProfile, propSeo]);

  const profile = propProfile || fetchedProfile;
  const seoSettings = propSeo || fetchedSeo;

  useEffect(() => {
    const fullTitle = title
      ? `${title} — ${profile.name}`
      : seoSettings.title || `${profile.name} — ${profile.role}`;

    const metaDescription =
      description || seoSettings.metaDescription || profile.bio;

    const ogTitleValue = title ? fullTitle : seoSettings.ogTitle || fullTitle;
    const ogDescValue = description || seoSettings.ogDescription || metaDescription;

    const currentUrl = window.location.origin + window.location.pathname;
    const ogImage = image ? withCacheBust(image) : '/og-image.svg';

    // Update Document Title
    document.title = fullTitle;

    // Helper to update or create meta tags
    const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
      let element = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement;
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, key);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // Standard Meta
    setMetaTag('name', 'description', metaDescription);
    setMetaTag('name', 'keywords', seoSettings.keywords || 'software engineer, developer portfolio');
    setMetaTag('name', 'author', profile.name);

    // OpenGraph
    setMetaTag('property', 'og:title', ogTitleValue);
    setMetaTag('property', 'og:description', ogDescValue);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:url', currentUrl);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('property', 'og:site_name', `${profile.name} Portfolio`);

    // Twitter Card
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', ogTitleValue);
    setMetaTag('name', 'twitter:description', ogDescValue);
    setMetaTag('name', 'twitter:image', ogImage);

    // Canonical link
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', seoSettings.canonicalUrl || currentUrl);

    // Favicon link if configured
    if (seoSettings.faviconUrl && seoSettings.faviconUrl.trim()) {
      let favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
      if (!favicon) {
        favicon = document.createElement('link');
        favicon.setAttribute('rel', 'icon');
        document.head.appendChild(favicon);
      }
      favicon.setAttribute('href', withCacheBust(seoSettings.faviconUrl));
    }

    const sameAsUrls = (socialLinks || [])
      .filter((s) => s.enabled && s.url && s.url.startsWith('http'))
      .map((s) => s.url);

    // JSON-LD Structured Data: Person Schema
    const personSchema = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profile.name,
      jobTitle: profile.role,
      description: profile.bio,
      url: window.location.origin,
      image: profile.photo ? withCacheBust(profile.photo) : undefined,
      email: profile.email,
      telephone: profile.phone || undefined,
      address: profile.location
        ? {
            '@type': 'PostalAddress',
            addressLocality: profile.location,
          }
        : undefined,
      sameAs:
        sameAsUrls.length > 0
          ? sameAsUrls
          : defaultSocialLinks
              .filter((s) => s.enabled && s.url.startsWith('http'))
              .map((s) => s.url),
    };

    const articleSchema =
      type === 'article' && articleMeta
        ? {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: title,
            description: metaDescription,
            image: ogImage,
            datePublished: articleMeta.publishedTime,
            author: {
              '@type': 'Person',
              name: articleMeta.author || profile.name,
            },
            publisher: {
              '@type': 'Person',
              name: profile.name,
            },
            keywords: articleMeta.tags?.join(', '),
          }
        : null;

    let jsonLdScript = document.getElementById('json-ld-schema') as HTMLScriptElement;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'json-ld-schema';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }
    jsonLdScript.textContent = JSON.stringify(articleSchema || personSchema);
  }, [title, description, image, type, articleMeta, profile, seoSettings, socialLinks]);

  return null;
};

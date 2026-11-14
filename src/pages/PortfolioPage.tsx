import React, { useEffect, useState } from 'react';
import {
  api,
  defaultProfile,
  defaultAbout,
  defaultSkills,
  defaultTechStack,
  defaultCurrentlyLearning,
  defaultCodingProfiles,
  defaultProjects,
  defaultBlogPosts,
  defaultExperience,
  defaultEducation,
  defaultCertificates,
  defaultTestimonials,
  defaultCounters,
  defaultSocialLinks,
  defaultSections,
  defaultWidgets,
  defaultSeo,
} from '../services/api';
import {
  Profile,
  AboutData,
  Skill,
  Project,
  BlogPost,
  Experience,
  Education,
  Certificate,
  Testimonial,
  Counter,
  SocialLink,
  SectionVisibility,
  WidgetSettings,
  TechStackItem,
  CodingProfile,
  SeoSettings,
} from '../types';
import { Navbar } from '../components/public/Navbar';
import { Hero } from '../components/public/Hero';
import { About } from '../components/public/About';
import { Counters } from '../components/public/Counters';
import { Skills } from '../components/public/Skills';
import { Projects } from '../components/public/Projects';
import { BlogSection } from '../components/public/BlogSection';
import { TechStack } from '../components/public/TechStack';
import { CodingProfiles } from '../components/public/CodingProfiles';
import { GitHubActivity } from '../components/public/GitHubActivity';
import { ExperienceSection } from '../components/public/Experience';
import { Journey } from '../components/public/Journey';
import { Certificates } from '../components/public/Certificates';
import { EducationSection } from '../components/public/Education';
import { Testimonials } from '../components/public/Testimonials';
import { ResumeSection } from '../components/public/Resume';
import { HireMeBanner } from '../components/public/HireMeBanner';
import { Contact } from '../components/public/Contact';
import { Footer } from '../components/public/Footer';
import { FloatingDock } from '../components/public/FloatingDock';
import { CustomCursor } from '../components/public/CustomCursor';
import { SEO } from '../components/common/SEO';

export const PortfolioPage: React.FC = () => {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [aboutData, setAboutData] = useState<AboutData>(defaultAbout);
  const [skills, setSkills] = useState<Skill[]>(defaultSkills);
  const [techStack, setTechStack] = useState<TechStackItem[]>(defaultTechStack);
  const [currentlyLearning, setCurrentlyLearning] = useState<string[]>(defaultCurrentlyLearning);
  const [codingProfiles, setCodingProfiles] = useState<CodingProfile[]>(defaultCodingProfiles);
  const [projects, setProjects] = useState<Project[]>(defaultProjects);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(defaultBlogPosts);
  const [experience, setExperience] = useState<Experience[]>(defaultExperience);
  const [education, setEducation] = useState<Education[]>(defaultEducation);
  const [certificates, setCertificates] = useState<Certificate[]>(defaultCertificates);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(defaultTestimonials);
  const [counters, setCounters] = useState<Counter[]>(defaultCounters);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(defaultSocialLinks);
  const [sections, setSections] = useState<SectionVisibility>(defaultSections);
  const [widgets, setWidgets] = useState<WidgetSettings>(defaultWidgets);
  const [seo, setSeo] = useState<SeoSettings>(defaultSeo);

  useEffect(() => {
    let active = true;

    void api.trackEvent('view');

    void (async () => {
      try {
        const [
          p,
          ab,
          sk,
          ts,
          cl,
          cp,
          pr,
          bp,
          ex,
          ed,
          ce,
          te,
          co,
          sl,
          sec,
          wi,
          se,
        ] = await Promise.all([
          api.getProfile(),
          api.getAbout(),
          api.getSkills(),
          api.getTechStack(),
          api.getCurrentlyLearning(),
          api.getCodingProfiles(),
          api.getProjects(),
          api.getBlogPosts(),
          api.getExperience(),
          api.getEducation(),
          api.getCertificates(),
          api.getTestimonials(),
          api.getCounters(),
          api.getSocialLinks(),
          api.getSectionVisibility(),
          api.getWidgets(),
          api.getSeo(),
        ]);

        if (!active) return;

        setProfile(p);
        setAboutData(ab);
        setSkills(sk);
        setTechStack(ts);
        setCurrentlyLearning(cl);
        setCodingProfiles(cp);
        setProjects(pr);
        setBlogPosts(bp);
        setExperience(ex);
        setEducation(ed);
        setCertificates(ce);
        setTestimonials(te);
        setCounters(co);
        setSocialLinks(sl);
        setSections(sec);
        setWidgets(wi);
        setSeo(se);
      } catch (err) {
        console.warn('Could not load live portfolio data:', err);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors duration-200 relative selection:bg-[var(--accent)] selection:text-white">
      {/* Dynamic SEO & Schema.org JSON-LD */}
      <SEO profile={profile} seoSettings={seo} socialLinks={socialLinks} />

      {/* Custom Cursor */}
      <CustomCursor />

      {/* Fixed Navbar */}
      <Navbar profile={profile} />

      {/* Main Content Sections */}
      <main>
        {sections.hero && <Hero profile={profile} />}
        {sections.about && <About profile={profile} aboutData={aboutData} />}
        {sections.counters && <Counters counters={counters} />}
        {sections.skills && <Skills skills={skills} projects={projects} />}
        {sections.projects && <Projects projects={projects} />}
        {sections.blog !== false && <BlogSection posts={blogPosts} />}
        {sections.tech_stack && (
          <TechStack items={techStack} currentlyLearning={currentlyLearning} />
        )}
        {sections.coding_profiles && <CodingProfiles profiles={codingProfiles} />}
        {sections.github_activity && (
          <GitHubActivity
            widgets={widgets}
            socialLinks={socialLinks}
            profileGithubUsername={profile.github_username}
          />
        )}
        {sections.experience && <ExperienceSection experience={experience} />}
        {sections.journey && <Journey experience={experience} education={education} />}
        {sections.certificates && <Certificates certificates={certificates} />}
        {sections.education && <EducationSection education={education} />}
        {sections.testimonials && <Testimonials testimonials={testimonials} />}
        {sections.resume && <ResumeSection profile={profile} />}
        {sections.hire_me && <HireMeBanner email={profile.email} />}
        {sections.contact && <Contact profile={profile} socialLinks={socialLinks} />}
      </main>

      {/* Footer */}
      <Footer profile={profile} socialLinks={socialLinks} />

      {/* Floating Action Button (WhatsApp & Social Dock) & Live Info Card */}
      {sections.floating_action && (
        <FloatingDock socialLinks={socialLinks} widgets={widgets} />
      )}
    </div>
  );
};

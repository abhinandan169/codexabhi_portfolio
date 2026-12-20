export type ItemStatus = 'published' | 'draft';

export interface Profile {
  name: string;
  role: string;
  intro: string;
  bio: string;
  typing_texts: string[];
  photo: string;
  logo_text: string;
  email: string;
  phone: string;
  location: string;
  resume_url: string;
  resume_preview_image?: string;
  resume_file_name?: string;
  resume_chips?: string[];
  show_resume_chips?: boolean;
  resume_file_type?: string;
  resume_file_size?: string;
  resume_updated_at?: string;
  available_for_hire: boolean;
  years_coding: string;
  projects_completed: string;
  dsa_problems: string;
  github_username?: string;
  footer_tagline?: string;
}

export interface Skill {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps & Tools' | 'Languages';
  level: number;
  status: ItemStatus;
  icon?: string;
}

export interface TechStackItem {
  id: string;
  name: string;
  category: 'Languages' | 'Core CS' | 'Database' | 'Tools' | string;
  iconCode: string;
  logoUrl?: string;
  desc: string;
  level?: 'Learning' | 'Comfortable' | 'Strong' | '';
  levelDots?: number;
  order: number;
  status: ItemStatus;
}

export interface CodingProfile {
  id: string;
  platform: string;
  handle: string;
  rating: string;
  metricLabel: string;
  detail: string;
  badge: string;
  brandColor: string;
  url: string;
  iconName: 'Code2' | 'Terminal' | 'Award' | 'Trophy' | 'Globe' | 'Cpu';
  order: number;
  status: ItemStatus;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: 'Full Stack' | 'Frontend' | 'Backend' | 'Mobile / AI' | 'Python' | string;
  role?: string;
  duration?: string;
  tech: string[];
  image: string;
  preview_video?: string;
  preview_gif?: string;
  github_url: string;
  live_url: string;
  pinned: boolean;
  hidden: boolean;
  status: ItemStatus;
  date: string;
  highlights?: string[];
  problem?: string;
  solution?: string;
  features?: string[];
  challenges?: string;
  learnings?: string;
  gallery?: string[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string; // Markdown formatted
  cover_image: string;
  tags: string[];
  reading_time: string; // e.g. "4 min read"
  published_at: string;
  updated_at?: string;
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  featured?: boolean;
  status: ItemStatus;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  employmentType?: string;
  location: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  period?: string;
  description: string;
  technologies: string[];
  companyLogo?: string;
  achievements?: string[];
  order: number;
  status: ItemStatus;
}

export interface Education {
  id: string;
  degree: string;
  college: string;
  university: string;
  year: string;
  gradeType?: '' | 'CGPA' | 'Percentage';
  gradeValue?: string;
  description?: string;
  order: number;
  status: ItemStatus;
  // Legacy optional compatibility fields
  institution?: string;
  period?: string;
  location?: string;
  grade?: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  issue_date: string;
  credential_url: string;
  image: string;
  status: ItemStatus;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  content: string;
  rating: number;
  status: ItemStatus;
}

export interface Counter {
  id: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon_name: string;
  status: ItemStatus;
}

export interface SocialLink {
  id: string;
  platform: 'github' | 'linkedin' | 'twitter' | 'whatsapp' | 'email' | 'leetcode' | 'codeforces' | 'hackerrank';
  label: string;
  url: string;
  icon: string;
  enabled: boolean;
}

export interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
  starred: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
  type: 'message' | 'system' | 'update';
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  storagePath?: string;
  size: string;
  uploaded_at: string;
}

export type AccentName =
  | 'red'
  | 'blue'
  | 'green'
  | 'purple'
  | 'orange'
  | 'teal'
  | 'cyan'
  | 'indigo'
  | 'pink'
  | 'rose'
  | 'amber'
  | 'lime'
  | 'sky'
  | 'fuchsia'
  | 'slate'
  | 'crimson'
  | 'coral'
  | 'gold'
  | 'yellow'
  | 'emerald'
  | 'forest'
  | 'mint'
  | 'olive'
  | 'aqua'
  | 'cobalt'
  | 'navy'
  | 'violet'
  | 'plum'
  | 'magenta'
  | 'bronze'
  | 'custom';

export type LightPreset = AccentName | 'black';
export type StylePreset = 'modern' | 'minimal' | 'apple' | 'google' | 'soft';
export type DarkPreset = 'dark' | 'github' | 'dracula' | 'nord' | 'cyberpunk';
export type FontFamily =
  | 'Cabinet Grotesk'
  | 'Satoshi'
  | 'Inter'
  | 'Poppins'
  | 'Manrope'
  | 'Roboto'
  | 'DM Sans'
  | 'Space Grotesk'
  | 'IBM Plex Mono';
export type MonoFontFamily = 'JetBrains Mono' | 'IBM Plex Mono' | 'Same as site';
export type DesignVariant = 'classic' | 'editorial';
export type ButtonStyle = 'pill' | 'rounded' | 'square';
export type CardStyle = 'filled' | 'outline' | 'glass' | 'gradient';
export type ShadowIntensity = 'low' | 'medium' | 'strong';
export type BackgroundStyle = 'solid' | 'gradient' | 'glass' | 'noise' | 'grid';
export type NavbarStyle = 'blur' | 'solid' | 'transparent';
export type ScrollbarStyle = 'rounded' | 'thin' | 'colored';
export type CursorStyle = 'default' | 'dot' | 'glow';
export type AnimationSpeed = 'slow' | 'normal' | 'fast';
export type CardBorderEffect = 'accent' | 'prism' | 'simple' | 'off';
export type EffectStrength = 'low' | 'medium' | 'high';

export interface AboutCard {
  id: string;
  icon: string;
  title: string;
  desc: string;
}

export interface AboutImage {
  id: string;
  url: string;
  alt: string;
  order: number;
}

export interface AboutData {
  bio: string;
  cards: AboutCard[];
  ctaTitle: string;
  ctaText: string;
  images: AboutImage[];
  displayMode: 'single' | 'slider';
  status: ItemStatus;
}

export interface ThemeSettings {
  lightPreset: LightPreset;
  stylePreset: StylePreset;
  darkPreset: DarkPreset;
  isDark: boolean;
  primaryColor: string;
  primaryHover: string;
  primaryLight: string;
  bgOverride?: string;
  textOverride?: string;
  fontFamily: FontFamily;
  borderRadius: number;
  buttonStyle: ButtonStyle;
  cardStyle: CardStyle;
  shadowIntensity: ShadowIntensity;
  backgroundStyle: BackgroundStyle;
  navbarStyle: NavbarStyle;
  scrollbarStyle: ScrollbarStyle;
  cursorStyle: CursorStyle;
  animationSpeed: AnimationSpeed;
  animationsEnabled: boolean;
  glassEffect: boolean;
  allowVisitorCustomization?: boolean;
  defaultMode?: 'day' | 'night' | 'auto';
  defaultAccent?: AccentName;
  customAccentHex?: string;
  cardBorderEffect?: CardBorderEffect;
  effects3dEnabled?: boolean;
  hero3dEnabled?: boolean;
  effectStrength?: EffectStrength;
  designVariant?: DesignVariant;
  monoFontFamily?: MonoFontFamily;
}

export interface SectionVisibility {
  hero: boolean;
  about: boolean;
  counters: boolean;
  skills: boolean;
  projects: boolean;
  blog: boolean;
  tech_stack: boolean;
  coding_profiles: boolean;
  github_activity: boolean;
  experience: boolean;
  journey: boolean;
  certificates: boolean;
  education: boolean;
  testimonials: boolean;
  resume: boolean;
  hire_me: boolean;
  contact: boolean;
  floating_action: boolean;
  live_info: boolean;
}

export interface SeoSettings {
  title: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  canonicalUrl: string;
  keywords: string;
  faviconUrl: string;
}

export interface WidgetSettings {
  githubUsername: string;
  githubEnabled?: boolean;
  showCalendar: boolean;
  showStats: boolean;
  showStreak: boolean;
  showLanguages: boolean;
  liveInfoOnline: boolean;
  liveInfoVisitors: number;
  liveInfoViews: number;
  liveInfoLastUpdated: string;
  liveInfoDismissible: boolean;
}

export interface ActivityLogItem {
  id: string;
  action: string;
  entity: string;
  details: string;
  timestamp: string;
}

export interface AnalyticsData {
  totalViews: number;
  resumeDownloads: number;
  uniqueVisitors: number;
  projectClicks: number;
  viewsByDay: { date: string; views: number; visitors: number }[];
  devices: { name: string; value: number }[];
  browsers: { name: string; value: number }[];
  trafficSources: { source: string; visits: number; percentage: number }[];
}

export interface AdminAuth {
  email: string;
  passwordHash: string;
  token: string | null;
  attempts: number;
  lockedUntil: number | null;
}

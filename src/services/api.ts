import {
  Profile,
  Skill,
  Project,
  BlogPost,
  Experience,
  Education,
  Certificate,
  Testimonial,
  Counter,
  SocialLink,
  Message,
  NotificationItem,
  MediaItem,
  ThemeSettings,
  SectionVisibility,
  SeoSettings,
  WidgetSettings,
  ActivityLogItem,
  AnalyticsData,
  AboutData,
  TechStackItem,
  CodingProfile,
} from '../types';
import { supabase, isSupabaseConfigured, assertSupabaseConfigured } from '../lib/supabase';
import { deleteStorageFileByUrl } from '../lib/storage';

// =============================================================================
// FALLBACK DEFAULTS (Used on public pages ONLY when Supabase env vars are absent)
// =============================================================================

export const defaultProfile: Profile = {
  name: 'Abhinandan Kumar',
  role: 'BCA Student & Aspiring Software Engineer',
  intro:
    "I'm a BCA student and aspiring Software Engineer with a strong interest in Python, OOPs, Data Structures & Algorithms, and SQL. I enjoy building projects, solving coding problems, and continuously improving my skills.",
  bio: 'I am a BCA student passionate about software development and computer science fundamentals. My main focus is on Python programming, Object-Oriented Programming (OOPs), Data Structures & Algorithms, and SQL. I enjoy building projects, solving coding problems, and learning new tools.',
  typing_texts: ['Python Developer', 'Software Engineer', 'Problem Solver'],
  photo: '',
  logo_text: '</>',
  email: 'mrabhinandan69@gmail.com',
  phone: '',
  location: 'India · Open to Remote & Full-Time Roles',
  resume_url: '',
  resume_preview_image: '',
  resume_file_name: 'Abhinandan_Kumar_Resume.pdf',
  resume_chips: ['Skills', 'Projects', 'Education', 'Certificates'],
  show_resume_chips: true,
  resume_file_type: '',
  resume_file_size: '',
  resume_updated_at: '',
  available_for_hire: true,
  years_coding: '2+',
  projects_completed: '12+',
  dsa_problems: '250+',
  github_username: 'abhinandan169',
  footer_tagline: 'BCA student & aspiring Software Engineer building clean Python and web projects.',
};

export const defaultAbout: AboutData = {
  bio: 'I am a BCA student and aspiring software engineer with a strong interest in Python, OOPs, Data Structures & Algorithms, and SQL. I enjoy building projects, solving coding problems, and continuously improving my skills.',
  cards: [
    { id: '1', icon: 'Code2', title: 'Problem Solver', desc: 'Solving DSA problems regularly.' },
    { id: '2', icon: 'Zap', title: 'Fast Shipper', desc: 'From idea to working project quickly.' },
    { id: '3', icon: 'Sparkles', title: 'Clean Code', desc: 'Simple, readable and easy to maintain.' },
  ],
  ctaTitle: "Let's build something great together.",
  ctaText: 'Currently available for full-time roles, freelance, and collaborations.',
  images: [],
  displayMode: 'single',
  status: 'published',
};

export const defaultSkills: Skill[] = [
  { id: '1', name: 'Python Programming', category: 'Backend', level: 92, status: 'published' },
  { id: '2', name: 'Object-Oriented Programming (OOPs)', category: 'Backend', level: 90, status: 'published' },
  { id: '3', name: 'Data Structures & Algorithms', category: 'Languages', level: 85, status: 'published' },
  { id: '4', name: 'SQL & Database Design', category: 'Database', level: 86, status: 'published' },
  { id: '5', name: 'MySQL & SQLite', category: 'Database', level: 88, status: 'published' },
  { id: '6', name: 'HTML5 & CSS3', category: 'Frontend', level: 88, status: 'published' },
  { id: '7', name: 'JavaScript & React', category: 'Frontend', level: 80, status: 'published' },
  { id: '8', name: 'Git & GitHub', category: 'DevOps & Tools', level: 85, status: 'published' },
  { id: '9', name: 'Linux / Bash Basics', category: 'DevOps & Tools', level: 78, status: 'published' },
  { id: '10', name: 'Problem Solving & Logic', category: 'Languages', level: 90, status: 'published' },
];

export const defaultProjects: Project[] = [
  {
    id: '1',
    slug: 'student-study-planner',
    title: 'Student Study Planner',
    description:
      'A study schedule and time management application built with Python and SQLite. Helps students organize study hours, set exam goals, and review weekly progress.',
    category: 'Python',
    role: 'Python Developer',
    duration: '1 Month',
    tech: ['Python', 'SQLite', 'OOPs', 'Matplotlib'],
    image: '',
    github_url: 'https://github.com/abhinandan169/student-study-planner',
    live_url: 'https://github.com/abhinandan169/student-study-planner',
    pinned: true,
    hidden: false,
    status: 'published',
    date: '2024',
    highlights: ['Weekly study schedule', 'Target countdown timer', 'Visual progress chart'],
    problem:
      'Students often struggle to manage multiple subjects, track daily study hours, and prepare for upcoming exams without a simple daily planner.',
    solution:
      'Built a clean Python application with an SQLite database that lets students add subjects, record study hours, and see charts of their weekly progress.',
    features: [
      'Add, edit, and delete study subjects and syllabus goals',
      'Log daily study hours with notes and topic completion check',
      'SQLite database to store past study history securely',
      'Progress graphs showing hours spent per subject',
      'Exam date reminders with days-left countdown',
    ],
    challenges:
      'Designing clean Python classes for subjects, study sessions, and database helpers so that adding new features remains simple.',
    learnings:
      'Learned how to apply Object-Oriented Programming (OOPs) to real-world tasks and how to write reliable SQL queries in Python.',
    gallery: [],
  },
  {
    id: '2',
    slug: 'rock-paper-scissors-game',
    title: 'Rock Paper Scissors Game',
    description:
      'An interactive Python game where players compete against a computer opponent with instant scoring, round history, and rematch features.',
    category: 'Python',
    role: 'Python Developer',
    duration: '2 Weeks',
    tech: ['Python', 'Random Module', 'Conditional Logic', 'Score Tracker'],
    image: '',
    github_url: 'https://github.com/abhinandan169/rock-paper-scissors-game',
    live_url: 'https://github.com/abhinandan169/rock-paper-scissors-game',
    pinned: false,
    hidden: false,
    status: 'published',
    date: '2024',
    highlights: ['Quick round evaluation', 'Scoreboard & streaks', 'Safe input validation'],
    problem:
      'Classic games need strong input checks so bad typing does not break the game, plus an easy way to track scores across multiple rounds.',
    solution:
      'Developed a friendly Python game that checks every move, gives instant win or lose feedback, and keeps the scoreboard updated.',
    features: [
      'Interactive game loop with clean win, loss, and tie announcements',
      'Computer moves picked randomly and fairly every turn',
      'Input checks that handle upper or lower case entries cleanly',
      'Final score summary and rematch option at any point',
    ],
    challenges: 'Handling unexpected inputs and typos without crashing the running game loop.',
    learnings: 'Mastered Python loops, conditions, functions, and building friendly console programs.',
    gallery: [],
  },
  {
    id: '3',
    slug: 'snake-water-gun-game',
    title: 'Snake Water Gun Game',
    description:
      'A traditional Indian variation of Rock-Paper-Scissors built in Python. Uses dictionary-based rule lookup for fast and clean game logic.',
    category: 'Python',
    role: 'Python Developer',
    duration: '2 Weeks',
    tech: ['Python', 'OOPs', 'Game Logic', 'Dictionaries'],
    image: '',
    github_url: 'https://github.com/abhinandan169/snake-water-gun-game',
    live_url: 'https://github.com/abhinandan169/snake-water-gun-game',
    pinned: false,
    hidden: false,
    status: 'published',
    date: '2024',
    highlights: ['Traditional rule logic', 'Tournament rounds', 'Match statistics'],
    problem:
      'Implementing game rules where Snake drinks Water, Water douses Gun, and Gun shoots Snake using simple, clean code instead of huge if-else trees.',
    solution:
      'Designed a Python lookup dictionary that determines game outcomes in one simple step, keeping the code short and fast.',
    features: [
      'Complete rule set: Snake > Water, Water > Gun, Gun > Snake',
      'Best of 3, 5, or 10 tournament rounds',
      'Clean match stats and win percentage report',
      'Simple replay menu to restart with one key',
    ],
    challenges: 'Designing the winning logic using a matrix dictionary map rather than long nested if-else statements.',
    learnings: 'Learned how dictionary lookup tables make game code simpler and easier to read.',
    gallery: [],
  },
  {
    id: '4',
    slug: 'digital-evote-india',
    title: 'Digital e-Vote India',
    description:
      'An online Indian voting platform built with React, TypeScript, and Tailwind CSS on the frontend and Python FastAPI with SQLite on the backend, featuring EVM/VVPAT simulation and SHA-256 tamper verification.',
    category: 'Full Stack',
    role: 'Full Stack Developer',
    duration: '2 Months',
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Python', 'FastAPI', 'SQLite'],
    image: '',
    github_url: 'https://github.com/abhinandan169/digital-evote-india',
    live_url: 'https://digital-evote-india.vercel.app/',
    pinned: true,
    hidden: false,
    status: 'published',
    date: '2026',
    highlights: [
      '3-step voter identity verification & EVM/VVPAT slip preview',
      'SHA-256 vote receipt & server tamper detection check',
      'Form-6 registration, candidate comparison & admin counting',
    ],
    problem:
      'Demonstrating how digital voting workflows can preserve ballot secrecy, prevent duplicate voting, and let citizens independently verify that their vote was recorded without tampering.',
    solution:
      'Built an end-to-end digital voting simulator with EPIC/Aadhaar, OTP, and face verification steps, an interactive EVM booth with 7-second VVPAT slip preview, and SHA-256 receipt verification backed by FastAPI and SQLite.',
    features: [
      '3-step voter verification: EPIC + Aadhaar last 4 digits, 6-digit OTP, and live camera check',
      'Interactive EVM ballot with party symbols, NOTA option, and 7-second VVPAT paper slip preview',
      'Printable digital vote receipt with Receipt ID, slip number, and SHA-256 verification hash',
      'Voter services portal for Form-6 registration, candidate comparison, and booth complaints',
      'Admin control panel with Start/Stop voting, area-wise counting, EVM-VVPAT audit, and CSV export',
    ],
    challenges:
      'Enforcing a strict one-person one-vote lock while keeping candidate selections private and detectable against unauthorized database modification.',
    learnings:
      'Gained hands-on experience connecting a React + TypeScript frontend to a Python FastAPI + SQLite backend with SHA-256 integrity checks.',
    gallery: [],
  },
];

export const defaultTechStack: TechStackItem[] = [
  { id: 'ts-1', name: 'Python', category: 'Languages', iconCode: 'PY', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', desc: 'Core programming & scripts', level: 'Strong', levelDots: 5, order: 1, status: 'published' },
  { id: 'ts-2', name: 'OOPs', category: 'Core CS', iconCode: 'OP', logoUrl: '', desc: 'Classes, objects & inheritance', level: 'Strong', levelDots: 5, order: 2, status: 'published' },
  { id: 'ts-3', name: 'Data Structures', category: 'Core CS', iconCode: 'DS', logoUrl: '', desc: 'Arrays, lists, stacks & queues', level: 'Comfortable', levelDots: 4, order: 3, status: 'published' },
  { id: 'ts-4', name: 'Algorithms', category: 'Core CS', iconCode: 'AL', logoUrl: '', desc: 'Searching, sorting & logic', level: 'Comfortable', levelDots: 4, order: 4, status: 'published' },
  { id: 'ts-5', name: 'SQL', category: 'Database', iconCode: 'SQ', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azuresqldatabase/azuresqldatabase-original.svg', desc: 'Queries, joins & tables', level: 'Strong', levelDots: 4, order: 5, status: 'published' },
  { id: 'ts-6', name: 'MySQL', category: 'Database', iconCode: 'MY', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg', desc: 'Database setup & queries', level: 'Comfortable', levelDots: 4, order: 6, status: 'published' },
  { id: 'ts-7', name: 'SQLite', category: 'Database', iconCode: 'SL', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/sqlite/sqlite-original.svg', desc: 'Local project data storage', level: 'Strong', levelDots: 5, order: 7, status: 'published' },
  { id: 'ts-8', name: 'Git', category: 'Tools', iconCode: 'GT', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg', desc: 'Tracking code changes', level: 'Comfortable', levelDots: 4, order: 8, status: 'published' },
  { id: 'ts-9', name: 'GitHub', category: 'Tools', iconCode: 'GH', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg', desc: 'Repos & sharing projects', level: 'Comfortable', levelDots: 4, order: 9, status: 'published' },
  { id: 'ts-10', name: 'HTML & CSS', category: 'Languages', iconCode: 'HT', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg', desc: 'Page structure & clean styles', level: 'Comfortable', levelDots: 4, order: 10, status: 'published' },
  { id: 'ts-11', name: 'JavaScript', category: 'Languages', iconCode: 'JS', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', desc: 'Interactive web pages', level: 'Comfortable', levelDots: 3, order: 11, status: 'published' },
  { id: 'ts-12', name: 'VS Code', category: 'Tools', iconCode: 'VC', logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg', desc: 'Daily code editor & debug', level: 'Strong', levelDots: 5, order: 12, status: 'published' },
];

export const defaultCurrentlyLearning: string[] = ['FastAPI', 'React', 'System Design Basics'];

export const defaultCodingProfiles: CodingProfile[] = [
  { id: 'cp-1', platform: 'LeetCode', handle: 'abhinandan169', rating: '250+', metricLabel: 'Problems Solved', detail: 'Practicing arrays, strings, hashing, and recursion every day.', badge: 'Daily Practice', brandColor: '#FFA116', url: 'https://leetcode.com', iconName: 'Code2', order: 1, status: 'published' },
  { id: 'cp-2', platform: 'GitHub', handle: 'abhinandan169', rating: 'Open Source', metricLabel: 'Code & Projects', detail: 'Python apps, practice repos, and portfolio builds.', badge: 'Active', brandColor: '#6E7681', url: 'https://github.com/abhinandan169', iconName: 'Terminal', order: 2, status: 'published' },
  { id: 'cp-3', platform: 'HackerRank', handle: 'abhinandan169', rating: '5 Stars', metricLabel: 'Python & SQL', detail: 'Gold badges in Python, SQL queries, and problem solving.', badge: 'Gold Badge', brandColor: '#00EA64', url: 'https://hackerrank.com', iconName: 'Award', order: 3, status: 'published' },
  { id: 'cp-4', platform: 'Codeforces', handle: 'abhinandan169', rating: 'Rated', metricLabel: 'Contests', detail: 'Solving timed logic and math puzzles to build speed.', badge: 'Coder', brandColor: '#1F8ACB', url: 'https://codeforces.com', iconName: 'Trophy', order: 4, status: 'published' },
];

export const defaultExperience: Experience[] = [
  {
    id: '1',
    role: 'Python Developer & Student Contributor',
    company: 'Academic Projects & Open Source',
    employmentType: 'Project Work',
    location: 'Remote',
    startDate: '2023',
    endDate: 'Present',
    currentlyWorking: true,
    period: '2023 - Present',
    description: 'Building practical Python apps, solving data structure problems, and keeping code clean and easy to read.',
    technologies: ['Python', 'SQLite', 'OOPs', 'Git'],
    companyLogo: '',
    order: 1,
    status: 'published',
  },
  {
    id: '2',
    role: 'Coding Club Member & Peer Tutor',
    company: 'College Tech Society',
    employmentType: 'Campus Role',
    location: 'On Campus',
    startDate: '2023',
    endDate: '2024',
    currentlyWorking: false,
    period: '2023 - 2024',
    description: 'Helped classmates learn Python basics, loops, functions, and simple SQL queries through weekly study sessions.',
    technologies: ['Python', 'SQL', 'Problem Solving'],
    companyLogo: '',
    order: 2,
    status: 'published',
  },
];

export const defaultEducation: Education[] = [
  { id: '1', degree: 'Bachelor of Computer Applications (BCA)', college: 'Department of Computer Applications', university: 'State University', year: '2023 - 2026', gradeType: 'CGPA', gradeValue: '8.4', description: '', order: 1, status: 'published' },
  { id: '2', degree: 'Higher Secondary Certificate (12th Grade)', college: 'Senior Secondary School', university: 'CBSE Board', year: '2021 - 2023', gradeType: 'Percentage', gradeValue: '86', description: '', order: 2, status: 'published' },
];

export const defaultCertificates: Certificate[] = [
  { id: '1', title: 'Python for Everybody Specialization', issuer: 'University of Michigan (Coursera)', issue_date: '2024', credential_url: 'https://coursera.org', image: '', status: 'published' },
  { id: '2', title: 'Data Structures & Algorithms in Python', issuer: 'Online Learning Platform', issue_date: '2024', credential_url: 'https://hackerrank.com', image: '', status: 'published' },
  { id: '3', title: 'SQL and Relational Database Fundamentals', issuer: 'Database Academy', issue_date: '2023', credential_url: 'https://leetcode.com', image: '', status: 'published' },
];

export const defaultTestimonials: Testimonial[] = [
  { id: '1', name: 'Prof. R. Sharma', role: 'Computer Science Faculty', company: 'Department of Computer Applications', avatar: '', content: 'Abhinandan is a disciplined learner who grasps Python and data structures concepts quickly. His code is clean, well-tested, and easy to read.', rating: 5, status: 'published' },
  { id: '2', name: 'Vikram Patel', role: 'Project Teammate', company: 'Student Tech Group', avatar: '', content: 'Working with Abhinandan on software projects is always smooth. He writes clear functions, helps solve tricky bugs, and always meets deadlines.', rating: 5, status: 'published' },
];

export const defaultCounters: Counter[] = [
  { id: '1', label: 'Years Coding', value: 2, suffix: '+', icon_name: 'Clock', status: 'published' },
  { id: '2', label: 'Projects Built', value: 12, suffix: '+', icon_name: 'FolderGit2', status: 'published' },
  { id: '3', label: 'DSA Problems Solved', value: 250, suffix: '+', icon_name: 'Code2', status: 'published' },
  { id: '4', label: 'GitHub Commits', value: 350, suffix: '+', icon_name: 'GitCommit', status: 'published' },
];

export const defaultSocialLinks: SocialLink[] = [
  { id: '1', platform: 'github', label: 'GitHub', url: 'https://github.com/abhinandan169', icon: 'Github', enabled: true },
  { id: '2', platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/in/abhinandankumar', icon: 'Linkedin', enabled: true },
  { id: '3', platform: 'twitter', label: 'Twitter / X', url: 'https://x.com/abhinandankumar', icon: 'Twitter', enabled: true },
  { id: '4', platform: 'whatsapp', label: 'WhatsApp', url: '', icon: 'MessageCircle', enabled: false },
  { id: '5', platform: 'email', label: 'Email', url: 'mailto:mrabhinandan69@gmail.com', icon: 'Mail', enabled: true },
  { id: '6', platform: 'leetcode', label: 'LeetCode', url: 'https://leetcode.com', icon: 'Code', enabled: true },
];

export const defaultBlogPosts: BlogPost[] = [
  {
    id: 'post-1',
    slug: 'building-student-study-planner-python-sqlite',
    title: 'How I Built a Student Study Planner with Python and SQLite',
    excerpt: 'A simple walkthrough of designing clean classes, storing study logs in SQLite, and plotting weekly progress.',
    cover_image: '',
    tags: ['Python', 'SQLite', 'OOPs', 'Projects'],
    reading_time: '4 min read',
    published_at: '2026-10-18',
    status: 'published',
    featured: true,
    author: { name: 'Abhinandan Kumar', avatar: '', role: 'BCA Student & Python Developer' },
    content: `## Why I Built a Study Planner\n\nKeeping track of daily study hours across multiple subjects can get messy fast. Instead of using scattered sticky notes, I wanted a simple tool built in Python that saves everything locally in SQLite.\n\n### Structuring the App with OOPs\n\nI split the program into small, easy-to-read classes:\n1. **Subject** to store subject name, goal hours, and exam date.\n2. **StudyLog** to record daily study sessions and notes.\n3. **DatabaseManager** to run safe SQL queries without duplicating code.`,
  },
  {
    id: 'post-2',
    slug: 'getting-started-with-dsa-in-python',
    title: 'My Daily Routine for Practicing Data Structures & Algorithms',
    excerpt: 'How solving 2-3 small coding problems every day helped me understand arrays, hash maps, and recursion better.',
    cover_image: '',
    tags: ['DSA', 'Python', 'Problem Solving'],
    reading_time: '5 min read',
    published_at: '2026-09-24',
    status: 'published',
    featured: false,
    author: { name: 'Abhinandan Kumar', avatar: '', role: 'BCA Student & Python Developer' },
    content: `## Consistency Beats Cramming\n\nWhen I started practicing DSA, hard problems felt overwhelming. Switching to a steady daily habit changed everything.\n\n### Three Steps That Worked for Me\n\n- **Understand the brute-force way first**: Always get a working answer before trying to make it faster.\n- **Draw it on paper**: Sketching pointers, stacks, or trees helps spot edge cases quickly.\n- **Review after 3 days**: Coming back to a solved problem checks whether I truly understood the logic.`,
  },
  {
    id: 'post-3',
    slug: 'clean-code-habits-for-beginners',
    title: '5 Simple Clean Code Habits Every Student Developer Should Try',
    excerpt: 'Clear names, short functions, and helpful comments make your projects easier for others and your future self to read.',
    cover_image: '',
    tags: ['Clean Code', 'Python', 'Tips'],
    reading_time: '4 min read',
    published_at: '2026-08-11',
    status: 'published',
    featured: false,
    author: { name: 'Abhinandan Kumar', avatar: '', role: 'BCA Student & Python Developer' },
    content: `## Code Is Read More Than It Is Written\n\nWhen you come back to a project two months later, clear code saves hours of confusion.\n\n### Simple Habits to Start Today\n\n1. **Use clear variable names**: Pick \`total_marks\` instead of \`tm\`.\n2. **Keep functions focused**: Each function should do one main job.\n3. **Handle bad input early**: Check edge cases right at the top of a function.\n4. **Write a short README**: Explain how to run the project in 3 simple steps.`,
  },
];

export const defaultTheme: ThemeSettings = {
  lightPreset: 'red',
  stylePreset: 'modern',
  darkPreset: 'dark',
  isDark: false,
  primaryColor: '#E53935',
  primaryHover: '#C62828',
  primaryLight: '#FFEBEE',
  fontFamily: 'DM Sans',
  borderRadius: 12,
  buttonStyle: 'pill',
  cardStyle: 'filled',
  shadowIntensity: 'medium',
  backgroundStyle: 'solid',
  navbarStyle: 'blur',
  scrollbarStyle: 'rounded',
  cursorStyle: 'default',
  animationSpeed: 'normal',
  animationsEnabled: true,
  glassEffect: true,
  allowVisitorCustomization: true,
  defaultMode: 'day',
  defaultAccent: 'red',
  customAccentHex: '',
  cardBorderEffect: 'accent',
  effects3dEnabled: true,
  hero3dEnabled: true,
  effectStrength: 'medium',
  designVariant: 'classic',
};

export const defaultSections: SectionVisibility = {
  hero: true,
  about: true,
  counters: true,
  skills: true,
  projects: true,
  blog: true,
  tech_stack: true,
  coding_profiles: true,
  github_activity: true,
  experience: true,
  journey: true,
  certificates: true,
  education: true,
  testimonials: true,
  resume: true,
  hire_me: true,
  contact: true,
  floating_action: true,
  live_info: true,
};

export const defaultSeo: SeoSettings = {
  title: 'Abhinandan Kumar — BCA Student & Aspiring Software Engineer',
  metaDescription:
    'Portfolio of Abhinandan Kumar, BCA student and aspiring software engineer skilled in Python, OOPs, Data Structures & Algorithms, and SQL.',
  ogTitle: 'Abhinandan Kumar — Developer Portfolio',
  ogDescription: 'Explore Python projects, coding problems, and technical skills of Abhinandan Kumar.',
  canonicalUrl: 'https://abhinandankumar.dev',
  keywords: 'Abhinandan Kumar, Python Developer, BCA Student, Software Engineer, Data Structures, OOPs, SQL',
  faviconUrl: '/favicon.ico',
};

export const defaultWidgets: WidgetSettings = {
  githubUsername: 'abhinandan169',
  githubEnabled: true,
  showCalendar: true,
  showStats: true,
  showStreak: true,
  showLanguages: true,
  liveInfoOnline: true,
  liveInfoVisitors: 18,
  liveInfoViews: 420,
  liveInfoLastUpdated: 'Today at 10:00 AM',
  liveInfoDismissible: true,
};

export const defaultAnalytics: AnalyticsData = {
  totalViews: 1420,
  resumeDownloads: 84,
  uniqueVisitors: 620,
  projectClicks: 410,
  viewsByDay: [
    { date: 'Mon', views: 80, visitors: 55 },
    { date: 'Tue', views: 110, visitors: 72 },
    { date: 'Wed', views: 140, visitors: 95 },
    { date: 'Thu', views: 180, visitors: 120 },
    { date: 'Fri', views: 220, visitors: 150 },
    { date: 'Sat', views: 190, visitors: 130 },
    { date: 'Sun', views: 210, visitors: 140 },
  ],
  devices: [
    { name: 'Desktop (Mac / Windows / Linux)', value: 65 },
    { name: 'Mobile (Android / iOS)', value: 30 },
    { name: 'Tablet', value: 5 },
  ],
  browsers: [
    { name: 'Chrome', value: 65 },
    { name: 'Firefox', value: 18 },
    { name: 'Safari', value: 12 },
    { name: 'Edge / Other', value: 5 },
  ],
  trafficSources: [
    { source: 'GitHub Repositories', visits: 520, percentage: 37 },
    { source: 'LinkedIn Inbound', visits: 410, percentage: 29 },
    { source: 'Direct / Portfolio Link', visits: 310, percentage: 22 },
    { source: 'Coding Communities', visits: 180, percentage: 12 },
  ],
};

// =============================================================================
// ROW MAPPERS (Snake_case DB rows <-> TypeScript Interfaces)
// =============================================================================

function mapProfileRows(pRow: any, rRow: any): Profile {
  return {
    name: pRow?.name ?? defaultProfile.name,
    role: pRow?.role ?? defaultProfile.role,
    intro: pRow?.intro ?? defaultProfile.intro,
    bio: pRow?.bio ?? defaultProfile.bio,
    typing_texts: Array.isArray(pRow?.typing_texts) ? pRow.typing_texts : defaultProfile.typing_texts,
    photo: pRow?.photo ?? '',
    logo_text: pRow?.logo_text ?? '</>',
    email: pRow?.email ?? defaultProfile.email,
    phone: pRow?.phone ?? '',
    location: pRow?.location ?? defaultProfile.location,
    available_for_hire: pRow?.available_for_hire ?? true,
    years_coding: pRow?.years_coding ?? '2+',
    projects_completed: pRow?.projects_completed ?? '12+',
    dsa_problems: pRow?.dsa_problems ?? '250+',
    github_username: pRow?.github_username ?? 'abhinandan169',
    footer_tagline: pRow?.footer_tagline ?? defaultProfile.footer_tagline,
    resume_url: rRow?.resume_url ?? '',
    resume_preview_image: rRow?.resume_preview_image ?? '',
    resume_file_name: rRow?.resume_file_name || 'Abhinandan_Kumar_Resume.pdf',
    resume_chips: Array.isArray(rRow?.resume_chips) ? rRow.resume_chips : defaultProfile.resume_chips,
    show_resume_chips: rRow?.show_resume_chips ?? true,
    resume_file_type: rRow?.resume_file_type ?? '',
    resume_file_size: rRow?.resume_file_size ?? '',
    resume_updated_at: rRow?.resume_updated_at ?? '',
  };
}

function mapAboutRow(row: any): AboutData {
  if (!row) return defaultAbout;
  return {
    bio: row.bio ?? defaultAbout.bio,
    cards: Array.isArray(row.cards) ? row.cards : defaultAbout.cards,
    ctaTitle: row.cta_title ?? defaultAbout.ctaTitle,
    ctaText: row.cta_text ?? defaultAbout.ctaText,
    images: Array.isArray(row.images) ? row.images : [],
    displayMode: row.display_mode === 'slider' ? 'slider' : 'single',
    status: row.status === 'draft' ? 'draft' : 'published',
  };
}

function mapTechStackRow(r: any): TechStackItem {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    iconCode: r.icon_code ?? 'TK',
    logoUrl: r.logo_url ?? '',
    desc: r.description ?? '',
    level: r.level ?? '',
    levelDots: r.level_dots ?? 4,
    order: r.sort_order ?? 0,
    status: r.status === 'draft' ? 'draft' : 'published',
  };
}

function mapCodingProfileRow(r: any): CodingProfile {
  return {
    id: r.id,
    platform: r.platform,
    handle: r.handle ?? '',
    rating: r.rating ?? '',
    metricLabel: r.metric_label ?? 'Problems Solved',
    detail: r.detail ?? '',
    badge: r.badge ?? '',
    brandColor: r.brand_color ?? '#E53935',
    url: r.url ?? '',
    iconName: r.icon_name ?? 'Code2',
    order: r.sort_order ?? 0,
    status: r.status === 'draft' ? 'draft' : 'published',
  };
}

function mapExperienceRow(r: any): Experience {
  return {
    id: r.id,
    role: r.role,
    company: r.company ?? '',
    employmentType: r.employment_type ?? '',
    location: r.location ?? '',
    startDate: r.start_date ?? '',
    endDate: r.end_date ?? '',
    currentlyWorking: Boolean(r.currently_working),
    period: r.period ?? '',
    description: r.description ?? '',
    technologies: Array.isArray(r.technologies) ? r.technologies : [],
    companyLogo: r.company_logo ?? '',
    achievements: Array.isArray(r.achievements) ? r.achievements : [],
    order: r.sort_order ?? 0,
    status: r.status === 'draft' ? 'draft' : 'published',
  };
}

function mapEducationRow(r: any): Education {
  return {
    id: r.id,
    degree: r.degree,
    college: r.college ?? '',
    university: r.university ?? '',
    year: r.year ?? '',
    gradeType: r.grade_type ?? '',
    gradeValue: r.grade_value ?? '',
    description: r.description ?? '',
    order: r.sort_order ?? 0,
    status: r.status === 'draft' ? 'draft' : 'published',
  };
}

function mapSeoRow(r: any): SeoSettings {
  if (!r) return defaultSeo;
  return {
    title: r.title ?? defaultSeo.title,
    metaDescription: r.meta_description ?? defaultSeo.metaDescription,
    ogTitle: r.og_title ?? defaultSeo.ogTitle,
    ogDescription: r.og_description ?? defaultSeo.ogDescription,
    canonicalUrl: r.canonical_url ?? defaultSeo.canonicalUrl,
    keywords: r.keywords ?? defaultSeo.keywords,
    faviconUrl: r.favicon_url ?? defaultSeo.faviconUrl,
  };
}

function mapAnalyticsRow(r: any): AnalyticsData {
  if (!r) return defaultAnalytics;
  return {
    totalViews: Number(r.total_views ?? 0),
    resumeDownloads: Number(r.resume_downloads ?? 0),
    uniqueVisitors: Number(r.unique_visitors ?? 0),
    projectClicks: Number(r.project_clicks ?? 0),
    viewsByDay: Array.isArray(r.views_by_day) && r.views_by_day.length ? r.views_by_day : defaultAnalytics.viewsByDay,
    devices: Array.isArray(r.devices) && r.devices.length ? r.devices : defaultAnalytics.devices,
    browsers: Array.isArray(r.browsers) && r.browsers.length ? r.browsers : defaultAnalytics.browsers,
    trafficSources:
      Array.isArray(r.traffic_sources) && r.traffic_sources.length
        ? r.traffic_sources
        : defaultAnalytics.trafficSources,
  };
}

async function logActivitySafe(action: string, entity: string, details: string): Promise<void> {
  if (!isSupabaseConfigured) return;
  try {
    await supabase.from('activity_logs').insert({
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      action,
      entity,
      details,
      timestamp: new Date().toISOString(),
    });
  } catch {
    // non-fatal audit log
  }
}

// =============================================================================
// REAL ASYNC SUPABASE DATA LAYER
// =============================================================================

export const api = {
  // ---- PROFILE & RESUME (Singletons id = 1) ----
  getProfile: async (): Promise<Profile> => {
    if (!isSupabaseConfigured) return defaultProfile;
    const [pRes, rRes] = await Promise.all([
      supabase.from('profile').select('*').eq('id', 1).maybeSingle(),
      supabase.from('resume').select('*').eq('id', 1).maybeSingle(),
    ]);
    if (pRes.error) throw new Error(`Failed to load profile: ${pRes.error.message}`);
    if (rRes.error) throw new Error(`Failed to load resume settings: ${rRes.error.message}`);
    if (!pRes.data && !rRes.data) return defaultProfile;
    return mapProfileRows(pRes.data, rRes.data);
  },

  updateProfile: async (data: Partial<Profile>): Promise<Profile> => {
    assertSupabaseConfigured();
    const existing = await api.getProfile();
    const merged: Profile = { ...existing, ...data };

    const { error: pErr } = await supabase.from('profile').upsert(
      {
        id: 1,
        name: merged.name,
        role: merged.role,
        intro: merged.intro,
        bio: merged.bio,
        typing_texts: merged.typing_texts,
        photo: merged.photo,
        logo_text: merged.logo_text,
        email: merged.email,
        phone: merged.phone,
        location: merged.location,
        available_for_hire: merged.available_for_hire,
        years_coding: merged.years_coding,
        projects_completed: merged.projects_completed,
        dsa_problems: merged.dsa_problems,
        github_username: merged.github_username || 'abhinandan169',
        footer_tagline: merged.footer_tagline || '',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (pErr) throw new Error(`Failed to save profile: ${pErr.message}`);

    if (existing.photo && existing.photo !== merged.photo) {
      await deleteStorageFileByUrl(existing.photo);
    }

    await logActivitySafe('Profile Updated', 'Profile', `Updated profile details for ${merged.name}`);
    return merged;
  },

  updateResume: async (data: Partial<Profile>): Promise<Profile> => {
    assertSupabaseConfigured();
    const existing = await api.getProfile();
    const merged: Profile = { ...existing, ...data };

    const { error: rErr } = await supabase.from('resume').upsert(
      {
        id: 1,
        resume_url: merged.resume_url ?? '',
        resume_preview_image: merged.resume_preview_image ?? '',
        resume_file_name: merged.resume_file_name || 'Abhinandan_Kumar_Resume.pdf',
        resume_chips: merged.resume_chips ?? ['Skills', 'Projects', 'Education', 'Certificates'],
        show_resume_chips: merged.show_resume_chips ?? true,
        resume_file_type: merged.resume_file_type ?? '',
        resume_file_size: merged.resume_file_size ?? '',
        resume_updated_at: merged.resume_updated_at ?? '',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (rErr) throw new Error(`Failed to save resume: ${rErr.message}`);

    if (existing.resume_url && existing.resume_url !== merged.resume_url) {
      await deleteStorageFileByUrl(existing.resume_url);
    }
    if (
      existing.resume_preview_image &&
      existing.resume_preview_image !== merged.resume_preview_image
    ) {
      await deleteStorageFileByUrl(existing.resume_preview_image);
    }

    await logActivitySafe('Resume Updated', 'Resume', 'Saved resume PDF, preview image, or download metadata');
    return merged;
  },

  // ---- ABOUT (Singleton id = 1) ----
  getAbout: async (): Promise<AboutData> => {
    if (!isSupabaseConfigured) return defaultAbout;
    const { data, error } = await supabase.from('about').select('*').eq('id', 1).maybeSingle();
    if (error) throw new Error(`Failed to load about section: ${error.message}`);
    return mapAboutRow(data);
  },

  updateAbout: async (data: Partial<AboutData>): Promise<AboutData> => {
    assertSupabaseConfigured();
    const existing = await api.getAbout();
    const merged: AboutData = { ...existing, ...data };
    const { error } = await supabase.from('about').upsert(
      {
        id: 1,
        bio: merged.bio,
        cards: merged.cards,
        cta_title: merged.ctaTitle,
        cta_text: merged.ctaText,
        images: merged.images,
        display_mode: merged.displayMode,
        status: merged.status || 'published',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save about section: ${error.message}`);

    const retainedUrls = new Set(merged.images.map((img) => img.url));
    for (const oldImg of existing.images) {
      if (oldImg.url && !retainedUrls.has(oldImg.url)) {
        await deleteStorageFileByUrl(oldImg.url);
      }
    }

    await logActivitySafe('About Updated', 'About', 'Updated About section bio, cards, or photos');
    return merged;
  },

  // ---- SKILLS ----
  getSkills: async (): Promise<Skill[]> => {
    if (!isSupabaseConfigured) return defaultSkills;
    const { data, error } = await supabase
      .from('skills')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(`Failed to load skills: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      level: Number(r.level),
      status: r.status === 'draft' ? 'draft' : 'published',
      icon: r.icon || '',
    }));
  },

  saveSkill: async (skill: Skill): Promise<Skill[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('skills').upsert(
      {
        id: skill.id || Date.now().toString(),
        name: skill.name,
        category: skill.category,
        level: Number(skill.level),
        status: skill.status || 'published',
        icon: skill.icon || '',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save skill: ${error.message}`);
    await logActivitySafe('Saved Skill', 'Skills', `Saved skill: ${skill.name}`);
    return api.getSkills();
  },

  deleteSkill: async (id: string): Promise<Skill[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('skills').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete skill: ${error.message}`);
    await logActivitySafe('Deleted Skill', 'Skills', `Removed skill #${id}`);
    return api.getSkills();
  },

  // ---- TECH STACK & CURRENTLY LEARNING ----
  getTechStack: async (): Promise<TechStackItem[]> => {
    if (!isSupabaseConfigured) return defaultTechStack;
    const { data, error } = await supabase
      .from('tech_stack')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(`Failed to load tech stack: ${error.message}`);
    return (data || []).map(mapTechStackRow);
  },

  saveTechStackItem: async (item: TechStackItem): Promise<TechStackItem[]> => {
    assertSupabaseConfigured();
    const id = item.id || `ts-${Date.now()}`;
    const { data: prev } = await supabase
      .from('tech_stack')
      .select('logo_url')
      .eq('id', id)
      .maybeSingle();

    const { error } = await supabase.from('tech_stack').upsert(
      {
        id,
        name: item.name,
        category: item.category,
        icon_code: item.iconCode || 'TK',
        logo_url: item.logoUrl || '',
        description: item.desc || '',
        level: item.level || '',
        level_dots: item.levelDots ?? 4,
        sort_order: item.order ?? 0,
        status: item.status || 'published',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save tech stack item: ${error.message}`);
    if (prev?.logo_url && prev.logo_url !== (item.logoUrl || '')) {
      await deleteStorageFileByUrl(prev.logo_url);
    }
    await logActivitySafe('Tech Stack Saved', 'Tech Stack', `Saved ${item.name}`);
    return api.getTechStack();
  },

  deleteTechStackItem: async (id: string): Promise<TechStackItem[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('tech_stack').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete tech stack item: ${error.message}`);
    await logActivitySafe('Tech Stack Deleted', 'Tech Stack', `Removed item #${id}`);
    return api.getTechStack();
  },

  getCurrentlyLearning: async (): Promise<string[]> => {
    if (!isSupabaseConfigured) return defaultCurrentlyLearning;
    const { data, error } = await supabase
      .from('profile')
      .select('currently_learning')
      .eq('id', 1)
      .maybeSingle();
    if (error) throw new Error(`Failed to load currently learning: ${error.message}`);
    if (!data || !Array.isArray(data.currently_learning)) return defaultCurrentlyLearning;
    return data.currently_learning;
  },

  updateCurrentlyLearning: async (items: string[]): Promise<string[]> => {
    assertSupabaseConfigured();
    const clean = items.map((s) => s.trim()).filter(Boolean);
    const { error } = await supabase
      .from('profile')
      .update({ currently_learning: clean, updated_at: new Date().toISOString() })
      .eq('id', 1);
    if (error) throw new Error(`Failed to update currently learning: ${error.message}`);
    await logActivitySafe('Learning List Updated', 'Tech Stack', 'Updated currently learning topics');
    return clean;
  },

  // ---- CODING PROFILES ----
  getCodingProfiles: async (): Promise<CodingProfile[]> => {
    if (!isSupabaseConfigured) return defaultCodingProfiles;
    const { data, error } = await supabase
      .from('coding_profiles')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(`Failed to load coding profiles: ${error.message}`);
    return (data || []).map(mapCodingProfileRow);
  },

  saveCodingProfile: async (item: CodingProfile): Promise<CodingProfile[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('coding_profiles').upsert(
      {
        id: item.id || `cp-${Date.now()}`,
        platform: item.platform,
        handle: item.handle,
        rating: item.rating,
        metric_label: item.metricLabel,
        detail: item.detail,
        badge: item.badge,
        brand_color: item.brandColor || '#E53935',
        url: item.url,
        icon_name: item.iconName || 'Code2',
        sort_order: item.order ?? 0,
        status: item.status || 'published',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save coding profile: ${error.message}`);
    await logActivitySafe('Coding Profile Saved', 'Coding Profiles', `Saved ${item.platform}`);
    return api.getCodingProfiles();
  },

  deleteCodingProfile: async (id: string): Promise<CodingProfile[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('coding_profiles').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete coding profile: ${error.message}`);
    await logActivitySafe('Coding Profile Deleted', 'Coding Profiles', `Removed profile #${id}`);
    return api.getCodingProfiles();
  },

  // ---- PROJECTS ----
  getProjects: async (): Promise<Project[]> => {
    if (!isSupabaseConfigured) return defaultProjects;
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('pinned', { ascending: false })
      .order('sort_order', { ascending: true });
    if (error) throw new Error(`Failed to load projects: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      description: r.description ?? '',
      category: r.category ?? 'Python',
      role: r.role ?? '',
      duration: r.duration ?? '',
      tech: Array.isArray(r.tech) ? r.tech : [],
      image: r.image ?? '',
      preview_video: r.preview_video ?? '',
      preview_gif: r.preview_gif ?? '',
      github_url: r.github_url ?? '',
      live_url: r.live_url ?? '',
      pinned: Boolean(r.pinned),
      hidden: Boolean(r.hidden),
      status: r.status === 'draft' ? 'draft' : 'published',
      date: r.date ?? '',
      highlights: Array.isArray(r.highlights) ? r.highlights : [],
      problem: r.problem ?? '',
      solution: r.solution ?? '',
      features: Array.isArray(r.features) ? r.features : [],
      challenges: r.challenges ?? '',
      learnings: r.learnings ?? '',
      gallery: Array.isArray(r.gallery) ? r.gallery : [],
    }));
  },

  saveProject: async (project: Project): Promise<Project[]> => {
    assertSupabaseConfigured();
    const id = project.id || Date.now().toString();
    const { data: prev } = await supabase
      .from('projects')
      .select('image,preview_video,preview_gif')
      .eq('id', id)
      .maybeSingle();

    const slug =
      project.slug?.trim() ||
      project.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      `project-${id}`;

    const { error } = await supabase.from('projects').upsert(
      {
        id,
        slug,
        title: project.title,
        description: project.description || '',
        category: project.category || 'Python',
        role: project.role || '',
        duration: project.duration || '',
        tech: project.tech || [],
        image: project.image || '',
        preview_video: project.preview_video || '',
        preview_gif: project.preview_gif || '',
        github_url: project.github_url || '',
        live_url: project.live_url || '',
        pinned: Boolean(project.pinned),
        hidden: Boolean(project.hidden),
        status: project.status || 'published',
        date: project.date || '',
        highlights: project.highlights || [],
        problem: project.problem || '',
        solution: project.solution || '',
        features: project.features || [],
        challenges: project.challenges || '',
        learnings: project.learnings || '',
        gallery: project.gallery || [],
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save project: ${error.message}`);

    if (prev) {
      if (prev.image && prev.image !== (project.image || '')) {
        await deleteStorageFileByUrl(prev.image);
      }
      if (prev.preview_video && prev.preview_video !== (project.preview_video || '')) {
        await deleteStorageFileByUrl(prev.preview_video);
      }
      if (prev.preview_gif && prev.preview_gif !== (project.preview_gif || '')) {
        await deleteStorageFileByUrl(prev.preview_gif);
      }
    }

    await logActivitySafe('Saved Project', 'Projects', `Saved project: ${project.title}`);
    return api.getProjects();
  },

  deleteProject: async (id: string): Promise<Project[]> => {
    assertSupabaseConfigured();
    const { data: existing } = await supabase.from('projects').select('image,preview_video,preview_gif').eq('id', id).maybeSingle();
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete project: ${error.message}`);
    if (existing) {
      await Promise.all([
        deleteStorageFileByUrl(existing.image),
        deleteStorageFileByUrl(existing.preview_video),
        deleteStorageFileByUrl(existing.preview_gif),
      ]);
    }
    await logActivitySafe('Deleted Project', 'Projects', `Removed project #${id}`);
    return api.getProjects();
  },

  // ---- BLOG POSTS ----
  getBlogPosts: async (): Promise<BlogPost[]> => {
    if (!isSupabaseConfigured) return defaultBlogPosts;
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .order('published_at', { ascending: false });
    if (error) throw new Error(`Failed to load blog posts: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt ?? '',
      content: r.content ?? '',
      cover_image: r.cover_image ?? '',
      tags: Array.isArray(r.tags) ? r.tags : [],
      reading_time: r.reading_time ?? '4 min read',
      published_at: r.published_at ?? '',
      updated_at: r.updated_at_text ?? '',
      author: r.author || { name: 'Abhinandan Kumar', avatar: '', role: 'Software Engineer' },
      featured: Boolean(r.featured),
      status: r.status === 'draft' ? 'draft' : 'published',
    }));
  },

  saveBlogPost: async (post: BlogPost): Promise<BlogPost[]> => {
    assertSupabaseConfigured();
    const id = post.id || `post-${Date.now()}`;
    const { data: prev } = await supabase
      .from('blog_posts')
      .select('cover_image')
      .eq('id', id)
      .maybeSingle();

    const slug =
      post.slug?.trim() ||
      post.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      id;

    const { error } = await supabase.from('blog_posts').upsert(
      {
        id,
        slug,
        title: post.title,
        excerpt: post.excerpt || '',
        content: post.content || '',
        cover_image: post.cover_image || '',
        tags: post.tags || [],
        reading_time: post.reading_time || '4 min read',
        published_at: post.published_at || new Date().toISOString().split('T')[0],
        updated_at_text: post.updated_at || new Date().toISOString().split('T')[0],
        author: post.author || { name: 'Abhinandan Kumar', avatar: '', role: 'Software Engineer' },
        featured: Boolean(post.featured),
        status: post.status || 'published',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save blog post: ${error.message}`);

    if (prev?.cover_image && prev.cover_image !== (post.cover_image || '')) {
      await deleteStorageFileByUrl(prev.cover_image);
    }

    await logActivitySafe('Saved Blog Post', 'Blog', `Saved article: ${post.title}`);
    return api.getBlogPosts();
  },

  deleteBlogPost: async (id: string): Promise<BlogPost[]> => {
    assertSupabaseConfigured();
    const { data: existing } = await supabase.from('blog_posts').select('cover_image').eq('id', id).maybeSingle();
    const { error } = await supabase.from('blog_posts').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete blog post: ${error.message}`);
    if (existing?.cover_image) {
      await deleteStorageFileByUrl(existing.cover_image);
    }
    await logActivitySafe('Deleted Blog Post', 'Blog', `Deleted article #${id}`);
    return api.getBlogPosts();
  },

  // ---- EXPERIENCE ----
  getExperience: async (): Promise<Experience[]> => {
    if (!isSupabaseConfigured) return defaultExperience;
    const { data, error } = await supabase
      .from('experience')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(`Failed to load experience: ${error.message}`);
    return (data || []).map(mapExperienceRow);
  },

  saveExperience: async (exp: Experience): Promise<Experience[]> => {
    assertSupabaseConfigured();
    const id = exp.id || Date.now().toString();
    const { data: prev } = await supabase
      .from('experience')
      .select('company_logo')
      .eq('id', id)
      .maybeSingle();

    const { error } = await supabase.from('experience').upsert(
      {
        id,
        role: exp.role,
        company: exp.company,
        employment_type: exp.employmentType || '',
        location: exp.location || '',
        start_date: exp.startDate || '',
        end_date: exp.endDate || '',
        currently_working: Boolean(exp.currentlyWorking),
        period: exp.period || '',
        description: exp.description || '',
        technologies: exp.technologies || [],
        company_logo: exp.companyLogo || '',
        achievements: exp.achievements || [],
        sort_order: exp.order ?? 0,
        status: exp.status || 'published',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save experience: ${error.message}`);
    if (prev?.company_logo && prev.company_logo !== (exp.companyLogo || '')) {
      await deleteStorageFileByUrl(prev.company_logo);
    }
    await logActivitySafe('Saved Experience', 'Experience', `Updated experience at ${exp.company}`);
    return api.getExperience();
  },

  deleteExperience: async (id: string): Promise<Experience[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('experience').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete experience: ${error.message}`);
    await logActivitySafe('Deleted Experience', 'Experience', `Removed role #${id}`);
    return api.getExperience();
  },

  // ---- EDUCATION ----
  getEducation: async (): Promise<Education[]> => {
    if (!isSupabaseConfigured) return defaultEducation;
    const { data, error } = await supabase
      .from('education')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(`Failed to load education: ${error.message}`);
    return (data || []).map(mapEducationRow);
  },

  saveEducation: async (edu: Education): Promise<Education[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('education').upsert(
      {
        id: edu.id || Date.now().toString(),
        degree: edu.degree,
        college: edu.college || edu.institution || '',
        university: edu.university || '',
        year: edu.year || edu.period || '',
        grade_type: edu.gradeType || '',
        grade_value: edu.gradeValue || edu.grade || '',
        description: edu.description || '',
        sort_order: edu.order ?? 0,
        status: edu.status || 'published',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save education: ${error.message}`);
    await logActivitySafe('Saved Education', 'Education', `Updated degree: ${edu.degree}`);
    return api.getEducation();
  },

  deleteEducation: async (id: string): Promise<Education[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('education').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete education: ${error.message}`);
    await logActivitySafe('Deleted Education', 'Education', `Removed education #${id}`);
    return api.getEducation();
  },

  // ---- CERTIFICATES ----
  getCertificates: async (): Promise<Certificate[]> => {
    if (!isSupabaseConfigured) return defaultCertificates;
    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(`Failed to load certificates: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      title: r.title,
      issuer: r.issuer ?? '',
      issue_date: r.issue_date ?? '',
      credential_url: r.credential_url ?? '',
      image: r.image ?? '',
      status: r.status === 'draft' ? 'draft' : 'published',
    }));
  },

  saveCertificate: async (cert: Certificate): Promise<Certificate[]> => {
    assertSupabaseConfigured();
    const id = cert.id || Date.now().toString();
    const { data: prev } = await supabase
      .from('certificates')
      .select('image')
      .eq('id', id)
      .maybeSingle();

    const { error } = await supabase.from('certificates').upsert(
      {
        id,
        title: cert.title,
        issuer: cert.issuer,
        issue_date: cert.issue_date,
        credential_url: cert.credential_url || '',
        image: cert.image || '',
        status: cert.status || 'published',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save certificate: ${error.message}`);
    if (prev?.image && prev.image !== (cert.image || '')) {
      await deleteStorageFileByUrl(prev.image);
    }
    await logActivitySafe('Saved Certificate', 'Certificates', `Saved certificate: ${cert.title}`);
    return api.getCertificates();
  },

  deleteCertificate: async (id: string): Promise<Certificate[]> => {
    assertSupabaseConfigured();
    const { data: existing } = await supabase.from('certificates').select('image').eq('id', id).maybeSingle();
    const { error } = await supabase.from('certificates').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete certificate: ${error.message}`);
    if (existing?.image) {
      await deleteStorageFileByUrl(existing.image);
    }
    await logActivitySafe('Deleted Certificate', 'Certificates', `Removed certificate #${id}`);
    return api.getCertificates();
  },

  // ---- TESTIMONIALS ----
  getTestimonials: async (): Promise<Testimonial[]> => {
    if (!isSupabaseConfigured) return defaultTestimonials;
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(`Failed to load testimonials: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      role: r.role ?? '',
      company: r.company ?? '',
      avatar: r.avatar ?? '',
      content: r.content ?? '',
      rating: Number(r.rating ?? 5),
      status: r.status === 'draft' ? 'draft' : 'published',
    }));
  },

  saveTestimonial: async (t: Testimonial): Promise<Testimonial[]> => {
    assertSupabaseConfigured();
    const id = t.id || Date.now().toString();
    const { data: prev } = await supabase
      .from('testimonials')
      .select('avatar')
      .eq('id', id)
      .maybeSingle();

    const { error } = await supabase.from('testimonials').upsert(
      {
        id,
        name: t.name,
        role: t.role,
        company: t.company,
        avatar: t.avatar || '',
        content: t.content,
        rating: Number(t.rating ?? 5),
        status: t.status || 'published',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save testimonial: ${error.message}`);
    if (prev?.avatar && prev.avatar !== (t.avatar || '')) {
      await deleteStorageFileByUrl(prev.avatar);
    }
    await logActivitySafe('Saved Testimonial', 'Testimonials', `Updated testimonial from ${t.name}`);
    return api.getTestimonials();
  },

  deleteTestimonial: async (id: string): Promise<Testimonial[]> => {
    assertSupabaseConfigured();
    const { data: existing } = await supabase.from('testimonials').select('avatar').eq('id', id).maybeSingle();
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete testimonial: ${error.message}`);
    if (existing?.avatar) {
      await deleteStorageFileByUrl(existing.avatar);
    }
    await logActivitySafe('Deleted Testimonial', 'Testimonials', `Removed testimonial #${id}`);
    return api.getTestimonials();
  },

  // ---- COUNTERS ----
  getCounters: async (): Promise<Counter[]> => {
    if (!isSupabaseConfigured) return defaultCounters;
    const { data, error } = await supabase
      .from('counters')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(`Failed to load counters: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      label: r.label,
      value: Number(r.value ?? 0),
      prefix: r.prefix ?? '',
      suffix: r.suffix ?? '',
      icon_name: r.icon_name ?? 'Code2',
      status: r.status === 'draft' ? 'draft' : 'published',
    }));
  },

  saveCounter: async (c: Counter): Promise<Counter[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('counters').upsert(
      {
        id: c.id || Date.now().toString(),
        label: c.label,
        value: Number(c.value ?? 0),
        prefix: c.prefix || '',
        suffix: c.suffix || '',
        icon_name: c.icon_name || 'Code2',
        status: c.status || 'published',
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save counter: ${error.message}`);
    await logActivitySafe('Saved Counter', 'Counters', `Saved counter: ${c.label}`);
    return api.getCounters();
  },

  deleteCounter: async (id: string): Promise<Counter[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('counters').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete counter: ${error.message}`);
    await logActivitySafe('Deleted Counter', 'Counters', `Removed counter #${id}`);
    return api.getCounters();
  },

  // ---- SOCIAL LINKS ----
  getSocialLinks: async (): Promise<SocialLink[]> => {
    if (!isSupabaseConfigured) return defaultSocialLinks;
    const { data, error } = await supabase
      .from('social_links')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(`Failed to load social links: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      platform: r.platform,
      label: r.label,
      url: r.url ?? '',
      icon: r.icon ?? 'Globe',
      enabled: Boolean(r.enabled),
    }));
  },

  updateSocialLinks: async (links: SocialLink[]): Promise<SocialLink[]> => {
    assertSupabaseConfigured();
    const rows = links.map((l, idx) => ({
      id: l.id,
      platform: l.platform,
      label: l.label,
      url: l.url,
      icon: l.icon,
      enabled: Boolean(l.enabled),
      sort_order: idx + 1,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await supabase.from('social_links').upsert(rows, { onConflict: 'id' });
    if (error) throw new Error(`Failed to save social links: ${error.message}`);
    await logActivitySafe('Social Links Updated', 'Social Links', 'Modified public social connections');
    return api.getSocialLinks();
  },

  saveSocialLink: async (link: SocialLink): Promise<SocialLink[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('social_links').upsert(
      {
        id: link.id || Date.now().toString(),
        platform: link.platform,
        label: link.label,
        url: link.url,
        icon: link.icon || 'Globe',
        enabled: Boolean(link.enabled),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save social link: ${error.message}`);
    await logActivitySafe('Social Link Saved', 'Social Links', `Saved ${link.label}`);
    return api.getSocialLinks();
  },

  deleteSocialLink: async (id: string): Promise<SocialLink[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('social_links').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete social link: ${error.message}`);
    await logActivitySafe('Social Link Deleted', 'Social Links', `Removed link #${id}`);
    return api.getSocialLinks();
  },

  // ---- MESSAGES ----
  getMessages: async (): Promise<Message[]> => {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('date', { ascending: false });
    if (error) throw new Error(`Failed to load messages: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      subject: r.subject ?? 'Portfolio Inquiry',
      message: r.message,
      date: r.date,
      read: Boolean(r.read),
      starred: Boolean(r.starred),
    }));
  },

  addMessage: async (msg: Omit<Message, 'id' | 'date' | 'read' | 'starred'>): Promise<Message> => {
    assertSupabaseConfigured();
    const newMsg: Message = {
      ...msg,
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: new Date().toISOString(),
      read: false,
      starred: false,
    };
    const { error } = await supabase.from('messages').insert({
      id: newMsg.id,
      name: newMsg.name.trim(),
      email: newMsg.email.trim(),
      subject: (newMsg.subject || 'Portfolio Inquiry').trim(),
      message: newMsg.message.trim(),
      date: newMsg.date,
      read: false,
      starred: false,
    });
    if (error) throw new Error(`Could not send message: ${error.message}`);
    return newMsg;
  },

  updateMessageStatus: async (id: string, updates: Partial<Message>): Promise<Message[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('messages').update(updates).eq('id', id);
    if (error) throw new Error(`Failed to update message: ${error.message}`);
    return api.getMessages();
  },

  deleteMessage: async (id: string): Promise<Message[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('messages').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete message: ${error.message}`);
    await logActivitySafe('Deleted Message', 'Messages', `Deleted message #${id}`);
    return api.getMessages();
  },

  // ---- NOTIFICATIONS ----
  getNotifications: async (): Promise<NotificationItem[]> => {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('date', { ascending: false });
    if (error) throw new Error(`Failed to load notifications: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      title: r.title,
      message: r.message,
      date: r.date,
      read: Boolean(r.read),
      type: r.type || 'system',
    }));
  },

  markNotificationRead: async (id: string): Promise<NotificationItem[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('notifications').update({ read: true }).eq('id', id);
    if (error) throw new Error(`Failed to mark notification read: ${error.message}`);
    return api.getNotifications();
  },

  markAllNotificationsRead: async (): Promise<NotificationItem[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('notifications').update({ read: true }).eq('read', false);
    if (error) throw new Error(`Failed to mark all notifications read: ${error.message}`);
    return api.getNotifications();
  },

  deleteNotification: async (id: string): Promise<NotificationItem[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('notifications').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete notification: ${error.message}`);
    return api.getNotifications();
  },

  clearNotifications: async (): Promise<void> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('notifications').delete().neq('id', '');
    if (error) throw new Error(`Failed to clear notifications: ${error.message}`);
  },

  // ---- MEDIA LIBRARY ----
  getMedia: async (): Promise<MediaItem[]> => {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('media')
      .select('*')
      .order('uploaded_at', { ascending: false });
    if (error) throw new Error(`Failed to load media library: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      url: r.url,
      storagePath: r.storage_path || '',
      size: r.size || '0 KB',
      uploaded_at: r.uploaded_at,
    }));
  },

  uploadMedia: async (name: string, url: string, size = '1.0 MB', storagePath = ''): Promise<MediaItem[]> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('media').insert({
      id: `media_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      url,
      storage_path: storagePath,
      size,
      uploaded_at: new Date().toISOString(),
    });
    if (error) throw new Error(`Failed to record media item: ${error.message}`);
    await logActivitySafe('Uploaded Asset', 'Media Library', `Added ${name} to media library`);
    return api.getMedia();
  },

  deleteMedia: async (id: string): Promise<MediaItem[]> => {
    assertSupabaseConfigured();
    const { data: existing } = await supabase.from('media').select('url,storage_path').eq('id', id).maybeSingle();
    const { error } = await supabase.from('media').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete media record: ${error.message}`);
    if (existing?.url) {
      await deleteStorageFileByUrl(existing.url);
    }
    await logActivitySafe('Deleted Asset', 'Media Library', `Removed asset #${id}`);
    return api.getMedia();
  },

  // ---- THEME (Singleton id = 1) ----
  getTheme: async (): Promise<ThemeSettings> => {
    if (!isSupabaseConfigured) return defaultTheme;
    const { data, error } = await supabase.from('theme').select('*').eq('id', 1).maybeSingle();
    if (error) throw new Error(`Failed to load theme: ${error.message}`);
    if (!data) return defaultTheme;
    const settings = ((data.settings || {}) as Partial<ThemeSettings>);
    const hero3dEnabled =
      typeof data.hero_3d_enabled === 'boolean'
        ? data.hero_3d_enabled
        : settings.hero3dEnabled ?? settings.effects3dEnabled ?? defaultTheme.hero3dEnabled;
    const effectStrength =
      data.effect_strength === 'low' ||
      data.effect_strength === 'medium' ||
      data.effect_strength === 'high'
        ? data.effect_strength
        : settings.effectStrength || defaultTheme.effectStrength;
    const rawBorderEffect = settings.cardBorderEffect as string | undefined;
    const normalizedBorderEffect =
      rawBorderEffect === 'accent' ||
      rawBorderEffect === 'prism' ||
      rawBorderEffect === 'simple' ||
      rawBorderEffect === 'off'
        ? rawBorderEffect
        : rawBorderEffect
        ? 'prism'
        : defaultTheme.cardBorderEffect;
    const designVariant =
      settings.designVariant === 'editorial' ? 'editorial' : defaultTheme.designVariant;
    const monoFontFamily =
      settings.monoFontFamily === 'IBM Plex Mono' ||
      settings.monoFontFamily === 'JetBrains Mono' ||
      settings.monoFontFamily === 'Same as site'
        ? settings.monoFontFamily
        : designVariant === 'editorial'
        ? 'IBM Plex Mono'
        : defaultTheme.monoFontFamily;
    return {
      ...defaultTheme,
      ...settings,
      cardBorderEffect: normalizedBorderEffect,
      hero3dEnabled,
      effectStrength,
      designVariant,
      monoFontFamily,
    };
  },

  updateTheme: async (theme: ThemeSettings): Promise<ThemeSettings> => {
    assertSupabaseConfigured();
    const now = new Date().toISOString();
    const fullPayload = {
      id: 1,
      settings: theme,
      hero_3d_enabled: theme.hero3dEnabled !== false,
      effect_strength: theme.effectStrength || 'medium',
      updated_at: now,
    };

    const { error } = await supabase.from('theme').upsert(fullPayload, { onConflict: 'id' });
    if (error) {
      const msg = (error.message || '').toLowerCase();
      const missingCol =
        error.code === '42703' ||
        error.code === 'PGRST204' ||
        msg.includes('hero_3d_enabled') ||
        msg.includes('effect_strength');
      if (missingCol) {
        const { error: fallbackErr } = await supabase.from('theme').upsert(
          { id: 1, settings: theme, updated_at: now },
          { onConflict: 'id' }
        );
        if (fallbackErr) throw new Error(`Failed to save theme settings: ${fallbackErr.message}`);
      } else {
        throw new Error(`Failed to save theme settings: ${error.message}`);
      }
    }

    await logActivitySafe(
      'Theme Changed',
      'Appearance',
      `Applied design ${theme.designVariant || 'classic'}, accent ${theme.defaultAccent || theme.lightPreset}, mode ${theme.defaultMode || (theme.isDark ? 'night' : 'day')}`
    );
    return theme;
  },

  // ---- SECTIONS (Singleton id = 1) ----
  getSectionVisibility: async (): Promise<SectionVisibility> => {
    if (!isSupabaseConfigured) return defaultSections;
    const { data, error } = await supabase.from('sections').select('visibility').eq('id', 1).maybeSingle();
    if (error) throw new Error(`Failed to load section visibility: ${error.message}`);
    if (!data?.visibility) return defaultSections;
    return { ...defaultSections, ...(data.visibility as Partial<SectionVisibility>) };
  },

  updateSectionVisibility: async (sections: SectionVisibility): Promise<SectionVisibility> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('sections').upsert(
      {
        id: 1,
        visibility: sections,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save section visibility: ${error.message}`);
    await logActivitySafe('Visibility Saved', 'Sections', 'Updated public portfolio section visibility');
    return sections;
  },

  // ---- SEO (Singleton id = 1) ----
  getSeo: async (): Promise<SeoSettings> => {
    if (!isSupabaseConfigured) return defaultSeo;
    const { data, error } = await supabase.from('seo').select('*').eq('id', 1).maybeSingle();
    if (error) throw new Error(`Failed to load SEO metadata: ${error.message}`);
    return mapSeoRow(data);
  },

  updateSeo: async (seo: SeoSettings): Promise<SeoSettings> => {
    assertSupabaseConfigured();
    const existing = await api.getSeo();
    const { error } = await supabase.from('seo').upsert(
      {
        id: 1,
        title: seo.title,
        meta_description: seo.metaDescription,
        og_title: seo.ogTitle,
        og_description: seo.ogDescription,
        canonical_url: seo.canonicalUrl,
        keywords: seo.keywords,
        favicon_url: seo.faviconUrl,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save SEO metadata: ${error.message}`);
    if (existing.faviconUrl && existing.faviconUrl !== seo.faviconUrl) {
      await deleteStorageFileByUrl(existing.faviconUrl);
    }
    await logActivitySafe('SEO Updated', 'SEO', 'Updated page title, meta tags & OpenGraph details');
    return seo;
  },

  // ---- WIDGETS (Singleton id = 1) ----
  getWidgets: async (): Promise<WidgetSettings> => {
    if (!isSupabaseConfigured) return defaultWidgets;
    const { data, error } = await supabase.from('widgets').select('settings').eq('id', 1).maybeSingle();
    if (error) throw new Error(`Failed to load widgets: ${error.message}`);
    if (!data?.settings) return defaultWidgets;
    return { ...defaultWidgets, ...(data.settings as Partial<WidgetSettings>) };
  },

  updateWidgets: async (widgets: WidgetSettings): Promise<WidgetSettings> => {
    assertSupabaseConfigured();
    const { error } = await supabase.from('widgets').upsert(
      {
        id: 1,
        settings: widgets,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw new Error(`Failed to save widget settings: ${error.message}`);
    await logActivitySafe('Widgets Updated', 'Widgets', 'Saved GitHub & Live Info card settings');
    return widgets;
  },

  // ---- ANALYTICS & TRACKING ----
  getAnalytics: async (): Promise<AnalyticsData> => {
    if (!isSupabaseConfigured) return defaultAnalytics;
    const { data, error } = await supabase.from('analytics').select('*').eq('id', 1).maybeSingle();
    if (error) throw new Error(`Failed to load analytics: ${error.message}`);
    return mapAnalyticsRow(data);
  },

  trackEvent: async (type: 'view' | 'resume' | 'project_click', _detail?: string): Promise<void> => {
    if (!isSupabaseConfigured) return;
    try {
      await supabase.rpc('track_portfolio_event', { event_type: type });
    } catch {
      // Analytics failures should never interrupt visitor UX
    }
  },

  // ---- ACTIVITY LOGS ----
  getActivityLogs: async (): Promise<ActivityLogItem[]> => {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(100);
    if (error) throw new Error(`Failed to load activity logs: ${error.message}`);
    return (data || []).map((r: any) => ({
      id: r.id,
      action: r.action,
      entity: r.entity,
      details: r.details,
      timestamp: r.timestamp,
    }));
  },

  addActivityLog: async (action: string, entity: string, details: string): Promise<void> => {
    await logActivitySafe(action, entity, details);
  },

  // ---- REAL SUPABASE AUTHENTICATION ----
  login: async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (!isSupabaseConfigured) {
      return {
        success: false,
        error: 'Backend not connected. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { success: false, error: error.message };
    }
    if (!data.session) {
      return { success: false, error: 'Authentication failed: no active session returned.' };
    }
    await logActivitySafe('Admin Sign In', 'Auth', `Signed in as ${data.user?.email || email}`);
    return { success: true };
  },

  logout: async (): Promise<void> => {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
  },

  requestPasswordReset: async (email: string): Promise<{ success: boolean; error?: string }> => {
    if (!isSupabaseConfigured) {
      return { success: false, error: 'Backend not connected.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  updateAdminCredentials: async (updates: { email?: string; password?: string }): Promise<void> => {
    assertSupabaseConfigured();
    const { error } = await supabase.auth.updateUser({
      ...(updates.email ? { email: updates.email.trim() } : {}),
      ...(updates.password ? { password: updates.password } : {}),
    });
    if (error) throw new Error(error.message);
    await logActivitySafe('Account Updated', 'Settings', 'Updated admin Supabase Auth account');
  },

  // ---- BACKUP & RESTORE ----
  exportBackup: async (): Promise<string> => {
    assertSupabaseConfigured();
    const [
      profile,
      about,
      skills,
      techStack,
      currentlyLearning,
      codingProfiles,
      projects,
      blogPosts,
      experience,
      education,
      certificates,
      testimonials,
      counters,
      socialLinks,
      theme,
      sections,
      seo,
      widgets,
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
      api.getTheme(),
      api.getSectionVisibility(),
      api.getSeo(),
      api.getWidgets(),
    ]);

    return JSON.stringify(
      {
        version: '2.0-supabase',
        exportedAt: new Date().toISOString(),
        data: {
          profile,
          about,
          skills,
          techStack,
          currentlyLearning,
          codingProfiles,
          projects,
          blogPosts,
          experience,
          education,
          certificates,
          testimonials,
          counters,
          socialLinks,
          theme,
          sections,
          seo,
          widgets,
        },
      },
      null,
      2
    );
  },

  importBackup: async (
    jsonString: string,
    mode: 'merge' | 'replace' = 'merge'
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      assertSupabaseConfigured();
      const validation = validateBackupPayload(jsonString);
      if (!validation.valid || !validation.data) {
        return { success: false, error: validation.error };
      }
      const d = validation.data;

      if (mode === 'replace') {
        const collectionTables = [
          'skills',
          'tech_stack',
          'coding_profiles',
          'projects',
          'blog_posts',
          'experience',
          'education',
          'certificates',
          'testimonials',
          'counters',
          'social_links',
        ] as const;

        for (const table of collectionTables) {
          const { error: delErr } = await supabase.from(table).delete().neq('id', '');
          if (delErr) {
            throw new Error(`Failed to clear "${table}" before restore: ${delErr.message}`);
          }
        }
      }

      if (d.profile) {
        await api.updateProfile(d.profile);
        await api.updateResume(d.profile);
      }
      if (d.about) await api.updateAbout(d.about);
      if (d.theme) await api.updateTheme(d.theme);
      if (d.sections) await api.updateSectionVisibility(d.sections);
      if (d.seo) await api.updateSeo(d.seo);
      if (d.widgets) await api.updateWidgets(d.widgets);
      if (Array.isArray(d.currentlyLearning)) await api.updateCurrentlyLearning(d.currentlyLearning);
      if (Array.isArray(d.socialLinks)) await api.updateSocialLinks(d.socialLinks);

      if (Array.isArray(d.skills)) {
        for (const s of d.skills) await api.saveSkill(s);
      }
      if (Array.isArray(d.techStack)) {
        for (const t of d.techStack) await api.saveTechStackItem(t);
      }
      if (Array.isArray(d.codingProfiles)) {
        for (const cp of d.codingProfiles) await api.saveCodingProfile(cp);
      }
      if (Array.isArray(d.projects)) {
        for (const p of d.projects) await api.saveProject(p);
      }
      if (Array.isArray(d.blogPosts)) {
        for (const b of d.blogPosts) await api.saveBlogPost(b);
      }
      if (Array.isArray(d.experience)) {
        for (const e of d.experience) await api.saveExperience(e);
      }
      if (Array.isArray(d.education)) {
        for (const ed of d.education) await api.saveEducation(ed);
      }
      if (Array.isArray(d.certificates)) {
        for (const c of d.certificates) await api.saveCertificate(c);
      }
      if (Array.isArray(d.testimonials)) {
        for (const tm of d.testimonials) await api.saveTestimonial(tm);
      }
      if (Array.isArray(d.counters)) {
        for (const ct of d.counters) await api.saveCounter(ct);
      }

      await logActivitySafe(
        'Backup Imported',
        'System',
        `Restored portfolio backup (${mode} mode) into Supabase`
      );
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to import backup.',
      };
    }
  },

  resetDefaults: async (): Promise<void> => {
    assertSupabaseConfigured();
    await api.updateProfile(defaultProfile);
    await api.updateResume(defaultProfile);
    await api.updateAbout(defaultAbout);
    await api.updateTheme(defaultTheme);
    await api.updateSectionVisibility(defaultSections);
    await api.updateSeo(defaultSeo);
    await api.updateWidgets(defaultWidgets);
    await api.updateCurrentlyLearning(defaultCurrentlyLearning);
    await api.updateSocialLinks(defaultSocialLinks);
    await logActivitySafe('Reset Defaults', 'System', 'Restored singleton portfolio settings to defaults');
  },
};

export interface BackupValidationResult {
  valid: boolean;
  error?: string;
  data?: Record<string, any>;
  summary?: {
    hasProfile: boolean;
    projects: number;
    blogPosts: number;
    skills: number;
    experience: number;
    education: number;
    certificates: number;
  };
}

export function validateBackupPayload(jsonString: string): BackupValidationResult {
  if (!jsonString || !jsonString.trim()) {
    return { valid: false, error: 'Backup JSON cannot be empty.' };
  }
  let parsed: any;
  try {
    parsed = JSON.parse(jsonString);
  } catch {
    return { valid: false, error: 'Invalid JSON syntax. Please check your backup file.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { valid: false, error: 'Invalid backup format: expected a JSON object.' };
  }

  const d = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  if (!d || typeof d !== 'object' || !d.profile || typeof d.profile !== 'object') {
    return { valid: false, error: 'Invalid backup JSON: missing required profile object.' };
  }

  const arrayFields = [
    'skills',
    'techStack',
    'codingProfiles',
    'projects',
    'blogPosts',
    'experience',
    'education',
    'certificates',
    'testimonials',
    'counters',
    'socialLinks',
    'currentlyLearning',
  ];

  for (const key of arrayFields) {
    if (d[key] !== undefined && !Array.isArray(d[key])) {
      return { valid: false, error: `Invalid backup JSON: "${key}" must be an array.` };
    }
  }

  return {
    valid: true,
    data: d,
    summary: {
      hasProfile: Boolean(d.profile),
      projects: Array.isArray(d.projects) ? d.projects.length : 0,
      blogPosts: Array.isArray(d.blogPosts) ? d.blogPosts.length : 0,
      skills: Array.isArray(d.skills) ? d.skills.length : 0,
      experience: Array.isArray(d.experience) ? d.experience.length : 0,
      education: Array.isArray(d.education) ? d.education.length : 0,
      certificates: Array.isArray(d.certificates) ? d.certificates.length : 0,
    },
  };
}

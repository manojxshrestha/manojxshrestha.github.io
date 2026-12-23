export interface ResumeLink {
  label: string;
  href: string;
  icon: string;
  text: string;
}
export interface ResumeExperience {
  role: string;
  org: string;
  place: string;
  when: string;
  short: string;
  points: string[];
  stack: string[];
}
export interface ResumeProject {
  name: string;
  url?: string;
  stack: string[];
  featured?: boolean;
  summary: string;
  impact?: string;
}
export interface Resume {
  name: string;
  headline: string;
  tagline: string;
  availability: string;
  location: string;
  phone?: string;
  pdf: string;
  links: ResumeLink[];
  summary: string;
  highlights: { text: string }[];
  education: { school: string; degree: string; place: string; when: string }[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  skills: { group: string; note?: string; items: { name: string; aliases?: string[] }[] }[];
  certifications: {
    title: string;
    issuer: string;
    year?: string;
    verify?: string;
    image?: string;
    note?: string;
    bullet?: string;
    status?: 'completed' | 'preparation';
  }[];
  playbook: { url: string; points: string[] };
  achievements: { rank: string; event: string; year?: string; href?: string; note?: string }[];
  community: { role: string; org: string; detail: string; href?: string }[];
  now?: { updated: string; items: { label: string; text: string }[] };
}

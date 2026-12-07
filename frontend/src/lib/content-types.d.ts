export interface Profile {
  name: string; shortName: string; intro: string; degree: string; year: string;
  focus: string; availability: string; location: string; email: string;
  github: string; linkedin: string; skills: string[]; resumeURL?: string;
}
export interface Project {
  id: string; slug: string; title: string; category: string; type: string; tone: string;
  description: string; tags: string[]; improvements: string[];
  problem?: string; contribution?: string; result?: string; decision?: string;
  attribution?: string; stage?: string; featured?: boolean; metrics?: string[];
  repo?: string; demo?: string; imageURL?: string; imageAlt?: string;
  fallbackURL?: string; fallbackAlt?: string; architectureURL?: string; architectureAlt?: string;
}
export interface Post {
  slug: string; title: string; excerpt?: string; tags: string[];
  body: import('@portabletext/types').PortableTextBlock[];
  coverURL?: string; coverAlt?: string;
  relatedProjects?: {title: string; slug: string}[];
}
export interface Activity {
  _id?: string; title: string; organization: string; dates?: string; summary: string; outcome?: string;
}
export interface FAQ { question: string; shortAnswer: string; linkedSourceURL?: string }
export interface Content { profile: Profile; projects: Project[]; posts: Post[]; activities: Activity[]; faqs: FAQ[] }
export type ContentStatus = 'local' | 'loading' | 'ready' | 'error';
export type ContentState = Content & {status: ContentStatus; retry: () => void};
export interface AssistantResult { answer: string; notice?: string; sources: {title: string; url: string}[] }

export interface CV {
  basics: Basics;
  work: Array<Work>;
  projects: Array<Project>;
  education: Array<Education>;
}

interface Basics {
  name: string;
  label: string;
  image: string;
  email: string;
  phone?: string;
  url: string;
  summary: string;
  location: Location;
  profiles: Array<Profiles>;
}

interface Location {
  address: string;
  postalCode: string;
  city: string;
  countryCode: string;
  region: string;
}

interface Profiles {
  network: string;
  username: string;
  url: string;
}

interface Work {
  name: string;
  position: string;
  url: string;
  startDate: DateStr;
  endDate: DateStr | null;
  summary: string;
  highlights: Highlight;
}

type DateStr = `${string}-${string}-${string}`;

interface Education {
  institution: string;
  url: string;
  area: string;
  studyType: string;
  startDate: DateStr;
  endDate: DateStr;
  score: string;
  courses: Array<string>;
}

type Highlight = Array<String>;

export interface Project {
  name: string;
  url: string;
  logo: string;
  status: string;
  tagline: string;
  summary: string;
  highlights: Array<string>;
  stack: Array<string>;
  milestones: Array<Milestone>;
}

interface Milestone {
  label: string;
  // "done" | "current" | "next"
  status: string;
}

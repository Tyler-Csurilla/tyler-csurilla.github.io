import React from "react";

export type TimelineKind = "education" | "work";

export type TimelineEntry = {
  id: string;
  kind: TimelineKind;
  period: string;
  // Approximate decimal years, only used to place bars on the overview chart.
  start: number;
  end: number | null;
  org: string;
  short: string;
  role: string;
  badge?: string;
  subtitle?: string;
  highlights: string[];
  tagsLabel?: string;
  tags?: string[];
  notes?: string[];
  link?: string;
  icon: React.ReactNode;
};

const iconProps = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const backpackIcon = (
  <svg {...iconProps}>
    <path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
    <path d="M8 10h8" />
    <path d="M8 18h8" />
    <path d="M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6" />
    <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
  </svg>
);

const graduationCapIcon = (
  <svg {...iconProps}>
    <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z" />
    <path d="M22 10v6" />
    <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" />
  </svg>
);

const laptopCheckIcon = (
  <svg {...iconProps}>
    <path d="M2 20h20" />
    <path d="m9 10 2 2 4-4" />
    <rect x="3" y="4" width="18" height="12" rx="2" />
  </svg>
);

const bookCheckIcon = (
  <svg {...iconProps}>
    <path d="M12 21V7" />
    <path d="m16 12 2 2 4-4" />
    <path d="M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3" />
  </svg>
);

const briefcaseIcon = (
  <svg {...iconProps}>
    <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    <rect width="20" height="14" x="2" y="6" rx="2" />
  </svg>
);

const codeIcon = (
  <svg {...iconProps}>
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </svg>
);

export const educationEntries: TimelineEntry[] = [
  {
    id: "pghsta",
    kind: "education",
    period: "2015 – 2019",
    start: 2015.67,
    end: 2019.45,
    org: "Pittsburgh Science & Technology Academy",
    short: "SciTech",
    role: "High School Education",
    highlights: [
      "Magnet high school with STEM focus",
      "Introduction to programming fundamentals",
      "Foundation in computer science concepts",
    ],
    link: "https://en.wikipedia.org/wiki/Pittsburgh_Science_and_Technology_Academy",
    icon: backpackIcon,
  },
  {
    id: "ccac",
    kind: "education",
    period: "2019 – 2021",
    start: 2019.67,
    end: 2021.4,
    org: "Community College of Allegheny County",
    short: "CCAC",
    role: "Computer Information Systems",
    highlights: [
      "Advanced networking concepts",
      "Computer architecture fundamentals",
      "Practical software‑dev skills",
    ],
    notes: [
      "Completed ~2 years of coursework towards an Associate's degree.",
      "While I was nearly finished with my degree, I had felt for a while that I was ready to enter the workforce so I made the strategic decision to pursue a career on my own instead.",
    ],
    link: "https://en.wikipedia.org/wiki/Community_College_of_Allegheny_County",
    icon: graduationCapIcon,
  },
  {
    id: "yearup",
    kind: "education",
    period: "2021 – 2022",
    start: 2021.5,
    end: 2022,
    org: "Year Up",
    short: "Year Up",
    role: "Application Development & Support",
    badge: "Intensive training",
    highlights: [
      "6‑month accelerated program",
      "Professional development hard/soft skills",
      "Preparation for BNY internship",
    ],
    notes: [
      "Selected for competitive program partnered with 200+ companies.",
      "Here I was able to really prepare for the professional world. I was finally given the freedom to focus on my technical and soft skills which I had been developing since high school.",
    ],
    link: "https://www.yearup.org/",
    icon: laptopCheckIcon,
  },
];

export const experienceEntries: TimelineEntry[] = [
  {
    id: "bny-intern",
    kind: "work",
    period: "2022",
    start: 2022,
    end: 2022.5,
    org: "BNY Mellon",
    short: "BNY",
    role: "CRM Software Intern",
    badge: "First professional role",
    subtitle: "6‑month internship on the Dynamics 365 Sales team",
    highlights: [
      "Implemented full‑stack stories",
      "Worked with many different people across the business with varying roles to get fully acquainted with how I can be most efficient as a developer.",
    ],
    tagsLabel: "Configured",
    tags: ["Dynamics 365", "Dataverse", "Power Apps"],
    notes: [
      "During this internship, I was able to learn a lot about the professional world and how best to work with a large team of experts.",
      "I had studied a lot of the concepts I was using in my free time, but I was finally able to apply them in a real-world setting.",
    ],
    link: "https://www.bny.com/",
    icon: bookCheckIcon,
  },
  {
    id: "bny-fse",
    kind: "work",
    period: "2022 – 2025",
    start: 2022.55,
    end: 2025,
    org: "BNY Mellon",
    short: "BNY",
    role: "Full‑Stack Engineer",
    subtitle: "Hybrid role based in Pittsburgh",
    highlights: [
      "Worked to improve user experience and performance of internal apps used by thousands.",
      "Led major changes on rewrite of critical internal CRUD applications.",
    ],
    tagsLabel: "Developed projects using",
    tags: ["JavaScript", "TypeScript", "React", "Angular", ".NET", "Java"],
    notes: [
      "This role provided continual growth and exposure to large-scale enterprise development.",
    ],
    link: "https://www.bny.com/",
    icon: codeIcon,
  },
  {
    id: "pnc-fse",
    kind: "work",
    period: "2025 – May 2026",
    start: 2025.08,
    end: 2026.37,
    org: "PNC",
    short: "PNC",
    role: "Full‑Stack Engineer",
    badge: "Most recent",
    subtitle: "Hybrid role based in Pittsburgh",
    highlights: [
      "Built and maintained full-stack features for enterprise financial technology workflows.",
      "Collaborated across product, QA, and engineering to deliver reliable internal applications.",
      "Strengthened production systems through debugging, UI polish, and backend integration work.",
    ],
    notes: [
      "My PNC work sharpened the same skills I bring to every project: clear communication, thoughtful UX, and pragmatic full-stack delivery in high-trust environments.",
    ],
    link: "https://www.pnc.com/",
    icon: briefcaseIcon,
  },
];

export const allEntries = [...educationEntries, ...experienceEntries];

export const stackHighlights = [
  "TypeScript",
  "React",
  "Angular",
  ".NET",
  "Java",
  "Dynamics 365",
];

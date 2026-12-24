/**
 * Reference datasets for India-first fresher resume guidance.
 */

export const INDIAN_STATES_AND_UTS: readonly string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi (NCT)',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
  'Other',
] as const;

export const INDIAN_LANGUAGE_SUGGESTIONS: readonly string[] = [
  'English',
  'Hindi',
  'Kannada',
  'Tamil',
  'Telugu',
  'Malayalam',
  'Marathi',
  'Bengali',
  'Gujarati',
  'Punjabi',
  'Odia',
  'Assamese',
  'Urdu',
  'Konkani',
  'Tulu',
  'Sindhi',
  'Kashmiri',
  'Manipuri',
  'Nepali',
  'Sanskrit',
] as const;

export const LANGUAGE_PROFICIENCY_LEVELS = [
  'Native',
  'Fluent',
  'Professional',
  'Basic',
] as const;

export const FRESHER_SUMMARY_EXAMPLES: readonly { label: string; text: string }[] = [
  {
    label: 'Software / CS fresher',
    text: 'Final-year Computer Science student with hands-on project experience in web development, REST APIs, and relational databases. Seeking an entry-level software engineering role to build reliable user-facing products.',
  },
  {
    label: 'Data / Analytics fresher',
    text: 'Detail-oriented graduate with academic project experience in Python, SQL, and data visualisation. Looking for an entry-level analyst role to turn structured datasets into clear business insights.',
  },
  {
    label: 'Commerce / Business fresher',
    text: 'Commerce graduate with coursework in financial accounting, Excel modelling, and business communication. Seeking a junior analyst or operations role to contribute accurate reporting and structured execution.',
  },
  {
    label: 'Career switcher',
    text: 'Professional transitioning into a new domain after building transferable strengths in stakeholder communication, structured problem solving, and self-directed project work.',
  },
];

export const SKILL_SUGGESTIONS: Record<string, readonly string[]> = {
  Technical: [
    'Python',
    'JavaScript',
    'TypeScript',
    'Java',
    'C++',
    'HTML',
    'CSS',
    'React',
    'Next.js',
    'Node.js',
    'SQL',
    'PostgreSQL',
    'MongoDB',
    'REST APIs',
    'Data Structures',
    'Algorithms',
    'Machine Learning',
    'Excel',
  ],
  Tools: [
    'Git',
    'GitHub',
    'VS Code',
    'Figma',
    'Postman',
    'Docker',
    'Linux',
    'Jira',
    'Power BI',
    'Tableau',
    'Google Workspace',
    'Notion',
  ],
  'Soft skills': [
    'Communication',
    'Problem solving',
    'Time management',
    'Documentation',
    'Presentation',
    'Adaptability',
    'Collaboration',
    'Critical thinking',
  ],
};

export const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const SCHOOL_DEGREE_SUGGESTIONS: readonly string[] = [
  'Class 10 (SSLC / CBSE)',
  'Class 11',
  'Class 12 (HSC / CBSE)',
  'Diploma',
] as const;

export const COLLEGE_DEGREE_SUGGESTIONS: readonly string[] = [
  'B.E.',
  'B.Tech',
  'BCA',
  'B.Sc',
  'B.Com',
  'BBA',
  'M.Sc',
  'MCA',
  'MBA',
] as const;

export const TARGET_ROLE_SUGGESTIONS: readonly string[] = [
  'Frontend Developer Intern',
  'Junior Python Developer',
  'Full-Stack Web Developer Intern',
  'Data Analyst Intern',
  'UI/UX Design Intern',
  'Software Trainee',
  'Content / Digital Marketing Intern',
  'Student Volunteer / First Internship',
] as const;

export const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'US / Canada (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+65', label: 'Singapore (+65)' },
  { code: '+971', label: 'UAE (+971)' },
  { code: '+61', label: 'Australia (+61)' },
] as const;

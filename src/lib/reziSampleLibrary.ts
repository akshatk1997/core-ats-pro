import { StructuredResume } from '@/types';

export interface ResumeSampleTemplate {
  id: string;
  role: string;
  category: 'Tech & Engineering' | 'Product & Project' | 'Data & Analytics' | 'Business & Marketing';
  level: 'Mid Level' | 'Senior' | 'Early Career';
  summaryHint: string;
  content: StructuredResume;
}

export const REZI_SAMPLE_LIBRARY: ResumeSampleTemplate[] = [
  {
    id: 'tpl_swe',
    role: 'Software Engineer',
    category: 'Tech & Engineering',
    level: 'Mid Level',
    summaryHint: 'Full-stack TypeScript, React, Node.js, PostgreSQL & cloud infrastructure.',
    content: {
      contactInfo: {
        fullName: 'Your Full Name',
        email: 'you@email.com',
        phone: '(555) 123-4567',
        location: 'San Francisco, CA',
        linkedin: 'linkedin.com/in/yourprofile',
        github: 'github.com/yourhandle',
      },
      summary:
        'Full-stack Software Engineer specializing in TypeScript, React, Node.js, and PostgreSQL. Built and scaled customer-facing web platforms serving 250K+ monthly active users with 99.95% uptime. Focused on clean architecture, automated testing, and measurable performance optimization.',
      workExperience: [
        {
          id: 'swe_exp_1',
          company: 'Your Recent Company',
          role: 'Software Engineer',
          location: 'Remote',
          startDate: '2023',
          endDate: 'Present',
          current: true,
          bullets: [
            'Architected a React and Next.js dashboard serving 120K+ users, reducing initial page load latency by 42%.',
            'Engineered REST and GraphQL APIs with Node.js and PostgreSQL, sustaining 1,800 requests/second at 99.95% availability.',
            'Optimized CI/CD deployment pipelines using GitHub Actions and Docker, cutting release cycle time by 55%.',
            'Reduced production defect rates by 34% by introducing automated Playwright end-to-end tests across 14 core flows.',
          ],
        },
        {
          id: 'swe_exp_2',
          company: 'Previous Organization',
          role: 'Junior Software Developer',
          location: 'Austin, TX',
          startDate: '2021',
          endDate: '2023',
          current: false,
          bullets: [
            'Delivered 18+ production features in TypeScript and TailwindCSS inside two-week Agile sprints.',
            'Refactored legacy SQL reporting queries, decreasing average execution time from 4.8s to 0.7s.',
            'Collaborated with 5 product and design stakeholders to launch self-serve billing workflows for 4,200 customers.',
          ],
        },
      ],
      education: [
        {
          id: 'swe_edu_1',
          institution: 'State University',
          degree: 'Bachelor of Science',
          fieldOfStudy: 'Computer Science',
          startDate: '2017',
          endDate: '2021',
        },
      ],
      skills: [
        { category: 'Languages & Frameworks', skills: ['TypeScript', 'JavaScript', 'React', 'Next.js', 'Node.js', 'Python'] },
        { category: 'Data & Cloud', skills: ['PostgreSQL', 'Redis', 'AWS', 'Docker', 'GitHub Actions', 'REST APIs'] },
      ],
      projects: [
        {
          id: 'swe_proj_1',
          title: 'Real-Time Resume Telemetry Platform',
          description: 'ATS parser and live scoring engine built with Next.js and TypeScript.',
          technologies: ['Next.js', 'TypeScript', 'TailwindCSS'],
          bullets: ['Implemented deterministic 23-point document scoring delivering instant feedback in under 25ms.'],
        },
      ],
      certifications: [
        { id: 'swe_cert_1', name: 'AWS Certified Developer – Associate', issuer: 'Amazon Web Services', dateObtained: '2024' },
      ],
      achievements: [],
      languages: ['English'],
      leadership: [],
    },
  },
  {
    id: 'tpl_pm',
    role: 'Product Manager',
    category: 'Product & Project',
    level: 'Senior',
    summaryHint: 'B2B SaaS roadmaps, SQL analytics, Jira, OKRs & cross-functional launch execution.',
    content: {
      contactInfo: {
        fullName: 'Your Full Name',
        email: 'you@email.com',
        phone: '(555) 234-5678',
        location: 'New York, NY',
        linkedin: 'linkedin.com/in/yourprofile',
      },
      summary:
        'Senior Product Manager with 6+ years leading B2B SaaS roadmaps, customer discovery, and go-to-market launches across engineering and design teams. Skilled in SQL, Jira, A/B experimentation, and executive stakeholder alignment. Delivered products generating $4.2M in incremental ARR.',
      workExperience: [
        {
          id: 'pm_exp_1',
          company: 'Your Recent Company',
          role: 'Senior Product Manager',
          location: 'New York, NY',
          startDate: '2022',
          endDate: 'Present',
          current: true,
          bullets: [
            'Spearheaded the self-serve onboarding redesign, increasing trial-to-paid conversion by 28% and adding $1.8M ARR.',
            'Directed a cross-functional squad of 11 engineers and 2 designers through quarterly OKRs and Jira sprint planning.',
            'Analyzed funnel drop-offs in SQL and Amplitude to prioritize 9 high-impact experiments with 72% win rate.',
            'Reduced enterprise churn by 19% by launching automated compliance audit exports requested by 40+ key accounts.',
          ],
        },
        {
          id: 'pm_exp_2',
          company: 'Previous Organization',
          role: 'Product Manager',
          location: 'Chicago, IL',
          startDate: '2019',
          endDate: '2022',
          current: false,
          bullets: [
            'Launched mobile workflow approvals used by 65K+ weekly active users with a 4.7 app store rating.',
            'Negotiated API integration requirements with 6 strategic partners, unlocking $950K in channel pipeline.',
            'Streamlined customer feedback triage across Sales and Support, cutting feature scoping time by 35%.',
          ],
        },
      ],
      education: [
        {
          id: 'pm_edu_1',
          institution: 'University of Michigan',
          degree: 'Bachelor of Arts',
          fieldOfStudy: 'Economics',
          startDate: '2015',
          endDate: '2019',
        },
      ],
      skills: [
        { category: 'Product & Strategy', skills: ['Product Roadmap', 'OKRs', 'Stakeholder Management', 'A/B Testing', 'Agile', 'Scrum'] },
        { category: 'Tools & Analytics', skills: ['Jira', 'Confluence', 'SQL', 'Power BI', 'Amplitude', 'Figma'] },
      ],
      projects: [],
      certifications: [
        { id: 'pm_cert_1', name: 'Certified Scrum Product Owner (CSPO)', issuer: 'Scrum Alliance', dateObtained: '2023' },
      ],
      achievements: [],
      languages: ['English'],
      leadership: [],
    },
  },
  {
    id: 'tpl_da',
    role: 'Data Analyst',
    category: 'Data & Analytics',
    level: 'Early Career',
    summaryHint: 'SQL, Python, Power BI, Tableau, Excel modeling & automated executive KPI dashboards.',
    content: {
      contactInfo: {
        fullName: 'Your Full Name',
        email: 'you@email.com',
        phone: '(555) 345-6789',
        location: 'Seattle, WA',
        linkedin: 'linkedin.com/in/yourprofile',
      },
      summary:
        'Analytical Data Analyst experienced in SQL, Python, Power BI, and Excel financial modeling. Translates complex multi-source datasets into executive KPI dashboards that drive revenue growth and cost reductions. Proven record of automating manual reporting workflows to save 15+ hours weekly.',
      workExperience: [
        {
          id: 'da_exp_1',
          company: 'Your Recent Company',
          role: 'Data Analyst',
          location: 'Seattle, WA',
          startDate: '2023',
          endDate: 'Present',
          current: true,
          bullets: [
            'Built automated Power BI executive dashboards tracking 18 KPIs across $12M in quarterly regional sales.',
            'Engineered SQL and Python ETL scripts consolidating 6 data sources, saving analysts 16 hours per week.',
            'Identified pricing leakage across 220 enterprise contracts, uncovering $410K in annual recoverable revenue.',
            'Presented cohort retention analyses to VP leadership, guiding Q4 customer success initiatives.',
          ],
        },
        {
          id: 'da_exp_2',
          company: 'Previous Organization',
          role: 'Business Analytics Intern',
          location: 'Seattle, WA',
          startDate: '2022',
          endDate: '2023',
          current: false,
          bullets: [
            'Automated weekly inventory variance reports in Excel and SQL, reducing data prep errors by 45%.',
            'Conducted A/B email campaign evaluation across 48K subscribers, lifting click-through rate by 14%.',
            'Documented 12 core metric definitions in Confluence to align Finance and Marketing reporting.',
          ],
        },
      ],
      education: [
        {
          id: 'da_edu_1',
          institution: 'University of Washington',
          degree: 'Bachelor of Science',
          fieldOfStudy: 'Data Science & Statistics',
          startDate: '2018',
          endDate: '2022',
        },
      ],
      skills: [
        { category: 'Analytics & BI', skills: ['SQL', 'Python', 'Power BI', 'Tableau', 'Excel', 'Pandas'] },
        { category: 'Methods & Domains', skills: ['KPI Reporting', 'A/B Testing', 'Forecasting', 'Data Cleaning', 'ETL Pipelines'] },
      ],
      projects: [],
      certifications: [
        { id: 'da_cert_1', name: 'Microsoft Certified: Power BI Data Analyst', issuer: 'Microsoft', dateObtained: '2024' },
      ],
      achievements: [],
      languages: ['English'],
      leadership: [],
    },
  },
  {
    id: 'tpl_mkt',
    role: 'Digital Marketing Manager',
    category: 'Business & Marketing',
    level: 'Mid Level',
    summaryHint: 'SEO, paid acquisition, lifecycle email, GA4 attribution & CAC/ROAS optimization.',
    content: {
      contactInfo: {
        fullName: 'Your Full Name',
        email: 'you@email.com',
        phone: '(555) 456-7890',
        location: 'Boston, MA',
        linkedin: 'linkedin.com/in/yourprofile',
      },
      summary:
        'Performance-focused Digital Marketing Manager specializing in SEO, paid search, lifecycle email automation, and GA4 attribution. Managed $650K+ in annual ad spend while lowering customer acquisition cost by 26%. Focused on full-funnel pipeline growth and repeatable experimentation.',
      workExperience: [
        {
          id: 'mkt_exp_1',
          company: 'Your Recent Company',
          role: 'Digital Marketing Manager',
          location: 'Boston, MA',
          startDate: '2022',
          endDate: 'Present',
          current: true,
          bullets: [
            'Scaled organic search traffic by 118% in 12 months through technical SEO audits and 45 targeted landing pages.',
            'Managed $650K annual Google and LinkedIn Ads budget, lowering CAC by 26% while growing MQLs by 41%.',
            'Launched automated HubSpot lifecycle sequences generating $890K in influenced SaaS pipeline.',
            'Built GA4 and Looker Studio attribution dashboards aligning Marketing and Sales on pipeline conversion.',
          ],
        },
        {
          id: 'mkt_exp_2',
          company: 'Previous Organization',
          role: 'Growth Marketing Specialist',
          location: 'Remote',
          startDate: '2020',
          endDate: '2022',
          current: false,
          bullets: [
            'Executed 30+ landing page A/B tests, lifting demo request conversion rate from 2.4% to 3.9%.',
            'Directed webinar campaigns averaging 480 registrants and 19% SQL conversion.',
            'Coordinated external copywriters and designers to ship 4 campaign launches ahead of schedule.',
          ],
        },
      ],
      education: [
        {
          id: 'mkt_edu_1',
          institution: 'Boston University',
          degree: 'Bachelor of Science',
          fieldOfStudy: 'Marketing',
          startDate: '2016',
          endDate: '2020',
        },
      ],
      skills: [
        { category: 'Channels & Growth', skills: ['SEO', 'Google Ads', 'LinkedIn Ads', 'Email Marketing', 'CRO', 'A/B Testing'] },
        { category: 'Platforms & Analytics', skills: ['GA4', 'HubSpot', 'Looker Studio', 'Semrush', 'Salesforce', 'SQL'] },
      ],
      projects: [],
      certifications: [
        { id: 'mkt_cert_1', name: 'Google Analytics 4 Certification', issuer: 'Google', dateObtained: '2024' },
      ],
      achievements: [],
      languages: ['English'],
      leadership: [],
    },
  },
];

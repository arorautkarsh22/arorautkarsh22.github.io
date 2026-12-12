export interface SectionConfig {
  id: 'about' | 'experience' | 'projects' | 'gallery';
  title: string;
  subtitle: string;
  sort_order: number;
  visible: boolean;
}

export interface ProfileData {
  name: string;
  username: string;
  taglines: string[];
  github: string;
  linkedin: string;
  email: string;
  phone: string;
  cvUrl: string;
  aboutHeadline: string;
  aboutBody: string;
  education: {
    degree: string;
    institution: string;
    period: string;
  };
}

export interface SkillCategory {
  id: string;
  title: string;
  skills: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  link?: string;
  period: string;
  points: string[];
  tech: string[];
  certificate?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  tech: string[];
  langDot: string;
  langName: string;
  github: string | null;
  tags: string[];
  inProgress?: boolean;
}

export interface GalleryItem {
  id: string;
  src: string;
  caption: string;
  alt?: string;
}

export interface PortfolioData {
  sections: SectionConfig[];
  profile: ProfileData;
  skills: SkillCategory[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  gallery: GalleryItem[];
}

const hackathonCaption =
  "This was our first time showcasing the project in the Smart India Hackathon. We didn't get selected in the internal round, but we learnt from our mistakes together. Leading this amazing team to a 3rd place finish in our next attempt was an incredibly rewarding experience.";
const exhibitionCaption =
  'Leading our team to a 3rd place finish in the tech expo, competing alongside 30+ teams from various colleges, was a fantastic experience.';

export const LANG_OPTIONS = [
  { name: 'Python', dot: 'lang-python', color: '#3572A5' },
  { name: 'JavaScript', dot: 'lang-javascript', color: '#f1e05a' },
  { name: 'TypeScript', dot: 'lang-typescript', color: '#3178c6' },
  { name: 'C++', dot: 'lang-cpp', color: '#f34b7d' },
  { name: 'Jupyter', dot: 'lang-jupyter', color: '#DA5B0B' },
];

export const DEFAULT_PORTFOLIO: PortfolioData = {
  sections: [
    {
      id: 'about',
      title: 'About',
      subtitle: 'Background, education, and technical skills',
      sort_order: 1,
      visible: true,
    },
    {
      id: 'experience',
      title: 'Experience',
      subtitle: 'Internships and freelance engineering roles',
      sort_order: 2,
      visible: true,
    },
    {
      id: 'projects',
      title: 'Projects',
      subtitle: 'Featured AI/ML, IoT, and full-stack builds',
      sort_order: 3,
      visible: true,
    },
    {
      id: 'gallery',
      title: 'Gallery',
      subtitle: 'A glimpse into hackathons, exhibitions, and building things.',
      sort_order: 4,
      visible: true,
    },
  ],
  profile: {
    name: 'Utkarsh Arora',
    username: '@arorautkarsh22',
    taglines: [
      'Machine Learning Engineer',
      'Full Stack Developer',
      'Building intelligent systems',
    ],
    github: 'https://github.com/arorautkarsh22',
    linkedin: 'https://linkedin.com/in/arora-utkarsh',
    email: 'utkarsh.arora.2005@gmail.com',
    phone: '+918383880639',
    cvUrl: '/CV.pdf',
    aboutHeadline:
      'Driven by a deep curiosity, I am always ready to learn and figure out exactly how things tick.',
    aboutBody:
      'I consider myself a versatile technologist—a "Jack of all trades, Master of none, but oftentimes better than a master of one." From complex AI architectures to front-end UI, I embrace this breadth of knowledge to connect the dots across domains. I approach engineering challenges with persistence, enjoying the process of breaking down roadblocks until an elegant solution is found. I also have a natural appreciation for structure and symmetry, which extends to crafting perfectly aligned interfaces.',
    education: {
      degree: 'B.Tech in Artificial Intelligence & Machine Learning',
      institution: 'Panipat Institute of Engineering and Technology',
      period: 'Present',
    },
  },
  skills: [
    {
      id: 'languages',
      title: 'Languages',
      skills: ['Python', 'SQL', 'C++', 'C#', 'JavaScript (ES6+)', 'Java'],
    },
    {
      id: 'ai-ml-frameworks',
      title: 'AI / ML Frameworks',
      skills: [
        'TensorFlow',
        'Keras',
        'Scikit-Learn',
        'Pandas',
        'NumPy',
        'Matplotlib',
        'Seaborn',
        'MediaPipe',
        'Gemini API',
      ],
    },
    {
      id: 'ai-concepts',
      title: 'AI Concepts',
      skills: [
        'Reinforcement Learning',
        'Deep Q-Learning',
        'TinyML',
        'Edge AI',
        'Multimodal LLMs',
        'Computer Vision',
        'Generative AI',
        'Prompt Engineering',
      ],
    },
    {
      id: 'web-technologies',
      title: 'Web Technologies',
      skills: [
        'React',
        'Node.js',
        'Express.js',
        'ASP.NET Core',
        'Spring Boot',
        'Tailwind CSS',
        'RESTful APIs',
        'JWT',
        'Stripe API',
      ],
    },
    {
      id: 'databases-cloud',
      title: 'Databases & Cloud',
      skills: ['PostgreSQL', 'SQL Server', 'MongoDB', 'Entity Framework Core'],
    },
    {
      id: 'tools-methods',
      title: 'Tools & Methods',
      skills: ['Git', 'GitHub', 'VS Code', 'CI/CD', 'Agile', 'OOP', 'DSA'],
    },
  ],
  experiences: [
    {
      id: 'exp-sgereal',
      role: 'Freelance Full-Stack Developer',
      company: 'SGEREAL',
      link: 'http://sgereal.com',
      period: 'September 2026',
      points: [
        'Designed and deployed an end-to-end web platform delivering a smooth user experience, featuring a dynamic admin panel, JWT authentication, integrated email automation for client leads, and a custom text editor for blog management.',
        'Developed with a mobile-first approach using React, Node.js, Express.js, and MySQL to ensure optimal performance across all devices.',
      ],
      tech: ['React', 'Node.js', 'Express.js', 'MySQL', 'JWT'],
    },
    {
      id: 'exp-powergrid',
      role: 'Intern',
      company: 'Power Grid Corporation of India Limited',
      period: 'June 2026 – July 2026',
      points: [
        "Engineered the I2P Portal, a full-stack role-based application for PowerGrid's HRD, streamlining maintenance order workflows and field data management.",
        'Architected back-end services using ASP.NET Core and EF Core, ensuring high availability and 100% data integrity through robust RBAC security protocols.',
        'Designed responsive, data-driven dashboards with Chart.js and Tailwind CSS, increasing field data entry efficiency by 40%.',
      ],
      tech: ['ASP.NET Core', 'EF Core', 'Chart.js', 'Tailwind CSS', 'RBAC'],
      certificate: '/certificates/PowerGrid_Certificate.pdf',
    },
    {
      id: 'exp-brainhub',
      role: 'Data Science & ML Intern',
      company: 'The BrainHub',
      period: 'June 2025 – August 2025',
      points: [
        'Leveraged Python and ML libraries (TensorFlow/Keras, Scikit-Learn, Pandas, NumPy) to build predictive models and analyze complex datasets.',
        'Applied advanced feature engineering and machine learning techniques to optimize model performance.',
      ],
      tech: ['Python', 'TensorFlow', 'Keras', 'Scikit-Learn', 'Pandas'],
      certificate: '/certificates/BrainHub_Certificate.png',
    },
    {
      id: 'exp-grades-global',
      role: 'Data Analytics Intern',
      company: 'Grades Global',
      period: 'June 2024 – August 2024',
      points: [
        'Automated reporting workflows using Python and PowerBI, transforming raw data into actionable insights for executive decision-making.',
        'Developed interactive data visualization dashboards and automated reporting workflows to communicate trends effectively.',
      ],
      tech: ['Python', 'PowerBI', 'Data Visualization'],
      certificate: '/certificates/Grades_Global_Certificate.png',
    },
  ],
  projects: [
    {
      id: 'proj-stms',
      title: 'Smart Traffic Management System',
      description:
        'Reinforcement Learning (Deep Q-Learning) platform to optimize urban traffic flow (Group Project). Achieved 25% reduction in traffic simulation delay with real-time data visualization dashboard.',
      tech: [
        'Python',
        'TensorFlow/Keras',
        'SUMO',
        'React',
        'MongoDB',
        'Node.js',
        'Tailwind CSS',
        'Raspberry Pi',
        'WebSockets',
      ],
      langDot: 'lang-python',
      langName: 'Python',
      github:
        'https://github.com/arorautkarsh22/Smart-Traffic-Management-System-using-Reinforcement-learning',
      tags: ['Reinforcement Learning', 'Deep Q-Learning'],
    },
    {
      id: 'proj-diabetes',
      title: 'Diabetes Predictor',
      description:
        'ML-based diagnostic tool using Support Vector Machines on the Pima Indian Diabetes Dataset. Achieved 87% prediction accuracy with a user-friendly interface for instant risk assessments.',
      tech: ['Python', 'Scikit-Learn', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
      langDot: 'lang-python',
      langName: 'Python',
      github: 'https://github.com/arorautkarsh22/Diabetes-Detector',
      tags: ['Machine Learning', 'SVM'],
    },
    {
      id: 'proj-roshni',
      title: 'Roshni Creations',
      description:
        'Premium full-stack e-commerce platform (Group Project) with Gemini-powered conversational chatbot for intelligent customer support and WebAR virtual try-on feature for products.',
      tech: [
        'React',
        'Vite',
        'Spring Boot',
        'PostgreSQL',
        'Gemini API',
        'MediaPipe',
        'Stripe API',
      ],
      langDot: 'lang-javascript',
      langName: 'JavaScript',
      github: 'https://github.com/arorautkarsh22/roshni',
      tags: ['E-Commerce', 'AR', 'AI Chatbot'],
    },
    {
      id: 'proj-irrigation',
      title: 'Edge-AI Smart Irrigation System',
      description:
        'Hybrid Edge-Cloud IoT system serving majorly as an automated plant watering device. Combines TinyML on ESP32-S3 for sub-second irrigation actuation with MERN stack and multimodal LLMs.',
      tech: [
        'ESP32-S3',
        'TinyML',
        'C++',
        'Node.js',
        'MongoDB',
        'React Native',
        'MQTTS',
        'Gemini API',
      ],
      langDot: 'lang-cpp',
      langName: 'C++',
      github: null,
      tags: ['IoT', 'Edge-AI', 'TinyML'],
      inProgress: true,
    },
  ],
  gallery: [
    { id: 'gal-1', src: '/gallery/IMG_0725.JPG', caption: hackathonCaption, alt: 'Smart India Hackathon 1' },
    { id: 'gal-2', src: '/gallery/IMG_0726.JPG', caption: hackathonCaption, alt: 'Smart India Hackathon 2' },
    { id: 'gal-3', src: '/gallery/IMG_0727.JPG', caption: hackathonCaption, alt: 'Smart India Hackathon 3' },
    { id: 'gal-4', src: '/gallery/DSC_0093.JPG', caption: exhibitionCaption, alt: 'Tech Expo 1' },
    { id: 'gal-5', src: '/gallery/exhibition_1.jpg', caption: exhibitionCaption, alt: 'Tech Expo 2' },
    { id: 'gal-6', src: '/gallery/exhibition_2.jpg', caption: exhibitionCaption, alt: 'Tech Expo 3' },
  ],
};

-- =====================================================================
-- GitHub Profile Portfolio Schema (Normalized Tables + Seed Data)
-- =====================================================================
-- Run this once in your Supabase SQL Editor for the shared Portfolio
-- project. Every table uses the 'gh_' prefix so it does NOT conflict
-- with or modify any existing Portfolio tables.
--
-- Storage: Gallery uploads reuse the existing public 'portfolio-media'
-- bucket under the 'gh-profile/' folder prefix.
-- =====================================================================

-- 1. SECTIONS TABLE
create table if not exists public.gh_sections (
  id text primary key,
  title text not null,
  subtitle text not null default '',
  sort_order integer not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.gh_sections enable row level security;

drop policy if exists "Public can read gh_sections" on public.gh_sections;
create policy "Public can read gh_sections"
on public.gh_sections for select using (true);

drop policy if exists "Authenticated users can insert gh_sections" on public.gh_sections;
create policy "Authenticated users can insert gh_sections"
on public.gh_sections for insert to authenticated with check (true);

drop policy if exists "Authenticated users can update gh_sections" on public.gh_sections;
create policy "Authenticated users can update gh_sections"
on public.gh_sections for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can delete gh_sections" on public.gh_sections;
create policy "Authenticated users can delete gh_sections"
on public.gh_sections for delete to authenticated using (true);

insert into public.gh_sections (id, title, subtitle, sort_order, visible)
values
  ('about', 'About', 'Background, education, and technical skills', 1, true),
  ('experience', 'Experience', 'Internships and freelance engineering roles', 2, true),
  ('projects', 'Projects', 'Featured AI/ML, IoT, and full-stack builds', 3, true),
  ('gallery', 'Gallery', 'A glimpse into hackathons, exhibitions, and building things.', 4, true)
on conflict (id) do nothing;


-- 2. PROFILE & ABOUT TABLE (single row: id = 'main')
create table if not exists public.gh_profile (
  id text primary key,
  name text not null,
  username text not null default '',
  taglines text[] not null default '{}',
  github text not null default '',
  linkedin text not null default '',
  email text not null default '',
  phone text not null default '',
  cv_url text not null default '/CV.pdf',
  about_headline text not null default '',
  about_body text not null default '',
  education_degree text not null default '',
  education_institution text not null default '',
  education_period text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.gh_profile enable row level security;

drop policy if exists "Public can read gh_profile" on public.gh_profile;
create policy "Public can read gh_profile"
on public.gh_profile for select using (true);

drop policy if exists "Authenticated users can insert gh_profile" on public.gh_profile;
create policy "Authenticated users can insert gh_profile"
on public.gh_profile for insert to authenticated with check (true);

drop policy if exists "Authenticated users can update gh_profile" on public.gh_profile;
create policy "Authenticated users can update gh_profile"
on public.gh_profile for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can delete gh_profile" on public.gh_profile;
create policy "Authenticated users can delete gh_profile"
on public.gh_profile for delete to authenticated using (true);

insert into public.gh_profile (
  id, name, username, taglines, github, linkedin, email, phone, cv_url,
  about_headline, about_body, education_degree, education_institution, education_period
)
values (
  'main',
  'Utkarsh Arora',
  '@arorautkarsh22',
  array['Machine Learning Engineer', 'Full Stack Developer', 'Building intelligent systems'],
  'https://github.com/arorautkarsh22',
  'https://linkedin.com/in/arora-utkarsh',
  'utkarsh.arora.2005@gmail.com',
  '+918383880639',
  '/CV.pdf',
  'Driven by a deep curiosity, I am always ready to learn and figure out exactly how things tick.',
  'I consider myself a versatile technologist—a "Jack of all trades, Master of none, but oftentimes better than a master of one." From complex AI architectures to front-end UI, I embrace this breadth of knowledge to connect the dots across domains. I approach engineering challenges with persistence, enjoying the process of breaking down roadblocks until an elegant solution is found. I also have a natural appreciation for structure and symmetry, which extends to crafting perfectly aligned interfaces.',
  'B.Tech in Artificial Intelligence & Machine Learning',
  'Panipat Institute of Engineering and Technology',
  'Present'
)
on conflict (id) do nothing;


-- 3. SKILL CATEGORIES TABLE
create table if not exists public.gh_skill_categories (
  id text primary key,
  title text not null,
  skills text[] not null default '{}',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.gh_skill_categories enable row level security;

drop policy if exists "Public can read gh_skill_categories" on public.gh_skill_categories;
create policy "Public can read gh_skill_categories"
on public.gh_skill_categories for select using (true);

drop policy if exists "Authenticated users can insert gh_skill_categories" on public.gh_skill_categories;
create policy "Authenticated users can insert gh_skill_categories"
on public.gh_skill_categories for insert to authenticated with check (true);

drop policy if exists "Authenticated users can update gh_skill_categories" on public.gh_skill_categories;
create policy "Authenticated users can update gh_skill_categories"
on public.gh_skill_categories for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can delete gh_skill_categories" on public.gh_skill_categories;
create policy "Authenticated users can delete gh_skill_categories"
on public.gh_skill_categories for delete to authenticated using (true);

insert into public.gh_skill_categories (id, title, skills, sort_order)
values
  ('languages', 'Languages', array['Python', 'SQL', 'C++', 'C#', 'JavaScript (ES6+)', 'Java'], 1),
  ('ai-ml-frameworks', 'AI / ML Frameworks', array['TensorFlow', 'Keras', 'Scikit-Learn', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'MediaPipe', 'Gemini API'], 2),
  ('ai-concepts', 'AI Concepts', array['Reinforcement Learning', 'Deep Q-Learning', 'TinyML', 'Edge AI', 'Multimodal LLMs', 'Computer Vision', 'Generative AI', 'Prompt Engineering'], 3),
  ('web-technologies', 'Web Technologies', array['React', 'Node.js', 'Express.js', 'ASP.NET Core', 'Spring Boot', 'Tailwind CSS', 'RESTful APIs', 'JWT', 'Stripe API'], 4),
  ('databases-cloud', 'Databases & Cloud', array['PostgreSQL', 'SQL Server', 'MongoDB', 'Entity Framework Core'], 5),
  ('tools-methods', 'Tools & Methods', array['Git', 'GitHub', 'VS Code', 'CI/CD', 'Agile', 'OOP', 'DSA'], 6)
on conflict (id) do nothing;


-- 4. EXPERIENCES TABLE
create table if not exists public.gh_experiences (
  id text primary key,
  role text not null,
  company text not null,
  link text,
  period text not null default '',
  points text[] not null default '{}',
  tech text[] not null default '{}',
  certificate text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.gh_experiences enable row level security;

drop policy if exists "Public can read gh_experiences" on public.gh_experiences;
create policy "Public can read gh_experiences"
on public.gh_experiences for select using (true);

drop policy if exists "Authenticated users can insert gh_experiences" on public.gh_experiences;
create policy "Authenticated users can insert gh_experiences"
on public.gh_experiences for insert to authenticated with check (true);

drop policy if exists "Authenticated users can update gh_experiences" on public.gh_experiences;
create policy "Authenticated users can update gh_experiences"
on public.gh_experiences for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can delete gh_experiences" on public.gh_experiences;
create policy "Authenticated users can delete gh_experiences"
on public.gh_experiences for delete to authenticated using (true);

insert into public.gh_experiences (id, role, company, link, period, points, tech, certificate, sort_order)
values
  (
    'exp-sgereal',
    'Freelance Full-Stack Developer',
    'SGEREAL',
    'http://sgereal.com',
    'September 2026',
    array[
      'Designed and deployed an end-to-end web platform delivering a smooth user experience, featuring a dynamic admin panel, JWT authentication, integrated email automation for client leads, and a custom text editor for blog management.',
      'Developed with a mobile-first approach using React, Node.js, Express.js, and MySQL to ensure optimal performance across all devices.'
    ],
    array['React', 'Node.js', 'Express.js', 'MySQL', 'JWT'],
    null,
    1
  ),
  (
    'exp-powergrid',
    'Intern',
    'Power Grid Corporation of India Limited',
    null,
    'June 2026 – July 2026',
    array[
      'Engineered the I2P Portal, a full-stack role-based application for PowerGrid''s HRD, streamlining maintenance order workflows and field data management.',
      'Architected back-end services using ASP.NET Core and EF Core, ensuring high availability and 100% data integrity through robust RBAC security protocols.',
      'Designed responsive, data-driven dashboards with Chart.js and Tailwind CSS, increasing field data entry efficiency by 40%.'
    ],
    array['ASP.NET Core', 'EF Core', 'Chart.js', 'Tailwind CSS', 'RBAC'],
    '/certificates/PowerGrid_Certificate.pdf',
    2
  ),
  (
    'exp-brainhub',
    'Data Science & ML Intern',
    'The BrainHub',
    null,
    'June 2025 – August 2025',
    array[
      'Leveraged Python and ML libraries (TensorFlow/Keras, Scikit-Learn, Pandas, NumPy) to build predictive models and analyze complex datasets.',
      'Applied advanced feature engineering and machine learning techniques to optimize model performance.'
    ],
    array['Python', 'TensorFlow', 'Keras', 'Scikit-Learn', 'Pandas'],
    '/certificates/BrainHub_Certificate.png',
    3
  ),
  (
    'exp-grades-global',
    'Data Analytics Intern',
    'Grades Global',
    null,
    'June 2024 – August 2024',
    array[
      'Automated reporting workflows using Python and PowerBI, transforming raw data into actionable insights for executive decision-making.',
      'Developed interactive data visualization dashboards and automated reporting workflows to communicate trends effectively.'
    ],
    array['Python', 'PowerBI', 'Data Visualization'],
    '/certificates/Grades_Global_Certificate.png',
    4
  )
on conflict (id) do nothing;


-- 5. PROJECTS TABLE
create table if not exists public.gh_projects (
  id text primary key,
  title text not null,
  description text not null default '',
  tech text[] not null default '{}',
  lang_dot text not null default 'lang-python',
  lang_name text not null default 'Python',
  github text,
  tags text[] not null default '{}',
  in_progress boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.gh_projects enable row level security;

drop policy if exists "Public can read gh_projects" on public.gh_projects;
create policy "Public can read gh_projects"
on public.gh_projects for select using (true);

drop policy if exists "Authenticated users can insert gh_projects" on public.gh_projects;
create policy "Authenticated users can insert gh_projects"
on public.gh_projects for insert to authenticated with check (true);

drop policy if exists "Authenticated users can update gh_projects" on public.gh_projects;
create policy "Authenticated users can update gh_projects"
on public.gh_projects for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can delete gh_projects" on public.gh_projects;
create policy "Authenticated users can delete gh_projects"
on public.gh_projects for delete to authenticated using (true);

insert into public.gh_projects (id, title, description, tech, lang_dot, lang_name, github, tags, in_progress, sort_order)
values
  (
    'proj-stms',
    'Smart Traffic Management System',
    'Reinforcement Learning (Deep Q-Learning) platform to optimize urban traffic flow (Group Project). Achieved 25% reduction in traffic simulation delay with real-time data visualization dashboard.',
    array['Python', 'TensorFlow/Keras', 'SUMO', 'React', 'MongoDB', 'Node.js', 'Tailwind CSS', 'Raspberry Pi', 'WebSockets'],
    'lang-python',
    'Python',
    'https://github.com/arorautkarsh22/Smart-Traffic-Management-System-using-Reinforcement-learning',
    array['Reinforcement Learning', 'Deep Q-Learning'],
    false,
    1
  ),
  (
    'proj-diabetes',
    'Diabetes Predictor',
    'ML-based diagnostic tool using Support Vector Machines on the Pima Indian Diabetes Dataset. Achieved 87% prediction accuracy with a user-friendly interface for instant risk assessments.',
    array['Python', 'Scikit-Learn', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn'],
    'lang-python',
    'Python',
    'https://github.com/arorautkarsh22/Diabetes-Detector',
    array['Machine Learning', 'SVM'],
    false,
    2
  ),
  (
    'proj-roshni',
    'Roshni Creations',
    'Premium full-stack e-commerce platform (Group Project) with Gemini-powered conversational chatbot for intelligent customer support and WebAR virtual try-on feature for products.',
    array['React', 'Vite', 'Spring Boot', 'PostgreSQL', 'Gemini API', 'MediaPipe', 'Stripe API'],
    'lang-javascript',
    'JavaScript',
    'https://github.com/arorautkarsh22/roshni',
    array['E-Commerce', 'AR', 'AI Chatbot'],
    false,
    3
  ),
  (
    'proj-irrigation',
    'Edge-AI Smart Irrigation System',
    'Hybrid Edge-Cloud IoT system serving majorly as an automated plant watering device. Combines TinyML on ESP32-S3 for sub-second irrigation actuation with MERN stack and multimodal LLMs.',
    array['ESP32-S3', 'TinyML', 'C++', 'Node.js', 'MongoDB', 'React Native', 'MQTTS', 'Gemini API'],
    'lang-cpp',
    'C++',
    null,
    array['IoT', 'Edge-AI', 'TinyML'],
    true,
    4
  )
on conflict (id) do nothing;


-- 6. GALLERY TABLE
create table if not exists public.gh_gallery (
  id text primary key,
  src text not null,
  caption text not null default '',
  alt text not null default '',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.gh_gallery enable row level security;

drop policy if exists "Public can read gh_gallery" on public.gh_gallery;
create policy "Public can read gh_gallery"
on public.gh_gallery for select using (true);

drop policy if exists "Authenticated users can insert gh_gallery" on public.gh_gallery;
create policy "Authenticated users can insert gh_gallery"
on public.gh_gallery for insert to authenticated with check (true);

drop policy if exists "Authenticated users can update gh_gallery" on public.gh_gallery;
create policy "Authenticated users can update gh_gallery"
on public.gh_gallery for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated users can delete gh_gallery" on public.gh_gallery;
create policy "Authenticated users can delete gh_gallery"
on public.gh_gallery for delete to authenticated using (true);

insert into public.gh_gallery (id, src, caption, alt, sort_order)
values
  ('gal-1', '/gallery/IMG_0725.JPG', 'This was our first time showcasing the project in the Smart India Hackathon. We didn''t get selected in the internal round, but we learnt from our mistakes together. Leading this amazing team to a 3rd place finish in our next attempt was an incredibly rewarding experience.', 'Smart India Hackathon 1', 1),
  ('gal-2', '/gallery/IMG_0726.JPG', 'This was our first time showcasing the project in the Smart India Hackathon. We didn''t get selected in the internal round, but we learnt from our mistakes together. Leading this amazing team to a 3rd place finish in our next attempt was an incredibly rewarding experience.', 'Smart India Hackathon 2', 2),
  ('gal-3', '/gallery/IMG_0727.JPG', 'This was our first time showcasing the project in the Smart India Hackathon. We didn''t get selected in the internal round, but we learnt from our mistakes together. Leading this amazing team to a 3rd place finish in our next attempt was an incredibly rewarding experience.', 'Smart India Hackathon 3', 3),
  ('gal-4', '/gallery/DSC_0093.JPG', 'Leading our team to a 3rd place finish in the tech expo, competing alongside 30+ teams from various colleges, was a fantastic experience.', 'Tech Expo 1', 4),
  ('gal-5', '/gallery/exhibition_1.jpg', 'Leading our team to a 3rd place finish in the tech expo, competing alongside 30+ teams from various colleges, was a fantastic experience.', 'Tech Expo 2', 5),
  ('gal-6', '/gallery/exhibition_2.jpg', 'Leading our team to a 3rd place finish in the tech expo, competing alongside 30+ teams from various colleges, was a fantastic experience.', 'Tech Expo 3', 6)
on conflict (id) do nothing;

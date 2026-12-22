// Edit the information in this file to update your portfolio.
export const profile = {
  name: 'Mani Vardhan Reddy',
  title: 'Software Engineer',
  location: 'Hyderabad, India',
  email: 'manivardhanreddy986@gmail.com',
  phone: '+919059173266',
  employer: 'LTM',
  education: 'B.Tech — Computer Science (AI & ML)',
  college: 'B V Raju Institute of Technology',
  period: '2020–2024',
  cgpa: '8.45',
  // Replace public/resume.pdf whenever you update your resume.
  resume: './resume.pdf',
  // Add your own verified URLs (no fake or guessed profile links).
  github: '',
  linkedin: ''
};

export const skillGroups = [
  {name: 'Languages', color: '#f6a96b', skills: [
    ['Java','JV','Object-oriented backend software, collections, streams and core application logic.'],
    ['Python','PY','Scripting, data processing and machine learning workflows.'],
    ['JavaScript','JS','Interactive frontend behavior and client-side logic.'],
    ['PL/SQL','PL','Procedural SQL, database functions and stored procedures.'],
    ['SQL','SQL','Relational queries, joins and data manipulation.']
  ]},
  {name: 'Frameworks & UI', color: '#62d7d0', skills: [
    ['Spring Boot','SB','REST services, application configuration and layered Java backend development.'],
    ['Spring','SP','Dependency injection, inversion of control and application infrastructure.'],
    ['Angular','NG','Component-based frontend development, forms, routing and API integration.'],
    ['React.js','RE','Component-based user interfaces and state-driven frontend development.'],
    ['Flask','FL','Lightweight Python web applications and API endpoints.'],
    ['Bootstrap','BS','Responsive layouts and reusable interface components.']
  ]},
  {name: 'Backend & Data', color: '#8ea6ff', skills: [
    ['REST APIs','API','HTTP endpoints and frontend-backend communication.'],
    ['Spring Data JPA','JPA','Repository abstractions and relational persistence.'],
    ['Hibernate','HI','Object-relational mapping and entity management.'],
    ['MySQL','MY','Relational databases, schema design and queries.'],
    ['JDBC','DB','Connecting Java applications to relational databases.']
  ]},
  {name: 'DevOps & Cloud', color: '#bda0ff', skills: [
    ['Git','GIT','Version control and collaborative development.'],
    ['CI/CD','CI','Familiarity with automated build, test and deployment concepts.'],
    ['Linux','LX','Command-line environment and operating system fundamentals.'],
    ['GCP','GCP','Exposure to Google Cloud deployment services.'],
    ['DevOps','DO','Foundational understanding of development and operations practices.']
  ]},
  {name: 'AI & Machine Learning', color: '#f59cce', skills: [
    ['Machine Learning','ML','Predictive modeling and model evaluation.'],
    ['TensorFlow','TF','Framework for training and working with machine learning models.'],
    ['Scikit-learn','SK','Classical machine learning, preprocessing and model evaluation.'],
    ['NLP','NLP','Techniques for processing and understanding natural language.'],
    ['Generative AI','AI','Foundational knowledge of generative models and applications.'],
    ['Prompt Engineering','PE','Designing and refining prompts for AI systems.']
  ]}
];

export const projects = [
  {name:'Trip Tales', category:'Full-stack', context:'LTM · Training project', mark:'TT', color:'#62d7d0',
    description:'Travel planning application with real-time updates, travel packages and a loyalty system.',
    points:['Built REST APIs and backend logging','Connected frontend and backend components','Created responsive UI experiences'],
    tech:['Java','Spring Boot','Angular','Bootstrap','JDBC']},
  {name:'Demand Tracker', category:'Enterprise', context:'Fiserv · Employee demand management',mark:'DT',color:'#8ea6ff',
    description:'Internal demand management platform where employees can explore and apply for opportunities based on skills and availability.',
    points:['Contributed to 20+ REST controllers and service layers','Implemented CRUD workflows with Spring Data JPA and Hibernate','Followed Controller → Service → Repository architecture'],
    tech:['Java','Spring Boot','Spring Data JPA','Hibernate','Angular','SQL']},
  {name:'Cards Vision Plus',category:'Enterprise',context:'Fiserv · Card management',mark:'CV',color:'#bda0ff',
    description:'Card management solution supporting customer details, card status and transaction-related workflows.',
    points:['Developed and maintained backend REST APIs','Implemented business logic and data persistence','Integrated APIs with Angular frontend workflows'],
    tech:['Java','Spring Boot','MySQL','Hibernate','Angular','REST APIs']},
  {name:'Sustainable Farming Futures',category:'Machine learning',context:'Academic project · AI & ML',mark:'SF',color:'#b6db78',
    description:'Demand-centric crop recommendation system combining demand-supply signals with land characteristics.',
    points:['Built a two-stage crop recommendation workflow','Combined demand-oriented recommendations with land-specific prediction','Created an application around machine learning models'],
    tech:['Python','Machine Learning','Flask','Scikit-learn','SQL']}
];

export const certifications = [
 'IIHT — Generative AI',
 'IIHT — Applied Machine Learning',
 'Coursera — Machine Learning Foundations',
 'Coursera — Generative AI & Prompt Engineering',
 'IIHT — SQL Server 2016 Administration',
 'Smart Interviews — Data Structures and Algorithms',
 'NPTEL — Accelerated AI',
 'Oracle — DBMS',
 'ISRO — Overview of Space Science and Technology'
];

// Edit this file to update the profile widgets. Nothing here is fetched
// live except where a widget says so in its own file (stars, followers,
// contributions) — this is your own facts, kept in one place.

module.exports = {
  username: 'maheshpaulj',

  // /api/achievements — kept intentionally short. Live stats (stars,
  // repos) belong in /api/stats, not here.
  achievements: [
    {
      icon: 'paper',
      headline: 'AR Captioning Glasses for the Deaf/HOH',
      sub: 'Real-time multilingual speech-to-text AR captioning glasses',
      link: null,
    },
    {
      icon: 'paper',
      headline: 'Traffic Light Detection & Classification',
      sub: 'YOLOv8 for autonomous vehicles, IEEE conf., Manchester Met, UK',
      link: 'https://github.com/maheshpaulj/Traffic-Light-Detection-YOLOv8',
    },
    {
      icon: 'check',
      headline: '1,000+ resumes generated',
      sub: 'ResumeItNow — open source resume builder',
      link: 'https://github.com/maheshpaulj/ResumeItNow',
    },
  ],

  // /api/projects
  projects: [
    {
      icon: 'folder',
      name: 'ResumeItNow',
      stack: 'Next.js · Firebase · TypeScript',
      blurb: 'Full-stack resume builder, WYSIWYG + LaTeX editors, 9+ ATS templates',
      link: 'https://resumeitnow.vercel.app/',
    },
    {
      icon: 'folder',
      name: 'Multi-Modal RAG Engine',
      stack: 'Python · FastAPI · React',
      blurb: 'Paper Q&A engine, LoRA fine-tuned embeddings + reranking',
      link: 'https://github.com/maheshpaulj/Paper-QA-RAG-LoRA',
    },
    {
      icon: 'folder',
      name: 'PageSnap',
      stack: 'TypeScript · Chrome Ext.',
      blurb: 'Screenshot/recording extension, on-device semantic search',
      link: 'https://github.com/maheshpaulj/PageSnap',
    },
    {
      icon: 'folder',
      name: 'Traffic Light Detection',
      stack: 'Python · YOLOv8',
      blurb: 'Real-time detection on Raspberry Pi, IEEE conf. presented',
      link: 'https://github.com/maheshpaulj/Traffic-Light-Detection-YOLOv8',
    },
  ],

  // /api/social?icon=<slug> — each rendered as its own tiny badge so it
  // can be wrapped in its own <a href> in the README (an SVG referenced
  // via <img> can't carry its own working links).
  socials: [
    { icon: 'hackerrank', link: 'https://www.hackerrank.com/mahesh_paul_j' },
    { icon: 'twitter', link: 'https://twitter.com/maheshpaulj_' },
    { icon: 'linkedin', link: 'https://linkedin.com/in/mahesh-paul' },
    { icon: 'instagram', link: 'https://instagram.com/mahesh_paul_j' },
    { icon: 'email', link: 'mailto:mahesh.paulj@gmail.com' },
  ],

  // /api/skills — keys must match slugs in lib/pixel-icon-data.js
  skills: [
    'python', 'c', 'cplusplus', 'openjdk',
    'javascript', 'typescript', 'html5', 'tailwindcss',
    'react', 'nextdotjs', 'nodedotjs', 'fastapi',
    'firebase', 'docker', 'git', 'yolo',
  ],

  // /api/header — info-panel facts (kept current with the resume)
  header: {
    location: 'Thanjavur / Chennai, India',
    role: 'M.Tech CS @ SRM · Full-Stack & Applied AI',
    education: 'M.Tech Computer Science, SRM IST — May 2027',
    languages: 'Python, C/C++, Java, JavaScript/TypeScript, SQL',
    web: 'React, Next.js, Node.js, FastAPI, TailwindCSS',
    aiml: 'RAG, LoRA (PEFT), LangChain, LangGraph, VectorDB',
    cloud: 'Docker, Kubernetes, AWS',
    email: 'mahesh.paul.j@gmail.com',
    github: 'github.com/maheshpaulj',
    linkedin: 'linkedin.com/in/mahesh-paul',
    portfolio: 'maheshpaul.is-a.dev',
  },
};

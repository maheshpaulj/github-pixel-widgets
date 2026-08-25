// Edit this file to update what shows up in the achievements widget.
// Nothing here is fetched live, it's your own facts, kept in one place
// so you don't have to touch the rendering code to update them.

module.exports = {
  username: 'maheshpaulj',

  // Shown as fixed rows in /api/achievements, alongside the live
  // "total stars across all repos" row that IS fetched dynamically.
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
      sub: 'YOLOv8 for autonomous vehicles — presented at IEEE conf., Manchester Met, UK',
      link: 'https://github.com/maheshpaulj/Traffic-Light-Detection-YOLOv8',
    },
    {
      icon: 'check',
      headline: '1,000+ resumes generated',
      sub: 'ResumeItNow — open source, 27★ · 15 forks',
      link: 'https://github.com/maheshpaulj/ResumeItNow',
    },
    {
      icon: 'check',
      headline: '93.6% hit@5 retrieval accuracy',
      sub: 'Multi-modal RAG engine — LoRA fine-tuned embeddings + reranking',
      link: 'https://github.com/maheshpaulj/Paper-QA-RAG-LoRA',
    },
  ],

  // Skills grid: keys must match slugs in lib/icon-data.js
  skills: [
    'python', 'c', 'cplusplus', 'openjdk',
    'javascript', 'typescript', 'html5', 'tailwindcss',
    'react', 'nextdotjs', 'nodedotjs', 'fastapi',
    'firebase', 'docker', 'git', 'yolo',
  ],
};

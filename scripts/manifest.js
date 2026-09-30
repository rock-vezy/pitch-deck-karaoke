import { DECKS, STYLE } from '../decks.js';

const only = process.argv[2]; // optional deck id
const jobs = DECKS
  .filter(d => !only || d.id === only)
  .flatMap(d => d.slides.filter(s => s.img).map(s => ({ key: s.img.key, prompt: `${s.img.prompt}, ${STYLE}` })));
console.log(JSON.stringify(jobs, null, 2));

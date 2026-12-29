// Biceps exercises with dumbbells, in Spanish. Browser or Node 18+: node examples/fetch.js
const BASE = 'https://cdn.jsdelivr.net/gh/yupipi93/open-exercises-3d@1.0.0/';
fetch(BASE + 'data/exercises.json').then(r => r.json()).then(({ exercises }) => {
  exercises
    .filter(x => x.muscles.primary.includes('biceps') && x.equipment.includes('dumbbell'))
    .forEach(x => console.log(x.name.es, x.images ? BASE + x.images.card : 'no picture'));
});

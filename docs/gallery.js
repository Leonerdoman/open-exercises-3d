// The gallery: one list, one sheet. It asks only its own site for files, and keeps nothing but the language.
const LANGS = { en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch', it: 'Italiano', pt: 'Português' };
const UI = {
  en: { lede: '{n} exercises. Tap one to see it move.', search: 'Search', muscle: 'Muscle', equipment: 'Equipment', language: 'Language', all: 'All', count: '{n} exercises', none: 'Nothing matches.', clear: 'Clear the search', health: 'General information, not medical advice.', get: 'Get the data', body: 'Body adapted from Z-Anatomy and BodyParts3D, © The Database Center for Life Science', close: 'Close', muscles: 'Muscles', file: 'Data of this exercise', stop: 'Stop', play: 'Play', nopic: 'No picture yet', machine: 'These steps are machine written or translated.', project: 'These steps were written with AI help.', text: 'Text', nosteps: 'No steps yet.', error: 'It could not be loaded. Check the connection and try again.' },
  es: { lede: '{n} ejercicios. Toca uno para ver cómo se mueve.', search: 'Buscar', muscle: 'Músculo', equipment: 'Material', language: 'Idioma', all: 'Todo', count: '{n} ejercicios', none: 'No hay ninguno así.', clear: 'Borrar la búsqueda', health: 'Información general, no es consejo médico.', get: 'Consigue los datos', body: 'Cuerpo adaptado de Z-Anatomy y BodyParts3D, © The Database Center for Life Science', close: 'Cerrar', muscles: 'Músculos', file: 'Datos de este ejercicio', stop: 'Parar', play: 'Mover', nopic: 'Aún sin dibujo', machine: 'Pasos escritos o traducidos por una máquina.', project: 'Pasos escritos con ayuda de IA.', text: 'Texto', nosteps: 'Aún sin pasos.', error: 'No se ha podido cargar. Revisa la conexión e inténtalo otra vez.' },
  fr: { lede: '{n} exercices. Touchez-en un pour le voir bouger.', search: 'Rechercher', muscle: 'Muscle', equipment: 'Matériel', language: 'Langue', all: 'Tout', count: '{n} exercices', none: 'Aucun résultat.', clear: 'Effacer la recherche', health: 'Information générale, pas un avis médical.', get: 'Obtenir les données', body: 'Corps adapté de Z-Anatomy et BodyParts3D, © The Database Center for Life Science', close: 'Fermer', muscles: 'Muscles', file: 'Données de cet exercice', stop: 'Arrêter', play: 'Animer', nopic: 'Pas encore d’image', machine: 'Étapes écrites ou traduites par une machine.', project: 'Étapes écrites avec l’aide de l’IA.', text: 'Texte', nosteps: 'Pas encore d’étapes.', error: 'Chargement impossible. Vérifiez la connexion et réessayez.' },
  de: { lede: '{n} Übungen. Tippe eine an und sieh die Bewegung.', search: 'Suchen', muscle: 'Muskel', equipment: 'Gerät', language: 'Sprache', all: 'Alle', count: '{n} Übungen', none: 'Nichts gefunden.', clear: 'Suche löschen', health: 'Allgemeine Information, kein medizinischer Rat.', get: 'Daten holen', body: 'Körper nach Z-Anatomy und BodyParts3D, © The Database Center for Life Science', close: 'Schließen', muscles: 'Muskeln', file: 'Daten dieser Übung', stop: 'Anhalten', play: 'Abspielen', nopic: 'Noch kein Bild', machine: 'Schritte maschinell geschrieben oder übersetzt.', project: 'Schritte mit KI-Hilfe geschrieben.', text: 'Text', nosteps: 'Noch keine Schritte.', error: 'Laden nicht möglich. Prüfe die Verbindung und versuche es noch einmal.' },
  it: { lede: '{n} esercizi. Toccane uno per vederlo in movimento.', search: 'Cerca', muscle: 'Muscolo', equipment: 'Attrezzo', language: 'Lingua', all: 'Tutto', count: '{n} esercizi', none: 'Nessun risultato.', clear: 'Cancella la ricerca', health: 'Informazioni generali, non è un parere medico.', get: 'Prendi i dati', body: 'Corpo adattato da Z-Anatomy e BodyParts3D, © The Database Center for Life Science', close: 'Chiudi', muscles: 'Muscoli', file: 'Dati di questo esercizio', stop: 'Ferma', play: 'Muovi', nopic: 'Ancora senza immagine', machine: 'Passaggi scritti o tradotti da una macchina.', project: 'Passaggi scritti con l’aiuto dell’IA.', text: 'Testo', nosteps: 'Ancora senza passaggi.', error: 'Caricamento non riuscito. Controlla la connessione e riprova.' },
  pt: { lede: '{n} exercícios. Toque em um para ver o movimento.', search: 'Buscar', muscle: 'Músculo', equipment: 'Equipamento', language: 'Idioma', all: 'Tudo', count: '{n} exercícios', none: 'Nada encontrado.', clear: 'Limpar a busca', health: 'Informação geral, não é conselho médico.', get: 'Obter os dados', body: 'Corpo adaptado de Z-Anatomy e BodyParts3D, © The Database Center for Life Science', close: 'Fechar', muscles: 'Músculos', file: 'Dados deste exercício', stop: 'Parar', play: 'Mover', nopic: 'Ainda sem imagem', machine: 'Passos escritos ou traduzidos por máquina.', project: 'Passos escritos com ajuda de IA.', text: 'Texto', nosteps: 'Ainda sem passos.', error: 'Não foi possível carregar. Verifique a conexão e tente de novo.' }
};
const $ = id => document.getElementById(id), ROOT = '../', calm = matchMedia('(prefers-reduced-motion: reduce)');
const fold = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
let all = [], words = {}, lang = 'en', open = null, last = null;

const t = (k, n) => UI[lang][k].replace('{n}', n);
const name = (x, l = lang) => x[l] || x.en;
const make = (tag, text) => { const e = document.createElement(tag); if (text !== undefined) { e.textContent = text; } return e; };
const get = async path => { const r = await fetch(ROOT + path); if (!r.ok) { throw new Error(r.status); } return r.json(); };

function options(select, dict) {
  const was = select.value;
  select.replaceChildren(new Option(t('all'), ''), ...Object.entries(dict).map(([k, v]) => new Option(name(v), k)).sort((a, b) => a.text.localeCompare(b.text, lang)));
  select.value = was;
}

function speak() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t, all.length); });
  $('close').setAttribute('aria-label', t('close'));
  options($('m'), words.muscles); options($('e'), words.equipment); $('l').value = lang;
  list();
  if (open) { fill(open); }
}

function tile(x) {
  const li = make('li'), b = make('button'), shot = make('span'), label = make('span', name(x.n));
  b.type = 'button'; b.dataset.id = x.i; shot.className = 'shot'; label.className = 'label';
  if (x.p) { const im = make('img'); im.loading = 'lazy'; im.decoding = 'async'; im.alt = ''; im.src = `${ROOT}images/${x.i}/card.webp`; shot.append(im); } else { shot.append(make('span', t('nopic'))); }
  b.append(shot, label); li.append(b); return li;
}

function list() {
  const q = fold($('q').value).split(/\s+/).filter(Boolean), m = $('m').value, e = $('e').value;
  const hit = all.filter(x => (!m || x.m.includes(m)) && (!e || x.q.includes(e)) && q.every(w => x.hay.includes(w)));
  $('list').replaceChildren(...hit.map(tile)); $('count').textContent = t('count', hit.length); $('none').hidden = hit.length > 0;
}

function move(on) {
  const im = open.images; $('pic').src = ROOT + (on ? im.animation : im.end); $('play').textContent = t(on ? 'stop' : 'play'); $('play').dataset.on = on ? '1' : '';
}

function fill(r) {
  const l = r.steps[lang] ? lang : 'en', p = r.provenance.steps?.[l], im = r.images;
  $('name').textContent = name(r.name);
  $('facts').textContent = [name(words.kind[r.movement.kind]), ...r.equipment.map(k => name(words.equipment[k]))].join(' · ');
  $('steps').replaceChildren(...(r.steps[l] || []).map(s => make('li', s)));
  $('made').textContent = !p ? t('nosteps') : UI[lang][p.status] || '';
  $('bars').replaceChildren(...Object.entries(r.muscles.groups).sort((a, b) => b[1] - a[1]).map(([k, v]) => {
    const li = make('li'), bar = make('progress'); bar.value = v; bar.max = 1; bar.setAttribute('aria-label', name(words.muscles[k])); li.append(make('span', name(words.muscles[k])), bar); return li;
  }));
  const who = p && (p.based_on || p); $('credit').textContent = who ? `${t('text')}: ${who.author}, ${who.license}` : '';
  $('json').href = `${ROOT}data/exercises/${r.id}.json`;
  $('pic').hidden = !im; $('pic').alt = im ? name(r.name) : '';
  $('play').hidden = !im?.animation;
  if (im?.animation) { move($('play').dataset.on === '1'); } else if (im) { $('pic').src = ROOT + im.still; }
}

async function show(id) {
  try { open = await get(`data/exercises/${id}.json`); } catch { $('count').textContent = t('error'); return; }
  $('play').dataset.on = calm.matches ? '' : '1'; $('pic').removeAttribute('src');
  fill(open);
  if (!$('sheet').open) { $('sheet').showModal(); }
  $('sheet').scrollTop = 0;
}

function route() {
  const id = location.hash.slice(1);
  if (all.some(x => x.i === id)) { show(id); } else if ($('sheet').open) { $('sheet').close(); }
}

function choose(l) { lang = UI[l] ? l : 'en'; try { localStorage.setItem('lang', lang); } catch { /* private window: the choice lasts this visit */ } speak(); }

async function start() {
  let kept; try { kept = localStorage.getItem('lang'); } catch { kept = null; }
  lang = [new URLSearchParams(location.search).get('lang'), kept, ...navigator.languages.map(x => x.slice(0, 2)), 'en'].find(x => UI[x]);
  $('l').replaceChildren(...Object.entries(LANGS).map(([k, v]) => new Option(v, k)));
  try { [all, words] = await Promise.all([get('docs/index.json').then(d => d.exercises), get('data/vocabulary.json')]); } catch { $('count').textContent = t('error'); return; }
  all.forEach(x => { x.hay = fold([...Object.values(x.n), x.i].join(' ')); });
  speak(); route();
  $('q').addEventListener('input', list); $('m').addEventListener('change', list); $('e').addEventListener('change', list);
  $('l').addEventListener('change', e => choose(e.target.value));
  $('clear').addEventListener('click', () => { $('q').value = $('m').value = $('e').value = ''; list(); $('q').focus(); });
  document.querySelector('.tools').addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
  $('list').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { last = b.dataset.id; location.hash = last; } });
  $('play').addEventListener('click', () => move($('play').dataset.on !== '1'));
  $('close').addEventListener('click', () => $('sheet').close());
  $('sheet').addEventListener('click', e => { if (e.target === $('sheet')) { $('sheet').close(); } });
  $('sheet').addEventListener('close', () => { open = null; $('pic').removeAttribute('src'); if (location.hash) { history.pushState(null, '', location.pathname + location.search); } if (last) { document.querySelector(`[data-id="${last}"]`)?.focus(); } });
  addEventListener('hashchange', route); addEventListener('popstate', route);
}
start();

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = (f) => readFileSync(f, 'utf8');
const b64 = (f) => readFileSync('assets/' + f, 'base64');
const score = JSON.parse(read('src/score.json')),
  pictures = {},
  sound = {};
function add(folder, name) {
  const [key, ext] = name.split('.');
  pictures[key] = 'data:image/' + (ext === 'jpg' ? 'jpeg' : ext) + ';base64,' + b64(folder + name);
}
for (const folder of ['portraits/', 'emoji/', 'contacts/'])
  for (const file of readdirSync('assets/' + folder)) if (/\.(jpg|png|webp)$/.test(file)) add(folder, file);
add('', 'telegram.webp');

for (const { id } of score.pages) sound[id] ??= b64('audio/' + id + '.mp3');
const vars = {
  font: b64('inter.woff2'),
  lottie: read('assets/lottie.min.js'),
  resources: JSON.stringify({
    animations: Object.fromEntries(
      ['hello', 'note', 'minutes', 'songs'].map((key) => [
        key,
        JSON.parse(read('assets/' + key + '.json')),
      ]),
    ),
    pictures,
    sound,
    score,
    spectrum: JSON.parse(read('assets/audio/spectrum.json')),
  }),
  data: read('src/data.js'),
  code: ['listening', 'graphics', 'audio', 'chats', 'stories', 'app']
    .map((f) => read('src/' + f + '.js'))
    .join('\n'),
};
writeFileSync(
  'index.html',
  read('src/index.template.html').replace(/{{(\w+)}}/g, (_, k) => vars[k].replace(/<\/script/gi, '<\\/script')),
);
writeFileSync('iOS/index.html', readFileSync('index.html'));
// Standalone animated 49-point note for the native chat-list banner.
const notePage = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;overflow:hidden;background:transparent}canvas{width:100vw;height:100vh;display:block}</style>
</head><body><canvas id="icon" width="192" height="192"></canvas>
<script>${vars.lottie.replace(/<\/script/gi, '<\\/script')}</script>
<script>
const notePlayer = lottie.loadAnimation({
  renderer: 'canvas', loop: true, autoplay: true,
  animationData: ${read('assets/note.json').replace(/<\/script/gi, '<\\/script')},
  rendererSettings: {context:document.getElementById('icon').getContext('2d'),clearCanvas:true}
});
</script></body></html>`;
writeFileSync('iOS/note.html', notePage);

// npm run voices
// Lists the voices of your ElevenLabs account with their ids, your own clones first. It spends nothing.
// npm run voices -- --library es [--accent mexican]
// Native voices of the public library, with a link to hear each one. Their ids work the same (paid plans).
import { die, flag, loadEnv } from './lib.mjs';

loadEnv();
const key = process.env.ELEVENLABS_API_KEY;
if (!key) die('Set ELEVENLABS_API_KEY in the .env file of this folder.');
const lang = flag(process.argv, 'library');
if (lang !== undefined) {
  const accent = flag(process.argv, 'accent');
  const q = new URLSearchParams({ page_size: '100', language: /^[a-z]{2}$/.test(String(lang)) ? lang : 'es', category: 'professional', sort: 'usage_character_count_1y' });
  const a = await fetch(`https://api.elevenlabs.io/v1/shared-voices?${q}`, { headers: { 'xi-api-key': key } });
  if (!a.ok) die(`ElevenLabs answered ${a.status}.`);
  const list = (await a.json()).voices.filter((v) => !accent || (v.accent ?? '').toLowerCase().includes(String(accent).toLowerCase()));
  for (const v of list.slice(0, 20)) console.log(`${v.voice_id}  ${v.name}  (${v.accent}, ${v.gender}, ${String(v.age).replace('_', ' ')})\n    ${v.preview_url}`);
  console.log(list.length ? '\nOpen a link to hear it, and put the id in .env, as ELEVENLABS_VOICE_ID.' : 'None with that accent. Try again without --accent.');
  process.exit(0);
}
const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': key } });
if (!r.ok) die(`ElevenLabs answered ${r.status}. ${r.status === 401 ? 'The key is wrong, or it has no permission to read voices.' : ''}`);
const { voices } = await r.json();
const own = (v) => v.category !== 'premade';
for (const v of voices.sort((a, b) => own(b) - own(a))) console.log(`${v.voice_id}  ${own(v) ? 'yours  ' : 'library'}  ${v.name}`);
console.log('\nPut the id of the one you want in .env, as ELEVENLABS_VOICE_ID. Use a clone only with its owner\'s permission.');

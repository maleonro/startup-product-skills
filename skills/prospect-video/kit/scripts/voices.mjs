// npm run voices
// Lists the voices of your ElevenLabs account with their ids, your own clones first. It spends nothing.
import { die, loadEnv } from './lib.mjs';

loadEnv();
const key = process.env.ELEVENLABS_API_KEY;
if (!key) die('Set ELEVENLABS_API_KEY in the .env file of this folder.');
const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': key } });
if (!r.ok) die(`ElevenLabs answered ${r.status}. ${r.status === 401 ? 'The key is wrong, or it has no permission to read voices.' : ''}`);
const { voices } = await r.json();
const own = (v) => v.category !== 'premade';
for (const v of voices.sort((a, b) => own(b) - own(a))) console.log(`${v.voice_id}  ${own(v) ? 'yours  ' : 'library'}  ${v.name}`);
console.log('\nPut the id of the one you want in .env, as ELEVENLABS_VOICE_ID. Use a clone only with its owner\'s permission.');

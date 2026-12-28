// Einstiegspunkt des Workers. Die Logik liegt in konten.js (der Einstiegspunkt darf außer dem Handler und Durable-Object-Klassen nichts exportieren).
import { handle } from './konten.js';
import { altAdresseWeiterleiten } from './umzug.js';
import { handschriftWeiche } from './handschrift.js';
import { logicWeiche } from './logic.js';
import { liederWeiche } from './lieder.js';
import { netzkanteWeiche } from './netzkante.js';
import { federleichtWeiche } from './federleicht.js';
import { tennisWeiche } from './tennis.js';
import { aitycoonWeiche } from './aitycoon.js';
export { NetzkanteRaum } from './netzkante.js'; // Durable Objects: Cloudflare braucht die Klassen hier als Export
export { FederleichtRaum } from './federleicht.js';
export { TennisRaum } from './tennis.js';
export { AiTycoonWelt } from './aitycoon.js';

export default { fetch: async (request, env) => altAdresseWeiterleiten(request) || (await netzkanteWeiche(request, env)) || (await federleichtWeiche(request, env)) || (await tennisWeiche(request, env)) || (await aitycoonWeiche(request, env)) || (await logicWeiche(request, env)) || (await handschriftWeiche(request, env)) || (await liederWeiche(request, env)) || handle(request, env) };

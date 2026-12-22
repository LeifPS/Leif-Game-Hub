// Einstiegspunkt des Workers. Die Logik liegt in konten.js (der Einstiegspunkt darf außer dem Handler und Durable-Object-Klassen nichts exportieren).
import { handle } from './konten.js';
import { altAdresseWeiterleiten } from './umzug.js';
import { handschriftWeiche } from './handschrift.js';
import { logicWeiche } from './logic.js';
import { liederWeiche } from './lieder.js';
import { netzkanteWeiche } from './netzkante.js';
export { NetzkanteRaum } from './netzkante.js'; // Durable Object: Cloudflare braucht die Klasse hier als Export

export default { fetch: async (request, env) => altAdresseWeiterleiten(request) || (await netzkanteWeiche(request, env)) || (await logicWeiche(request, env)) || (await handschriftWeiche(request, env)) || (await liederWeiche(request, env)) || handle(request, env) };

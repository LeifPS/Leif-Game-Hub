// Einstiegspunkt des Workers. Die Logik liegt in konten.js (der Einstiegspunkt darf außer dem Handler nichts exportieren).
import { handle } from './konten.js';
import { altAdresseWeiterleiten } from './umzug.js';
import { handschriftWeiche } from './handschrift.js';
import { logicWeiche } from './logic.js';
import { liederWeiche } from './lieder.js';

export default { fetch: async (request, env) => altAdresseWeiterleiten(request) || (await logicWeiche(request, env)) || (await handschriftWeiche(request, env)) || (await liederWeiche(request, env)) || handle(request, env) };

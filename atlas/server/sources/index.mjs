// Explicit list of all source adapters (order = registry order).
import * as usgs from './usgs.mjs';
import * as eonet from './eonet.mjs';
import * as gdacs from './gdacs.mjs';
import * as celestrak from './celestrak.mjs';
import * as swpc from './swpc.mjs';
import * as firms from './firms.mjs';
import * as indicators from './indicators.mjs';

export const SOURCE_MODULES = [usgs, eonet, gdacs, celestrak, swpc, firms, indicators];

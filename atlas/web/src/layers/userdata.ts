// Parsed own files (see userfiles.ts), kept in a leaf module so the layer renderer can read them without an import cycle.
import type { Feature } from '../app/types';

export interface UserData {
  /** one row per drawable object: points carry lon/lat, lines `paths`, areas `polygons` (flat lon/lat arrays) */
  rows: Feature[];
  /** objects in the file that could be drawn (rows plus those over the display limit) */
  total: number;
  titleField?: string;
  color: string;
  notes: string[];
}
export const USER_DATA = new Map<string, UserData>();

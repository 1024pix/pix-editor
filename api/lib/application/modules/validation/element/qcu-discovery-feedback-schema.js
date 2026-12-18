import Joi from 'joi';

import { htmlSchema } from '../utils.js';

export const SOLUTION_STATES = [
  'Eh oui !',
  'Effectivement !',
  'Exactement !',
  'Bien joué !',
];

const INCORRECT_STATES = [
  'Eh non.',
  'Pas tout à fait.',
  "Ce n'est pas ça.",
];

export const NEUTRAL_STATE = 'Aucun';

export const qcuDiscoveryFeedbackSchema = Joi.object({
  state: Joi.string().valid(NEUTRAL_STATE, ...SOLUTION_STATES, ...INCORRECT_STATES).optional(),
  diagnosis: htmlSchema.allow('').required(),
});

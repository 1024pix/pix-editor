import Joi from 'joi';

import { htmlSchema } from '../utils.js';

export const SOLUTION_STATES = [
  'Eh oui !',
  'Effectivement !',
  'Exactement !',
  'Bien joué !',
];
export const INCORRECT_STATES = [
  'Eh non.',
  'Pas tout à fait.',
  "Ce n'est pas ça.",
];

export const feedbackDiscoverySolutionSchema = Joi.object({
  state: Joi.string().valid(...SOLUTION_STATES).default(SOLUTION_STATES[0]).required(),
  diagnosis: htmlSchema.allow('').required(),
});

export const NEUTRAL_STATE = '';

export const feedbackDiscoveryIncorrectOrNeutralSchema = Joi.object({
  state: Joi.string().valid(...INCORRECT_STATES, NEUTRAL_STATE).default(INCORRECT_STATES[0]).required(),
  diagnosis: htmlSchema.allow('').required(),
});

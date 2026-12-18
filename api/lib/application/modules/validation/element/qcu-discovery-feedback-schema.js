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

export const NEUTRAL_STATE = 'Aucun';

function _buildFeedbackSchema(allowedStates) {
  return Joi.object({
    state: Joi.string()
      .valid(NEUTRAL_STATE, ...allowedStates)
      .optional(),
    diagnosis: htmlSchema.allow('').required(),
  });
}

export const feedbackDiscoverySolutionSchema = _buildFeedbackSchema(SOLUTION_STATES);

export const feedbackDiscoveryIncorrectSchema = _buildFeedbackSchema(INCORRECT_STATES);

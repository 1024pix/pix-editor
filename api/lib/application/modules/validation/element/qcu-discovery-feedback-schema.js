import Joi from 'joi';

import { htmlSchema } from '../utils.js';

export const VALID_STATES = [
  'Eh oui !',
  'Effectivement !',
  'Exactement !',
  'Bien joué !',
];

export const INVALID_STATES = [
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

export const feedbackDiscoveryValidSchema = _buildFeedbackSchema(VALID_STATES);

export const feedbackDiscoveryInvalidSchema = _buildFeedbackSchema(INVALID_STATES);

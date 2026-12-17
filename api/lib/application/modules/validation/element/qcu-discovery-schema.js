import Joi from 'joi';

import { htmlSchema, proposalIdSchema, uuidSchema } from '../utils.js';
import { feedbackNeutralSchema } from './feedback-neutral-schema.js';
import { proposalContentSchema, shortProposalContentSchema } from './proposal-content-schema.js';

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

const qcuDiscoveryElementSchema = Joi.alternatives().conditional(Joi.object({ hasShortProposals: true }).unknown(), {
  then: _getQcuDiscoverySchemaWithProposalContentSchema(shortProposalContentSchema),
  otherwise: _getQcuDiscoverySchemaWithProposalContentSchema(proposalContentSchema),
});

function _getQcuDiscoverySchemaWithProposalContentSchema(proposalContentSchema) {
  return Joi.object({
    id: uuidSchema,
    type: Joi.string().valid('qcu-discovery').required(),
    instruction: htmlSchema.required(),
    hasShortProposals: Joi.boolean().optional().default(false).required(),
    proposals: Joi.array()
      .items({
        id: proposalIdSchema.required(),
        content: proposalContentSchema.required(),
        isSolution: Joi.boolean().optional().default(false),
        feedback: qcuDiscoveryFeedbackSchema.required(),
      })
      .min(1)
      .required(),
    solution: proposalIdSchema.required(),
    neutralFeedback: feedbackNeutralSchema.required(),
  }).custom((value, helpers) => {
    const proposalIds = value.proposals.map((proposal) => proposal.id);
    if (!proposalIds.includes(value.solution)) {
      return helpers.message('{{#label}} : La solution doit correspondre à une proposition existante');
    }
    const solutionCount = value.proposals.filter((proposal) => proposal.isSolution).length;
    if (solutionCount > 1) {
      return helpers.message('{{#label}} : une seule proposition doit être indiquée comme solution');
    }
    return value;
  });
}
export { qcuDiscoveryElementSchema };

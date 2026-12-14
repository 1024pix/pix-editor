import Joi from 'joi';

import { htmlSchema, proposalIdSchema, uuidSchema } from '../utils.js';
import { feedbackNeutralSchema } from './feedback-neutral-schema.js';
import { proposalContentSchema, shortProposalContentSchema } from './proposal-content-schema.js';

const NEUTRAL_FEEDBACK_STATES = [''];
const POSITIVE_FEEDBACK_STATES = [
  'Eh oui !',
  'Effectivement !',
  'Exactement !',
  'Bien joué !',
];
const NEGATIVE_FEEDBACK_STATES = [
  'Eh non.',
  'Pas tout à fait.',
  'Ce n\'est pas ça.',
];

const qcuDiscoveryProposalFeedbackSchema = Joi.object({
  state: Joi.string()
    .valid(...NEUTRAL_FEEDBACK_STATES, ...POSITIVE_FEEDBACK_STATES, ...NEGATIVE_FEEDBACK_STATES)
    .optional()
    .meta({
      enumGroups: {
        Neutre: NEUTRAL_FEEDBACK_STATES,
        Positif: POSITIVE_FEEDBACK_STATES,
        Négatif: NEGATIVE_FEEDBACK_STATES,
      },
      enumTitles: { '': 'Aucun' },
    }),
  diagnosis: htmlSchema.allow('').required(),
});

const qcuDiscoveryElementSchema = Joi.alternatives().conditional(Joi.object({ hasShortProposals: true }).unknown(), {
  then: _getQcuDiscoverySchemaWithProposalContentSchema(shortProposalContentSchema),
  otherwise: _getQcuDiscoverySchemaWithProposalContentSchema(proposalContentSchema),
});

function _getQcuDiscoveryProposalSchema(proposalContentSchema) {
  return Joi.object({
    id: proposalIdSchema.required(),
    content: proposalContentSchema.required(),
    feedback: qcuDiscoveryProposalFeedbackSchema.required(),
  });
}

function _getQcuDiscoverySchemaWithProposalContentSchema(proposalContentSchema) {
  return Joi.object({
    id: uuidSchema,
    type: Joi.string().valid('qcu-discovery').required(),
    instruction: htmlSchema.required(),
    hasShortProposals: Joi.boolean().optional().default(false).required(),
    proposals: Joi.array().items(_getQcuDiscoveryProposalSchema(proposalContentSchema)).min(1).required(),
    solution: proposalIdSchema.required(),
    neutralFeedback: feedbackNeutralSchema.required(),
  }).custom((value, helpers) => {
    const proposalIds = value.proposals.map((proposal) => proposal.id);
    if (!proposalIds.includes(value.solution)) {
      return helpers.message('{{#label}} : La solution doit correspondre à une proposition existante');
    }
    return value;
  });
}
export { qcuDiscoveryElementSchema };

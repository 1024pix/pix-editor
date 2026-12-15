import Joi from 'joi';

import { htmlSchema, proposalIdSchema, uuidSchema } from '../utils.js';
import { feedbackDiscoveryIncorrectOrNeutralSchema, feedbackDiscoverySolutionSchema } from './feedback-discovery-schema.js';
import { feedbackNeutralSchema } from './feedback-neutral-schema.js';
import { proposalContentSchema, shortProposalContentSchema } from './proposal-content-schema.js';

const qcuDiscoveryElementSchema = Joi.alternatives().conditional(Joi.object({ hasShortProposals: true }).unknown(), {
  then: _getQcuDiscoverySchemaWithProposalContentSchema(shortProposalContentSchema),
  otherwise: _getQcuDiscoverySchemaWithProposalContentSchema(proposalContentSchema),
});

function _getProposalSchema(proposalContentSchema) {
  return Joi.alternatives().conditional(Joi.object({ isSolution: true }).unknown(), {
    then: Joi.object({
      id: proposalIdSchema.required(),
      content: proposalContentSchema.required(),
      isSolution: Joi.boolean().required(),
      feedback: feedbackDiscoverySolutionSchema.required(),
    }),
    otherwise: Joi.object({
      id: proposalIdSchema.required(),
      content: proposalContentSchema.required(),
      isSolution: Joi.boolean().required(),
      feedback: feedbackDiscoveryIncorrectOrNeutralSchema.required(),
    }),
  });
}

function _getQcuDiscoverySchemaWithProposalContentSchema(proposalContentSchema) {
  return Joi.object({
    id: uuidSchema,
    type: Joi.string().valid('qcu-discovery').required(),
    instruction: htmlSchema.required(),
    hasShortProposals: Joi.boolean().optional().default(false).required(),
    proposals: Joi.array()
      .items(_getProposalSchema(proposalContentSchema))
      .min(1)
      .required(),
    neutralFeedback: feedbackNeutralSchema,
  }).custom((value, helpers) => {
    const solutionCount = value.proposals.filter((proposal) => proposal.isSolution).length;
    if (solutionCount !== 1) {
      return helpers.message('{{#label}} : Exactement une proposition doit être marquée comme solution');
    }
    return value;
  });
}
export { qcuDiscoveryElementSchema };

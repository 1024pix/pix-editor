import Joi from 'joi';

import { htmlSchema, proposalIdSchema, uuidSchema } from '../utils.js';
import { feedbackNeutralSchema } from './feedback-neutral-schema.js';
import { proposalContentSchema, shortProposalContentSchema } from './proposal-content-schema.js';
import { feedbackDiscoveryIncorrectSchema, feedbackDiscoverySolutionSchema } from './qcu-discovery-feedback-schema.js';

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
    proposals: Joi.array().items(_getProposalSchemaDependingOnSolution(proposalContentSchema)).min(1).required(),
    solution: proposalIdSchema.required(),
    neutralFeedback: feedbackNeutralSchema.required(),
  }).custom((value, helpers) => {
    const solutionCount = value.proposals.filter((proposal) => proposal.isSolution).length;
    if (solutionCount > 1) {
      return helpers.message('{{#label}} : une seule proposition doit être indiquée comme solution');
    }
    return value;
  });
}

function _getProposalSchemaDependingOnSolution(proposalContentSchema) {
  return Joi.alternatives().conditional(Joi.object({ isSolution: Joi.valid(true).required() }).unknown(), {
    then: _getProposalSchema({ feedbackSchema: feedbackDiscoverySolutionSchema, proposalContentSchema }),
    otherwise: _getProposalSchema({ feedbackSchema: feedbackDiscoveryIncorrectSchema, proposalContentSchema }),
  });
}

function _getProposalSchema({ feedbackSchema, proposalContentSchema }) {
  return Joi.object({
    id: proposalIdSchema.required(),
    content: proposalContentSchema.required(),
    isSolution: Joi.boolean().optional().default(false),
    feedback: feedbackSchema.required(),
  });
}

export { qcuDiscoveryElementSchema };

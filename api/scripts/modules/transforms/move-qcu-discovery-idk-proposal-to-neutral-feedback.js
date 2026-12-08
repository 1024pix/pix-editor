import { getElements } from '../helpers/get-elements.js';

// Matches "Je ne sais pas", optionally preceded by an emoji (e.g. "😕 Je ne sais pas.") and followed by a punctuation mark.
const I_DONT_KNOW_REGEX = /^(?:\p{Extended_Pictographic}\uFE0F?\s*)?je ne sais pas\s*[.!…]?$/iu;

/**
 * For every qcu-discovery element of the module:
 * - if one of its proposals is "Je ne sais pas", moves the feedback of this proposal to the neutralFeedback of the element,
 * then removes the proposal;
 * - otherwise, adds an empty neutralFeedback if the element does not have one.
 * If the "Je ne sais pas" proposal is the solution, return an error
 * so the element can be checked manually.
 *
 * @param {{ sections: Array }} module Module or draft module; only its sections are read, never modified.
 * @returns {{ sections: Array, numberOfEditedObjects: number, errors: Array<{ elementId: string, message: string }> }}
 *   An updated copy of the sections, the number of qcu-discovery elements updated
 */
export function moveQcuDiscoveryIDontKnowProposalToNeutralFeedback(module) {
  const sections = structuredClone(module.sections);
  const qcuDiscoveryElements = getElements(sections).filter(isQcuDiscoveryElement);

  let numberOfEditedObjects = 0;
  const errors = [];
  for (const qcuDiscovery of qcuDiscoveryElements) {
    const iDontKnowProposal = qcuDiscovery.proposals.find(isIDontKnowProposal);

    if (iDontKnowProposal) {
      if (isTheSolution({ proposalId: iDontKnowProposal.id, solution: qcuDiscovery.solution })) {
        errors.push({ elementId: qcuDiscovery.id, message: 'La solution du QCU Discovery est la proposition "Je ne sais pas".' });
      }

      qcuDiscovery.neutralFeedback = { diagnosis: iDontKnowProposal.feedback.diagnosis };
      qcuDiscovery.proposals = qcuDiscovery.proposals.filter((proposal) => proposal !== iDontKnowProposal);
      numberOfEditedObjects++;
    } else {
      if (!qcuDiscovery.neutralFeedback) {
        qcuDiscovery.neutralFeedback = { diagnosis: '' };
        numberOfEditedObjects++;
      }
    }
  }

  return { sections, numberOfEditedObjects, errors };
}

function isIDontKnowProposal(proposal) {
  return I_DONT_KNOW_REGEX.test(normalizeProposalContent(proposal.content));
}

// Proposals may contain HTML (when hasShortProposals is false) and non-breaking spaces.
function normalizeProposalContent(content) {
  return content
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;|\u00a0/g, ' ')
    .trim();
}

function isQcuDiscoveryElement(element) {
  return element.type === 'qcu-discovery';
}

function isTheSolution({ proposalId, solution }) {
  return proposalId === solution;
}

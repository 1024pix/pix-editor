import { getElements } from '../helpers/get-elements.js';

/**
 * For every qcu-discovery element of the module:
 * - if one of its proposals is "Je ne sais pas", moves the feedback of this proposal to the neutralFeedback of the element.
 * - otherwise, adds an empty neutralFeedback if the element does not have one.
 * @param {{ sections: Array }} module Module or draft module; only its sections are read, never modified.
 * @returns {{ sections: Array, numberOfEditedObjects: number }}
 *   An updated copy of the sections, the number of qcu-discovery elements updated
 */
export function moveQcuDiscoveryIDontKnowProposalToNeutralFeedback(module) {
  const sections = structuredClone(module.sections);
  const qcuDiscoveryElements = getElements(sections).filter(isQcuDiscoveryElement);

  let numberOfEditedObjects = 0;
  for (const qcuDiscovery of qcuDiscoveryElements) {
    const iDontKnowProposal = qcuDiscovery.proposals.find((proposal) => proposal.content === 'Je ne sais pas');

    if (iDontKnowProposal) {
      qcuDiscovery.neutralFeedback = { diagnosis: iDontKnowProposal.feedback.diagnosis };
      numberOfEditedObjects++;
    } else {
      if (!qcuDiscovery.neutralFeedback) {
        qcuDiscovery.neutralFeedback = { diagnosis: '' };
        numberOfEditedObjects++;
      }
    }
  }

  return { sections, numberOfEditedObjects };
}

function isQcuDiscoveryElement(element) {
  return element.type === 'qcu-discovery';
}

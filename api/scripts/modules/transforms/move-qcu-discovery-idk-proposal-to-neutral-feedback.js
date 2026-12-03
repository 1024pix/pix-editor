import { getElements } from '../helpers/get-elements.js';

/**
 * Adds an empty neutralFeedback for every qcu-discovery element of the module, if the element does not have one.
 *
 * @param {{ sections: Array }} module Module or draft module; only its sections are read, never modified.
 * @returns {{ sections: Array, numberOfEditedObjects: number }}
 *   An updated copy of the sections, the number of qcu-discovery elements updated
 */
export function moveQcuDiscoveryIDontKnowProposalToNeutralFeedback(module) {
  const sections = structuredClone(module.sections);
  const qcuDiscoveryElements = getElements(sections).filter(isQcuDiscoveryElement);

  let numberOfEditedObjects = 0;
  for (const qcuDiscovery of qcuDiscoveryElements) {
    if(!qcuDiscovery.neutralFeedback) {
      qcuDiscovery.neutralFeedback = { diagnosis: '' };
      numberOfEditedObjects++;
    }
  }

  return { sections, numberOfEditedObjects };
}

function isQcuDiscoveryElement(element) {
  return element.type === 'qcu-discovery';
}

import { getElements } from '../helpers/get-elements.js';
import { NEUTRAL_STATE } from '../../../lib/application/modules/validation/element/qcu-discovery-schema.js';

export function addStateAndIsSolutionInQcuDiscovery(module) {
  const sections = structuredClone(module.sections);

  const qcuDiscoveries = getElements(sections)
    .filter(isQcuDiscovery);

  let numberOfEditedObjects = 0;
  for (const qcuDiscovery of qcuDiscoveries) {
    for (const proposal of qcuDiscovery.proposals) {
      proposal.isSolution = false;
      proposal.feedback.state = NEUTRAL_STATE;
    }
    numberOfEditedObjects++;
  }

  return { sections, numberOfEditedObjects };
}

function isQcuDiscovery(element) {
  return element.type === 'qcu-discovery';
}

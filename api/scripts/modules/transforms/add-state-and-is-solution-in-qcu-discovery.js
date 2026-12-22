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

  const VALID_STATES = [
    'Bien joué !',
    'Eh oui !',
    'Exactement !',
    'Effectivement !',
  ];

  const INVALID_STATES = [
    'Ce n’est pas ça.',
    'Eh non.',
    'Pas tout à fait.',
  ];

  const ARRAY_OF_DIAGNOSES = [
    'Bien joué',
    'Bonne réponse',
    'C’est exact',
    'Effectivement',
    'Eh oui',
    'Et oui',
    'Eh si',
    'En effet',
    'Exact',
    'Exactement',
    'Oui',
    'Tout à fait',
    'Mauvaise réponse',
    'Eh bien non',
    'Eh non',
    'Et non',
    'Eh bien, si',
    'Eh si',
    'Pas tout à fait',
    'Pas vraiment',
    'C’est faux',
    'C\'était faux',
    'Ce n’est pas ça',
    'En fait, non',
    'En fait non',
    'Non',
    'En fait, si',
    'Et pourtant, si',
    'Pas exactement',
  ];

  return { sections, numberOfEditedObjects };
}

function isQcuDiscovery(element) {
  return element.type === 'qcu-discovery';
}

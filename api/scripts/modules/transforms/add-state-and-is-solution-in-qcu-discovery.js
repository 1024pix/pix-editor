import { getElements } from '../helpers/get-elements.js';
import {
  INVALID_STATES,
  NEUTRAL_STATE,
  VALID_STATES,
} from '../../../lib/application/modules/validation/element/qcu-discovery-feedback-schema.js';

export const DIAGNOSES_TO_STATES_MAPPING = {
  'Bien joué': VALID_STATES[3],
  'Bonne réponse': VALID_STATES[0],
  'C’est exact': VALID_STATES[2],
  Effectivement: VALID_STATES[1],
  'Eh oui': VALID_STATES[0],
  'Et oui': VALID_STATES[0],
  'Eh si': INVALID_STATES[2],
  'En effet': VALID_STATES[1],
  Exact: VALID_STATES[2],
  Exactement: VALID_STATES[2],
  Oui: VALID_STATES[0],
  'Tout à fait': VALID_STATES[2],
  'Mauvaise réponse': INVALID_STATES[0],
  'Eh bien non': INVALID_STATES[2],
  'Eh non': INVALID_STATES[0],
  'Et non': INVALID_STATES[0],
  'Eh bien, si': INVALID_STATES[2],
  'Pas tout à fait': INVALID_STATES[1],
  'Pas vraiment': INVALID_STATES[1],
  'C’est faux': INVALID_STATES[2],
  'C\'était faux': INVALID_STATES[2],
  'Ce n’est pas ça': INVALID_STATES[2],
  'En fait, non': INVALID_STATES[2],
  'En fait non': INVALID_STATES[2],
  Non: INVALID_STATES[0],
  'En fait, si': INVALID_STATES[2],
  'Et pourtant, si': INVALID_STATES[2],
  'Pas exactement': INVALID_STATES[1],
};

export function addStateAndIsSolutionInQcuDiscovery(module) {
  const sections = structuredClone(module.sections);

  const qcuDiscoveries = getElements(sections)
    .filter(isQcuDiscovery);

  let numberOfEditedObjects = 0;
  for (const qcuDiscovery of qcuDiscoveries) {
    updateProposals(qcuDiscovery.proposals);
    numberOfEditedObjects++;
  }

  return { sections, numberOfEditedObjects };
}

function isQcuDiscovery(element) {
  return element.type === 'qcu-discovery';
}

function updateProposals(proposals) {
  const knownDiagnoses = proposals.map((proposal) => findKnownDiagnosis(proposal.feedback.diagnosis));
  if (knownDiagnoses.includes(undefined)) {
    return setAllProposalsToNeutral(proposals);
  }

  const states = knownDiagnoses.map((knownDiagnosis) => DIAGNOSES_TO_STATES_MAPPING[knownDiagnosis]);
  if (states.filter(isValidState).length !== 1) {
    return setAllProposalsToNeutral(proposals);
  }

  proposals.forEach((proposal, index) => {
    proposal.isSolution = isValidState(states[index]);
    proposal.feedback.state = states[index];
    proposal.feedback.diagnosis = removeKnownDiagnosis(proposal.feedback.diagnosis, knownDiagnoses[index]);
  });
}

function setAllProposalsToNeutral(proposals) {
  for (const proposal of proposals) {
    proposal.isSolution = false;
    proposal.feedback.state = NEUTRAL_STATE;
  }
}

function isValidState(state) {
  return VALID_STATES.includes(state);
}

function findKnownDiagnosis(html) {
  const diagnosisWithoutHtml = removeHtml(html);

  // Longest match first, so that "Exactement" is not matched by "Exact"
  const knownDiagnosis = Object.keys(DIAGNOSES_TO_STATES_MAPPING)
    .sort((a, b) => b.length - a.length)
    .find((diagnosis) => diagnosisWithoutHtml.startsWith(diagnosis));

  const isFollowedByComma = diagnosisWithoutHtml.slice(knownDiagnosis?.length).trimStart().startsWith(',');
  return isFollowedByComma ? undefined : knownDiagnosis;
}

function removeHtml(diagnosisToReplace) {
  return diagnosisToReplace
    .replace(/<[^>]*>/g, '')
    .trim();
}

// Removes the known diagnosis and the punctuation following it, even when split by HTML tags
function removeKnownDiagnosis(diagnosisToReplace, knownDiagnosis) {
  const tokens = diagnosisToReplace.match(/<[^>]*>|&nbsp;|[^]/g);
  let remainingCharacters = knownDiagnosis.replace(/\s/g, '').length;
  let leadingTags = '';

  while (tokens.length > 0) {
    const token = tokens[0];
    const isTag = token.length > 1 && token.startsWith('<');
    const isBlank = /^(\s|&nbsp;)$/.test(token);

    if (isTag) {
      leadingTags += token;
    } else if (!isBlank) {
      if (remainingCharacters > 0) {
        remainingCharacters--;
      } else if (!/[.!…:]/.test(token)) {
        break;
      }
    }
    tokens.shift();
  }

  return removeEmptyTags(leadingTags) + tokens.join('');
}

function removeEmptyTags(tags) {
  const cleanedTags = tags.replace(/<br\s*\/?>|<(p|strong|em|b|i|u|span)(\s[^>]*)?><\/\1>/g, '');
  return cleanedTags === tags ? tags : removeEmptyTags(cleanedTags);
}

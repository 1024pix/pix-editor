import { describe, expect, it } from 'vitest';

import { domainBuilder } from '../../../../test-helper.js';
import {
  addStateAndIsSolutionInQcuDiscovery,
} from '../../../../../scripts/modules/transforms/add-state-and-is-solution-in-qcu-discovery.js';
import { NEUTRAL_STATE } from '../../../../../lib/application/modules/validation/element/qcu-discovery-schema.js';

describe('Unit | Scripts | Modules | Transforms | add-state-and-is-solution-in-qcu-discovery', () => {
  it('adds feedback.state and isSolution for each qcu-discovery proposal', () => {
    // given
    const qcuDiscovery = buildQcuDiscoveryElement();
    const module = buildModuleWithComponents({ qcuDiscovery });
    const moduleToUpdate = domainBuilder.buildModule(module);

    // when
    const { sections, numberOfEditedObjects } = addStateAndIsSolutionInQcuDiscovery(moduleToUpdate);

    // then
    sections[0].grains[0].components[0].element.proposals.forEach((proposal) => {
      expect(proposal.isSolution).toBe(false);
      expect(proposal.feedback.state).toEqual(NEUTRAL_STATE);
    });
    expect(numberOfEditedObjects).toBe(1);
  });
});

function buildModuleWithComponents({ qcuDiscovery }) {
  return {
    sections: [{
      id: 'section-1',
      type: 'question-yourself',
      grains: [
        {
          id: 'grain-1',
          type: 'discovery',
          title: 'Grain',
          components: [
            { type: 'element', element: qcuDiscovery },
          ],
        },
      ],
    }],
  };
}

function buildQcuDiscoveryElement({ id = 'qcu-discovery-1' } = {}) {
  const proposals = [
    {
      id: '1',
      content: 'Les Misérables de Victor Hugo',
      feedback:
        { diagnosis: '<p>Un choix engagé.</p>' },
    },
    {
      id: '2',
      content: "Le Comte de Monte Cristo d'Alexandre Dumas",
      feedback:
        { diagnosis: '<p>Ah mais moi aussi j’adore !</p>' },
    },
    {
      id: '3',
      content: 'Les Trois garçons du Docteur March de Georges Sand',
      feedback:
        { diagnosis: "<p>Ce livre n'existe pas !</p>" },
    },
  ];

  return {
    id,
    type: 'qcu-discovery',
    instruction: '<p>Quel livre préfères-tu dans cette liste ?</p>',
    hasShortProposals: false,
    proposals: proposals,
    solution: '1',
    neutralFeedback: {
      diagnosis: "C'est OK, j’espère que tu liras quand davantage dans le futur !",
    },
  };
}

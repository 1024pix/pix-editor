import { describe, expect, it } from 'vitest';

import { domainBuilder } from '../../../../test-helper.js';
import {
  addStateAndIsSolutionInQcuDiscovery,
} from '../../../../../scripts/modules/transforms/add-state-and-is-solution-in-qcu-discovery.js';
import {
  INVALID_STATES,
  NEUTRAL_STATE,
  VALID_STATES,
} from '../../../../../lib/application/modules/validation/element/qcu-discovery-feedback-schema.js';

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

  it('sets feedback.state to the state matching each known diagnosis', () => {
    // given
    const qcuDiscovery = buildQcuDiscoveryElementWithDiagnoses([
      '<p>Bien joué</p>',
      '<p><strong>Eh non !</strong>.</p><p>Ce titre ne contient <strong>pas de mot-clés</strong>.</p>',
      '<p>Pas tout à fait !&nbsp;</p><p>Une personne malveillante peut toujours intercepter les informations.</p>',
    ]);
    const moduleToUpdate = domainBuilder.buildModule(buildModuleWithComponents({ qcuDiscovery }));

    // when
    const { sections } = addStateAndIsSolutionInQcuDiscovery(moduleToUpdate);

    // then
    const { proposals } = sections[0].grains[0].components[0].element;
    expect(proposals.map(({ feedback }) => feedback.state)).toEqual([
      VALID_STATES[3],
      INVALID_STATES[0],
      INVALID_STATES[1],
    ]);
  });

  it('sets all proposals to neutral when one diagnosis is unknown', () => {
    // given
    const qcuDiscovery = buildQcuDiscoveryElementWithDiagnoses([
      '<p>Bien joué !</p>',
      '<p>Eh non !</p>',
      '<p>Un choix engagé.</p>',
    ]);
    const moduleToUpdate = domainBuilder.buildModule(buildModuleWithComponents({ qcuDiscovery }));

    // when
    const { sections } = addStateAndIsSolutionInQcuDiscovery(moduleToUpdate);

    // then
    const { proposals } = sections[0].grains[0].components[0].element;
    expect(proposals.map(({ feedback }) => feedback.state)).toEqual([
      NEUTRAL_STATE,
      NEUTRAL_STATE,
      NEUTRAL_STATE,
    ]);
    expect(proposals.map(({ isSolution }) => isSolution)).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('sets all proposals to neutral when one known diagnosis is followed by a comma', () => {
    // given
    const qcuDiscovery = buildQcuDiscoveryElementWithDiagnoses([
      '<p>Exactement, c’est un classique.</p>',
      '<p>Eh non !</p>',
      '<p>Pas vraiment.</p>',
    ]);
    const moduleToUpdate = domainBuilder.buildModule(buildModuleWithComponents({ qcuDiscovery }));

    // when
    const { sections } = addStateAndIsSolutionInQcuDiscovery(moduleToUpdate);

    // then
    const { proposals } = sections[0].grains[0].components[0].element;
    expect(proposals.map(({ feedback }) => feedback.state)).toEqual([
      NEUTRAL_STATE,
      NEUTRAL_STATE,
      NEUTRAL_STATE,
    ]);
    expect(proposals.map(({ isSolution }) => isSolution)).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('sets isSolution to true only for the proposal with a valid state', () => {
    // given
    const qcuDiscovery = buildQcuDiscoveryElementWithDiagnoses([
      '<p>Eh non !</p>',
      '<p>Bien joué !</p>',
      '<p>Pas vraiment.</p>',
    ]);
    const moduleToUpdate = domainBuilder.buildModule(buildModuleWithComponents({ qcuDiscovery }));

    // when
    const { sections } = addStateAndIsSolutionInQcuDiscovery(moduleToUpdate);

    // then
    const { proposals } = sections[0].grains[0].components[0].element;
    expect(proposals.map(({ isSolution }) => isSolution)).toEqual([
      false,
      true,
      false,
    ]);
  });

  it('sets all proposals to neutral when several proposals have a valid state', () => {
    // given
    const qcuDiscovery = buildQcuDiscoveryElementWithDiagnoses([
      '<p>Bien joué !</p>',
      '<p>Eh oui !</p>',
      '<p>Eh non !</p>',
    ]);
    const moduleToUpdate = domainBuilder.buildModule(buildModuleWithComponents({ qcuDiscovery }));

    // when
    const { sections } = addStateAndIsSolutionInQcuDiscovery(moduleToUpdate);

    // then
    const { proposals } = sections[0].grains[0].components[0].element;
    expect(proposals.map(({ feedback }) => feedback.state)).toEqual([
      NEUTRAL_STATE,
      NEUTRAL_STATE,
      NEUTRAL_STATE,
    ]);
    expect(proposals.map(({ isSolution }) => isSolution)).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('sets all proposals to neutral when no proposal has a valid state', () => {
    // given
    const qcuDiscovery = buildQcuDiscoveryElementWithDiagnoses([
      '<p>Eh non !</p>',
      '<p>Pas vraiment.</p>',
      '<p>C’est faux.</p>',
    ]);
    const moduleToUpdate = domainBuilder.buildModule(buildModuleWithComponents({ qcuDiscovery }));

    // when
    const { sections } = addStateAndIsSolutionInQcuDiscovery(moduleToUpdate);

    // then
    const { proposals } = sections[0].grains[0].components[0].element;
    expect(proposals.map(({ feedback }) => feedback.state)).toEqual([
      NEUTRAL_STATE,
      NEUTRAL_STATE,
      NEUTRAL_STATE,
    ]);
    expect(proposals.map(({ isSolution }) => isSolution)).toEqual([
      false,
      false,
      false,
    ]);
  });

  it('removes the known diagnosis from feedback.diagnosis', () => {
    // given
    const qcuDiscovery = buildQcuDiscoveryElementWithDiagnoses([
      '<p>Bien joué</p>',
      '<p><strong>Eh non !</strong>.</p><p>Ce titre ne contient <strong>pas de mot-clés</strong>.</p>',
      '<p>Pas tout à fait !&nbsp;</p><p>Une personne malveillante peut toujours intercepter les informations.</p>',
      '<p><strong>En fait, </strong><strong>non</strong> : <em>Le Horla</em> est une nouvelle.</p>',
    ]);
    const moduleToUpdate = domainBuilder.buildModule(buildModuleWithComponents({ qcuDiscovery }));

    // when
    const { sections } = addStateAndIsSolutionInQcuDiscovery(moduleToUpdate);

    // then
    const { proposals } = sections[0].grains[0].components[0].element;
    expect(proposals.map(({ feedback }) => feedback.diagnosis)).toEqual([
      '',
      '<p>Ce titre ne contient <strong>pas de mot-clés</strong>.</p>',
      '<p>Une personne malveillante peut toujours intercepter les informations.</p>',
      '<p><em>Le Horla</em> est une nouvelle.</p>',
    ]);
  });

  it('keeps feedback.diagnosis unchanged when proposals are set to neutral', () => {
    // given
    const qcuDiscovery = buildQcuDiscoveryElementWithDiagnoses([
      '<p>Bien joué !</p>',
      '<p>Eh non !</p>',
      '<p>Un choix engagé.</p>',
    ]);
    const moduleToUpdate = domainBuilder.buildModule(buildModuleWithComponents({ qcuDiscovery }));

    // when
    const { sections } = addStateAndIsSolutionInQcuDiscovery(moduleToUpdate);

    // then
    const { proposals } = sections[0].grains[0].components[0].element;
    expect(proposals.map(({ feedback }) => feedback.diagnosis)).toEqual([
      '<p>Bien joué !</p>',
      '<p>Eh non !</p>',
      '<p>Un choix engagé.</p>',
    ]);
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

function buildQcuDiscoveryElementWithDiagnoses(diagnoses) {
  return {
    ...buildQcuDiscoveryElement(),
    proposals: diagnoses.map((diagnosis, index) => ({
      id: `${index + 1}`,
      content: `Proposition ${index + 1}`,
      feedback: { diagnosis },
    })),
  };
}

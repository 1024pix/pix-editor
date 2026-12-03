import { describe, expect, it } from 'vitest';

import { domainBuilder } from '../../../../test-helper.js';
import {
  moveQcuDiscoveryIDontKnowProposalToNeutralFeedback,
} from '../../../../../scripts/modules/transforms/move-qcu-discovery-idk-proposal-to-neutral-feedback.js';

describe('Unit | Scripts | Modules | Transforms | move-qcu-discovery-idk-proposal-to-neutral-feedback', () => {
  describe('when qcu discovery has no "Je ne sais pas" proposal', () => {
    describe('when qcu discovery has no neutralFeedback', () => {
      it('adds an empty neutralFeedback', () => {
        // given
        const qcuDiscovery = {
          id: 'qcu-discovery-1',
          type: 'qcu-discovery',
          instruction: '<p>Combien fait 49 + 0.3 ?</p>',
          hasShortProposals: true,
          proposals: [{ id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } }, { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } }],
          solution: '1',
        };
        const module = { sections: [{ id: 'section-1', type: 'question-yourself', grains: [{ id: 'grain-1', type: 'discovery', title: 'Grain', components: [{ type: 'element', element: qcuDiscovery }] }] }] };
        const moduleToUpdate = domainBuilder.buildModule(module);

        // when
        const { sections, numberOfEditedObjects } = moveQcuDiscoveryIDontKnowProposalToNeutralFeedback(moduleToUpdate);

        // then
        expect(numberOfEditedObjects).toBe(1);
        expect(sections[0].grains[0].components[0].element).toStrictEqual({
          ...qcuDiscovery,
          neutralFeedback: { diagnosis: '' },
        });
      });
    });

    describe('when qcu discovery has already a neutralFeedback', () => {
      it('do nothing', () => {
        // given
        const neutralFeedback = { diagnosis: '<p>je suis neutre sur les mathématiques</p>' };
        const qcuDiscovery = {
          id: 'qcu-discovery-1',
          type: 'qcu-discovery',
          instruction: '<p>Combien fait 49 + 0.3 ?</p>',
          hasShortProposals: true,
          proposals: [{ id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } }, { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } }],
          solution: '1',
          neutralFeedback,
        };

        const module = { sections: [{ id: 'section-1', type: 'question-yourself', grains: [{ id: 'grain-1', type: 'discovery', title: 'Grain', components: [{ type: 'element', element: qcuDiscovery }] }] }] };
        const moduleWithExistingNeutralFeedback = domainBuilder.buildModule(module);

        // when
        const { sections, numberOfEditedObjects } = moveQcuDiscoveryIDontKnowProposalToNeutralFeedback(moduleWithExistingNeutralFeedback);

        // then
        expect(numberOfEditedObjects).toBe(0);
        expect(sections[0].grains[0].components[0].element).toStrictEqual({
          ...qcuDiscovery,
          neutralFeedback,
        });
      });
    });
  });

  describe('when qcu discovery has a "Je ne sais pas" proposal', () => {
    describe('when qcu discovery has no neutralFeedback', () => {
      it('creates a neutralFeedback with the "Je ne sais pas" proposal feedback', () => {
        // given
        const qcuDiscovery = {
          id: 'qcu-discovery-1',
          type: 'qcu-discovery',
          instruction: '<p>Combien fait 49 + 0.3 ?</p>',
          hasShortProposals: true,
          proposals: [
            { id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } },
            { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } },
            { id: '3', content: 'Je ne sais pas', feedback: { diagnosis: '<p>je suis neutre sur les mathématiques</p>' } },
          ],
          solution: '1',
        };
        const module = { sections: [{ id: 'section-1', type: 'question-yourself', grains: [{ id: 'grain-1', type: 'discovery', title: 'Grain', components: [{ type: 'element', element: qcuDiscovery }] }] }] };
        const moduleToUpdate = domainBuilder.buildModule(module);

        // when
        const { sections, numberOfEditedObjects } = moveQcuDiscoveryIDontKnowProposalToNeutralFeedback(moduleToUpdate);

        // then
        expect(numberOfEditedObjects).toBe(1);
        expect(sections[0].grains[0].components[0].element.neutralFeedback).toStrictEqual({ diagnosis: '<p>je suis neutre sur les mathématiques</p>' });
      });
    });

    describe('when qcu discovery has a neutralFeedback', () => {
      it('overwrites the existing neutralFeedback with the "Je ne sais pas" proposal feedback', () => {
        // given
        const qcuDiscovery = {
          id: 'qcu-discovery-1',
          type: 'qcu-discovery',
          instruction: '<p>Combien fait 49 + 0.3 ?</p>',
          hasShortProposals: true,
          proposals: [
            { id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } },
            { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } },
            { id: '3', content: 'Je ne sais pas', feedback: { diagnosis: '<p>je suis neutre sur les mathématiques</p>' } },
          ],
          solution: '1',
          neutralFeedback: { diagnosis: '<p>Je vais être supprimé</p>' },
        };
        const module = { sections: [{ id: 'section-1', type: 'question-yourself', grains: [{ id: 'grain-1', type: 'discovery', title: 'Grain', components: [{ type: 'element', element: qcuDiscovery }] }] }] };
        const moduleToUpdate = domainBuilder.buildModule(module);

        // when
        const { sections, numberOfEditedObjects } = moveQcuDiscoveryIDontKnowProposalToNeutralFeedback(moduleToUpdate);

        // then
        expect(numberOfEditedObjects).toBe(1);
        expect(sections[0].grains[0].components[0].element.neutralFeedback).toStrictEqual({ diagnosis: '<p>je suis neutre sur les mathématiques</p>' });
      });
    });

    describe('when the "Je ne sais pas" proposal content has variations', () => {
      it.each([
        ['Je ne sais pas.'],
        [' Je ne sais pas '],
      ])('handles it', async (contentProposal) => {
        // given
        const qcuDiscovery = {
          id: 'qcu-discovery-1',
          type: 'qcu-discovery',
          instruction: '<p>Combien fait 49 + 0.3 ?</p>',
          hasShortProposals: true,
          proposals: [
            { id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } },
            { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } },
            { id: '3', content: contentProposal, feedback: { diagnosis: '<p>je suis neutre sur les mathématiques</p>' } },
          ],
          solution: '1',
        };
        const module = {
          sections: [{
            id: 'section-1',
            type: 'question-yourself',
            grains: [{
              id: 'grain-1',
              type: 'discovery',
              title: 'Grain',
              components: [{ type: 'element', element: qcuDiscovery }],
            }],
          }],
        };
        const moduleToUpdate = domainBuilder.buildModule(module);

        // when
        const { sections, numberOfEditedObjects } = moveQcuDiscoveryIDontKnowProposalToNeutralFeedback(moduleToUpdate);

        // then
        expect(numberOfEditedObjects).toBe(1);
        expect(sections[0].grains[0].components[0].element.neutralFeedback).toStrictEqual({ diagnosis: '<p>je suis neutre sur les mathématiques</p>' });
      });
    });

    it('removes the proposal', () => {
      // given
      const qcuDiscovery = {
        id: 'qcu-discovery-1',
        type: 'qcu-discovery',
        instruction: '<p>Combien fait 49 + 0.3 ?</p>',
        hasShortProposals: true,
        proposals: [
          { id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } },
          { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } },
          { id: '3', content: 'Je ne sais pas', feedback: { diagnosis: '<p>je suis neutre sur les mathématiques</p>' } },
        ],
        solution: '1',
      };
      const module = { sections: [{ id: 'section-1', type: 'question-yourself', grains: [{ id: 'grain-1', type: 'discovery', title: 'Grain', components: [{ type: 'element', element: qcuDiscovery }] }] }] };
      const moduleToUpdate = domainBuilder.buildModule(module);

      // when
      const { sections, numberOfEditedObjects } = moveQcuDiscoveryIDontKnowProposalToNeutralFeedback(moduleToUpdate);

      // then
      expect(numberOfEditedObjects).toBe(1);
      expect(sections[0].grains[0].components[0].element).toStrictEqual({
        id: qcuDiscovery.id,
        type: qcuDiscovery.type,
        instruction: qcuDiscovery.instruction,
        hasShortProposals: qcuDiscovery.hasShortProposals,
        proposals: [
          qcuDiscovery.proposals[0],
          qcuDiscovery.proposals[1],
        ],
        solution: '1',
        neutralFeedback: { diagnosis: '<p>je suis neutre sur les mathématiques</p>' },
      });
    });

    describe('when the "Je ne sais pas" proposal is the solution', () => {
      it('logs an error', () => {
        // given
        const qcuDiscovery = {
          id: 'qcu-discovery-1',
          type: 'qcu-discovery',
          instruction: '<p>Combien fait 49 + 0.3 ?</p>',
          hasShortProposals: true,
          proposals: [
            { id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } },
            { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } },
            { id: '3', content: 'Je ne sais pas', feedback: { diagnosis: '<p>je suis neutre sur les mathématiques</p>' } },
          ],
          solution: '3',
        };
        const module = { sections: [{ id: 'section-1', type: 'question-yourself', grains: [{ id: 'grain-1', type: 'discovery', title: 'Grain', components: [{ type: 'element', element: qcuDiscovery }] }] }] };
        const moduleToUpdate = domainBuilder.buildModule(module);

        // when
        const { errors } = moveQcuDiscoveryIDontKnowProposalToNeutralFeedback(moduleToUpdate);

        // then
        expect(errors).toStrictEqual([
          {
            elementId: 'qcu-discovery-1',
            message: 'La solution du QCU Discovery est la proposition "Je ne sais pas".',
          },
        ]);
      });
    });
  });
});

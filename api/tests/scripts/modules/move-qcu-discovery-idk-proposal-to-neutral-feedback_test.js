import { describe, expect, it, vi } from 'vitest';

import { databaseBuilder, domainBuilder, knex } from '../../test-helper.js';
import { MoveQcuDiscoveryIDontKnowProposalToNeutralFeedbackScript } from '../../../scripts/modules/move-qcu-discovery-idk-proposal-to-neutral-feedback.js';
import { logger } from '../../../lib/infrastructure/logger.js';
import { User } from '../../../lib/domain/models/index.js';

describe('Acceptance | Script | MoveQcuDiscoveryIDontKnowProposalToNeutralFeedbackScript', () => {
  it('adds empty neutralFeedback, remove "Je ne sais pas" proposal and move feedback into neutralFeedback', async () => {
    // given
    const user = domainBuilder.buildUser({ access: User.ROLES.ADMIN, trigram: 'BOT', apiKey: crypto.randomUUID() });
    databaseBuilder.factory.buildUser(user);

    const qcuDiscoveryWithEmptyNeutralFeedback = {
      id: crypto.randomUUID(),
      type: 'qcu-discovery',
      instruction: '<p>Combien fait 49 + 0.3 ?</p>',
      hasShortProposals: true,
      proposals: [{ id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } }, { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } }],
      solution: '1',
      neutralFeedback: { diagnosis: '' },
    };
    const moduleWithEmptyNeutralFeedback = _buildModule({ shortId: 'mod00001', element: qcuDiscoveryWithEmptyNeutralFeedback });
    const draftModuleWithEmptyNeutralFeedback = _buildDraftModuleLinkedToAModule({ module: moduleWithEmptyNeutralFeedback });
    databaseBuilder.factory.buildModule(moduleWithEmptyNeutralFeedback);
    databaseBuilder.factory.buildDraftModule(draftModuleWithEmptyNeutralFeedback);

    const qcuDiscoveryWithoutNeutralFeedback = {
      id: crypto.randomUUID(),
      type: 'qcu-discovery',
      instruction: '<p>Combien fait 49 + 0.3 ?</p>',
      hasShortProposals: true,
      proposals: [{ id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } }, { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } }],
      solution: '1',
    };
    const moduleWithoutNeutralFeedback = _buildModule({ shortId: 'mod00002', element: qcuDiscoveryWithoutNeutralFeedback });
    databaseBuilder.factory.buildModule(moduleWithoutNeutralFeedback);

    const qcuDiscoveryWithoutNeutralFeedbackAndWithIdkProposal = {
      id: crypto.randomUUID(),
      type: 'qcu-discovery',
      instruction: '<p>Combien fait 49 + 0.3 ?</p>',
      hasShortProposals: true,
      proposals: [
        { id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } },
        { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } },
        { id: '3', content: 'Je ne sais pas', feedback: { diagnosis: '<p>Je suis neutre sur les mathématiques</p>' } },
      ],
      solution: '1',
    };
    const draftModuleWithoutNeutralFeedbackAndWithIdkProposal = _buildDraftModule({ shortId: 'draft003', element: qcuDiscoveryWithoutNeutralFeedbackAndWithIdkProposal });
    databaseBuilder.factory.buildDraftModule(draftModuleWithoutNeutralFeedbackAndWithIdkProposal);

    const qcuDiscoveryWithNeutralFeedbackAndWithIdkProposal = {
      id: crypto.randomUUID(),
      type: 'qcu-discovery',
      instruction: '<p>Combien fait 49 + 0.3 ?</p>',
      hasShortProposals: true,
      proposals: [
        { id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } },
        { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } },
        { id: '3', content: 'Je ne sais pas', feedback: { diagnosis: '<p>Je suis neutre sur les mathématiques</p>' } },
      ],
      solution: '1',
      neutralFeedback: { diagnosis: '<p>Coucou</p>' },
    };
    const moduleWithNeutralFeedbackAndWithIdkProposal = _buildModule({ shortId: 'mod00004', element: qcuDiscoveryWithNeutralFeedbackAndWithIdkProposal });
    const draftModuleWithNeutralFeedbackAndWithIdkProposal = _buildDraftModuleLinkedToAModule({ module: moduleWithNeutralFeedbackAndWithIdkProposal });
    databaseBuilder.factory.buildModule(moduleWithNeutralFeedbackAndWithIdkProposal);
    databaseBuilder.factory.buildDraftModule(draftModuleWithNeutralFeedbackAndWithIdkProposal);

    await databaseBuilder.commit();

    // when
    await new MoveQcuDiscoveryIDontKnowProposalToNeutralFeedbackScript().handle({ options: { dryRun: false, userId: user.id }, logger });

    // then
    const qcuDiscoveryNeutralFeedback = knex.raw("sections #> '{0,grains,0,components,0,element,neutralFeedback}' as \"neutralFeedback\"");
    const qcuDiscoveryProposalContents = knex.raw("jsonb_path_query_array(sections, '$[0].grains[0].components[0].element.proposals[*].content') as \"proposalContents\"");

    const updatedModules = await knex('modules')
      .select('internalTitle', 'version', qcuDiscoveryNeutralFeedback, qcuDiscoveryProposalContents)
      .orderBy('internalTitle');
    const expectedModules = [
      { internalTitle: moduleWithEmptyNeutralFeedback.internalTitle, version: '1.0', neutralFeedback: { diagnosis: '' }, proposalContents: ['49.3', '52'] },
      { internalTitle: moduleWithoutNeutralFeedback.internalTitle, version: '2.0', neutralFeedback: { diagnosis: '' }, proposalContents: ['49.3', '52'] },
      { internalTitle: moduleWithNeutralFeedbackAndWithIdkProposal.internalTitle, version: '2.0', neutralFeedback: { diagnosis: '<p>Je suis neutre sur les mathématiques</p>' }, proposalContents: ['49.3', '52'] },
    ];
    expect(updatedModules).toStrictEqual(expectedModules);

    const updatedDraftModules = await knex('draft-modules')
      .select('internalTitle', 'version', qcuDiscoveryNeutralFeedback, qcuDiscoveryProposalContents)
      .orderBy('internalTitle');
    const expectedDraftModules = [
      { internalTitle: draftModuleWithoutNeutralFeedbackAndWithIdkProposal.internalTitle, version: '1.2', neutralFeedback: { diagnosis: '<p>Je suis neutre sur les mathématiques</p>' }, proposalContents: ['49.3', '52'] },
      { internalTitle: draftModuleWithEmptyNeutralFeedback.internalTitle, version: '1.1', neutralFeedback: { diagnosis: '' }, proposalContents: ['49.3', '52'] },
      { internalTitle: draftModuleWithNeutralFeedbackAndWithIdkProposal.internalTitle, version: '2.1', neutralFeedback: { diagnosis: '<p>Je suis neutre sur les mathématiques</p>' }, proposalContents: ['49.3', '52'] },
    ];
    expect(updatedDraftModules).toStrictEqual(expectedDraftModules);
  });

  describe('when the solution of a qcu-discovery is the "Je ne sais pas" proposal', () => {
    it('throws an error, logs the errors and saves nothing', async () => {
      // given
      const user = domainBuilder.buildUser({ access: User.ROLES.ADMIN, trigram: 'BOT', apiKey: crypto.randomUUID() });
      databaseBuilder.factory.buildUser(user);

      const qcuDiscoveryWithIdkProposalAsSolution = {
        id: crypto.randomUUID(),
        type: 'qcu-discovery',
        instruction: '<p>Combien fait 49 + 0.3 ?</p>',
        hasShortProposals: true,
        proposals: [
          { id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } },
          { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } },
          { id: '3', content: 'Je ne sais pas', feedback: { diagnosis: '<p>Je suis neutre sur les mathématiques</p>' } },
        ],
        solution: '3',
      };
      const moduleInError = _buildModule({ shortId: 'mod00001', element: qcuDiscoveryWithIdkProposalAsSolution });
      const draftModuleInError = _buildDraftModuleLinkedToAModule({ module: moduleInError });
      databaseBuilder.factory.buildModule(moduleInError);
      databaseBuilder.factory.buildDraftModule(draftModuleInError);

      const qcuDiscoveryWithoutNeutralFeedback = {
        id: crypto.randomUUID(),
        type: 'qcu-discovery',
        instruction: '<p>Combien fait 49 + 0.3 ?</p>',
        hasShortProposals: true,
        proposals: [
          { id: '1', content: '49.3', feedback: { diagnosis: '<p>Super calcul !</p>' } },
          { id: '2', content: '52', feedback: { diagnosis: '<p>Pas du tout</p>' } },
        ],
        solution: '1',
      };
      const moduleToUpdate = _buildModule({ shortId: 'mod00002', element: qcuDiscoveryWithoutNeutralFeedback });
      databaseBuilder.factory.buildModule(moduleToUpdate);

      await databaseBuilder.commit();

      const spiedLogger = { info: vi.fn(), error: vi.fn() };

      // when
      const execution = new MoveQcuDiscoveryIDontKnowProposalToNeutralFeedbackScript().handle({ options: { dryRun: false, userId: user.id }, logger: spiedLogger });

      // then
      await expect(execution).rejects.toThrow('Modules transformation failed.');
      expect(spiedLogger.error.mock.calls).toStrictEqual([
        [`module ${moduleInError.id}: La solution du QCU Discovery est la proposition "Je ne sais pas". (elementId : ${qcuDiscoveryWithIdkProposalAsSolution.id})`],
        [`draft-module ${draftModuleInError.id}: La solution du QCU Discovery est la proposition "Je ne sais pas". (elementId : ${qcuDiscoveryWithIdkProposalAsSolution.id})`],
      ]);

      const unchangedModules = await knex('modules').select('internalTitle', 'version', 'sections').orderBy('internalTitle');
      expect(unchangedModules).toStrictEqual([
        { internalTitle: moduleInError.internalTitle, version: '1.0', sections: moduleInError.sections },
        { internalTitle: moduleToUpdate.internalTitle, version: '1.0', sections: moduleToUpdate.sections },
      ]);

      const unchangedDraftModules = await knex('draft-modules').select('version', 'sections');
      expect(unchangedDraftModules).toStrictEqual([{ version: '1.1', sections: draftModuleInError.sections }]);
    });
  });
});

function _buildGrain({ element }) {
  return { id: crypto.randomUUID(), type: 'challenge', title: 'Grain', components: [{ type: 'element', element }] };
}

function _buildModule({ shortId, element }) {
  return domainBuilder.buildModule({
    shortId,
    slug: `slug-${shortId}`,
    internalTitle: `module-to-fix-${shortId}`,
    version: '1.0',
    sections: [{ id: crypto.randomUUID(), type: 'question-yourself', grains: [_buildGrain({ element })] }],
  });
}

function _buildDraftModuleLinkedToAModule({ module }) {
  return domainBuilder.buildDraftModule({
    ...module,
    moduleId: module.id,
    version: '1.1',
  });
}

function _buildDraftModule({ shortId, element }) {
  return domainBuilder.buildDraftModule({
    shortId,
    slug: `slug-${shortId}`,
    internalTitle: `module-to-fix-${shortId}`,
    version: '1.1',
    sections: [{ id: crypto.randomUUID(), type: 'question-yourself', grains: [_buildGrain({ element })] }],
  });
}

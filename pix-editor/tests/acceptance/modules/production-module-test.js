import { visit, within } from '@1024pix/ember-testing-library';
import { click, currentURL } from '@ember/test-helpers';
import { authenticateSession } from 'ember-simple-auth/test-support';
import { waitForMonacoEditorToSettle } from 'pixeditor/tests/helpers/wait-for-monaco-editor-to-settle';
import { setupApplicationTest } from 'pixeditor/tests/setup-application-rendering';
import { setupMirage } from 'pixeditor/tests/test-support/setup-mirage';
import { module, test } from 'qunit';

module('Acceptance | Modules | Production Module', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);
  let id;

  hooks.beforeEach(function () {
    this.server.create('config', 'default');
    this.server.create('user', { trigram: 'ABC' });

    id = crypto.randomUUID();
    const module = this.server.create('module', {
      id,
      internalTitle: 'MON_BEAU_MODULE',
      publishedBy: 'XYZ',
      updatedAt: new Date(2026, 11, 7, 9, 5),
    });
    this.server.create('draft-module', { id, module, internalTitle: 'MON_BEAU_MODULE' });

    return authenticateSession();
  });

  test('displays a breadcrumb', async function (assert) {
    // when
    const screen = await visit('/modules/production');
    await click(await screen.getByRole('link', { name: 'Voir le détail' }));

    // then
    const breadcrumb = screen.getByRole('navigation');
    assert.dom(within(breadcrumb).getByRole('link', { name: 'Liste des modules en production' })).exists();
    assert.dom(within(breadcrumb).getByText('Détail du module')).exists();

    await waitForMonacoEditorToSettle();
  });

  module('when user clicks on "Voir le détail"', function () {
    test('displays module details page', async function (assert) {
      // when
      const screen = await visit('/');
      await click(await screen.getByRole('link', { name: 'Modules' }));
      await click(await screen.getByRole('link', { name: 'En production' }));
      await click(await screen.getByRole('link', { name: 'Voir le détail' }));
      // then
      assert.strictEqual(currentURL(), `/modules/production/${id}`);
      assert.dom(screen.getByRole('heading', { name: 'MON_BEAU_MODULE' })).exists();
      assert.dom(screen.getByText('● en production')).exists();
      assert.dom(screen.getByText('Publié par XYZ le 07/12/2026 à 09:05')).exists();

      await waitForMonacoEditorToSettle();
    });
  });

  module('when user clicks on "Dupliquer"', function () {
    test('redirects to the duplicated draft module details page', async function (assert) {
      // given
      const screen = await visit(`/modules/production/${id}`);
      await waitForMonacoEditorToSettle();

      // when
      await click(screen.getByRole('button', { name: 'Dupliquer le module "MON_BEAU_MODULE"' }));

      // then
      const duplicatedDraftModule = this.server.schema.draftModules.findBy({
        internalTitle: '[Copie] MON_BEAU_MODULE',
      });
      assert.strictEqual(currentURL(), `/modules/workbench/${duplicatedDraftModule.id}`);
      assert.dom(screen.getByRole('heading', { name: '[Copie] MON_BEAU_MODULE' })).exists();

      await waitForMonacoEditorToSettle();
    });
  });

  module('when some qcu-discovery neutral feedback diagnoses are empty', function () {
    test('displays a warning banner', async function (assert) {
      // given
      const moduleId = crypto.randomUUID();
      this.server.create('module', {
        id: moduleId,
        internalTitle: 'MODULE_AVEC_FEEDBACK_NEUTRE_VIDE',
        publishedBy: 'XYZ',
        updatedAt: new Date(2026, 11, 7, 9, 5),
        sections: _buildSectionsWithQcuDiscovery({ neutralFeedbackDiagnosis: '' }),
      });

      // when
      const screen = await visit(`/modules/production/${moduleId}`);
      await waitForMonacoEditorToSettle();

      // then
      assert
        .dom(
          await screen.findByText(
            '1 QCU Découverte n’a pas d’option "Je ne sais pas", car le feedback neutre est vide',
          ),
        )
        .exists();
      assert
        .dom(screen.getByText('Pensez à compléter le champ diagnosis du feedback neutre des éléments ci-dessous.'))
        .exists();
    });
  });

  module('when all qcu-discovery neutral feedback diagnoses are filled', function () {
    test('does not display the warning banner', async function (assert) {
      // given
      const moduleId = crypto.randomUUID();
      this.server.create('module', {
        id: moduleId,
        internalTitle: 'MODULE_AVEC_FEEDBACK_NEUTRE_REMPLI',
        publishedBy: 'XYZ',
        updatedAt: new Date(2026, 11, 7, 9, 5),
        sections: _buildSectionsWithQcuDiscovery({ neutralFeedbackDiagnosis: '<p>Je ne sais pas</p>' }),
      });

      // when
      const screen = await visit(`/modules/production/${moduleId}`);
      await waitForMonacoEditorToSettle();

      // then
      assert
        .dom(screen.queryByText('Pensez à compléter le champ diagnosis du feedback neutre des éléments ci-dessous.'))
        .doesNotExist();
    });
  });

  module('when user clicks on "Voir le détail du module en prod"', function () {
    test('displays module details page', async function (assert) {
      // when
      const screen = await visit('/');
      await click(await screen.getByRole('link', { name: 'Modules' }));
      await click(await screen.getByRole('link', { name: 'Voir le détail du module en prod' }));

      // then
      assert.strictEqual(currentURL(), `/modules/production/${id}`);

      await waitForMonacoEditorToSettle();
    });
  });
});

function _buildSectionsWithQcuDiscovery({ neutralFeedbackDiagnosis }) {
  return [
    {
      grains: [
        {
          components: [
            {
              type: 'element',
              element: {
                id: '0c397035-a940-441f-8936-050db7f997af',
                type: 'qcu-discovery',
                instruction: '<p>Quel est le dessert classique idéal lors d’un goûter&nbsp;?</p>',
                hasShortProposals: false,
                proposals: [
                  {
                    id: '1',
                    content: 'Des cookies maison tout chauds',
                    feedback: { diagnosis: '<p>Rien de plus réconfortant !</p>' },
                  },
                  {
                    id: '2',
                    content: 'Des mini-éclairs au chocolat',
                    feedback: { diagnosis: '<p>L’élégance à l’état pur.</p>' },
                  },
                ],
                solution: '1',
                neutralFeedback: { diagnosis: neutralFeedbackDiagnosis },
              },
            },
          ],
        },
      ],
    },
  ];
}

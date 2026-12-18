import { visit, within } from '@1024pix/ember-testing-library';
import Service from '@ember/service';
import { click, currentURL } from '@ember/test-helpers';
import { authenticateSession } from 'ember-simple-auth/test-support';
import { Response } from 'miragejs';
import { waitForMonacoEditorToSettle } from 'pixeditor/tests/helpers/wait-for-monaco-editor-to-settle';
import { setupApplicationTest } from 'pixeditor/tests/setup-application-rendering';
import { setupMirage } from 'pixeditor/tests/test-support/setup-mirage';
import { module, test } from 'qunit';
import sinon from 'sinon';

module('Acceptance | Modules | Edit Draft Module', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  module('when user is allowed to modify draft modules', function (hooks) {
    hooks.beforeEach(function () {
      this.server.create('config', 'default');
      this.server.create('user', { trigram: 'ABC', access: 'admin' });

      return authenticateSession();
    });

    test('displays a breadcrumb', async function (assert) {
      // given
      const module = this.server.create('draft-module', {
        id: crypto.randomUUID(),
        internalTitle: 'MODULE_DRAFT',
        validationErrors: [],
      });

      // when
      const screen = await visit(`/modules/workbench/${module.id}/edit`);
      await waitForMonacoEditorToSettle();

      // then
      const breadcrumb = screen.getByRole('navigation');
      assert.dom(within(breadcrumb).getByRole('link', { name: 'Liste des brouillons' })).exists();
      assert.dom(within(breadcrumb).getByRole('link', { name: 'Détail du brouillon' })).exists();
      assert.dom(within(breadcrumb).getByText('Édition du brouillon')).exists();
    });

    module('when a module has errors', function () {
      test('it should display all the validation errors', async function (assert) {
        // given
        const moduleWithErrors = this.server.create('draft-module', {
          id: crypto.randomUUID(),
          internalTitle: 'MODULE_DRAFT',
          validationErrors: [
            { message: '"ariaLabel" ne doit pas être vide', isSchemaError: true },
            { message: "Problème de duplications d'Ids", isSchemaError: false },
          ],
          hasBeenValidated: false,
        });

        // when
        const screen = await visit(`/modules/workbench/${moduleWithErrors.id}/edit`);
        await waitForMonacoEditorToSettle();

        // then
        assert.dom(await screen.findByText('2 erreurs de validation')).exists();
        assert.dom(screen.getByText("Problème de duplications d'Ids")).exists();
        assert.dom(screen.getByText('"ariaLabel" ne doit pas être vide')).exists();
      });
    });

    module('when some qcu-discovery neutral feedback diagnoses are empty', function () {
      test('displays a warning banner', async function (assert) {
        // given
        const module = this.server.create('draft-module', {
          id: crypto.randomUUID(),
          internalTitle: 'MODULE_DRAFT',
          validationErrors: [],
          sections: _buildSectionsWithQcuDiscovery({ neutralFeedbackDiagnosis: '' }),
        });

        // when
        const screen = await visit(`/modules/workbench/${module.id}/edit`);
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
        const module = this.server.create('draft-module', {
          id: crypto.randomUUID(),
          internalTitle: 'MODULE_DRAFT',
          validationErrors: [],
          sections: _buildSectionsWithQcuDiscovery({ neutralFeedbackDiagnosis: '<p>Je ne sais pas</p>' }),
        });

        // when
        const screen = await visit(`/modules/workbench/${module.id}/edit`);
        await waitForMonacoEditorToSettle();

        // then
        assert
          .dom(screen.queryByText('Pensez à compléter le champ diagnosis du feedback neutre des éléments ci-dessous.'))
          .doesNotExist();
      });
    });

    module('when saving fails with a payload validation error', function () {
      test('it displays the error detail in the notification', async function (assert) {
        // given
        class PixToastNotificationsStub extends Service {
          sendError() {}
        }
        this.owner.register('service:notifications', PixToastNotificationsStub);
        const notificationsStub = this.owner.lookup('service:notifications');
        const pixToastSendError = sinon.stub(notificationsStub, 'sendError');

        const moduleWithErrors = this.server.create('draft-module', {
          id: crypto.randomUUID(),
          internalTitle: 'MODULE_DRAFT',
          validationErrors: [],
        });

        this.server.patch(
          '/draft-modules/:id',
          () =>
            new Response(
              400,
              {},
              {
                errors: [
                  {
                    status: '400',
                    title: 'Invalid Request Payload',
                    detail: '"data.attributes.internal-title" ne doit pas être vide',
                  },
                  {
                    status: '400',
                    title: 'Invalid Request Payload',
                    detail: '"data.attributes.title" est requis',
                  },
                ],
              },
            ),
        );

        const screen = await visit(`/modules/workbench/${moduleWithErrors.id}/edit`);
        await waitForMonacoEditorToSettle();

        // when
        await click(await screen.findByRole('button', { name: 'Enregistrer' }));

        // then
        const expectedMessage = `Une erreur est survenue lors de l’enregistrement du draft.<br><br>Détail de l’erreur : internal-title ne doit pas être vide, title est requis.`;
        assert.ok(pixToastSendError.calledOnce);
        assert.strictEqual(pixToastSendError.args[0][0].toString(), expectedMessage);
      });
    });

    module('when a module has no errors', function () {
      test('it should not display errors', async function (assert) {
        // given
        const module = this.server.create('draft-module', {
          id: crypto.randomUUID(),
          internalTitle: 'MODULE_DRAFT',
          validationErrors: [],
        });

        const screen = await visit(`/modules/workbench/${module.id}/edit`);
        await waitForMonacoEditorToSettle();

        // then
        assert
          .dom(
            screen.queryByRole('button', {
              name: '1 erreur de validation La publication est impossible tant que des erreurs subsistent.',
            }),
          )
          .doesNotExist();
      });
    });
  });

  module('when user is not allowed to modify draft modules', function () {
    test('it redirects to module list page', async function (assert) {
      // given
      this.server.create('config', 'default');
      this.server.create('user', { trigram: 'ABC', access: 'readonly' });

      await authenticateSession();

      const module = this.server.create('draft-module', {
        id: crypto.randomUUID(),
        internalTitle: 'MODULE_DRAFT',
        validationErrors: [],
      });

      // when
      await visit(`/modules/workbench/${module.id}/edit`);

      // then
      assert.strictEqual(currentURL(), '/modules/production');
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

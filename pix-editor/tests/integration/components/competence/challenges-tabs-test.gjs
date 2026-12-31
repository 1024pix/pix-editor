import { render } from '@1024pix/ember-testing-library';
import ChallengesTabs from 'pixeditor/components/competence/challenges-tabs';
import { module, test } from 'qunit';

import { setupIntlRenderingTest } from '../../../setup-intl-rendering';

module('Integration | Component | competence/challenges-tabs', function (hooks) {
  setupIntlRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.owner.setupRouter();
  });

  test('it should display links to production and workbench views', async function (assert) {
    // when
    const screen = await render(
      <template><ChallengesTabs @competenceId="recCompetence1" @view="production" /></template>,
    );

    // then
    assert
      .dom(screen.getByRole('link', { name: 'En production' }))
      .hasAttribute('href', '/competence/recCompetence1/prototypes?view=production');
    assert
      .dom(screen.getByRole('link', { name: 'Atelier' }))
      .hasAttribute('href', '/competence/recCompetence1/prototypes?view=workbench');
  });

  module('workbench tab', function () {
    ['workbench', 'workbench-list'].forEach((view) => {
      test(`it should mark the workbench tab as active in ${view} view`, async function (assert) {
        // when
        const screen = await render(
          <template><ChallengesTabs @competenceId="recCompetence1" @view={{view}} /></template>,
        );

        // then
        const link = screen.getByRole('link', { name: 'Atelier' });
        assert.dom(link).hasClass('active');
        assert.dom(link).hasAttribute('aria-current', 'page');
      });
    });

    test('it should not mark the workbench tab as active in production view', async function (assert) {
      // when
      const screen = await render(
        <template><ChallengesTabs @competenceId="recCompetence1" @view="production" /></template>,
      );

      // then
      const link = screen.getByRole('link', { name: 'Atelier' });
      assert.dom(link).doesNotHaveClass('active');
      assert.dom(link).doesNotHaveAttribute('aria-current');
    });
  });

  module('language legend', function () {
    test('it should display the legend in production view when a language is selected', async function (assert) {
      // when
      const screen = await render(
        <template><ChallengesTabs @competenceId="recCompetence1" @view="production" @languageFilter="nl" /></template>,
      );

      // then
      assert.dom(screen.getByRole('list', { name: 'Pour la langue sélectionnée :' })).exists();
      assert.dom(screen.getByText("L'acquis ne possède que des épreuves en cours de construction")).exists();
      assert.dom(screen.getByText("L'acquis ne possède aucune épreuve")).exists();
    });

    test('it should not display the legend in production view when no language is selected', async function (assert) {
      // when
      const screen = await render(
        <template><ChallengesTabs @competenceId="recCompetence1" @view="production" /></template>,
      );

      // then
      assert.dom(screen.queryByRole('list', { name: 'Pour la langue sélectionnée :' })).doesNotExist();
    });

    test('it should not display the legend in workbench view even when a language is selected', async function (assert) {
      // when
      const screen = await render(
        <template><ChallengesTabs @competenceId="recCompetence1" @view="workbench" @languageFilter="nl" /></template>,
      );

      // then
      assert.dom(screen.queryByRole('list', { name: 'Pour la langue sélectionnée :' })).doesNotExist();
    });
  });
});

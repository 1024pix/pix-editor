import { render } from '@1024pix/ember-testing-library';
import { click } from '@ember/test-helpers';
import SkillsTabs from 'pixeditor/components/competence/skills-tabs';
import { module, test } from 'qunit';
import sinon from 'sinon';

import { setupIntlRenderingTest } from '../../../setup-intl-rendering';

module('Integration | Component | competence/skills-tabs', function (hooks) {
  setupIntlRenderingTest(hooks);

  hooks.beforeEach(function () {
    this.owner.setupRouter();
  });

  test('it should display links to production, workbench and draft views', async function (assert) {
    // when
    const screen = await render(<template><SkillsTabs @competenceId="recCompetence1" @view="production" /></template>);

    // then
    assert
      .dom(screen.getByRole('link', { name: 'En production' }))
      .hasAttribute('href', '/competence/recCompetence1/skills?view=production');
    assert
      .dom(screen.getByRole('link', { name: 'Atelier' }))
      .hasAttribute('href', '/competence/recCompetence1/skills?view=workbench');
    assert
      .dom(screen.getByRole('link', { name: 'En construction' }))
      .hasAttribute('href', '/competence/recCompetence1/skills?view=draft');
  });

  module('export button', function () {
    test('it should display the export button in production view and call shareSkills on click', async function (assert) {
      // given
      const shareSkills = sinon.stub();

      // when
      const screen = await render(
        <template>
          <SkillsTabs @competenceId="recCompetence1" @view="production" @shareSkills={{shareSkills}} />
        </template>,
      );
      await click(screen.getByRole('button', { name: 'Exporter' }));

      // then
      assert.ok(shareSkills.calledOnce);
    });

    ['workbench', 'draft'].forEach((view) => {
      test(`it should not display the export button in ${view} view`, async function (assert) {
        // when
        const screen = await render(<template><SkillsTabs @competenceId="recCompetence1" @view={{view}} /></template>);

        // then
        assert.dom(screen.queryByRole('button', { name: 'Exporter' })).doesNotExist();
      });
    });
  });

  module('language legend', function () {
    ['production', 'draft'].forEach((view) => {
      test(`it should display the legend in ${view} view when a language is selected`, async function (assert) {
        // when
        const screen = await render(
          <template><SkillsTabs @competenceId="recCompetence1" @view={{view}} @languageFilter="nl" /></template>,
        );

        // then
        const legend = screen.getByRole('list', { name: 'Pour la langue sélectionnée :' });
        assert.dom(legend).exists();
        assert.dom(screen.getByText('L’acquis possède un ou plusieurs tutoriels')).exists();
        assert.dom(screen.getByText("L'acquis ne possède pas de tutoriel")).exists();
      });

      test(`it should not display the legend in ${view} view when no language is selected`, async function (assert) {
        // when
        const screen = await render(<template><SkillsTabs @competenceId="recCompetence1" @view={{view}} /></template>);

        // then
        assert.dom(screen.queryByRole('list', { name: 'Pour la langue sélectionnée :' })).doesNotExist();
      });
    });

    test('it should not display the legend in workbench view even when a language is selected', async function (assert) {
      // when
      const screen = await render(
        <template><SkillsTabs @competenceId="recCompetence1" @view="workbench" @languageFilter="nl" /></template>,
      );

      // then
      assert.dom(screen.queryByRole('list', { name: 'Pour la langue sélectionnée :' })).doesNotExist();
    });
  });
});

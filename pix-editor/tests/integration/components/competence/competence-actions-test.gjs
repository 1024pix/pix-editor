import { render as renderScreen } from '@1024pix/ember-testing-library';
import Service from '@ember/service';
import CompetenceActions from 'pixeditor/components/competence/competence-actions';
import { module, test } from 'qunit';
import sinon from 'sinon';

import { EDITOR, READ_ONLY } from '../../../../app/services/access.js';
import { setupIntlRenderingTest } from '../../../setup-intl-rendering';

module('Integration | Component | competence/competence-actions', function (hooks) {
  setupIntlRenderingTest(hooks);
  hooks.beforeEach(function () {
    this.owner.setupRouter();
  });

  module('#skillSection', function (hooks) {
    hooks.beforeEach(function () {
      this.exportSkills = sinon.stub();
      this.refresh = sinon.stub();
    });

    test('it should display a link to the draft view', async function (assert) {
      // given
      const self = this;

      // when
      const screen = await renderScreen(
        <template>
          <CompetenceActions
            @competenceId="recCompetence1"
            @section="skills"
            @refresh={{self.refresh}}
            @shareSkills={{self.exportSkills}}
          />
        </template>,
      );

      // then
      const link = screen.getByRole('link', { name: 'En construction' });
      assert.dom(link).hasAttribute('href', '/competence/recCompetence1/skills?view=draft');
    });

    test('it should display the export button only in production view', async function (assert) {
      // given
      const self = this;

      // when
      const screen = await renderScreen(
        <template>
          <CompetenceActions
            @competenceId="recCompetence1"
            @section="skills"
            @view="draft"
            @refresh={{self.refresh}}
            @shareSkills={{self.exportSkills}}
          />
        </template>,
      );

      // then
      assert.dom(screen.queryByRole('button', { name: 'Exporter' })).doesNotExist();
    });
  });

  test('it renders', async function (assert) {
    // given
    const self = this;
    this.refresh = sinon.stub();

    // when
    const screen = await renderScreen(
      <template>
        <CompetenceActions @competenceId="recCompetence1" @section="challenges" @refresh={{self.refresh}} />
      </template>,
    );

    // then
    assert.dom(screen.getByRole('link', { name: 'En production' })).exists();
    assert.dom(screen.getByRole('link', { name: 'Atelier' })).exists();
  });

  module('localized framework link', function (hooks) {
    hooks.beforeEach(function () {
      this.refresh = sinon.stub();
    });

    function registerAccessLevel(owner, level) {
      class Config extends Service {
        accessLevel = level;
      }
      owner.register('service:config', Config);
    }

    module('when user may edit localized content', function (hooks) {
      hooks.beforeEach(function () {
        registerAccessLevel(this.owner, EDITOR);
      });

      test('it should display a link to the localized framework when a language is selected', async function (assert) {
        // given
        const self = this;

        // when
        const screen = await renderScreen(
          <template>
            <CompetenceActions
              @competenceId="recCompetence1"
              @section="challenges"
              @languageFilter="nl"
              @refresh={{self.refresh}}
            />
          </template>,
        );

        // then
        const link = screen.getByRole('link', { name: 'Cadre de traduction' });
        assert.dom(link).hasAttribute('href', '/v2/competences/recCompetence1/localized-framework?locale=nl');
      });

      test('it should not display the link when no language is selected', async function (assert) {
        // given
        const self = this;

        // when
        const screen = await renderScreen(
          <template>
            <CompetenceActions @competenceId="recCompetence1" @section="challenges" @refresh={{self.refresh}} />
          </template>,
        );

        // then
        assert.dom(screen.queryByRole('link', { name: 'Cadre de traduction' })).doesNotExist();
      });
    });

    module('when user may not edit localized content', function (hooks) {
      hooks.beforeEach(function () {
        registerAccessLevel(this.owner, READ_ONLY);
      });

      test('it should not display the link', async function (assert) {
        // given
        const self = this;

        // when
        const screen = await renderScreen(
          <template>
            <CompetenceActions
              @competenceId="recCompetence1"
              @section="challenges"
              @languageFilter="nl"
              @refresh={{self.refresh}}
            />
          </template>,
        );

        // then
        assert.dom(screen.queryByRole('link', { name: 'Cadre de traduction' })).doesNotExist();
      });
    });
  });
});

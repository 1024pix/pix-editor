import { render as renderScreen } from '@1024pix/ember-testing-library';
import Service from '@ember/service';
import { click, render } from '@ember/test-helpers';
import CompetenceActions from 'pixeditor/components/competence/competence-actions';
import { module, test } from 'qunit';
import sinon from 'sinon';

import { EDITOR, READ_ONLY } from '../../../../app/services/access.js';
import { setupIntlRenderingTest } from '../../../setup-intl-rendering';

module('Integration | Component | competence/competence-actions', function (hooks) {
  setupIntlRenderingTest(hooks);
  let selectViewStub;

  hooks.beforeEach(function () {
    selectViewStub = sinon.stub();
    this.selectView = selectViewStub;
  });

  module('#skillSection', function (hooks) {
    hooks.beforeEach(function () {
      this.section = 'skills';
      this.exportSkills = sinon.stub();
      this.refresh = sinon.stub();
    });

    test('it should display draft view', async function (assert) {
      const self = this;

      // when
      await render(
        <template>
          <CompetenceActions
            @section={{self.section}}
            @refresh={{self.refresh}}
            @selectView={{self.selectView}}
            @shareSkills={{self.exportSkills}}
          />
        </template>,
      );

      await click('[data-test-select-draft-view]');

      // then
      assert.ok(selectViewStub.calledOnce);
      assert.ok(selectViewStub.calledWith('draft'));
    });

    test('it should have draft active tab if view is set to `draft`', async function (assert) {
      const self = this;

      // given
      this.view = 'draft';

      // when
      await render(
        <template>
          <CompetenceActions
            @section={{self.section}}
            @refresh={{self.refresh}}
            @selectView={{self.selectView}}
            @view={{self.view}}
            @shareSkills={{self.exportSkills}}
          />
        </template>,
      );

      // then
      assert.dom('[data-test-select-draft-view]').hasClass('active');
    });
  });

  test('it renders', async function (assert) {
    const self = this;

    // given

    this.externalAction = () => {};

    // when
    await render(
      <template>
        <CompetenceActions
          @section="challenges"
          @refresh={{self.externalAction}}
          @selectView={{self.externalAction}}
          @shareSkills={{self.externalAction}}
        />
      </template>,
    );

    // then

    assert.dom(this.element.querySelector('.production')).hasText('En production');
  });
  module('localized framework link', function (hooks) {
    hooks.beforeEach(function () {
      this.owner.setupRouter();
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
              @selectView={{self.selectView}}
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
            <CompetenceActions
              @competenceId="recCompetence1"
              @section="challenges"
              @refresh={{self.refresh}}
              @selectView={{self.selectView}}
            />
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
              @selectView={{self.selectView}}
            />
          </template>,
        );

        // then
        assert.dom(screen.queryByRole('link', { name: 'Cadre de traduction' })).doesNotExist();
      });
    });
  });
});

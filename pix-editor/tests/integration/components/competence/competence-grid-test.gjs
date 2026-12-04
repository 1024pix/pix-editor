import { render } from '@1024pix/ember-testing-library';
import EmberObject from '@ember/object';
import CompetenceGrid from 'pixeditor/components/competence/competence-grid';
import { module, test } from 'qunit';

import { setupIntlRenderingTest } from '../../../setup-intl-rendering';

module('Integration | Component | competence-grid', function (hooks) {
  setupIntlRenderingTest(hooks);

  module('using competence-overview', function (hooks) {
    hooks.beforeEach(function () {
      const competenceOverview = EmberObject.create({ thematicOverviews: [] });

      this.competenceOverview = competenceOverview;
    });

    test('it renders', async function (assert) {
      const self = this;

      // when
      await render(<template><CompetenceGrid @competenceOverview={{self.competenceOverview}} /></template>);

      // then
      assert.dom('.competence-grid').exists();
    });

    module('when the production view is displayed with a locale', function () {
      module('when there are no thematic overviews', function () {
        test('it should display an empty overview message instead of the grid', async function (assert) {
          // given
          const competence = EmberObject.create({ id: 'recCompetence1', sortedThemes: [] });
          const competenceOverview = EmberObject.create({ thematicOverviews: [] });
          const localizedFrameworkTubes = [];

          // when
          const screen = await render(
            <template>
              <CompetenceGrid
                @competence={{competence}}
                @competenceOverview={{competenceOverview}}
                @languageFilter="nl"
                @view="production"
                @localizedFrameworkTubes={{localizedFrameworkTubes}}
              />
            </template>,
          );

          // then
          assert.dom(screen.getByText(/Aucun sujet de cette compétence n'est actuellement traduisible/)).exists();
          assert.dom('.competence-grid table').doesNotExist();
        });
      });

      module('when there are thematic overviews', function () {
        test('it should display the grid without messages', async function (assert) {
          // given
          const competence = EmberObject.create({ id: 'recCompetence1', sortedThemes: [] });
          const competenceOverview = EmberObject.create({
            thematicOverviews: [{ id: 'thematic1', name: 'thematic name', tubeOverviews: [] }],
          });
          const localizedFrameworkTubes = [{ tubeId: 'tube1', locale: 'nl', maxLevel: 3 }];

          // when
          const screen = await render(
            <template>
              <CompetenceGrid
                @competence={{competence}}
                @competenceOverview={{competenceOverview}}
                @languageFilter="nl"
                @view="production"
                @localizedFrameworkTubes={{localizedFrameworkTubes}}
              />
            </template>,
          );

          // then
          assert.dom('.competence-grid table').exists();
          assert
            .dom(screen.queryByText(/Aucun sujet de cette compétence n'est actuellement traduisible/))
            .doesNotExist();
          assert.dom(screen.queryByText(/Aucun sujet en production/)).doesNotExist();
        });
      });
    });

    module('when no locale is selected', function () {
      module('when there are no thematic overviews', function () {
        test('it should not display any message', async function (assert) {
          // given
          const competenceOverview = EmberObject.create({ thematicOverviews: [] });

          // when
          const screen = await render(
            <template><CompetenceGrid @competenceOverview={{competenceOverview}} @view="production" /></template>,
          );

          // then
          assert
            .dom(screen.queryByText(/Aucun sujet de cette compétence n'est actuellement traduisible/))
            .doesNotExist();
          assert.dom(screen.queryByText(/Aucun sujet en production/)).doesNotExist();
        });
      });
    });

    module('when the workbench view is displayed with a locale', function () {
      module('when there are no thematic overviews', function () {
        test('it should not display any message', async function (assert) {
          // given
          const competenceOverview = EmberObject.create({ thematicOverviews: [] });

          // when
          const screen = await render(
            <template>
              <CompetenceGrid @competenceOverview={{competenceOverview}} @languageFilter="nl" @view="workbench" />
            </template>,
          );

          // then
          assert
            .dom(screen.queryByText(/Aucun sujet de cette compétence n'est actuellement traduisible/))
            .doesNotExist();
          assert.dom(screen.queryByText(/Aucun sujet en production/)).doesNotExist();
        });
      });
    });
  });

  module('using competence', function (hooks) {
    hooks.beforeEach(function () {
      const competence = EmberObject.create({ sortedThemes: [] });

      this.competence = competence;
    });

    test('it renders', async function (assert) {
      const self = this;

      // when
      await render(<template><CompetenceGrid @competence={{self.competence}} /></template>);

      // then
      assert.dom('.competence-grid').exists();
    });
  });
});

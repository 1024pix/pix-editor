import { render } from '@1024pix/ember-testing-library';
import EmptyCompetenceOverview from 'pixeditor/components/competence-overview/empty-competence-overview';
import { module, test } from 'qunit';

import { setupIntlRenderingTest } from '../../../setup-intl-rendering';

module('Integration | Component | competence-overview | empty-competence-overview', function (hooks) {
  setupIntlRenderingTest(hooks);

  let screen;

  module('when there are no localized framework tubes', function () {
    test('it should display the untranslatable warning', async function (assert) {
      // given
      const competenceId = 'recCompetence1';
      const locale = 'nl';
      const localizedFrameworkTubes = [];

      // when
      screen = await render(
        <template>
          <EmptyCompetenceOverview
            @competenceId={{competenceId}}
            @locale={{locale}}
            @localizedFrameworkTubes={{localizedFrameworkTubes}}
          />
        </template>,
      );

      // then
      assert.dom(screen.getByText(/Aucun sujet de cette compétence n'est actuellement traduisible/)).exists();
      assert.dom(screen.getByText('cadre de traduction')).exists();
      assert.dom(screen.queryByText(/Aucun sujet en production/)).doesNotExist();
    });
  });

  module('when all localized framework tubes have a max level of 0', function () {
    test('it should display the untranslatable warning', async function (assert) {
      // given
      const competenceId = 'recCompetence1';
      const locale = 'nl';
      const localizedFrameworkTubes = [
        { tubeId: 'tube1', locale, maxLevel: 0 },
        { tubeId: 'tube2', locale, maxLevel: 0 },
      ];

      // when
      screen = await render(
        <template>
          <EmptyCompetenceOverview
            @competenceId={{competenceId}}
            @locale={{locale}}
            @localizedFrameworkTubes={{localizedFrameworkTubes}}
          />
        </template>,
      );

      // then
      assert.dom(screen.getByText(/Aucun sujet de cette compétence n'est actuellement traduisible/)).exists();
      assert.dom(screen.queryByText(/Aucun sujet en production/)).doesNotExist();
    });
  });

  module('when at least one localized framework tube has a max level above 0', function () {
    test('it should display the nothing in production message', async function (assert) {
      // given
      const competenceId = 'recCompetence1';
      const locale = 'nl';
      const localizedFrameworkTubes = [
        { tubeId: 'tube1', locale, maxLevel: 0 },
        { tubeId: 'tube2', locale, maxLevel: 3 },
      ];

      // when
      screen = await render(
        <template>
          <EmptyCompetenceOverview
            @competenceId={{competenceId}}
            @locale={{locale}}
            @localizedFrameworkTubes={{localizedFrameworkTubes}}
          />
        </template>,
      );

      // then
      assert.dom(screen.getByText(/Aucun sujet en production/)).exists();
      assert.dom(screen.queryByText(/Aucun sujet de cette compétence n'est actuellement traduisible/)).doesNotExist();
    });
  });
});

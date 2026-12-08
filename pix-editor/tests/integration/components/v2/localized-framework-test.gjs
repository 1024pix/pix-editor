import { render } from '@1024pix/ember-testing-library';
import { fillIn } from '@ember/test-helpers';
import LocalizedFramework from 'pixeditor/components/v2/localized-framework';
import { module, test } from 'qunit';

import { setupIntlRenderingTest } from '../../../setup-intl-rendering';

module('Integration | Component | v2/localized-framework', function (hooks) {
  setupIntlRenderingTest(hooks);

  const tubeId = 'tubeId1';
  const competence = {
    id: 'competenceId1',
    sortedThemes: [
      {
        name: 'ma thematique',
        tubes: [
          {
            id: tubeId,
            name: '@tubeName',
          },
        ],
      },
    ],
  };
  const locale = 'nl';

  test('it should display a tube without localized framework tube as untranslatable', async function (assert) {
    // given
    const localizedFrameworkTubes = [];

    // when
    const screen = await render(
      <template>
        <LocalizedFramework
          @competence={{competence}}
          @locale={{locale}}
          @localizedFrameworkTubes={{localizedFrameworkTubes}}
        />
      </template>,
    );

    // then
    const slider = screen.getByRole('slider', { name: 'Niveau max du sujet @tubeName' });
    assert.dom(slider).hasValue('0');
    assert.dom(slider).hasAttribute('aria-valuetext', 'Non traduisible');
  });

  test('it should display the max level of an existing localized framework tube', async function (assert) {
    // given
    const localizedFrameworkTubes = [{ tubeId, locale, maxLevel: 4 }];

    // when
    const screen = await render(
      <template>
        <LocalizedFramework
          @competence={{competence}}
          @locale={{locale}}
          @localizedFrameworkTubes={{localizedFrameworkTubes}}
        />
      </template>,
    );

    // then
    assert.dom(screen.getByRole('slider', { name: 'Niveau max du sujet @tubeName' })).hasValue('4');
  });

  test('it should display the new max level when the slider is moved', async function (assert) {
    // given
    const localizedFrameworkTubes = [{ tubeId, locale, maxLevel: 4 }];
    const screen = await render(
      <template>
        <LocalizedFramework
          @competence={{competence}}
          @locale={{locale}}
          @localizedFrameworkTubes={{localizedFrameworkTubes}}
        />
      </template>,
    );

    // when
    await fillIn(screen.getByRole('slider', { name: 'Niveau max du sujet @tubeName' }), '6');

    // then
    const slider = screen.getByRole('slider', { name: 'Niveau max du sujet @tubeName' });
    assert.dom(slider).hasAttribute('aria-valuetext', 'Niveau 6 sur 8');
  });
});

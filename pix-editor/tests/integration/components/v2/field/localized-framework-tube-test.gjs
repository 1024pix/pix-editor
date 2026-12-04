import { render } from '@1024pix/ember-testing-library';
import { fillIn } from '@ember/test-helpers';
import LocalizedFrameworkTube from 'pixeditor/components/v2/field/localized-framework-tube';
import { module, test } from 'qunit';
import sinon from 'sinon';

import { setupIntlRenderingTest } from '../../../../setup-intl-rendering';

module('Integration | Component | v2/field/localized-framework-tube', function (hooks) {
  setupIntlRenderingTest(hooks);

  let tube, updateMaxLevel;

  hooks.beforeEach(function () {
    tube = { id: 'tubeId1', name: '@tubeName' };
    updateMaxLevel = sinon.stub();
  });

  test('it should describe the max level of the tube', async function (assert) {
    // when
    const screen = await render(
      <template><LocalizedFrameworkTube @tube={{tube}} @value={{3}} @updateMaxLevel={{updateMaxLevel}} /></template>,
    );

    // then
    const slider = screen.getByRole('slider', { name: 'Niveau max du sujet @tubeName' });
    assert.dom(slider).hasAttribute('aria-valuetext', 'Niveau 3 sur 8');
  });

  test('it should update the max level of the tube when the slider is moved', async function (assert) {
    // given
    const screen = await render(
      <template><LocalizedFrameworkTube @tube={{tube}} @value={{3}} @updateMaxLevel={{updateMaxLevel}} /></template>,
    );

    // when
    await fillIn(screen.getByRole('slider', { name: 'Niveau max du sujet @tubeName' }), '5');

    // then
    assert.true(updateMaxLevel.calledOnceWithExactly('tubeId1', 5));
  });

  module('when max level is 0', function () {
    test('it should describe the tube as untranslatable', async function (assert) {
      // when
      const screen = await render(
        <template><LocalizedFrameworkTube @tube={{tube}} @value={{0}} @updateMaxLevel={{updateMaxLevel}} /></template>,
      );

      // then
      const slider = screen.getByRole('slider', { name: 'Niveau max du sujet @tubeName' });
      assert.dom(slider).hasAttribute('aria-valuetext', 'Non traduisible');
    });
  });
});

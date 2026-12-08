import { render } from '@1024pix/ember-testing-library';
import { trackedObject } from '@ember/reactive/collections';
import { fillIn, triggerEvent } from '@ember/test-helpers';
import Slider from 'pixeditor/components/slider';
import { module, test } from 'qunit';
import sinon from 'sinon';

import { setupIntlRenderingTest } from '../../setup-intl-rendering';

module('Integration | Component | slider', function (hooks) {
  setupIntlRenderingTest(hooks);

  test('it should display a labelled slider from 0 to max set to the value', async function (assert) {
    // given
    const onChange = sinon.stub();

    // when
    const screen = await render(
      <template>
        <Slider @label="Niveau" @value={{3}} @max={{8}} @valueText="Niveau 3 sur 8" @onChange={{onChange}} />
      </template>,
    );

    // then
    const slider = screen.getByRole('slider', { name: 'Niveau' });
    assert.dom(slider).hasAttribute('min', '0');
    assert.dom(slider).hasAttribute('max', '8');
    assert.dom(slider).hasValue('3');
    assert.dom(slider).hasAttribute('aria-valuetext', 'Niveau 3 sur 8');
  });

  test('it should call onChange with the new value when the slider is moved', async function (assert) {
    // given
    const onChange = sinon.stub();
    const screen = await render(
      <template>
        <Slider @label="Niveau" @value={{3}} @max={{8}} @valueText="Niveau 3 sur 8" @onChange={{onChange}} />
      </template>,
    );

    // when
    await fillIn(screen.getByRole('slider', { name: 'Niveau' }), '5');

    // then
    assert.true(onChange.calledOnceWithExactly(5));
  });

  module('when dragging with a pointer', function (hooks) {
    let slider;

    function pointerAt(edge, { pressed }) {
      return { pointerId: 1, buttons: pressed ? 1 : 0, clientX: slider.getBoundingClientRect()[edge] };
    }

    hooks.beforeEach(async function () {
      const state = trackedObject({ value: 0 });
      const updateValue = (value) => (state.value = value);
      const screen = await render(
        <template>
          <Slider @label="Niveau" @value={{state.value}} @max={{8}} @valueText="" @onChange={{updateValue}} />
        </template>,
      );
      slider = screen.getByRole('slider', { name: 'Niveau' });
    });

    test('it should update the value while the pointer moves', async function (assert) {
      // when
      await triggerEvent(slider, 'pointermove', pointerAt('right', { pressed: true }));

      // then
      assert.dom(slider).hasValue('8');
    });

    test('it should stop following the pointer once released', async function (assert) {
      // given
      await triggerEvent(slider, 'pointermove', pointerAt('right', { pressed: true }));

      // when
      await triggerEvent(slider, 'pointerup', pointerAt('right', { pressed: false }));
      await triggerEvent(slider, 'pointermove', pointerAt('left', { pressed: false }));

      // then
      assert.dom(slider).hasValue('8');
    });

    test('it should ignore pointer moves when no button is pressed', async function (assert) {
      // when
      await triggerEvent(slider, 'pointermove', pointerAt('right', { pressed: false }));

      // then
      assert.dom(slider).hasValue('0');
    });
  });
});

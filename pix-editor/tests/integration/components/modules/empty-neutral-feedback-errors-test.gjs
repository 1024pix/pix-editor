import { render } from '@1024pix/ember-testing-library';
import ModuleEmptyNeutralFeedbackErrors from 'pixeditor/components/modules/empty-neutral-feedback-errors';
import { module, test } from 'qunit';

import { setupIntlRenderingTest } from '../../../setup-intl-rendering';

module('Integration | Component | modules/empty-neutral-feedback-errors', function (hooks) {
  setupIntlRenderingTest(hooks);

  test('it should display qcu-discovery IDs with empty neutralFeedback.diagnosis', async function (assert) {
    // given
    const elementsWithError = [{ elementId: 'html-empty-id' }, { elementId: 'empty-id' }];

    // where
    const screen = await render(
      <template><ModuleEmptyNeutralFeedbackErrors @elementsWithError={{elementsWithError}} /></template>,
    );

    // then
    const listItems = screen.getAllByRole('listitem');
    assert.dom(listItems[0]).hasText('ID de l’élément: html-empty-id');
    assert.dom(listItems[1]).hasText('ID de l’élément: empty-id');
  });
});

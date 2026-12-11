import { render } from '@1024pix/ember-testing-library';
import { click } from '@ember/test-helpers';
import EmptyDiagnosesNotification from 'pixeditor/components/modules/empty-diagnoses-notification';
import { module, test } from 'qunit';

import { setupIntlRenderingTest } from '../../../setup-intl-rendering';

module('Integration | Component | modules/empty-diagnoses-notification', function (hooks) {
  setupIntlRenderingTest(hooks);

  module('when the draft has qcu-discoveries with an empty neutral diagnosis', function () {
    test('it displays a warning with the list of concerned elements', async function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', {
        id: 'draftModuleId',
        sections: _buildSections([
          _qcuDiscovery('11111111-aaaa-bbbb-cccc-000000000001', { diagnosis: '' }),
          _qcuDiscovery('11111111-aaaa-bbbb-cccc-000000000002', { diagnosis: '<p></p>' }),
          _qcuDiscovery('11111111-aaaa-bbbb-cccc-000000000003', { diagnosis: '<p>Diag</p>' }),
        ]),
      });

      // when
      const screen = await render(<template><EmptyDiagnosesNotification @module={{draftModule}} /></template>);
      await click(screen.getByText('Voir les éléments concernés'));

      // then
      assert.dom(screen.getByText('2 QCU découverte ont un feedback neutre vide')).exists();
      const items = screen.getAllByRole('listitem');
      assert.strictEqual(items.length, 2);
      assert.dom(items[0]).hasText("Id de l'élément : 11111111-aaaa-bbbb-cccc-000000000001");
      assert.dom(items[1]).hasText("Id de l'élément : 11111111-aaaa-bbbb-cccc-000000000002");
    });
  });

  module('when every qcu-discovery has a neutral diagnosis', function () {
    test('it displays nothing', async function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', {
        id: 'draftModuleId',
        sections: _buildSections([_qcuDiscovery('qcu-discovery-id', { diagnosis: '<p>Diag</p>' })]),
      });

      // when
      const screen = await render(<template><EmptyDiagnosesNotification @module={{draftModule}} /></template>);

      // then
      assert.dom(screen.queryByText(/feedback neutre vide/)).doesNotExist();
    });
  });
});

function _qcuDiscovery(id, neutralFeedback) {
  return {
    id,
    type: 'qcu-discovery',
    proposals: [{ id: '1', feedback: { diagnosis: '<p>Diag</p>' } }],
    neutralFeedback,
  };
}

function _buildSections(elements) {
  return [
    {
      id: 'section-id',
      type: 'blank',
      grains: [
        {
          id: 'grain-id',
          title: 'Mon grain',
          components: elements.map((element) => ({ type: 'element', element })),
        },
      ],
    },
  ];
}

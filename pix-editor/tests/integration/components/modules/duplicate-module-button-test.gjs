import { render } from '@1024pix/ember-testing-library';
import Service from '@ember/service';
import { click } from '@ember/test-helpers';
import DuplicateModuleButton from 'pixeditor/components/modules/duplicate-module-button';
import { module, test } from 'qunit';
import sinon from 'sinon';

import { setupIntlRenderingTest } from '../../../setup-intl-rendering';

module('Integration | Component | modules/duplicate-module-button', function (hooks) {
  setupIntlRenderingTest(hooks);

  let mayCreateOrEditModuleStub, sendErrorStub, transitionToStub;

  hooks.beforeEach(function () {
    mayCreateOrEditModuleStub = sinon.stub().returns(true);
    class AccessStub extends Service {
      mayCreateOrEditModule = mayCreateOrEditModuleStub;
    }
    this.owner.register('service:access', AccessStub);

    class NotificationsStub extends Service {
      sendError = sinon.stub();
    }
    this.owner.register('service:notifications', NotificationsStub);
    sendErrorStub = this.owner.lookup('service:notifications').sendError;

    class RouterStub extends Service {
      transitionTo = sinon.stub();
    }
    this.owner.register('service:router', RouterStub);
    transitionToStub = this.owner.lookup('service:router').transitionTo;
  });

  test('it duplicates the module and redirects to the duplicated draft module', async function (assert) {
    // given
    const store = this.owner.lookup('service:store');
    const productionModule = store.createRecord('module', { id: 'moduleId', internalTitle: 'IAGenAmi_CLA' });
    const duplicatedDraftModuleId = '6f1c2b8e-3d4a-4e5f-9a7b-1c2d3e4f5a6b';
    const duplicatedDraftModule = store.createRecord('draft-module', { id: duplicatedDraftModuleId });
    const duplicateStub = sinon.stub(productionModule, 'duplicate').resolves(duplicatedDraftModule);

    const screen = await render(<template><DuplicateModuleButton @module={{productionModule}} /></template>);

    // when
    await click(screen.getByRole('button', { name: 'Dupliquer le module "IAGenAmi_CLA"' }));

    // then
    assert.ok(duplicateStub.calledOnce);
    assert.ok(transitionToStub.calledOnceWith('authenticated.modules.draft-module', duplicatedDraftModuleId));
  });

  module('when duplication fails', function () {
    test('it displays an error notification', async function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const productionModule = store.createRecord('module', { id: 'moduleId', internalTitle: 'IAGenAmi_CLA' });
      const duplicateStub = sinon.stub(productionModule, 'duplicate').rejects(new Error('boom'));

      const screen = await render(<template><DuplicateModuleButton @module={{productionModule}} /></template>);

      // when
      await click(screen.getByRole('button', { name: 'Dupliquer le module "IAGenAmi_CLA"' }));

      // then
      assert.ok(duplicateStub.calledOnce);
      assert.ok(sendErrorStub.calledOnceWith('Erreur lors de la duplication du module.'));
      assert.ok(transitionToStub.notCalled);
    });
  });

  module('when user is not allowed to create modules', function () {
    test('it displays nothing', async function (assert) {
      // given
      mayCreateOrEditModuleStub.returns(false);
      const store = this.owner.lookup('service:store');
      const productionModule = store.createRecord('module', { id: 'moduleId', internalTitle: 'IAGenAmi_CLA' });

      // when
      const screen = await render(<template><DuplicateModuleButton @module={{productionModule}} /></template>);

      // then
      assert.dom(screen.queryByRole('button', { name: 'Dupliquer le module "IAGenAmi_CLA"' })).doesNotExist();
    });
  });
});

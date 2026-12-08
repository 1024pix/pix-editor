import { setupTest } from 'ember-qunit';
import { module, test } from 'qunit';
import sinon from 'sinon';

module('Unit | Model | module', function (hooks) {
  setupTest(hooks);

  module('#duplicate', function () {
    test('it requests the duplication through the draft-module adapter and returns the created draft module', async function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const productionModule = store.createRecord('module', { id: 'moduleId', internalTitle: 'IAGenAmi_CLA' });
      const duplicatedDraftModule = Symbol('duplicatedDraftModule');
      const queryRecordStub = sinon.stub(store, 'queryRecord').resolves(duplicatedDraftModule);

      // when
      const returnedDraftModule = await productionModule.duplicate();

      // then
      assert.ok(
        queryRecordStub.calledOnceWith(
          'draft-module',
          { moduleId: 'moduleId' },
          { adapterOptions: { duplicate: true } },
        ),
      );
      assert.strictEqual(returnedDraftModule, duplicatedDraftModule);
    });
  });
});

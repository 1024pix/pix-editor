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

  module('#elementsWithEmptyNeutralFeedbackDiagnosis', function () {
    test('it returns an empty list when there are no sections', function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', { id: 'moduleId', internalTitle: 'IAGenAmi_CLA' });

      // when
      const elementsWithEmptyNeutralFeedbackDiagnosis = draftModule.elementsWithEmptyNeutralFeedbackDiagnosis;

      // then
      assert.deepEqual(elementsWithEmptyNeutralFeedbackDiagnosis, []);
    });

    test('it returns an empty list when every qcu-discovery has a neutral diagnosis', function (assert) {
      // given
      const sections = _buildSections([_qcuDiscovery('qcu-discovery-id', { diagnosis: '<p>Diag</p>' })]);
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', { sections });

      // when
      const result = draftModule.elementsWithEmptyNeutralFeedbackDiagnosis;

      // then
      assert.deepEqual(result, []);
    });

    test('it returns qcu-discoveries with an empty, blank or missing neutral diagnosis', function (assert) {
      // given
      const sections = _buildSections([
        _qcuDiscovery('empty-id', { diagnosis: '' }),
        _qcuDiscovery('html-empty-id', { diagnosis: '<p>&nbsp;</p>' }),
        _qcuDiscovery('filled-id', { diagnosis: '<p>Diag</p>' }),
      ]);
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', { sections });

      // when
      const result = draftModule.elementsWithEmptyNeutralFeedbackDiagnosis;

      // then
      assert.deepEqual(result[0], { elementId: 'empty-id' });
      assert.deepEqual(result[1], { elementId: 'html-empty-id' });
    });

    test('it ignores empty diagnoses of other feedbacks and other element types', function (assert) {
      // given
      const sections = _buildSections([
        {
          id: 'qcu-discovery-id',
          type: 'qcu-discovery',
          proposals: [{ id: '1', feedback: { diagnosis: '' } }],
          neutralFeedback: { diagnosis: '<p>Diag</p>' },
        },
        { id: 'qcu-id', type: 'qcu', proposals: [{ id: '1', feedback: { state: 'Non', diagnosis: '' } }] },
        { id: 'qab-id', type: 'qab', feedback: { diagnosis: '' } },
      ]);
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', { sections });

      // when
      const result = draftModule.elementsWithEmptyNeutralFeedbackDiagnosis;

      // then
      assert.deepEqual(result, []);
    });

    test('it finds qcu-discoveries inside a stepper', function (assert) {
      // given
      const sections = [
        {
          id: 'section-id',
          type: 'blank',
          grains: [
            {
              id: 'grain-id',
              title: 'Grain avec stepper',
              components: [
                {
                  type: 'stepper',
                  steps: [
                    { elements: [{ id: 'text-id', type: 'text', content: '<p>Texte</p>' }] },
                    { elements: [_qcuDiscovery('qcu-discovery-id', { diagnosis: '' })] },
                  ],
                },
              ],
            },
          ],
        },
      ];
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', { sections });

      // when
      const result = draftModule.elementsWithEmptyNeutralFeedbackDiagnosis;

      // then
      assert.deepEqual(result, [{ elementId: 'qcu-discovery-id' }]);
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

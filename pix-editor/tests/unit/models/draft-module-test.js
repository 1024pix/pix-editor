import { setupIntl } from 'ember-intl/test-support';
import { setupTest } from 'ember-qunit';
import { module, test } from 'qunit';
import translationsForFr from 'virtual:ember-intl/translations/fr';

module('Unit | Model | draft-module', function (hooks) {
  setupTest(hooks);
  setupIntl(hooks, 'fr');

  hooks.beforeEach(function () {
    const intl = this.owner.lookup('service:intl');
    intl.addTranslations('fr', translationsForFr);
  });

  module('#displayedValidationErrors', function () {
    test('it returns all the validation errors', function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', {
        validationErrors: [
          { message: 'Le slug est mal formatté', isSchemaError: true },
          { message: "Problème de duplications d'Ids", isSchemaError: false },
        ],
      });

      // when
      const displayedValidationErrors = draftModule.displayedValidationErrors;

      // then
      assert.deepEqual(displayedValidationErrors, [
        { message: 'Le slug est mal formatté', isSchemaError: true },
        { message: "Problème de duplications d'Ids", isSchemaError: false },
      ]);
    });

    module('when there are no validation errors', function () {
      test('it returns an empty array', function (assert) {
        // given
        const store = this.owner.lookup('service:store');
        const draftModule = store.createRecord('draft-module', { validationErrors: null });

        // when
        const displayedValidationErrors = draftModule.displayedValidationErrors;

        // then
        assert.deepEqual(displayedValidationErrors, []);
      });
    });

    module('when some qcu-discovery have an empty neutral diagnosis', function () {
      test('it appends an error for each of them after the API validation errors', function (assert) {
        // given
        const store = this.owner.lookup('service:store');
        const draftModule = store.createRecord('draft-module', {
          validationErrors: [{ message: 'Le slug est mal formatté', isSchemaError: true }],
          sections: _buildSections([
            _qcuDiscovery('qcu-discovery-empty', { diagnosis: '' }),
            _qcuDiscovery('qcu-discovery-html-empty', { diagnosis: '<p>&nbsp;</p>' }),
            _qcuDiscovery('qcu-discovery-filled', { diagnosis: '<p>Diag</p>' }),
          ]),
        });

        // when
        const displayedValidationErrors = draftModule.displayedValidationErrors;

        // then
        assert.deepEqual(displayedValidationErrors, [
          { message: 'Le slug est mal formatté', isSchemaError: true },
          {
            message: "Le diagnosis d'un neutralFeedback ne peut pas être vide (element-id : qcu-discovery-empty)",
            isSchemaError: false,
          },
          {
            message: "Le diagnosis d'un neutralFeedback ne peut pas être vide (element-id : qcu-discovery-html-empty)",
            isSchemaError: false,
          },
        ]);
      });
    });
  });

  module('#hasDisplayedValidationErrors', function () {
    test('it returns true when the draft has not been validated and has API validation errors', function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', {
        hasBeenValidated: false,
        validationErrors: [{ message: 'oups !', isSchemaError: false }],
        sections: [],
      });

      // when & then
      assert.true(draftModule.hasDisplayedValidationErrors);
    });

    test('it returns true when the draft has been validated but has a qcu-discovery with an empty neutral diagnosis', function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', {
        hasBeenValidated: true,
        validationErrors: [],
        sections: _buildSections([_qcuDiscovery('qcu-discovery-id', { diagnosis: '' })]),
      });

      // when & then
      assert.true(draftModule.hasDisplayedValidationErrors);
    });

    test('it returns false when the draft has been validated and every neutral diagnosis is filled', function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', {
        hasBeenValidated: true,
        validationErrors: [],
        sections: _buildSections([_qcuDiscovery('qcu-discovery-id', { diagnosis: '<p>Diag</p>' })]),
      });

      // when & then
      assert.false(draftModule.hasDisplayedValidationErrors);
    });
  });

  module('#displayedValidationErrorsFor', function () {
    test('it computes errors from the given sections instead of the saved ones', function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', {
        validationErrors: [],
        sections: _buildSections([_qcuDiscovery('saved-id', { diagnosis: '' })]),
      });
      const editedSections = _buildSections([_qcuDiscovery('edited-id', { diagnosis: '' })]);

      // when
      const errors = draftModule.displayedValidationErrorsFor(editedSections);

      // then
      assert.deepEqual(errors, [
        {
          message: "Le diagnosis d'un neutralFeedback ne peut pas être vide (element-id : edited-id)",
          isSchemaError: false,
        },
      ]);
    });
  });

  module('#hasDisplayedValidationErrorsFor', function () {
    test('it returns false when the edited sections fix the empty neutral diagnosis', function (assert) {
      // given
      const store = this.owner.lookup('service:store');
      const draftModule = store.createRecord('draft-module', {
        hasBeenValidated: true,
        validationErrors: [],
        sections: _buildSections([_qcuDiscovery('qcu-discovery-id', { diagnosis: '' })]),
      });
      const editedSections = _buildSections([_qcuDiscovery('qcu-discovery-id', { diagnosis: '<p>Diag</p>' })]);

      // when & then
      assert.true(draftModule.hasDisplayedValidationErrors);
      assert.false(draftModule.hasDisplayedValidationErrorsFor(editedSections));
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

import { findQcuDiscoveriesWithEmptyNeutralDiagnosis, isEmptyHtml } from 'pixeditor/utils/empty-diagnoses';
import { module, test } from 'qunit';

module('Unit | Utils | empty-diagnoses', function () {
  module('#isEmptyHtml', function () {
    [
      { label: 'undefined', value: undefined },
      { label: 'null', value: null },
      { label: 'an empty string', value: '' },
      { label: 'a blank string', value: '   ' },
      { label: 'an empty paragraph', value: '<p></p>' },
      { label: 'a paragraph with spaces and nbsp', value: '<p> &nbsp; </p>' },
      { label: 'nested empty tags', value: '<p><span><br></span></p>\n<p></p>' },
    ].forEach(({ label, value }) => {
      test(`it returns true for ${label}`, function (assert) {
        assert.true(isEmptyHtml(value));
      });
    });

    [
      { label: 'a text', value: 'Bravo' },
      { label: 'a paragraph with text', value: '<p>Bravo</p>' },
      { label: 'an image without text', value: '<p><img src="https://example.net/image.png" alt=""></p>' },
    ].forEach(({ label, value }) => {
      test(`it returns false for ${label}`, function (assert) {
        assert.false(isEmptyHtml(value));
      });
    });
  });

  module('#findQcuDiscoveriesWithEmptyNeutralDiagnosis', function () {
    test('it returns an empty list when there are no sections', function (assert) {
      assert.deepEqual(findQcuDiscoveriesWithEmptyNeutralDiagnosis(undefined), []);
      assert.deepEqual(findQcuDiscoveriesWithEmptyNeutralDiagnosis([]), []);
    });

    test('it returns an empty list when every qcu-discovery has a neutral diagnosis', function (assert) {
      // given
      const sections = _buildSections([_qcuDiscovery('qcu-discovery-id', { diagnosis: '<p>Diag</p>' })]);

      // when
      const result = findQcuDiscoveriesWithEmptyNeutralDiagnosis(sections);

      // then
      assert.deepEqual(result, []);
    });

    test('it returns qcu-discoveries with an empty, blank or missing neutral diagnosis', function (assert) {
      // given
      const sections = _buildSections([
        _qcuDiscovery('empty-id', { diagnosis: '' }),
        _qcuDiscovery('html-empty-id', { diagnosis: '<p>&nbsp;</p>' }),
        _qcuDiscovery('missing-id', undefined),
        _qcuDiscovery('filled-id', { diagnosis: '<p>Diag</p>' }),
      ]);

      // when
      const result = findQcuDiscoveriesWithEmptyNeutralDiagnosis(sections);

      // then
      assert.deepEqual(
        result.map(({ elementId }) => elementId),
        ['empty-id', 'html-empty-id', 'missing-id'],
      );
      assert.deepEqual(result[0], { elementId: 'empty-id' });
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

      // when
      const result = findQcuDiscoveriesWithEmptyNeutralDiagnosis(sections);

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

      // when
      const result = findQcuDiscoveriesWithEmptyNeutralDiagnosis(sections);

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

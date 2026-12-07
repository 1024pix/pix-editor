import formatDateTime from 'pixeditor/helpers/format-date-time';
import { module, test } from 'qunit';

module('Unit | Helpers | format date time', function () {
  test('it should format a Date as "DD/MM/YYYY à HH:MM"', function (assert) {
    // given
    const date = new Date(2026, 11, 7, 9, 5);

    // when
    const result = formatDateTime(date);

    // then
    assert.strictEqual(result, '07/12/2026 à 09:05');
  });

  [null, undefined, ''].forEach((value) => {
    test(`it should return an empty string when value is ${JSON.stringify(value)}`, function (assert) {
      // when
      const result = formatDateTime(value);

      // then
      assert.strictEqual(result, '');
    });
  });
});

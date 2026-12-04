import { visit } from '@1024pix/ember-testing-library';
import { authenticateSession } from 'ember-simple-auth/test-support';
import { setupApplicationTest } from 'pixeditor/tests/setup-application-rendering';
import { setupMirage } from 'pixeditor/tests/test-support/setup-mirage';
import { module, test } from 'qunit';

module('Acceptance | competence | prototypes | empty overview', function (hooks) {
  setupApplicationTest(hooks);
  setupMirage(hooks);

  hooks.beforeEach(function () {
    window.localStorage.setItem('v2', 'false');

    this.server.create('config', 'default');
    this.server.create('user', { trigram: 'ABC' });

    this.server.create('tube', { id: 'recTube1', rawSkillIds: [] });
    this.server.create('theme', { id: 'recTheme1', name: 'theme1', rawTubeIds: ['recTube1'] });
    const competence = this.server.create('competence', {
      id: 'recCompetence1.1',
      pixId: 'pixId recCompetence1.1',
      code: '1.1',
      rawThemeIds: ['recTheme1'],
      rawTubeIds: ['recTube1'],
    });
    this.server.create('competence-overview', {
      id: `${competence.pixId}:challenges-production:nl`,
      thematicOverviews: [],
    });
    this.server.create('area', {
      id: 'recArea1',
      name: '1. Information et données',
      code: '1',
      competenceIds: ['recCompetence1.1'],
    });
    this.server.create('framework', { id: 'recFramework1', name: 'Pix', areaIds: ['recArea1'] });
    return authenticateSession();
  });

  module('when no localized framework tube has a max level above 0', function (hooks) {
    hooks.beforeEach(function () {
      this.server.create('localized-framework-tube', { id: 'lft1', tubeId: 'recTube1', locale: 'nl', maxLevel: 0 });
    });

    test('it should display the untranslatable warning', async function (assert) {
      // when
      const screen = await visit('/competence/recCompetence1.1/prototypes?view=production&languageFilter=nl');

      // then
      assert.dom(screen.getByText(/Aucun sujet de cette compétence n'est actuellement traduisible/)).exists();
    });
  });

  module('when a localized framework tube has a max level above 0', function (hooks) {
    hooks.beforeEach(function () {
      this.server.create('localized-framework-tube', { id: 'lft1', tubeId: 'recTube1', locale: 'nl', maxLevel: 3 });
    });

    test('it should display the nothing in production message', async function (assert) {
      // when
      const screen = await visit('/competence/recCompetence1.1/prototypes?view=production&languageFilter=nl');

      // then
      assert.dom(screen.getByText(/Aucun sujet en production/)).exists();
    });
  });
});

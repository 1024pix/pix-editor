import { action } from '@ember/object';
import Route from '@ember/routing/route';
import { service } from '@ember/service';

export default class PrototypesRoute extends Route {
  @service currentData;
  @service store;
  @service router;
  @service versionManager;
  @service multipanelManager;

  refreshing = false;
  localizedFrameworkTubes = null;

  beforeModel(transition) {
    if (!['production', 'workbench', 'workbench-list'].includes(transition.to.queryParams.view)) {
      this.router.replaceWith({ queryParams: { view: 'production' } });
    }
  }

  async model() {
    const competence = this.modelFor('authenticated.competence');

    const params = this.paramsFor('authenticated.competence');
    const { view = 'production', languageFilter: locale } = params;

    if (view === 'workbench-list') {
      if (this.refreshing) {
        const themes = await competence.hasMany('rawThemes').reload();
        const themesTubes = await Promise.all(themes.map((theme) => theme.hasMany('rawTubes').reload()));
        const tubesSkills = await Promise.all(
          themesTubes.flatMap((tubes) => tubes.map((tube) => tube.hasMany('rawSkills').reload())),
        );
        await Promise.all(tubesSkills.flatMap((skills) => skills.map((skill) => skill.hasMany('challenges').reload())));
        this.refreshing = false;
      } else {
        const themes = await competence.rawThemes;
        const themesTubes = await Promise.all(themes.map((theme) => theme.rawTubes));
        const tubesSkills = await Promise.all(themesTubes.flatMap((tubes) => tubes.map((tube) => tube.rawSkills)));
        await Promise.all(tubesSkills.flatMap((skills) => skills.map((skill) => skill.hasMany('challenges').load())));
      }
      return null;
    }

    let id = `${competence.pixId}:challenges-${view}`;
    if (view === 'production' && locale) id += `:${locale}`;
    this.refreshing = false;
    this.localizedFrameworkTubes = null;
    if (view === 'production' && locale) {
      this.localizedFrameworkTubes = await this.store.query('localized-framework-tube', {
        filter: { competenceId: competence.id, locale },
      });
    }
    return this.store.findRecord('competence-overview', id);
  }

  setupController(controller, model) {
    super.setupController(controller, model);
    controller.localizedFrameworkTubes = this.localizedFrameworkTubes;
  }

  afterModel(model, transition) {
    if (!this.versionManager.isV2) return;
    this.multipanelManager.reset();
    if (transition.to.name !== 'authenticated.competence.prototypes.index') return;

    const view = transition.to.queryParams.view;
    const goingToProduction = view === 'production' || !view;
    if (!goingToProduction) return;

    const locale = model.locale;
    const overview = 'challenges-production';

    this.router.transitionTo('authenticated.v2.competence-overview', model.airtableId, overview, {
      queryParams: { locale },
    });
  }

  @action
  refreshModel() {
    this.refreshing = true;
    this.refresh();
  }
}

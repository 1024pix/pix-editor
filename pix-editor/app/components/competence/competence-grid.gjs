import Component from '@glimmer/component';
import CompetenceGridThematic from 'pixeditor/components/competence/competence-grid-thematic';
import EmptyCompetenceOverview from 'pixeditor/components/competence-overview/empty-competence-overview';

export default class CompetenceCompetenceGridComponent extends Component {
  <template>
    <div class="competence-grid">
      {{#if this.shouldDisplayEmptyMessage}}
        <EmptyCompetenceOverview
          @competenceId={{@competence.id}}
          @locale={{@languageFilter}}
          @localizedFrameworkTubes={{@localizedFrameworkTubes}}
        />
      {{else}}
        <table class="ui celled table definition tubes">
          <tbody>
            {{#each this.thematicOverviewsOrThematics as |thematicOverviewOrThematic|}}
              <CompetenceGridThematic
                @languageFilter={{@languageFilter}}
                @section={{@section}}
                @view={{@view}}
                @thematic={{thematicOverviewOrThematic.thematic}}
                @thematicOverview={{thematicOverviewOrThematic.thematicOverview}}
                @newTube={{@newTube}}
                @displaySortTubesPopIn={{@displaySortTubesPopIn}}
                @link={{@link}}
              />
            {{/each}}
          </tbody>
        </table>
      {{/if}}
    </div>
  </template>

  get isOverview() {
    return this.args.competenceOverview != null;
  }

  get shouldDisplayEmptyMessage() {
    if (!this.isOverview || !this.args.languageFilter || this.args.view !== 'production') return false;
    return this.args.competenceOverview.thematicOverviews.length === 0;
  }

  get thematicOverviewsOrThematics() {
    if (this.isOverview) {
      return this.args.competenceOverview.thematicOverviews.map((thematicOverview) => ({ thematicOverview }));
    }
    return this.args.competence.sortedThemes.map((thematic) => ({ thematic }));
  }
}

import { PixTabs } from '@1024pix/nebulix-ember';
import { hash } from '@ember/helper';
import { LinkTo } from '@ember/routing';
import Component from '@glimmer/component';

export default class ChallengesTabs extends Component {
  get isProductionView() {
    return this.args.view === 'production';
  }

  get isWorkbenchView() {
    return this.args.view === 'workbench' || this.args.view === 'workbench-list';
  }

  get displayLanguageLegend() {
    return this.isProductionView && Boolean(this.args.languageFilter);
  }

  <template>
    <div class="challenges-actions">
      <div class="challenges-tabs">
        <PixTabs @ariaLabel="Navigation">
          <LinkTo
            @route="authenticated.competence.prototypes"
            @model={{@competenceId}}
            @query={{hash view="production" leftMaximized=false}}
          >
            En production
          </LinkTo>
          <LinkTo
            @route="authenticated.competence.prototypes"
            @model={{@competenceId}}
            @query={{hash view="workbench" leftMaximized=false}}
            class={{if this.isWorkbenchView "active"}}
            aria-current={{if this.isWorkbenchView "page"}}
          >
            Atelier
          </LinkTo>
        </PixTabs>
      </div>
      {{#if this.displayLanguageLegend}}
        <div class="challenges-actions__language-legend">
          <p id="challenges-language-legend-title" class="challenges-actions__language-legend-title">
            Pour la langue sélectionnée :
          </p>
          <ul aria-labelledby="challenges-language-legend-title" class="challenges-actions__language-legend-list">
            <li>
              <span class="challenges-tabs__legend-color--draft-challenges-only" aria-hidden="true"></span>
              L'acquis ne possède que des épreuves en cours de construction
            </li>
            <li>
              <span class="challenges-tabs__legend-color--no-challenge" aria-hidden="true"></span>
              L'acquis ne possède aucune épreuve
            </li>
          </ul>
        </div>
      {{/if}}
    </div>
  </template>
}

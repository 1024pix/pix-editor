import { PixButton, PixTabs } from '@1024pix/nebulix-ember';
import { hash } from '@ember/helper';
import { LinkTo } from '@ember/routing';
import Component from '@glimmer/component';

export default class SkillsTabs extends Component {
  get isProductionView() {
    return this.args.view === 'production';
  }

  get displayLanguageLegend() {
    const isColoredView = this.isProductionView || this.args.view === 'draft';
    return isColoredView && Boolean(this.args.languageFilter);
  }

  <template>
    <div class="skills-actions">
      <div class="skills-tabs">
        <PixTabs @ariaLabel="Navigation">
          <LinkTo
            @route="authenticated.competence.skills"
            @model={{@competenceId}}
            @query={{hash view="production" leftMaximized=false}}
            class=""
          >
            En production
          </LinkTo>
          <LinkTo
            @route="authenticated.competence.skills"
            @model={{@competenceId}}
            @query={{hash view="workbench" leftMaximized=false}}
          >
            Atelier
          </LinkTo>
          <LinkTo
            @route="authenticated.competence.skills"
            @model={{@competenceId}}
            @query={{hash view="draft" leftMaximized=false}}
          >
            En construction
          </LinkTo>
        </PixTabs>
        {{#if this.isProductionView}}
          <PixButton @triggerAction={{@shareSkills}} @iconBefore="upload">
            Exporter
          </PixButton>
        {{/if}}
      </div>
      {{#if this.displayLanguageLegend}}
        <div class="skills-actions__language-legend">
          <p id="skills-language-legend-title" class="skills-actions__language-legend-title">
            Pour la langue sélectionnée :
          </p>
          <ul aria-labelledby="skills-language-legend-title" class="skills-actions__language-legend-list">
            <li>
              <span class="skills-tabs__legend-color--partial-tutorials" aria-hidden="true"></span>
              L'acquis possède un des deux types de tutoriel
            </li>
            <li>
              <span class="skills-tabs__legend-color--no-tutorial" aria-hidden="true"></span>
              L'acquis ne possède pas de tutoriel
            </li>
          </ul>
        </div>
      {{/if}}
    </div>
  </template>
}

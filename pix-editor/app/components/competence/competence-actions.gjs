import { PixButtonLink, PixIcon, PixTooltip } from '@1024pix/nebulix-ember';
import { fn, hash } from '@ember/helper';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import Component from '@glimmer/component';
import { eq, or } from 'ember-truth-helpers';
import SkillsTabs from 'pixeditor/components/competence/skills-tabs';

export default class CompetenceActions extends Component {
  @service access;

  get displayLocalizedFrameworkLink() {
    return Boolean(this.args.languageFilter) && this.access.mayEditLocalized;
  }

  get skillClass() {
    return this.args.section === 'skills' ? 'skill-mode ' : '';
  }

  <template>
    <div class="ui top attached borderless labelled icon menu {{this.skillClass}}">
      {{#if (eq @section "skills")}}
        <SkillsTabs
          @competenceId={{@competenceId}}
          @languageFilter={{@languageFilter}}
          @view={{@view}}
          @shareSkills={{@shareSkills}}
        />
      {{else if (eq @section "challenges")}}
        <div class="ui top attached tabular menu">
          <div
            class="item production {{if (eq @view 'production') 'active' ''}}"
            {{on "click" (fn @selectView "production")}}
          >
            En production
            {{#if @languageFilter}}
              <PixTooltip
                @id="language-filter-info"
                @position="right"
                @isInline={{true}}
                @isLight={{true}}
                className="custom-tooltip language-filter-info"
              >
                <:triggerElement>
                  <PixIcon aria-describedby="language-filter-info" @name="info" />
                </:triggerElement>
                <:tooltip>
                  <table class="ui table challengeSection">
                    <thead>
                      <tr>
                        <th colspan="2"> Pour la langue sélectionnée</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td class="color warning"></td>
                        <td>L'acquis ne possède que des épreuves en cours de construction</td>
                      </tr>
                      <tr>
                        <td class="color danger"></td>
                        <td>L'acquis ne possède aucune épreuve</td>
                      </tr>
                    </tbody>
                  </table>
                </:tooltip>
              </PixTooltip>
            {{/if}}
          </div>
          <div
            class="item workbench {{if (or (eq @view 'workbench') (eq @view 'workbench-list')) 'active' ''}}"
            {{on "click" (fn @selectView "workbench")}}
          >Atelier</div>
        </div>
      {{/if}}
      {{#if this.displayLocalizedFrameworkLink}}
        <div class="right item">
          <PixButtonLink
            @route="authenticated.v2.localized-framework"
            @model={{@competenceId}}
            @query={{hash locale=@languageFilter}}
            @variant="secondary"
            @size="small"
          >
            Cadre de traduction
          </PixButtonLink>
        </div>
      {{/if}}
      <button
        class="ui button {{unless this.displayLocalizedFrameworkLink 'right'}} item"
        {{on "click" (fn @refresh true)}}
        type="button"
      >
        <i class="sync alternate icon"></i>
        Actualiser
      </button>
    </div>
  </template>
}

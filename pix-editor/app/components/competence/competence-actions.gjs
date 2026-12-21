import { PixButtonLink } from '@1024pix/nebulix-ember';
import { fn, hash } from '@ember/helper';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import Component from '@glimmer/component';
import { eq } from 'ember-truth-helpers';
import ChallengesTabs from 'pixeditor/components/competence/challenges-tabs';
import SkillsTabs from 'pixeditor/components/competence/skills-tabs';

export default class CompetenceActions extends Component {
  @service access;

  get displayLocalizedFrameworkLink() {
    return Boolean(this.args.languageFilter) && this.access.mayEditLocalized;
  }

  <template>
    <div class="ui top attached borderless labelled icon menu">
      {{#if (eq @section "skills")}}
        <SkillsTabs
          @competenceId={{@competenceId}}
          @languageFilter={{@languageFilter}}
          @view={{@view}}
          @shareSkills={{@shareSkills}}
        />
      {{else if (eq @section "challenges")}}
        <ChallengesTabs @competenceId={{@competenceId}} @languageFilter={{@languageFilter}} @view={{@view}} />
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

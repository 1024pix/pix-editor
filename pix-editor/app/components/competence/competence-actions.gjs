import { PixButton, PixButtonLink } from '@1024pix/nebulix-ember';
import { fn, hash } from '@ember/helper';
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
    <div class="competence-actions">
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
      <div class="competence-actions__buttons">
        {{#if this.displayLocalizedFrameworkLink}}
          <PixButtonLink
            @route="authenticated.v2.localized-framework"
            @model={{@competenceId}}
            @query={{hash locale=@languageFilter}}
            @variant="secondary"
            @size="small"
          >
            Cadre de traduction
          </PixButtonLink>
        {{/if}}
        <PixButton @iconBefore="refresh" @variant="secondary" @triggerAction={{fn @refresh true}}>
          Actualiser
        </PixButton>
      </div>
    </div>
  </template>
}

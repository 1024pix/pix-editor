import { PixIconButton } from '@1024pix/nebulix-ember';
import { array, concat } from '@ember/helper';
import { on } from '@ember/modifier';
import { LinkTo } from '@ember/routing';
import Component from '@glimmer/component';
import t from 'ember-intl/helpers/t';
import or from 'ember-truth-helpers/helpers/or';
import EditionButton from 'pixeditor/components/buttons/edition-button';
import EditionLink from 'pixeditor/components/buttons/edition-link';
import Skill from 'pixeditor/components/form/skill';
import Changelog from 'pixeditor/components/pop-in/changelog';
import ConfirmLog from 'pixeditor/components/pop-in/confirm-log';
import SelectLocation from 'pixeditor/components/pop-in/select-location';
import scrollTop from 'pixeditor/modifiers/scroll-top';

export default class Single extends Component {
  get saveAriaLabel() {
    return `Enregistrer l'acquis ${this.args.controller.skill.name}`;
  }

  <template>
    <div class="skill-header {{@controller.skill.statusCSS}}">
      <div class="ui menu">
        <div class="ui left menu">
          {{#unless @controller.edition}}
            {{#if @controller.mayDuplicate}}
              <button
                class="ui icon button"
                {{on "click" @controller.duplicateSkill}}
                type="button"
                title="Dupliquer vers"
              ><i class="icon copy"></i></button>
            {{/if}}
            <LinkTo
              class="ui button icon item"
              title="Liste des versions"
              @route="authenticated.competence.skills.list"
              @models={{array @controller.skill.tube.id @controller.skill.level}}
            >
              <i class="clone icon"></i>&nbsp;v{{@controller.skill.version}}
            </LinkTo>
            {{#if (or @controller.mayArchive @controller.mayObsolete)}}
              <div class="skill-status-actions">
                <PixIconButton
                  @ariaLabel="Changer le statut de l'acquis"
                  @iconName="bolt"
                  @plainIcon={{true}}
                  @triggerAction={{@controller.toggleStatusActionMenu}}
                  {{on "focusout" @controller.hideStatusActionMenu}}
                />
                {{#if @controller.isStatusActionMenuOpen}}
                  <div class="skill-status-actions__menu">
                    {{#if @controller.mayArchive}}
                      <button class="ui button archive item" type="button" {{on "click" @controller.archiveSkill}}>
                        <i class="archive icon"></i>
                        {{t "competence.skills.archive"}}
                      </button>
                    {{/if}}
                    {{#if @controller.mayObsolete}}
                      <button class="ui button delete item" type="button" {{on "click" @controller.obsoleteSkill}}>
                        <i class="trash alternate icon"></i>
                        {{t "competence.skills.obsolete"}}
                      </button>
                    {{/if}}
                  </div>
                {{/if}}
              </div>
            {{/if}}
          {{/unless}}
        </div>
        <div class="item header">
          {{@controller.skill.name}}
          <div class="ui circular label {{@controller.skill.statusCSS}}">{{@controller.skill.status}}</div>
        </div>
        <div class="ui right menu">
          {{#if @controller.maximized}}
            <button
              class="ui icon button"
              type="button"
              title="Minimiser la fenêtre"
              {{on "click" @controller.minimize}}
            >
              <i class="window minimize icon"></i>
            </button>
          {{else}}
            <button
              class="ui icon button"
              type="button"
              title="Maximiser la fenêtre"
              {{on "click" @controller.maximize}}
            >
              <i class="window maximize outline icon"></i>
            </button>
          {{/if}}
          <button class="ui icon button" type="button" title="Fermer la fenêtre" {{on "click" @controller.close}}>
            <i class="icon window close"></i>
          </button>
        </div>
      </div>
    </div>
    <div class="skill-details">
      <div class="skill-data" {{scrollTop @controller.edition}}>
        <Skill @skill={{@controller.skill}} @edition={{@controller.edition}} />
      </div>
      <ul class="edition-menu">
        {{#if @controller.edition}}
          <li>
            <EditionButton
              aria-label={{this.saveAriaLabel}}
              class="edition-button--important"
              @action={{@controller.save}}
              @label="Enregistrer"
              @icon="check"
            />
          </li>
          <li>
            <EditionButton @action={{@controller.cancelEdit}} @label="Annuler" @icon="close" />
          </li>
        {{else}}
          {{#if @controller.skill.productionPrototype}}
            <li>
              <EditionLink @href={{@controller.previewPrototypeUrl}} @label="Prévisualiser" @icon="eye" />
            </li>
          {{/if}}
          {{#if @controller.mayEdit}}
            <li>
              <EditionButton @action={{@controller.edit}} @label="Modifier" @icon="edit" />
            </li>
          {{/if}}
          {{#unless @controller.skill.isLive}}
            <li>
              <EditionButton @action={{@controller.displayChallenges}} @label="Épreuves &gt;" @icon="inventory" />
            </li>
          {{/unless}}
        {{/if}}
      </ul>
    </div>
    <SelectLocation
      @variant="skill"
      @onSubmit={{@controller.duplicateToLocation}}
      @title={{concat "Destination de la copie de " @controller.skill.name}}
      @tube={{@controller.skill.tube}}
      @close={{@controller.closeSelectLocation}}
      @showModal={{@controller.displaySelectLocation}}
    />
    <Changelog
      @onApprove={{@controller.approveChangelog}}
      @defaultValue={{@controller.changelogText}}
      @showModal={{@controller.displayChangeLog}}
    />
    <ConfirmLog
      @title={{t "common.confirm-log.save"}}
      @onApprove={{@controller.saveSkillCallBack}}
      @defaultValue={{@controller.defaultSaveChangelog}}
      @inputId="changelog-message"
      @onDeny={{@controller.closeComfirmLogPopin}}
      @content={{t "common.confirm-log.content"}}
      @label={{t "common.confirm-log.label"}}
      @showModal={{@controller.displayConfirmLog}}
    />
    {{outlet}}
  </template>
}

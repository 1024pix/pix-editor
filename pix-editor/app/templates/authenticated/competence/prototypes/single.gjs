import { PixIcon, PixIconButton, PixTag, PixTooltip } from '@1024pix/nebulix-ember';
import { on } from '@ember/modifier';
import { LinkTo } from '@ember/routing';
import formatDate from 'ember-intl/helpers/format-date';
import t from 'ember-intl/helpers/t';
import CopyLink from 'pixeditor/components/buttons/copy-link';
import EditionButton from 'pixeditor/components/buttons/edition-button';
import ChallengeHeader from 'pixeditor/components/competence/prototypes/challenge-header';
import Challenge from 'pixeditor/components/form/challenge';
import ChallengeLog from 'pixeditor/components/pop-in/challenge-log';
import Changelog from 'pixeditor/components/pop-in/changelog';
import ConfirmLog from 'pixeditor/components/pop-in/confirm-log';
import Image from 'pixeditor/components/pop-in/image';
import SelectLocation from 'pixeditor/components/pop-in/select-location';
import scrollTop from 'pixeditor/modifiers/scroll-top';

<template>
  <ChallengeHeader
    @maximized={{@controller.maximized}}
    @minimize={{@controller.minimize}}
    @maximize={{@controller.maximize}}
    @close={{@controller.close}}
  >
    <:actions>
      {{#if @controller.mayAccessLog}}
        <PixIconButton
          @iconName="chat"
          @ariaLabel="Journal"
          @plainIcon="true"
          @triggerAction={{@controller.challengeLog}}
        />
      {{/if}}
      {{#unless @controller.edition}}
        {{#if @controller.mayHaveDifferentChallengeVersions}}
          <PixTooltip @id="check-challenge-versions-tooltip" @position="top-right" @isInline={{true}}>
            <:triggerElement>
              <PixIconButton
                aria-labelledby="check-challenge-versions-tooltip"
                @iconName="copy"
                @plainIcon="true"
                @triggerAction={{@controller.showVersions}}
              />
            </:triggerElement>
            <:tooltip>Afficher les différentes versions d'épreuves (v{{@controller.challenge.version}})</:tooltip>
          </PixTooltip>
        {{/if}}
        {{#if @controller.shouldDisplayStatusActionsMenu}}
          <div class="challenge-status-actions" id={{@controller.challengeStatusActionsId}}>
            <PixIconButton
              @ariaLabel={{@controller.challengeStatusActionsLabel}}
              @iconName="bolt"
              @plainIcon={{true}}
              @triggerAction={{@controller.toggleStatusActionMenu}}
              {{on "focusout" @controller.hideStatusActionMenu}}
            />
            {{#if @controller.isStatusActionMenuOpen}}
              <ul class="challenge-status-actions__menu">
                {{#if @controller.mayValidate}}
                  <li>
                    <button {{on "click" @controller.validate}} type="button">
                      <PixIcon @name="check" @ariaHidden={{true}} />
                      {{t "common.validate"}}
                    </button>
                  </li>
                {{/if}}
                {{#if @controller.mayValidateQuality}}
                  <li>
                    <button {{on "click" @controller.validateQuality}} type="button">
                      <PixIcon @name="doneAll" @ariaHidden={{true}} />
                      Valider qualité
                    </button>
                  </li>
                {{/if}}
                {{#if @controller.mayArchive}}
                  <li>
                    <button {{on "click" @controller.archive}} type="button">
                      <PixIcon @name="inventory" @plainIcon="true" @ariaHidden={{true}} />
                      {{t "competence.prototypes.archive"}}
                    </button>
                  </li>
                {{/if}}
                {{#if @controller.mayObsolete}}
                  <li>
                    <button {{on "click" @controller.obsolete}} type="button">
                      <PixIcon @name="delete" @plainIcon="true" @ariaHidden={{true}} />
                      {{t "competence.prototypes.obsolete"}}
                    </button>
                  </li>
                {{/if}}
              </ul>
            {{/if}}
          </div>
        {{/if}}
        {{#if @controller.mayMove}}
          <PixTooltip @id="move-prototype-tooltip" @position="top-right" @isInline={{true}}>
            <:triggerElement>
              <PixIconButton
                aria-labelledby="move-prototype-tooltip"
                @iconName="readMore"
                @triggerAction={{@controller.movePrototype}}
              />
            </:triggerElement>
            <:tooltip>Déplacer l'épreuve</:tooltip>
          </PixTooltip>
        {{/if}}
      {{/unless}}
    </:actions>
    <:default>
      <div class={{if @controller.creation " creation" ""}}>
        {{@controller.challengeTitle}}
      </div>
      <PixTag @color={{@controller.challenge.tagStatusColor}}>{{@controller.challenge.computedStatus}}</PixTag>
      {{#unless @controller.challenge.isNew}}
        <time
          class="prototype-single__updated-at"
          title="Dernière modification"
          datetime="{{@controller.lastUpdatedAtISO}}"
        >{{formatDate @controller.challenge.updatedAt}}</time>
      {{/unless}}
    </:default>
  </ChallengeHeader>
  <div class="challenge" data-testid="panel-{{@controller.elementClass}}">
    <div class="challenge-data {{@controller.elementClass}}" {{scrollTop @controller.edition}}>
      <Challenge
        @challenge={{@controller.challenge}}
        @countries={{@controller.countryList}}
        @showIllustration={{@controller.showIllustration}}
        @edition={{@controller.edition}}
        @displayAlternativeInstructionsField={{@controller.displayAlternativeInstructionsField}}
        @setDisplayAlternativeInstructionsField={{@controller.setDisplayAlternativeInstructionsField}}
        @displaySolutionToDisplayField={{@controller.displaySolutionToDisplayField}}
        @setDisplaySolutionToDisplayField={{@controller.setDisplaySolutionToDisplayField}}
        @removeIllustration={{@controller.removeIllustration}}
        @removeAttachment={{@controller.removeAttachment}}
        @invalidUrlsToConsult={{@controller.invalidUrlsToConsult}}
        @displayUrlsToConsultField={{@controller.displayUrlsToConsultField}}
        @setDisplayUrlsToConsultField={{@controller.setDisplayUrlsToConsultField}}
        @urlsToConsult={{@controller.urlsToConsult}}
        @setUrlsToConsult={{@controller.setUrlsToConsult}}
        @invalidEmbedURL={{@controller.invalidEmbedURL}}
        @checkEmbedURL={{@controller.checkEmbedURL}}
      />
    </div>
    <ul class="edition-menu">
      {{#if @controller.edition}}
        <li>
          <EditionButton
            data-test-save-challenge-button
            @class="edition-button--important"
            @action={{@controller.save}}
            @label="Enregistrer"
            @icon="check"
          />
        </li>
        <li>
          <EditionButton
            data-test-cancel-challenge-button
            @action={{@controller.cancelEdit}}
            @label="Annuler"
            @icon="close"
          />
        </li>
      {{else}}
        <li>
          <a class="edition-button" href={{@controller.challenge.previewUrl}} target="_blank">
            <PixIcon @name="eye" @plainIcon={{true}} @ariaHidden={{true}} />
            Prévisualiser
          </a>
        </li>
        <li><CopyLink @link={{@controller.challenge.previewUrl}} />
        </li>
        {{#each @controller.challenge.otherLocalizedChallenges as |localizedChallenge|}}
          <li>
            <LinkTo
              class="edition-button"
              @route={{@controller.localizedChallengeLinkRoute}}
              @models={{@controller.getLocalizedChallengeLinkModels localizedChallenge}}
            >
              <PixIcon @name="globe" @ariaHidden={{true}} />
              Version
              {{localizedChallenge.locale}}
            </LinkTo>
          </li>
        {{/each}}
        {{#if @controller.mayEdit}}
          <li>
            <EditionButton
              data-test-modify-challenge-button={{@controller.challenge.id}}
              @action={{@controller.edit}}
              @label="Modifier"
              @icon="edit"
            />
          </li>
        {{/if}}
        {{#if @controller.mayDuplicate}}
          <li>
            <EditionButton @action={{@controller.duplicate}} @label="Dupliquer" @icon="copy" />
          </li>
        {{/if}}
        {{#if @controller.mayAccessAlternatives}}
          <li>
            <EditionButton
              @class="edition-button--alternatives"
              @action={{@controller.showAlternatives}}
              @label="Déclinaisons &gt;"
              @icon="extension"
            />
          </li>
        {{/if}}
        {{#if @controller.maySwitchGenealogy}}
          <li>
            <EditionButton
              title="Inverser cette déclinaison avec le prototype"
              @action={{@controller.switchGenealogy}}
              @label="Inverser avec le prototype"
              @icon="signpost"
            />
          </li>
        {{/if}}
      {{/if}}
    </ul>
  </div>
  <ChallengeLog
    @challenge={{@controller.challenge}}
    @close={{@controller.closeChallengeLog}}
    @showModal={{@controller.displayChallengeLog}}
  />
  <Image
    @imageSrc={{@controller.popinImageSrc}}
    @close={{@controller.closeIllustration}}
    @showModal={{@controller.displayImage}}
  />
  <Changelog
    @onApprove={{@controller.changelogApprove}}
    @defaultValue={{@controller.changelogDefault}}
    @showModal={{@controller.displayChangeLog}}
  />
  <ConfirmLog
    @title={{t "common.confirm-log.save"}}
    @onApprove={{@controller.saveChallengeCallback}}
    @defaultValue={{@controller.defaultSaveChangelog}}
    @inputId="changelog-message"
    @onDeny={{@controller.closeComfirmLogPopin}}
    @content={{t "common.confirm-log.content"}}
    @label={{t "common.confirm-log.label"}}
    @showModal={{@controller.displayConfirmLog}}
  />
  {{#if @controller.mayMove}}
    <SelectLocation
      @variant="prototype"
      @onSubmit={{@controller.setSkill}}
      @title="Déplacer le prototype dans un autre acquis"
      @tube={{@controller.challenge.skill.tube}}
      @skill={{@controller.challenge.skill}}
      @close={{@controller.closeMovePrototype}}
      @showModal={{@controller.displaySelectLocation}}
    />
  {{/if}}
  {{outlet}}
</template>

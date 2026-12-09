import { PixIcon, PixTag } from '@1024pix/nebulix-ember';
import { LinkTo } from '@ember/routing';
import CopyLink from 'pixeditor/components/buttons/copy-link';
import EditionButton from 'pixeditor/components/buttons/edition-button';
import ChallengeHeader from 'pixeditor/components/competence/prototypes/challenge-header';
import LocalizedChallenge from 'pixeditor/components/form/localized-challenge';
import Confirm from 'pixeditor/components/pop-in/confirm';
import Image from 'pixeditor/components/pop-in/image';
import convertLanguageAsFlag from 'pixeditor/helpers/convert-language-as-flag';
import scrollTop from 'pixeditor/modifiers/scroll-top';
<template>
  <ChallengeHeader
    @maximized={{@controller.maximized}}
    @minimize={{@controller.minimize}}
    @maximize={{@controller.maximize}}
    @close={{@controller.close}}
  >
    <:default>
      <i
        class="{{convertLanguageAsFlag @controller.localizedChallenge.locale}} flag"
        title={{@controller.localizedChallenge.locale}}
      ></i>
      {{@controller.challengeTitle}}
      <PixTag
        @color={{@controller.localizedChallenge.tagStatusColor}}
      >{{@controller.localizedChallenge.statusText}}</PixTag>
    </:default>
  </ChallengeHeader>
  <div class="challenge">
    <div class="challenge-data {{@controller.elementClass}}" {{scrollTop false}}>
      <LocalizedChallenge
        @localizedChallenge={{@controller.localizedChallenge}}
        @edition={{@controller.edition}}
        @addIllustration={{@controller.addIllustration}}
        @removeIllustration={{@controller.removeIllustration}}
        @showIllustration={{@controller.showIllustration}}
        @addAttachment={{@controller.addAttachment}}
        @removeAttachment={{@controller.removeAttachment}}
        @checkEmbedURL={{@controller.checkEmbedURL}}
        @shouldDisplayPrimaryEmbedUrl={{@controller.shouldDisplayPrimaryEmbedUrl}}
        @invalidEmbedURL={{@controller.invalidEmbedURL}}
        @countryList={{@controller.countryList}}
        @displayUrlsToConsultField={{@controller.displayUrlsToConsultField}}
        @setDisplayUrlsToConsultField={{@controller.setDisplayUrlsToConsultField}}
        @urlsToConsult={{@controller.urlsToConsult}}
        @setUrlsToConsult={{@controller.setUrlsToConsult}}
        @helpUrlsToConsult={{@controller.helpUrlsToConsult}}
        @invalidUrlsToConsult={{@controller.invalidUrlsToConsult}}
      />
    </div>
    <ul class="edition-menu">
      {{#if @controller.edition}}
        <li>
          <EditionButton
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
        <li>
          <a class="edition-button" href={{@controller.previewUrl}} target="_blank">
            <PixIcon @name="eye" @plainIcon={{true}} @ariaHidden={{true}} />
            Prévisualiser
          </a>
        </li>
        <li>
          <CopyLink @link={{@controller.previewUrl}} />
        </li>
        <li>
          <LinkTo @route={{@controller.challengeRoute}} @models={{@controller.challengeModels}} class="edition-button">
            <PixIcon @name="globe" @ariaHidden={{true}} />
            Version originale
          </LinkTo>
        </li>
        <li>
          <a class="edition-button" href={{@controller.translationsUrl}} target="_blank" referrerpolicy="strict-origin">
            <PixIcon @name="book" @ariaHidden={{true}} />
            Traductions
          </a>
        </li>
        {{#if @controller.mayEdit}}
          <li>
            <EditionButton @action={{@controller.edit}} @label="Modifier" @icon="edit" />
          </li>
        {{/if}}
        {{#if @controller.mayChangeStatus}}
          <li>
            <EditionButton
              @action={{@controller.editStatus}}
              @label={{@controller.changeStatusButtonText}}
              @icon={{@controller.changeStatusButtonIcon}}
            />
          </li>
        {{/if}}
      {{/if}}
    </ul>
    <Confirm
      @title={{@controller.confirmTitle}}
      @content={{@controller.confirmContent}}
      @onApprove={{@controller.confirmApprove}}
      @onDeny={{@controller.confirmDeny}}
      @showModal={{@controller.displayConfirm}}
      data-testid="change-status-confirm-popin"
    />
    <Image
      @imageSrc={{@controller.localizedChallenge.illustration.url}}
      @close={{@controller.closeIllustration}}
      @showModal={{@controller.displayIllustration}}
      data-testid="display-illustration-pop-in"
    />
  </div>
</template>

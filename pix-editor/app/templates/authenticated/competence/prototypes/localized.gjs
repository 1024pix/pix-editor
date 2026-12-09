import { PixTag } from '@1024pix/nebulix-ember';
import { on } from '@ember/modifier';
import { LinkTo } from '@ember/routing';
import CopyLink from 'pixeditor/components/buttons/copy-link';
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
    <div class="ui vertical compact labeled icon menu challenge-menu">
      {{#if @controller.edition}}
        <button class="ui button item important-action" {{on "click" @controller.save}} type="button">
          <i class="save icon"></i>
          Enregistrer
        </button>
        <button class="ui button item" {{on "click" @controller.cancelEdit}} type="button">
          <i class="ban icon"></i>
          Annuler
        </button>
      {{else}}
        <a class="ui button item" href={{@controller.previewUrl}} target="_blank">
          <i class="eye icon"></i>
          Prévisualiser
        </a>
        <CopyLink @link={{@controller.previewUrl}} />
        <LinkTo @route={{@controller.challengeRoute}} @models={{@controller.challengeModels}} class="ui button item">
          <i class="globe icon"></i>
          Version originale
        </LinkTo>
        <a class="ui button item" href={{@controller.translationsUrl}} target="_blank" referrerpolicy="strict-origin">
          <i class="language icon"></i>
          Traductions
        </a>
        {{#if @controller.mayEdit}}
          <button class="ui button item" {{on "click" @controller.edit}} type="button">
            <i class="edit icon"></i>
            Modifier
          </button>
        {{/if}}
        {{#if @controller.mayChangeStatus}}
          <button class="ui button item" {{on "click" @controller.editStatus}} type="button">
            <i class="{{@controller.changeStatusButtonIcon}} icon"></i>
            {{@controller.changeStatusButtonText}}
          </button>
        {{/if}}
      {{/if}}
    </div>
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

import { on } from '@ember/modifier';
import EditionButton from 'pixeditor/components/buttons/edition-button';
import Theme from 'pixeditor/components/form/theme';
import scrollTop from 'pixeditor/modifiers/scroll-top';

<template>
  <div class="tube-header">
    <div class="ui menu">
      <div class="item header {{if @controller.creation 'creation'}}">
        {{#if @controller.creation}}
          Nouveau theme
        {{else}}
          {{@controller.theme.name}}
        {{/if}}
      </div>
      <div class="ui right menu">
        <button class="ui button icon item" type="button" title="Fermer la fenêtre" {{on "click" @controller.close}}>
          <i class="icon window close"></i>
        </button>
      </div>
    </div>
  </div>
  <div class="tube-details">
    <div class="tube-data" {{scrollTop @controller.edition}}>
      <Theme @theme={{@controller.theme}} @edition={{@controller.edition}} />
    </div>
    <ul class="edition-menu">
      {{#if @controller.edition}}
        <li>
          <EditionButton
            @class="edition-button--important"
            @action={{@controller.save}}
            @label="Enregistrer"
            @icon="check"
          />
        </li>
        <li>
          <EditionButton @action={{@controller.cancelEdit}} @label="Annuler" @icon="close" />
        </li>
      {{else}}
        {{#if @controller.mayEdit}}
          <li>
            <EditionButton @action={{@controller.edit}} @label="Modifier" @icon="edit" />
          </li>
        {{/if}}
      {{/if}}
    </ul>
  </div>
</template>

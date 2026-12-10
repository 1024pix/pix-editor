import { concat } from '@ember/helper';
import { on } from '@ember/modifier';
import and from 'ember-truth-helpers/helpers/and';
import not from 'ember-truth-helpers/helpers/not';
import EditionButton from 'pixeditor/components/buttons/edition-button';
import Tube from 'pixeditor/components/form/tube';
import SelectLocation from 'pixeditor/components/pop-in/select-location';
import scrollTop from 'pixeditor/modifiers/scroll-top';

<template>
  <div class="tube-header">
    <div class="ui menu">
      <div class="ui left menu">
        {{#if (and @controller.mayMove (not @controller.creation) (not @controller.edition))}}
          <button
            class="ui button icon item"
            type="button"
            title="Déplacer le sujet"
            {{on "click" @controller.selectCompetence}}
          >
            <i class="icon random"></i>
          </button>
        {{/if}}
      </div>
      <div class="item header {{if @controller.creation 'creation'}}">
        {{#if @controller.creation}}
          Nouveau tube de la thématique "{{@controller.tube.theme.name}}"
        {{else}}
          {{@controller.tube.name}}
        {{/if}}
      </div>
      <div class="ui right menu">
        {{#if @controller.maximized}}
          <button
            class="ui button icon item"
            type="button"
            title="Minimiser la fenêtre"
            {{on "click" @controller.minimize}}
          >
            <i class="window minimize icon"></i>
          </button>
        {{else}}
          <button
            class="ui button icon item"
            type="button"
            title="Maximiser la fenêtre"
            {{on "click" @controller.maximize}}
          >
            <i class="window maximize outline icon"></i>
          </button>
        {{/if}}
        <button class="ui button icon item" type="button" title="Fermer la fenêtre" {{on "click" @controller.close}}>
          <i class="icon window close"></i>
        </button>
      </div>
    </div>
  </div>
  <div class="tube-details">
    <div class="tube-data" {{scrollTop @controller.edition}}>
      <Tube @tube={{@controller.tube}} @edition={{@controller.edition}} @creation={{@controller.creation}} />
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
  <SelectLocation
    @variant="tube"
    @class="tube-select-competence"
    @onSubmit={{@controller.setCompetence}}
    @title={{concat "Déplacer le tube " @controller.tube.name " dans une autre thématique"}}
    @theme={{@controller.tube.theme}}
    @close={{@controller.closeSelectCompetence}}
    @showModal={{@controller.displaySelectLocation}}
  />
</template>

import EditionButton from 'pixeditor/components/buttons/edition-button';
import Input from 'pixeditor/components/field/input';
import Textarea from 'pixeditor/components/field/textarea';

<template>
  <div class="main-left competence-management">
    <div class="ui main-title">
      {{#if @controller.creation}}
        <h1 class="ui left floated header">Nouvelle compétence {{@controller.competence.code}}</h1>
      {{else}}
        <h1 class="ui left floated header">{{@controller.competence.name}}</h1>
      {{/if}}
    </div>
    <div class="competence-management__details">
      <div class="competence-management__data">
        <form action class="ui form">
          <Input
            @value={{@controller.competence.title}}
            @edition={{@controller.edition}}
            @label="Titre"
            @id="competence-title-fr"
          />
          <Textarea
            @title="Description :"
            @value={{@controller.competence.description}}
            @edition={{@controller.edition}}
            @id="competence-description-fr"
          />
          {{#unless @controller.edition}}
            <Input @value={{@controller.competence.pixId}} @title="Id" @edition={{false}} />
          {{/unless}}
        </form>
      </div>
      <ul class="edition-menu">
        {{#if @controller.mayEdit}}
          <li>
            <EditionButton @action={{@controller.edit}} @label="Modifier" @icon="edit" />
          </li>
        {{/if}}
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
        {{/if}}
      </ul>
    </div>
  </div>
</template>

import { PixIconButton } from '@1024pix/nebulix-ember';
import { on } from '@ember/modifier';
import Skills from 'pixeditor/components/list/skills';
<template>
  <div class="skill-header skill-header--centered-title">
    <h1 class="skill-header__title">
      Versions de
      {{@controller.firstSkill.name}}
    </h1>
    <PixIconButton @ariaLabel="Fermer la fenêtre" @iconName="close" @triggerAction={{@controller.close}} />
  </div>
  <div class="ui attached segment competence">
    <Skills @list={{@controller.model.sortedSkills}} />
  </div>
  <div class="ui borderless bottom attached labelled icon menu">
    {{#if @controller.mayCreateSkill}}
      <button class="ui button right item" {{on "click" @controller.newSkillVersion}} type="button">
        <i class="plus square outline icon"></i>
        Nouvelle Version
      </button>
    {{/if}}
  </div>
</template>

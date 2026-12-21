import { PixButton, PixIcon, PixTabs, PixTooltip } from '@1024pix/nebulix-ember';
import { hash } from '@ember/helper';
import { LinkTo } from '@ember/routing';
import { eq } from 'ember-truth-helpers';

<template>
  <div class="skills-tabs">
    <PixTabs @ariaLabel="Navigation">
      <LinkTo
        @route="authenticated.competence.skills"
        @model={{@competenceId}}
        @query={{hash view="production" leftMaximized=false}}
        class=""
      >
        En production
        {{#if @languageFilter}}
          <PixTooltip @id="language-filter-info" @position="right" @isLight={{true}}>
            <:triggerElement>
              <PixIcon aria-describedby="language-filter-info" @name="info" />
            </:triggerElement>
            <:tooltip>
              <table class="ui table skillSection">
                <thead>
                  <tr>
                    <th colspan="2"> Pour la langue sélectionnée</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="color warning"></td>
                    <td>L'acquis possède un des deux types de tutoriel</td>
                  </tr>
                  <tr>
                    <td class="color danger"></td>
                    <td>L'acquis ne possède pas de tutoriel</td>
                  </tr>
                </tbody>
              </table>
            </:tooltip>
          </PixTooltip>
        {{/if}}
      </LinkTo>
      <LinkTo
        @route="authenticated.competence.skills"
        @model={{@competenceId}}
        @query={{hash view="workbench" leftMaximized=false}}
      >
        Atelier
      </LinkTo>
      <LinkTo
        @route="authenticated.competence.skills"
        @model={{@competenceId}}
        @query={{hash view="draft" leftMaximized=false}}
      >
        En construction
      </LinkTo>
    </PixTabs>
    {{#if (eq @view "production")}}
      <PixButton @triggerAction={{@shareSkills}} @iconBefore="upload">
        Exporter
      </PixButton>
    {{/if}}
  </div>
</template>

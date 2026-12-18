import { PixBreadcrumb, PixButtonLink } from '@1024pix/nebulix-ember';
import { service } from '@ember/service';
import Component from '@glimmer/component';
import t from 'ember-intl/helpers/t';
import DraftModuleDiff from 'pixeditor/components/modules/draft-module-diff';
import ModuleEmptyNeutralFeedbackErrors from 'pixeditor/components/modules/empty-neutral-feedback-errors';
import ModuleForm from 'pixeditor/components/modules/module-form';
import ModuleNotification from 'pixeditor/components/modules/module-notification';
import PlayModuleButtons from 'pixeditor/components/modules/play-module-buttons';
import ModuleValidationErrors from 'pixeditor/components/modules/validation-errors';
import ModuleValidationSuccess from 'pixeditor/components/modules/validation-success';
import formatDateTime from 'pixeditor/helpers/format-date-time';

export default class DraftModule extends Component {
  @service intl;
  @service access;

  get mayDisplayEditDraftButton() {
    return this.access.mayCreateOrEditModule();
  }

  get hasValidationErrors() {
    return !this.args.model.draftModule.hasBeenValidated && this.validationErrors?.length > 0;
  }

  get validationErrors() {
    const draftModule = this.args.model.draftModule;
    return draftModule.displayedValidationErrors;
  }

  get links() {
    return [
      {
        route: 'authenticated.modules.workbench',
        label: this.intl.t('modules.breadcrumb.workbench.label'),
      },
      {
        label: this.intl.t('modules.breadcrumb.draft-module.label'),
      },
    ];
  }

  get hasNeutralFeedbackErrors() {
    return this.args.model.draftModule.elementsWithEmptyNeutralFeedbackDiagnosis.length > 0;
  }

  <template>
    <header class="module__header">
      <div>
        <PixBreadcrumb class="module-header__breadcrumb" @links={{this.links}} />

        <div class="module-header__information">
          <h1 class="module-header__title">{{@model.draftModule.internalTitle}}</h1>
          <div class="module-header__tag module-header__tag--yellow">
            &#9679;
            {{t "modules.draft-module.information-tag"}}
          </div>
          <p class="draft-module-header__last-modified-at"><span
              class="draft-module-header__last-modified-at--bullet"
            >&#65372;</span>
            {{t "modules.draft-module.last-modification"}}
            {{#if @model.draftModule.modifiedBy}}
              {{t "modules.draft-module.modifiedBy" modifiedBy=@model.draftModule.modifiedBy}}
            {{/if}}
            {{t "modules.draft-module.date"}}
            {{formatDateTime @model.draftModule.updatedAt}}
          </p>
        </div>
      </div>

      <div class="page-actions">
        <PlayModuleButtons @module={{@model.draftModule}} />

        {{#if this.mayDisplayEditDraftButton}}
          <PixButtonLink
            @route="authenticated.modules.edit-draft-module"
            @model={{@model.draftModule.id}}
            class="pix-button-link-with-icon white-font"
            @iconBefore="edit"
          >
            {{t "modules.draft-module.edit"}}
          </PixButtonLink>
        {{/if}}
      </div>
    </header>
    <main class="page-body">
      <section class="page-section module-form">
        <ModuleNotification @module={{@model.draftModule}} />
        {{#if this.hasValidationErrors}}
          <ModuleValidationErrors @validationErrors={{this.validationErrors}} />
        {{else}}
          <ModuleValidationSuccess @draftModule={{@model.draftModule}} />
        {{/if}}

        {{#if this.hasNeutralFeedbackErrors}}
          <ModuleEmptyNeutralFeedbackErrors
            @elementsWithError={{@model.draftModule.elementsWithEmptyNeutralFeedbackDiagnosis}}
          />
        {{/if}}

        {{#if @model.draftModule.isEditionDraft}}
          <DraftModuleDiff @draftModule={{@model.draftModule}} @htmlDiff={{@model.draftModuleDiff.htmlDiff}} />
        {{else}}
          <ModuleForm @module={{@model.draftModule}} @readonly={{true}} />
        {{/if}}
      </section>
    </main>
  </template>
}

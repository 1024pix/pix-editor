import { PixBreadcrumb } from '@1024pix/nebulix-ember';
import { service } from '@ember/service';
import Component from '@glimmer/component';
import t from 'ember-intl/helpers/t';
import CreateModuleButton from 'pixeditor/components/modules/create-module-button';
import DuplicateModuleButton from 'pixeditor/components/modules/duplicate-module-button';
import ModuleEmptyNeutralFeedbackErrors from 'pixeditor/components/modules/empty-neutral-feedback-errors';
import ModuleForm from 'pixeditor/components/modules/module-form';
import ModuleNotification from 'pixeditor/components/modules/module-notification';
import PlayModuleButtons from 'pixeditor/components/modules/play-module-buttons';
import formatDateTime from 'pixeditor/helpers/format-date-time';

export default class ProductionModule extends Component {
  @service intl;

  get links() {
    return [
      {
        route: 'authenticated.modules.production',
        label: this.intl.t('modules.breadcrumb.production.label'),
      },
      {
        label: this.intl.t('modules.breadcrumb.production-module.label'),
      },
    ];
  }

  get hasNeutralFeedbackErrors() {
    return this.args.model.module.elementsWithEmptyNeutralFeedbackDiagnosis.length > 0;
  }

  <template>
    <header class="module__header">
      <div>
        <PixBreadcrumb class="module-header__breadcrumb" @links={{this.links}} />

        <div class="module-header__information">
          <h1 class="module-header__title">{{@model.module.internalTitle}}</h1>
          <div class="module-header__tag module-header__tag--blue">
            &#9679;
            {{t "modules.production-module.information-tag"}}
          </div>
          <p class="module-header__publication-information">
            <span class="module-header__publication-information--bullet">&#65372;</span>
            {{t "modules.production-module.publication"}}
            {{#if @model.module.publishedBy}}
              {{t "modules.production-module.published-by" publishedBy=@model.module.publishedBy}}
            {{/if}}
            {{t "modules.production-module.date"}}
            {{formatDateTime @model.module.updatedAt}}
          </p>
        </div>
      </div>
      <div class="page-actions">
        <DuplicateModuleButton @module={{@model.module}} />

        <PlayModuleButtons @module={{@model.module}} />

        <CreateModuleButton @module={{@model.module}} />
      </div>
    </header>
    <main class="page-body">
      <section class="page-section module-form">
        <ModuleNotification @module={{@model.module}} />

        {{#if this.hasNeutralFeedbackErrors}}
          <ModuleEmptyNeutralFeedbackErrors
            @elementsWithError={{@model.module.elementsWithEmptyNeutralFeedbackDiagnosis}}
          />
        {{/if}}

        <ModuleForm @module={{@model.module}} @readonly={{true}} />
      </section>
    </main>
  </template>
}

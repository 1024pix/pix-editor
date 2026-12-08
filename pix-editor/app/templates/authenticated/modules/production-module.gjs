import { PixBreadcrumb } from '@1024pix/nebulix-ember';
import { inject as service } from '@ember/service';
import Component from '@glimmer/component';
import t from 'ember-intl/helpers/t';
import CreateModuleButton from 'pixeditor/components/modules/create-module-button';
import DuplicateModuleButton from 'pixeditor/components/modules/duplicate-module-button';
import ModuleForm from 'pixeditor/components/modules/module-form';
import ModuleNotification from 'pixeditor/components/modules/module-notification';
import PlayModuleButtons from 'pixeditor/components/modules/play-module-buttons';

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
          {{#if @model.module.publishedBy}}
            <p class="module-header__published-by">
              <span class="module-header__published-by--bullet">&#65372;</span>
              {{t "modules.production-module.published-by" publishedBy=@model.module.publishedBy}}
            </p>
          {{/if}}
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
        <ModuleForm @module={{@model.module}} @readonly={{true}} />
      </section>
    </main>
  </template>
}

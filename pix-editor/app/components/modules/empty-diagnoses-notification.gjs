import { PixIcon } from '@1024pix/nebulix-ember';
import { on } from '@ember/modifier';
import { action } from '@ember/object';
import { service } from '@ember/service';
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import t from 'ember-intl/helpers/t';
import { findQcuDiscoveriesWithEmptyNeutralDiagnosis } from 'pixeditor/utils/empty-diagnoses';

export default class EmptyDiagnosesNotification extends Component {
  @service intl;

  @tracked isOpen = false;

  get elements() {
    return findQcuDiscoveriesWithEmptyNeutralDiagnosis(this.args.module?.sections);
  }

  get count() {
    return this.elements.length;
  }

  @action
  handleToggle(event) {
    this.isOpen = event.target.open;
  }

  get buttonInformation() {
    return this.isOpen
      ? {
          label: this.intl.t('modules.components.empty-diagnoses-notification.collapse'),
          icon: 'chevronTop',
        }
      : {
          label: this.intl.t('modules.components.empty-diagnoses-notification.expand', { count: this.count }),
          icon: 'chevronBottom',
        };
  }

  <template>
    {{#if this.count}}
      <details class="module-empty-diagnoses" {{on "toggle" this.handleToggle}}>
        <summary class="module-empty-diagnoses__summary" aria-expanded={{if this.isOpen "true" "false"}}>
          <span class="module-empty-diagnoses__title-container">
            <PixIcon @ariaHidden={{true}} @name="warning" @plainIcon={{true}} />
            <span class="module-empty-diagnoses__title">
              <span>{{t "modules.components.empty-diagnoses-notification.title" count=this.count}}</span>
              <span>{{t "modules.components.empty-diagnoses-notification.information"}}</span>
            </span>
          </span>

          <span class="module-empty-diagnoses__toggle-label">
            {{this.buttonInformation.label}}
            <PixIcon @ariaHidden={{true}} @name="{{this.buttonInformation.icon}}" />
          </span>
        </summary>

        <ul class="module-empty-diagnoses__content">
          {{#each this.elements as |element|}}
            <li class="module-empty-diagnoses__item">
              <span class="module-empty-diagnoses__item-label">{{t
                  "modules.components.empty-diagnoses-notification.element-id"
                }}</span>
              {{element.elementId}}
            </li>
          {{/each}}
        </ul>
      </details>
    {{/if}}
  </template>
}

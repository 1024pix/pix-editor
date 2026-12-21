import { PixIcon } from '@1024pix/nebulix-ember';
import { service } from '@ember/service';
import Component from '@glimmer/component';
import t from 'ember-intl/helpers/t';

export default class ModuleEmptyNeutralFeedbackErrors extends Component {
  @service intl;

  get numberOfRelevantElements() {
    return this.args.elementsWithError.length;
  }

  get buttonInformation() {
    return this.isOpen
      ? {
          label: this.intl.t('modules.components.validation-errors.collapse'),
          icon: 'chevronTop',
        }
      : {
          label: this.intl.t('modules.components.empty-neutral-feedback-errors.expand', {
            count: this.numberOfRelevantElements,
          }),
          icon: 'chevronBottom',
        };
  }

  <template>
    <details class="module-empty-feedback-errors">
      <summary class="module-empty-feedback-errors__summary">
        <span class="module-empty-feedback-errors-summary__title-container">
          <span class="module-empty-feedback-errors-summary__title">
            <span>
              {{t "modules.components.empty-neutral-feedback-errors.title" count=this.numberOfRelevantElements}}
            </span>
            <span>{{t "modules.components.empty-neutral-feedback-errors.subtitle"}}</span>
          </span>
        </span>

        <span class="module-empty-feedback-errors__toggle-label">
          {{this.buttonInformation.label}}
          <PixIcon @ariaHidden={{true}} @name="{{this.buttonInformation.icon}}" />
        </span>
      </summary>

      <ul class="module-empty-feedback-errors__content">
        {{#each @elementsWithError as |item|}}
          <li class="module-empty-feedback-errors__item">
            <span class="module-empty-feedback-errors__item-line">ID de l’élément: </span>
            {{item.elementId}}
          </li>
        {{/each}}
      </ul>
    </details>
  </template>
}

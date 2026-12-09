import { PixButton } from '@1024pix/nebulix-ember';
import { action } from '@ember/object';
import { service } from '@ember/service';
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';
import t from 'ember-intl/helpers/t';

export default class DuplicateModuleButton extends Component {
  @service access;
  @service intl;
  @service notifications;
  @service router;

  @tracked isLoading = false;

  get shouldDisplay() {
    return this.access.mayCreateOrEditModule();
  }

  get ariaLabel() {
    return this.intl.t('modules.components.duplicate-module-button.aria-label', {
      title: this.args.module.internalTitle,
    });
  }

  @action async duplicate() {
    this.isLoading = true;
    try {
      const duplicatedDraftModule = await this.args.module.duplicate();
      this.router.transitionTo('authenticated.modules.draft-module', duplicatedDraftModule.id);
    } catch {
      this.notifications.sendError(this.intl.t('modules.components.duplicate-module-button.error'));
    } finally {
      this.isLoading = false;
    }
  }

  <template>
    {{#if this.shouldDisplay}}
      <PixButton
        @triggerAction={{this.duplicate}}
        @variant="secondary"
        @iconBefore="copy"
        @isLoading={{this.isLoading}}
        @loadingColor="grey"
        aria-label={{this.ariaLabel}}
      >
        {{t "modules.components.duplicate-module-button.duplicate"}}
      </PixButton>
    {{/if}}
  </template>
}

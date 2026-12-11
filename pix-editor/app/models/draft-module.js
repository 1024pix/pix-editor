import { service } from '@ember/service';
import { attr, belongsTo } from '@ember-data/model';
import { findQcuDiscoveriesWithEmptyNeutralDiagnosis } from 'pixeditor/utils/empty-diagnoses';

import BaseModule from './base-module';

export default class DraftModule extends BaseModule {
  @service intl;

  @belongsTo('module', { inverse: 'draftModule', async: true }) module;
  @belongsTo('draft-module-diff', { inverse: null, async: true }) diff;

  @attr hasBeenValidated;
  @attr validationErrors;
  @attr modifiedBy;

  get isDraft() {
    return true;
  }

  get displayedValidationErrors() {
    return this.displayedValidationErrorsFor(this.sections);
  }

  get hasDisplayedValidationErrors() {
    return this.hasDisplayedValidationErrorsFor(this.sections);
  }

  displayedValidationErrorsFor(sections) {
    return [...(this.validationErrors ?? []), ...this._emptyNeutralDiagnosisErrors(sections)];
  }

  hasDisplayedValidationErrorsFor(sections) {
    const hasApiValidationErrors = !this.hasBeenValidated && this.validationErrors?.length > 0;
    return hasApiValidationErrors || this._emptyNeutralDiagnosisErrors(sections).length > 0;
  }

  _emptyNeutralDiagnosisErrors(sections) {
    return findQcuDiscoveriesWithEmptyNeutralDiagnosis(sections).map(({ elementId }) => ({
      message: this.intl.t('modules.components.validation-errors.empty-neutral-diagnosis', { elementId }),
      isSchemaError: false,
    }));
  }

  get moduleId() {
    return this.belongsTo('module').id();
  }

  get belongsToModule() {
    return !!this.moduleId;
  }

  get isEditionDraft() {
    return this.belongsToModule;
  }

  async publish() {
    try {
      const module = await this.store.queryRecord(
        'module',
        { draftModuleId: this.id },
        { adapterOptions: { publish: true } },
      );
      this.store.unloadRecord(this);
      return module;
    } catch (error) {
      await this.reload();
      throw error;
    }
  }
}

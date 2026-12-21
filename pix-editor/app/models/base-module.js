import Model, { attr } from '@ember-data/model';

const visibilityForDisplay = {
  public: 'Public',
  private: 'Privé',
};

const levelForDisplay = {
  novice: 'Novice',
  independent: 'Indépendant',
  advanced: 'Avancé',
  expert: 'Expert',
};

export default class BaseModule extends Model {
  @attr shortId;
  @attr internalTitle;
  @attr title;
  @attr isBeta;
  @attr slug;
  @attr visibility;
  @attr details;
  @attr sections;
  @attr glossary;
  @attr url;
  @attr previewUrl;
  @attr updatedAt;

  get visibilityForDisplay() {
    return visibilityForDisplay[this.visibility] ?? this.visibility;
  }

  get levelForDisplay() {
    return levelForDisplay[this.details.level] ?? this.details.level;
  }

  get isDraft() {
    throw new TypeError('isDraft must be overriden');
  }

  get isEditionDraft() {
    throw new TypeError('isEditionDraft must be overriden');
  }

  get elementsWithEmptyNeutralFeedbackDiagnosis() {
    const result = [];

    for (const section of this.sections ?? []) {
      for (const grain of section.grains ?? []) {
        for (const element of _elementsOfGrain(grain)) {
          if (element.type === 'qcu-discovery') {
            if (
              element.neutralFeedback?.diagnosis === '<p>&nbsp;</p>' ||
              element.neutralFeedback?.diagnosis.trim() === ''
            ) {
              result.push({ elementId: element.id });
            }
          }
        }
      }
    }

    return result;
  }
}

function _elementsOfGrain(grain) {
  const elements = [];
  for (const component of grain.components ?? []) {
    if (component.type === 'element' && component.element) {
      elements.push(component.element);
    } else if (component.type === 'stepper') {
      for (const step of component.steps ?? []) {
        elements.push(...(step.elements ?? []));
      }
    }
  }
  return elements;
}

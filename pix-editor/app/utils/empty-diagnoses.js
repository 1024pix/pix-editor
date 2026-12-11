const MEDIA_SELECTOR = 'img, video, audio, iframe, svg, object, embed';

export function isEmptyHtml(html) {
  if (typeof html !== 'string' || html.trim() === '') {
    return true;
  }

  const document = new DOMParser().parseFromString(html, 'text/html');
  if (document.body.querySelector(MEDIA_SELECTOR)) {
    return false;
  }
  return document.body.textContent.replace(/[\s\u200B]/g, '') === '';
}

export function findQcuDiscoveriesWithEmptyNeutralDiagnosis(sections = []) {
  const result = [];

  for (const section of sections ?? []) {
    for (const grain of section.grains ?? []) {
      for (const element of _elementsOfGrain(grain)) {
        if (element.type === 'qcu-discovery' && isEmptyHtml(element.neutralFeedback?.diagnosis)) {
          result.push({ elementId: element.id });
        }
      }
    }
  }

  return result;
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

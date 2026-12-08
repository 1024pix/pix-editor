import { action } from '@ember/object';
import Component from '@glimmer/component';
import Slider from 'pixeditor/components/slider';

const MAX_LEVEL = 8;

export default class LocalizedFrameworkTube extends Component {
  get valueText() {
    if (this.args.value === 0) return 'Non traduisible';
    return `Niveau ${this.args.value} sur ${MAX_LEVEL}`;
  }

  @action
  updateMaxLevel(level) {
    this.args.updateMaxLevel(this.args.tube.id, level);
  }

  <template>
    <Slider
      class="localized-framework-tube-slider"
      @label="Niveau max du sujet {{@tube.name}}"
      @value={{@value}}
      @max={{MAX_LEVEL}}
      @valueText={{this.valueText}}
      @onChange={{this.updateMaxLevel}}
    />
  </template>
}

import { uniqueId } from '@ember/helper';
import { on } from '@ember/modifier';
import { action } from '@ember/object';
import { htmlSafe } from '@ember/template';
import Component from '@glimmer/component';
import { tracked } from '@glimmer/tracking';

const MIN_VALUE = 0;
const PRIMARY_BUTTON = 1;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export default class Slider extends Component {
  inputId = uniqueId();
  draggedInput = null;
  @tracked draggedValueRatio = null;

  get steps() {
    return Array.from({ length: this.args.max + 1 });
  }

  get isDragging() {
    return this.draggedValueRatio !== null;
  }

  get displayedValueRatio() {
    return this.draggedValueRatio ?? this.args.value / this.args.max;
  }

  get sliderClass() {
    const classes = ['slider'];
    if (this.args.value === MIN_VALUE) classes.push('slider--at-minimum');
    if (this.isDragging) classes.push('slider--dragging');
    return classes.join(' ');
  }

  get valueRatioStyle() {
    return htmlSafe(`--value-ratio: ${this.displayedValueRatio};`);
  }

  willDestroy() {
    super.willDestroy(...arguments);
    this.stopDrag();
  }

  @action
  selectInputValue(event) {
    this.selectValue(Number(event.target.value));
  }

  @action
  startDragWhenPressed(event) {
    if (this.isDragging || event.buttons !== PRIMARY_BUTTON) return;
    this.draggedInput = event.currentTarget;
    window.addEventListener('pointermove', this.followPointer);
    window.addEventListener('pointerup', this.stopDrag);
    window.addEventListener('pointercancel', this.stopDrag);
    this.followPointer(event);
  }

  @action
  followPointer(event) {
    const { left, width, height: thumbWidth } = this.draggedInput.getBoundingClientRect();
    this.draggedValueRatio = clamp((event.clientX - left - thumbWidth / 2) / (width - thumbWidth), 0, 1);
    this.selectValue(Math.round(this.draggedValueRatio * this.args.max));
  }

  @action
  stopDrag() {
    window.removeEventListener('pointermove', this.followPointer);
    window.removeEventListener('pointerup', this.stopDrag);
    window.removeEventListener('pointercancel', this.stopDrag);
    this.draggedInput = null;
    this.draggedValueRatio = null;
  }

  selectValue(value) {
    if (value === this.args.value) return;
    this.args.onChange(value);
  }

  <template>
    <div class={{this.sliderClass}} style={{this.valueRatioStyle}} ...attributes>
      <label for={{this.inputId}} class="sr-only">{{@label}}</label>
      <div class="slider__track" aria-hidden="true">
        <div class="slider__ticks">
          {{#each this.steps}}
            <span class="slider__tick"></span>
          {{/each}}
        </div>
        <div class="slider__fill"></div>
        <div class="slider__thumb">{{@value}}</div>
      </div>
      <input
        id={{this.inputId}}
        class="slider__input"
        type="range"
        min={{MIN_VALUE}}
        max={{@max}}
        step="1"
        value={{@value}}
        aria-valuetext={{@valueText}}
        {{on "input" this.selectInputValue}}
        {{on "pointermove" this.startDragWhenPressed}}
      />
    </div>
  </template>
}

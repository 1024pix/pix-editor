import { PixIcon } from '@1024pix/nebulix-ember';
import { on } from '@ember/modifier';

<template>
  <button class="edition-button {{@class}}" {{on "click" @action}} type="button" ...attributes>
    <PixIcon @name={{@icon}} @plainIcon={{true}} @ariaHidden={{true}} />
    {{@label}}
  </button>
</template>

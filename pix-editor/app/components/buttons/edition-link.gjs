import { PixIcon } from '@1024pix/nebulix-ember';

<template>
  <a class="edition-link" href={{@href}} target="_blank" ...attributes>
    <PixIcon @name={{@icon}} @plainIcon={{true}} @ariaHidden={{true}} />
    {{@label}}
  </a>
</template>

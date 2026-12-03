import { PixButton, PixModal } from '@1024pix/nebulix-ember';
<template>
  <PixModal @title="Déconnexion" @onCloseButtonClick={{@onDeny}} @showModal={{@showModal}} @variant="orga">
    <:content>
      <p data-test-logout-message>Voulez-vous vraiment vous déconnecter ?</p>
    </:content>
    <:footer>
      <PixButton
        data-test-logout-cancel-button
        @variant="secondary"
        @isBorderVisible={{true}}
        @triggerAction={{@onDeny}}
      >
        Non
      </PixButton>
      <PixButton data-test-logout-ok-button @triggerAction={{@onConfirm}}>
        Oui
      </PixButton>
    </:footer>
  </PixModal>
</template>

// WORKAROUND: monaco-editor loads asynchronously, outside of Ember's settled state: wait for it before interacting with the page or tearing down the app
export async function waitForMonacoEditorToSettle() {
  await new Promise((resolve) => setTimeout(resolve, 100));
}

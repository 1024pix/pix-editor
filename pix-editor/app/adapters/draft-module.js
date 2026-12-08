import ApplicationAdapter from './application';

export default class DraftModuleAdapter extends ApplicationAdapter {
  queryRecord(store, type, query, options) {
    if (options.adapterOptions?.duplicate) {
      const url = `${this.buildURL('module', query.moduleId)}/duplicate`;
      return this.ajax(url, 'POST');
    }
    return super.queryRecord(store, type, query, options);
  }
}

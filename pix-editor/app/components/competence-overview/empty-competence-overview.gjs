import { PixButtonLink, PixNotificationAlert } from '@1024pix/nebulix-ember';
import { hash } from '@ember/helper';
import Component from '@glimmer/component';

export default class EmptyCompetenceOverview extends Component {
  get isCompetenceUntranslatable() {
    const lfts = this.args.localizedFrameworkTubes ?? [];
    return lfts.every(({ maxLevel }) => maxLevel === 0);
  }

  <template>
    {{#if this.isCompetenceUntranslatable}}
      <PixNotificationAlert @withIcon={{true}} @type="warning">
        Aucun sujet de cette compétence n'est actuellement traduisible. Vérifiez les paramètres du
        <PixButtonLink
          @variant="tertiary"
          @route="authenticated.v2.localized-framework"
          @model={{@competenceId}}
          @query={{hash locale=@locale}}
          style="display: inline;"
        >
          cadre de traduction
        </PixButtonLink>.
      </PixNotificationAlert>
    {{else}}
      <PixNotificationAlert @withIcon={{true}} @type="info">
        Aucun sujet en production. Vérifiez qu'il existe bien une épreuve de statut "validé qualité" sur cette
        compétence
      </PixNotificationAlert>
    {{/if}}
  </template>
}

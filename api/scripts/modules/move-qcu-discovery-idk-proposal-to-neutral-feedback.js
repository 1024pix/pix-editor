import { moveQcuDiscoveryIDontKnowProposalToNeutralFeedback } from './transforms/move-qcu-discovery-idk-proposal-to-neutral-feedback.js';
import { runModulesTransform } from './helpers/run-modules-transform.js';
import { Script } from '../../lib/application/scripts/script.js';
import { ScriptRunner } from '../../lib/application/scripts/script-runner.js';

export class MoveQcuDiscoveryIDontKnowProposalToNeutralFeedbackScript extends Script {
  constructor() {
    super({
      description: 'Script pour déplacer le feedback de la proposition "Je ne sais pas" dans l\'attribut neutralFeedback des modules et des brouillons et supprimer la proposition derrière',
      permanent: false,
      options: {
        dryRun: {
          type: 'boolean',
          describe: 'If true, it does not perform any update.',
          default: true,
        },
        userId: {
          type: 'number',
          describe: 'Id de l\'utilisateur "BOT Devcomp" enregistré comme auteur des modifications.',
          demandOption: true,
        },
      },
    });
  }

  async handle({ options, logger }) {
    await runModulesTransform({ transform: moveQcuDiscoveryIDontKnowProposalToNeutralFeedback, options, logger });
  }
}

await ScriptRunner.execute(import.meta.url, MoveQcuDiscoveryIDontKnowProposalToNeutralFeedbackScript);

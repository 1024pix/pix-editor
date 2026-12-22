import { addStateAndIsSolutionInQcuDiscovery } from './transforms/add-state-and-is-solution-in-qcu-discovery.js';
import { runModulesTransform } from './helpers/run-modules-transform.js';
import { Script } from '../../lib/application/scripts/script.js';
import { ScriptRunner } from '../../lib/application/scripts/script-runner.js';

export class addStateAndIsSolutionInQCUDiscoveryScript extends Script {
  constructor() {
    super({
      description: 'Script pour ajouter une propriété isSolution pour chaque proposal et un state pour chaque feedback',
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
    await runModulesTransform({ transform: addStateAndIsSolutionInQcuDiscovery, options, logger });
  }
}

await ScriptRunner.execute(import.meta.url, addStateAndIsSolutionInQCUDiscoveryScript);

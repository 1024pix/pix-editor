import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';

import { audioElementSchema } from '../../../../../lib/application/modules/validation/element/audio-schema.js';
import { customDraftElementSchema } from '../../../../../lib/application/modules/validation/element/custom-draft-element-schema.js';
import { customElementSchema } from '../../../../../lib/application/modules/validation/element/custom-element-schema.js';
import { downloadElementSchema } from '../../../../../lib/application/modules/validation/element/download-schema.js';
import { embedElementSchema } from '../../../../../lib/application/modules/validation/element/embed-schema.js';
import { flashcardsElementSchema } from '../../../../../lib/application/modules/validation/element/flashcards-schema.js';
import { imageElementSchema } from '../../../../../lib/application/modules/validation/element/image-schema.js';
import { qabElementSchema } from '../../../../../lib/application/modules/validation/element/qab-schema.js';
import { qcmDeclarativeElementSchema } from '../../../../../lib/application/modules/validation/element/qcm-declarative-schema.js';
import { qcmElementSchema } from '../../../../../lib/application/modules/validation/element/qcm-schema.js';
import { qcuDeclarativeElementSchema } from '../../../../../lib/application/modules/validation/element/qcu-declarative-schema.js';
import {
  NEUTRAL_STATE,
  qcuDiscoveryElementSchema,
  SOLUTION_STATES,
} from '../../../../../lib/application/modules/validation/element/qcu-discovery-schema.js';
import { qcuElementSchema } from '../../../../../lib/application/modules/validation/element/qcu-schema.js';
import {
  blockInputSchema,
  blockSelectSchema,
  qrocmElementSchema,
} from '../../../../../lib/application/modules/validation/element/qrocm-schema.js';
import { separatorElementSchema } from '../../../../../lib/application/modules/validation/element/separator-schema.js';
import { shortVideoElementSchema } from '../../../../../lib/application/modules/validation/element/short-video-schema.js';
import { textElementSchema } from '../../../../../lib/application/modules/validation/element/text-schema.js';
import { videoElementSchema } from '../../../../../lib/application/modules/validation/element/video-schema.js';
import {
  componentStepperSchema,
  grainSchema,
  moduleSchema,
} from '../../../../../lib/application/modules/validation/module-schema.js';

describe('Unit | Application | Modules | Validation | Module validation', function() {
  describe('when element has a valid structure', function() {
    describe('when element is a custom element', function() {
      it('should validate sample custom message-conversation structure', async function() {
        try {
          const sample = {
            id: randomUUID(),
            type: 'custom',
            title: 'Mon POI',
            instruction: 'Hello world',
            functionalInstruction: 'Lire la conversation',
            tagName: 'message-conversation',
            props: {
              conversationTitle: 'Conversation entre Naomi et Mickaël à propos d’une adresse mail',
              messages: [
                {
                  userName: 'Naomi',
                  direction: 'outgoing',
                  type: 'Texte',
                  content: 'Salut, tu peux me redonner ton adresse mail stp ? 😇',
                },
                {
                  userName: 'Mickaël',
                  direction: 'incoming',
                  type: 'Texte',
                  content: 'Oui, c’est mickael.aubert123#laposte.net',
                },
                {
                  userName: 'Naomi',
                  direction: 'outgoing',
                  type: 'Texte',
                  content: 'T’es sûr ? 😬',
                },
                {
                  userName: 'Naomi',
                  direction: 'outgoing',
                  type: 'Texte',
                  content: 'Tu veux dire mickael.aubert123@laposte.net',
                },
                {
                  userName: 'Mickaël',
                  direction: 'incoming',
                  type: 'Texte',
                  content: 'Ah oui désolé ! 😣',
                },
                {
                  userName: 'Mickaël',
                  direction: 'incoming',
                  type: 'Texte',
                  content: 'comment tu as su ? ',
                },
                {
                  userName: 'Naomi',
                  direction: 'outgoing',
                  type: 'Texte',
                  content: 'Dans une adresse mail, il y a toujours le symbole arobase !',
                },
              ],
            },
          };

          await customElementSchema.validateAsync(sample, { abortEarly: false });
        } catch (joiError) {
          expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
        }
      });
    });

    it('should validate sample custom-draft structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'custom-draft',
          title: 'Echange de mails',
          url: 'https://1024pix.github.io/atelier-contenus/pixmail-alert_avast_b.html',
          instruction: '<p>Vous participez à un échange de mail.</p>',
          height: 400,
        };

        await customDraftElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample download structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'download',
          files: [
            {
              url: 'https://assets.pix.org/modules/placeholder-image.svg',
              format: '.svg',
            },
          ],
        };

        await downloadElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample embed structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'embed',
          isCompletionRequired: true,
          title: 'Simulateur de visioconférence - micro ouvert',
          url: 'https://epreuves.pix.fr/visio/visio.html?mode=modulix-didacticiel',
          instruction:
            '<p>Vous participez à la visioconférence ci-dessous.</p><p>Il y a du bruit à côté de vous.</p><p>Coupez le son de votre micro pour ne pas déranger vos interlocuteurs.</p>',
          solution: 'toto',
          height: 600,
        };

        await embedElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample flashcard structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'flashcards',
          title: "Introduction à l'adresse e-mail",
          instruction: '<p>...</p>',
          introImage: { url: 'https://example.org/image.jpeg' },
          cards: [
            {
              id: randomUUID(),
              recto: {
                image: { url: 'https://example.org/image.jpeg' },
                text: "A quoi sert l'arobase dans mon adresse email ?",
              },
              verso: {
                image: { url: 'https://example.org/image.jpeg' },
                text: "Parce que c'est joli",
              },
            },
            {
              id: randomUUID(),
              recto: {
                image: { url: '' },
                text: "A quoi sert l'apostrophe typographique ?",
              },
              verso: {
                image: { url: '' },
                text: "Parce que c'est joli",
              },
            },
          ],
        };

        await flashcardsElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample image structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'image',
          url: 'https://assets.pix.org/modules/placeholder-image.svg',
          alt: '',
          alternativeText: '',
          maxWidth: 400,
        };

        await imageElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    describe('when image maxWidth is valid', function() {
      [
        ['zero', 0],
        ['a positive integer', 1],
        ['the maximum allowed value', 700],
      ].forEach(([caseName, maxWidth]) => {
        it(`should validate when maxWidth is ${caseName}`, async function() {
          const sample = {
            id: randomUUID(),
            type: 'image',
            url: 'https://assets.pix.org/modules/placeholder-image.svg',
            alt: '',
            alternativeText: '',
            maxWidth,
          };

          try {
            await imageElementSchema.validateAsync(sample, { abortEarly: false });
          } catch (joiError) {
            expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
          }
        });
      });
    });

    describe('when image maxWidth is invalid', function() {
      [
        ['missing', undefined],
        ['a non numeric value', 'abc'],
        ['an empty string', ''],
        ['a numeric string', '400'],
        ['a negative value', -1],
        ['a value above the maximum', 701],
      ].forEach(([caseName, maxWidth]) => {
        it(`should throw when maxWidth is ${caseName}`, async function() {
          const sample = {
            id: randomUUID(),
            type: 'image',
            url: 'https://assets.pix.org/modules/placeholder-image.svg',
            alt: '',
            alternativeText: '',
            maxWidth,
          };

          try {
            await imageElementSchema.validateAsync(sample, { abortEarly: false });
            throw new Error('Joi validation should have thrown');
          } catch (joiError) {
            expect(joiError.details.some((detail) => detail.path.includes('maxWidth'))).to.equal(true);
          }
        });
      });
    });

    it('should validate sample qab structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'qab',
          instruction:
            '<p><strong>Maintenant, entraînez-vous sur des exemples concrets !</strong> </p> <p> Pour chaque exemple, choisissez si l’affirmation est <strong>vraie</strong> ou <strong>fausse</strong>.</p>',
          cards: [
            {
              id: randomUUID(),
              image: {
                url: 'https://assets.pix.org/modules/bac-a-sable/boules-de-petanque.jpg',
                altText: 'Plusieurs boules de pétanques',
              },
              text: 'Les boules de pétanques sont creuses ?',
              proposalA: 'Vrai',
              proposalB: 'Faux',
              solution: 'A',
            },
            {
              id: randomUUID(),
              text: 'Les chiens ne transpirent pas.',
              proposalA: 'Vrai',
              proposalB: 'Faux',
              solution: 'B',
            },
            {
              id: randomUUID(),
              image: {
                url: 'https://example.net/',
                altText: '',
              },
              text: 'Les dauphins sont des poissons.',
              proposalA: 'Vrai',
              proposalB: 'Faux',
              solution: 'B',
            },
          ],
          feedback: { diagnosis: '<p>Continuez comme ça !</p>' },
        };

        await qabElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample qcm structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'qcm',
          instruction: '<p>Une question à choix multiples ?</p>',
          proposals: Array.from(Array(3)).map((_, i) => ({
            id: `${i + 1}`,
            content: `Proposition ${i + 1}`,
          })),
          feedbacks: {
            valid: {
              state: 'Correct !',
              diagnosis: '<p>Un exemple de diagnostic...</p>',
            },
            invalid: {
              state: 'Incorrect !',
              diagnosis: '<p>Un exemple de diagnostic...</p>',
            },
          },
          solutions: ['1', '2'],
          hasShortProposals: false,
        };

        await qcmElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample qcm declarative structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'qcm-declarative',
          instruction: '<p>Une question à choix multiples de type déclaratif ?</p>',
          proposals: Array.from(Array(3)).map((_, i) => ({
            id: `${i + 1}`,
            content: `Proposition ${i + 1}`,
          })),
          feedback: { diagnosis: '<p>Un exemple de diagnostic...</p>' },
          hasShortProposals: false,
        };

        await qcmDeclarativeElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample qcu structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'qcu',
          instruction: '<p>Une question à choix unique ?</p>',
          proposals: Array.from(Array(3)).map((_, i) => ({
            id: `${i + 1}`,
            content: `Proposition ${i + 1}`,
            feedback: { state: 'Correct !', diagnosis: `<p>${i + 1}</p>` },
          })),
          solution: '1',
          hasShortProposals: false,
        };

        await qcuElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    describe('on qcu discovery', function() {
      it('should validate sample qcu discovery structure', async function() {
        try {
          const sample = {
            id: randomUUID(),
            type: 'qcu-discovery',
            instruction: '<p>Une question découverte ?</p>',
            proposals: Array.from(Array(4)).map((_, i) => ({
              id: `${i + 1}`,
              content: `Proposition ${i + 1}`,
              isSolution: i === 0,
              feedback: { diagnosis: `<p> Diagnostic ${i + 1}</p>`, state: SOLUTION_STATES[0] },
            })),
            solution: '1',
            neutralFeedback: { diagnosis: '' },
            hasShortProposals: false,
          };

          await qcuDiscoveryElementSchema.validateAsync(sample, { abortEarly: false });
        } catch (joiError) {
          expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
        }
      });

      describe('while state contain temporary neutral value', function() {
        it('should allow neutral state', async function() {
          try {
            const sample = {
              id: randomUUID(),
              type: 'qcu-discovery',
              instruction: '<p>Une question découverte ?</p>',
              proposals: Array.from(Array(4)).map((_, i) => ({
                id: `${i + 1}`,
                content: `Proposition ${i + 1}`,
                isSolution: false,
                feedback: { diagnosis: `<p> Diagnostic ${i + 1}</p>`, state: NEUTRAL_STATE },
              })),
              solution: '1',
              neutralFeedback: { diagnosis: '' },
              hasShortProposals: false,
            };

            await qcuDiscoveryElementSchema.validateAsync(sample, { abortEarly: false });
          } catch (joiError) {
            expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
          }
        });
      });

      describe('while state and isSolution are optionals on qcu discovery', function() {
        it('should validate sample qcu discovery structure', async function() {
          try {
            const sample = {
              id: randomUUID(),
              type: 'qcu-discovery',
              instruction: '<p>Une question découverte ?</p>',
              proposals: Array.from(Array(4)).map((_, i) => ({
                id: `${i + 1}`,
                content: `Proposition ${i + 1}`,
                feedback: { diagnosis: `<p> Diagnostic ${i + 1}</p>` },
              })),
              solution: '1',
              neutralFeedback: { diagnosis: '' },
              hasShortProposals: false,
            };

            await qcuDiscoveryElementSchema.validateAsync(sample, { abortEarly: false });
          } catch (joiError) {
            expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
          }
        });
      });
    });

    it('should validate sample qrocm structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'qrocm',
          instruction: '<p>Complétez le texte ci-dessous.</p>',
          proposals: [
            {
              type: 'text',
              content: "<p>Il est possible d'utiliser des textes à champs libres&nbsp;:</p>",
            },
            {
              input: 'symbole-separateur-email',
              type: 'input',
              inputType: 'text',
              size: 1,
              display: 'inline',
              placeholder: '',
              ariaLabel: "Remplir avec le caractère qui permet de séparer les deux parties d'une adresse mail",
              tolerances: ['t1'],
              solutions: ['@'],
            },
            {
              type: 'text',
              content: '<p>On peut aussi utiliser des liste déroulantes&nbsp;:</p>',
            },
            {
              input: 'modulix',
              type: 'select',
              display: 'block',
              placeholder: '',
              ariaLabel: "Choisir l'adjectif le plus adapté",
              tolerances: [],
              options: [
                {
                  id: '1',
                  content: 'Génial',
                },
                {
                  id: '2',
                  content: 'Incroyable',
                },
                {
                  id: '3',
                  content: 'Légendaire',
                },
              ],
              solutions: ['3'],
            },
          ],
          feedbacks: {
            valid: {
              state: 'Correct',
              diagnosis: '<p> Un exemple de feedback </p>',
            },
            invalid: {
              state: 'Incorrect !',
              diagnosis: '<p> Un exemple de feedback </p>',
            },
          },
        };

        await qrocmElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample separator structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'separator',
        };

        await separatorElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample text structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'text',
          tag: 'tip',
          content: "<p>Ceci est un texte qui accepte de l'HTML.</p>",
        };

        await textElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    describe('for text element', function() {
      it('should validate all tag values', async function() {
        const validTags = [
          ' ',
          'context',
          'did-you-know',
          'further-information',
          'tip',
        ];

        for (const tag of validTags) {
          try {
            const sample = {
              id: randomUUID(),
              type: 'text',
              tag,
              content: "<p>Ceci est un texte qui accepte de l'HTML.</p>",
            };

            await textElementSchema.validateAsync(sample, { abortEarly: false });
          } catch (joiError) {
            expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
          }
        }
      });
    });

    it('should validate sample video structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'video',
          title: 'Une vidéo',
          url: 'https://assets.pix.org/modules/placeholder-video.mp4',
          subtitles: 'https://assets.pix.org/modules/placeholder-video.vtt',
          transcription: '<p>Vidéo manquante</p>',
        };

        await videoElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample short video structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'short-video',
          title: 'Une vidéo courte',
          url: 'https://assets.pix.org/modules/placeholder-video.mp4',
          transcription: 'Je clique sur le bouton droit de la souris.',
        };

        await shortVideoElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate sample audio structure', async function() {
      try {
        const sample = {
          id: randomUUID(),
          type: 'audio',
          title: 'Un audio',
          url: 'https://assets.pix.org/modules/placeholder-audio.mp3',
          transcription: '<p>Audio manquant</p>',
        };

        await audioElementSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });

    it('should validate stepper structure', async function() {
      try {
        const sample = {
          type: 'stepper',
          instruction: 'Ceci est une instruction pour un stepper',
          steps: [
            {
              elements: [
                {
                  id: '1cf5b276-9ce0-4b38-a56b-4d4447b34d8a',
                  type: 'text',
                  tag: ' ',
                  content: '<p>Cool</p>',
                },
              ],
            },
            {
              elements: [
                {
                  id: '185881f1-6217-4306-8e89-070281a3e20a',
                  type: 'text',
                  tag: ' ',
                  content: '<p>Gang</p>',
                },
              ],
            },
          ],
        };

        await componentStepperSchema.validateAsync(sample, { abortEarly: false });
      } catch (joiError) {
        expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
      }
    });
  });

  describe('grain cross-fields business rules', function() {
    function _createStepperComponent() {
      return {
        type: 'stepper',
        instruction: 'Une instruction',
        steps: [{ elements: [{ id: randomUUID(), type: 'text', tag: ' ', content: '<p>Étape 1</p>' }] }, { elements: [{ id: randomUUID(), type: 'text', tag: ' ', content: '<p>Étape 2</p>' }] }],
      };
    }

    it('rejects a grain with more than one stepper, with a real, resolved message', async function() {
      // given
      const grain = {
        id: randomUUID(),
        type: 'lesson',
        title: '',
        components: [_createStepperComponent(), _createStepperComponent()],
      };

      // when
      try {
        await grainSchema.validateAsync(grain, { abortEarly: false });
        throw new Error('Joi validation should have thrown');
      } catch (joiError) {
        // then
        expect(joiError.message).to.equal("Il ne peut y avoir qu'un stepper par grain");
      }
    });

    it('rejects a grain mixing a stepper with an answerable element, with a real, resolved message', async function() {
      // given
      const grain = {
        id: randomUUID(),
        type: 'lesson',
        title: '',
        components: [
          _createStepperComponent(),
          {
            type: 'element',
            element: {
              id: randomUUID(),
              type: 'qcu',
              instruction: '<p>Une question ?</p>',
              proposals: [{ id: '1', content: 'Réponse', feedback: { state: 'Correct !', diagnosis: '<p>Ok</p>' } }],
              solution: '1',
              hasShortProposals: false,
            },
          },
        ],
      };

      // when
      try {
        await grainSchema.validateAsync(grain, { abortEarly: false });
        throw new Error('Joi validation should have thrown');
      } catch (joiError) {
        // then
        expect(joiError.message).to.equal(
          "Un grain ne peut pas être composé d'un composant 'stepper' et d'un composant 'element' répondable (QCU, QCM ou QROCM)",
        );
      }
    });
  });

  describe('when element does not have a valid structure', function() {
    describe('when element contains not allowed HTML', function() {
      it('should throw htmlNotAllowedSchema custom error for image.alt field', async function() {
        // given
        const invalidImage = {
          id: '167907eb-ee0d-4de0-9fc8-609b2b62ed9f',
          type: 'image',
          url: 'https://assets.pix.org/modules/placeholder-image.svg',
          alt: '<p>cooucou</p>',
          alternativeText: '',
          maxWidth: 400,
        };

        try {
          await imageElementSchema.validateAsync(invalidImage, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          expect(joiError.message).to.deep.equal(
            '"alt" failed custom validation because HTML is not allowed in this field',
          );
        }
      });

      it('should throw htmlNotAllowedSchema custom error for audio.title field', async function() {
        // given
        const invalidAudio = {
          id: '73ac3644-7637-4cee-86d4-1a75f53f0b9c',
          type: 'audio',
          title: '<h1>Un audio</h1>',
          url: 'https://assets.pix.org/modulix/placeholder-audio.mp3',
          transcription: '<p>Audio manquante</p>',
        };

        try {
          await audioElementSchema.validateAsync(invalidAudio, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          expect(joiError.message).to.deep.equal(
            '"title" failed custom validation because HTML is not allowed in this field',
          );
        }
      });

      it('should throw htmlNotAllowedSchema custom error for video.title field', async function() {
        // given
        const invalidVideo = {
          id: '73ac3644-7637-4cee-86d4-1a75f53f0b9c',
          type: 'video',
          title: '<h1>Une vidéo</h1>',
          url: 'https://assets.pix.org/modulix/placeholder-video.mp4',
          subtitles: 'https://assets.pix.org/modulix/placeholder-video.vtt',
          transcription: '<p>Vidéo manquante</p>',
        };

        try {
          await videoElementSchema.validateAsync(invalidVideo, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          expect(joiError.message).to.deep.equal(
            '"title" failed custom validation because HTML is not allowed in this field',
          );
        }
      });

      it('should throw htmlNotAllowedSchema custom error for shortVideo.title field', async function() {
        // given
        const invalidShortVideo = {
          id: '73ac3644-7637-4cee-86d4-1a75f53f0b9c',
          type: 'short-video',
          title: '<h1>Une vidéo</h1>',
          url: 'https://assets.pix.org/modulix/placeholder-video.mp4',
          transcription: 'Je clique sur le bouton droit de la souris.',
        };

        try {
          await shortVideoElementSchema.validateAsync(invalidShortVideo, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          expect(joiError.message).to.deep.equal(
            '"title" failed custom validation because HTML is not allowed in this field',
          );
        }
      });

      it('should throw htmlNotAllowedSchema custom error for qrocm.blockInput fields', async function() {
        // given
        const invalidQrocmBlockInput = {
          input: '<h2>symbole-separateur-email</h2>',
          type: 'input',
          inputType: 'text',
          size: 1,
          display: 'inline',
          placeholder: '<br> hello',
          ariaLabel: "Remplir avec le <span>caractère</span> qui permet de séparer les deux parties d'une adresse mail",
          tolerances: ['t1'],
          solutions: ['@'],
        };

        const expectedErrorMessages = [
          '"input" failed custom validation because HTML is not allowed in this field',
          '"placeholder" failed custom validation because HTML is not allowed in this field',
          '"ariaLabel" failed custom validation because HTML is not allowed in this field',
        ];

        try {
          await blockInputSchema.validateAsync(invalidQrocmBlockInput, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          expect(joiError.message).to.deep.equal(expectedErrorMessages.join('. '));
        }
      });

      it('should throw htmlNotAllowedSchema custom error for qrocm.blockSelect fields', async function() {
        // given
        const invalidQrocmBlockSelect = {
          input: '<h2>symbole-separateur-email</h2>',
          type: 'select',
          display: 'block',
          placeholder: '<br> hello',
          ariaLabel: "Remplir avec le <span>caractère</span> qui permet de séparer les deux parties d'une adresse mail",
          tolerances: [],
          options: [
            {
              id: '1',
              content: '<strong>Génial</strong>',
            },
          ],
          solutions: ['1'],
        };

        const expectedErrorMessages = [
          '"input" failed custom validation because HTML is not allowed in this field',
          '"placeholder" failed custom validation because HTML is not allowed in this field',
          '"ariaLabel" failed custom validation because HTML is not allowed in this field',
          '"options[0].content" failed custom validation because HTML is not allowed in this field',
        ];

        try {
          await blockSelectSchema.validateAsync(invalidQrocmBlockSelect, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          expect(joiError.message).to.deep.equal(expectedErrorMessages.join('. '));
        }
      });

      it('should throw an html validation error if text element content contains a style tag', async function() {
        // given
        const invalidTextElement = {
          id: '774c4c4e-f170-4e2c-ba7a-d2fe40d053c3',
          type: 'text',
          tag: ' ',
          content: '<style>p { color: indianred; }</style> <p>Stylé !</p>',
        };

        try {
          await textElementSchema.validateAsync(invalidTextElement, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          const message = joiError.details[0].context.value.results[0].messages[0].message;
          expect(message).to.deep.equal('Use external stylesheet with <link> instead of <style> tag');
        }
      });
    });

    describe('when element references an untrusted URL', function() {
      it('should reject a custom-draft url that does not start with an allowed prefix', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'custom-draft',
          title: 'Echange de mails',
          url: 'https://1024pix.github.io/pixmail-alert_avast_b.html',
          instruction: '<p>Vous participez à un échange de mail.</p>',
          height: 400,
        };

        // when
        try {
          await customDraftElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal(
            '"url" doit commencer par l\'une des valeurs suivantes : https://1024pix.github.io/atelier-contenus, https://1024pix.github.io/pix-epreuves-externes',
          );
        }
      });

      it('should reject an image url that is not hosted on assets.pix.org', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'image',
          url: 'https://example.com/modules/placeholder-image.svg',
          alt: '',
          alternativeText: '',
          maxWidth: 0,
        };

        // when
        try {
          await imageElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"url" doit être hébergé sur "assets.pix.org"');
        }
      });

      it('should reject a video url or subtitles that are not hosted on assets.pix.org', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'video',
          title: 'Une vidéo',
          url: 'https://example.com/modules/placeholder-video.mp4',
          subtitles: 'https://example.com/modules/placeholder-video.vtt',
          transcription: '<p>Vidéo manquante</p>',
        };

        // when
        try {
          await videoElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal(
            '"url" doit être hébergé sur "assets.pix.org". "subtitles" doit être hébergé sur "assets.pix.org"',
          );
        }
      });

      it('should reject a short video url that is not hosted on assets.pix.org', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'short-video',
          title: 'Une vidéo courte',
          url: 'https://example.com/modules/placeholder-video.mp4',
          transcription: 'Je clique sur le bouton droit de la souris.',
        };

        // when
        try {
          await shortVideoElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"url" doit être hébergé sur "assets.pix.org"');
        }
      });

      it('should reject an audio url that is not hosted on assets.pix.org', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'audio',
          title: 'Un audio',
          url: 'https://example.com/modules/placeholder-audio.mp3',
          transcription: '<p>Audio manquant</p>',
        };

        // when
        try {
          await audioElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"url" doit être hébergé sur "assets.pix.org"');
        }
      });
    });

    describe('when a QCM solution does not match any proposal', function() {
      it('should reject the element', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qcm',
          instruction: '<p>Une question à choix multiples ?</p>',
          proposals: [
            { id: '1', content: 'Proposition 1' },
            { id: '2', content: 'Proposition 2' },
            { id: '3', content: 'Proposition 3' },
          ],
          feedbacks: {
            valid: {
              state: 'Correct !',
              diagnosis: '<p>Un exemple de diagnostic...</p>',
            },
            invalid: {
              state: 'Incorrect !',
              diagnosis: '<p>Un exemple de diagnostic...</p>',
            },
          },
          solutions: ['1', '4'],
          hasShortProposals: false,
        };

        // when
        try {
          await qcmElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"value" : Chaque solution doit correspondre à une proposition existante');
        }
      });
    });

    describe('when a QCU solution does not match any proposal', function() {
      it('should reject the element', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qcu',
          instruction: '<p>Une question à choix unique ?</p>',
          proposals: [
            { id: '1', content: 'Proposition 1', feedback: { state: 'Correct !', diagnosis: '<p>1</p>' } },
            { id: '2', content: 'Proposition 2', feedback: { state: 'Incorrect !', diagnosis: '<p>2</p>' } },
            { id: '3', content: 'Proposition 3', feedback: { state: 'Incorrect !', diagnosis: '<p>3</p>' } },
          ],
          solution: '4',
          hasShortProposals: false,
        };

        // when
        try {
          await qcuElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"value" : La solution doit correspondre à une proposition existante');
        }
      });
    });

    describe('when a QCU discovery solution does not match any proposal', function() {
      it('should reject the element', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qcu-discovery',
          instruction: '<p>Une question découverte ?</p>',
          proposals: [
            { id: '1', content: 'Proposition 1', feedback: { diagnosis: '<p>1</p>' } },
            { id: '2', content: 'Proposition 2', feedback: { diagnosis: '<p>2</p>' } },
            { id: '3', content: 'Proposition 3', feedback: { diagnosis: '<p>3</p>' } },
          ],
          solution: '4',
          neutralFeedback: { diagnosis: '' },
          hasShortProposals: false,
        };

        // when
        try {
          await qcuDiscoveryElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"value" : La solution doit correspondre à une proposition existante');
        }
      });
    });

    describe('when a QCU discovery solution does not have a neutralFeedback', function() {
      it('should reject the element', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qcu-discovery',
          instruction: '<p>Une question découverte ?</p>',
          proposals: [
            { id: '1', content: 'Proposition 1', feedback: { diagnosis: '<p>1</p>' } },
            { id: '2', content: 'Proposition 2', feedback: { diagnosis: '<p>2</p>' } },
            { id: '3', content: 'Proposition 3', feedback: { diagnosis: '<p>3</p>' } },
          ],
          solution: '4',
          hasShortProposals: false,
        };

        // when
        try {
          await qcuDiscoveryElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"neutralFeedback" is required');
        }
      });
    });

    describe('when a QCU discovery contains several proposals flagged as solution', function() {
      it('should reject the element', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qcu-discovery',
          instruction: '<p>Une question découverte ?</p>',
          proposals: [
            { id: '1', content: 'Proposition 1', feedback: { diagnosis: '<p>1</p>' }, isSolution: true },
            { id: '2', content: 'Proposition 2', feedback: { diagnosis: '<p>2</p>' }, isSolution: true },
            { id: '3', content: 'Proposition 3', feedback: { diagnosis: '<p>3</p>' }, isSolution: false },
          ],
          solution: '1',
          hasShortProposals: false,
          neutralFeedback: { diagnosis: 'coucou' },
        };

        // when
        try {
          await qcuDiscoveryElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"value" : une seule proposition doit être indiquée comme solution');
        }
      });
    });

    describe('when an element proposals or files list is empty', function() {
      it('should reject a download element with an empty files list', async function() {
        // given
        const sample = { id: randomUUID(), type: 'download', files: [] };

        // when
        try {
          await downloadElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"files" must contain at least 1 items');
        }
      });

      it('should reject a QCU element with an empty proposals list', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qcu',
          instruction: '<p>Une question à choix unique ?</p>',
          proposals: [],
          solution: '1',
          hasShortProposals: false,
        };

        // when
        try {
          await qcuElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"proposals" must contain at least 1 items');
        }
      });

      it('should reject a QCU declarative element with an empty proposals list', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qcu-declarative',
          instruction: '<p>Une question à choix unique ?</p>',
          proposals: [],
          hasShortProposals: false,
        };

        // when
        try {
          await qcuDeclarativeElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"proposals" must contain at least 1 items');
        }
      });

      it('should reject a QCU discovery element with an empty proposals list', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qcu-discovery',
          instruction: '<p>Une question découverte ?</p>',
          proposals: [],
          solution: '1',
          neutralFeedback: { diagnosis: '' },
          hasShortProposals: false,
        };

        // when
        try {
          await qcuDiscoveryElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"proposals" must contain at least 1 items');
        }
      });

      it('should accept a QCU discovery element with an empty neutralfeedback diagnosis', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qcu-discovery',
          instruction: '<p>Une question découverte ?</p>',
          proposals: [{
            id: '1',
            content: 'contenu',
            feedback: { diagnosis: '' },
          }],
          solution: '1',
          neutralFeedback: { diagnosis: '' },
          hasShortProposals: false,
        };

        // when
        try {
          await qcuDiscoveryElementSchema.validateAsync(sample, { abortEarly: false });
        } catch (joiError) {
          // then
          expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
        }
      });

      it('should reject a QCM declarative element with an empty proposals list', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qcm-declarative',
          instruction: '<p>Une question à choix multiples ?</p>',
          proposals: [],
          feedback: { diagnosis: '<p>Un exemple de diagnostic...</p>' },
          hasShortProposals: false,
        };

        // when
        try {
          await qcmDeclarativeElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"proposals" must contain at least 1 items');
        }
      });

      it('should reject a QROCM element with an empty proposals list', async function() {
        // given
        const sample = {
          id: randomUUID(),
          type: 'qrocm',
          instruction: '<p>Un QROCM ?</p>',
          proposals: [],
          feedbacks: {
            valid: { state: 'Correct !', diagnosis: '<p>Un exemple de diagnostic...</p>' },
            invalid: { state: 'Incorrect !', diagnosis: '<p>Un exemple de diagnostic...</p>' },
          },
        };

        // when
        try {
          await qrocmElementSchema.validateAsync(sample, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          // then
          expect(joiError.message).to.equal('"proposals" must contain at least 1 items');
        }
      });
    });

    describe('When module contains not allowed HTML', function() {
      it('should throw htmlNotAllowedSchema custom error for title field', async function() {
        // given
        const invalidModule = {
          id: '6282925d-4775-4bca-b513-4c3009ec5886',
          shortId: 'gle9d3fz',
          slug: 'bac-a-sable',
          title: '<h1>Bac à sable</h1>',
          isBeta: true,
          visibility: 'public',
          details: {
            image: 'https://assets.pix.org/modules/placeholder-details.svg',
            description: 'Découvrez avec ce didacticiel comment fonctionne Modulix !',
            duration: 5,
            level: 'novice',
            tabletSupport: 'comfortable',
            objectives: ['Naviguer dans Modulix', 'Découvrir les leçons et les activités'],
          },
          sections: [
            {
              id: '235c6394-5c43-4dc9-aa77-2895b642de7c',
              type: 'blank',
              grains: [
                {
                  id: 'f312c33d-e7c9-4a69-9ba0-913957b8f7dd',
                  type: 'lesson',
                  title: 'Voici une leçon',
                  components: [
                    {
                      type: 'element',
                      element: {
                        id: '84726001-1665-457d-8f13-4a74dc4768ea',
                        type: 'text',
                        tag: ' ',
                        content: '<h4>Content.</h4>',
                      },
                    },
                  ],
                },
              ],
            },
          ],
          glossary: [],
        };

        try {
          await moduleSchema.validateAsync(invalidModule, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          expect(joiError.message).to.deep.equal(
            '"title" failed custom validation because HTML is not allowed in this field',
          );
        }
      });

      it('should throw htmlNotAllowedSchema custom error for grains.title field', async function() {
        // given
        const invalidGrain = {
          id: '34d225e8-5d52-4ebd-9acd-8bde8438cfc9',
          type: 'lesson',
          title: '<strong>Sûr de ton adresse mail ?</strong>',
          components: [],
        };

        try {
          await grainSchema.validateAsync(invalidGrain, { abortEarly: false });
          throw new Error('Joi validation should have thrown');
        } catch (joiError) {
          expect(joiError.message).to.deep.equal(
            '"title" failed custom validation because HTML is not allowed in this field',
          );
        }
      });
    });

    describe('when qrocm has two proposals with same input value', function() {
      it('should send an error', async function() {
        const sample = {
          id: randomUUID(),
          type: 'qrocm',
          instruction: '<p>Complétez le texte ci-dessous.</p>',
          proposals: [
            {
              type: 'text',
              content: "<p>Il est possible d'utiliser des textes à champs libres&nbsp;:</p>",
            },
            {
              input: 'symbole-separateur-email',
              type: 'input',
              inputType: 'text',
              size: 1,
              display: 'inline',
              placeholder: '',
              ariaLabel: "Remplir avec le caractère qui permet de séparer les deux parties d'une adresse mail",
              tolerances: ['t1'],
              solutions: ['@'],
            },
            {
              type: 'text',
              content: '<p>On peut aussi utiliser des liste déroulantes&nbsp;:</p>',
            },
            {
              input: 'modulix-select',
              type: 'select',
              display: 'block',
              placeholder: '',
              ariaLabel: "Choisir l'adjectif le plus adapté",
              tolerances: [],
              options: [
                {
                  id: '1',
                  content: 'Génial',
                },
                {
                  id: '2',
                  content: 'Incroyable',
                },
                {
                  id: '3',
                  content: 'Légendaire',
                },
              ],
              solutions: ['3'],
            },
            {
              input: 'modulix-select',
              type: 'select',
              display: 'block',
              placeholder: '',
              ariaLabel: "Choisir l'adjectif le plus cool",
              tolerances: [],
              options: [
                {
                  id: '1',
                  content: 'Génial',
                },
                {
                  id: '2',
                  content: 'Incroyable',
                },
                {
                  id: '3',
                  content: 'Légendaire',
                },
              ],
              solutions: ['2'],
            },
          ],
          feedbacks: {
            valid: {
              state: 'Correct',
              diagnosis: '<p> Un exemple de feedback </p>',
            },
            invalid: {
              state: 'Incorrect !',
              diagnosis: '<p> Un exemple de feedback </p>',
            },
          },
        };

        await expect(() => qrocmElementSchema.validateAsync(sample, { abortEarly: false })).rejects.toThrow();
      });
    });

    describe('For elements that support short answers', function() {
      describe('when element requires short answers', function() {
        it('should throw an error when an answer is long', async function() {
          // given
          const moduleWithTooLongShortAnswer = _createModuleWithElement({
            id: 'ff22d014-ac30-4159-8b49-02a227766151',
            type: 'qcu',
            instruction: 'Hello',
            hasShortProposals: true,
            proposals: [
              {
                id: '1',
                content: 'Une réponse bien',
                feedback: {
                  state: '',
                  diagnosis: 'Oui',
                },
              },
              {
                id: '2',
                content: 'Une réponse bien trop longue',
                feedback: {
                  state: '',
                  diagnosis: 'Non',
                },
              },
            ],
            solution: '1',
          });

          try {
            await moduleSchema.validateAsync(moduleWithTooLongShortAnswer, { abortEarly: false });
            throw new Error('Joi validation should have thrown');
          } catch (joiError) {
            expect(joiError.message).to.deep.equal(
              '"sections[0].grains[0].components[0].element.proposals[1].content" doit avoir une longueur inférieure ou égale à 20 caractères. "sections[0].grains" ne contient pas 1 valeur(s) requise(s)',
            );
          }
        });

        it('should throw an error when an answer short but contains HTML', async function() {
          // given
          const moduleWithShortAnswerContainingHTML = _createModuleWithElement({
            id: 'ff22d014-ac30-4159-8b49-02a227766151',
            type: 'qcu',
            instruction: 'Hello',
            hasShortProposals: true,
            proposals: [
              {
                id: '1',
                content: 'Une réponse bien',
                feedback: {
                  state: '',
                  diagnosis: 'Oui',
                },
              },
              {
                id: '2',
                content: '<blink>!</blink>',
                feedback: {
                  state: '',
                  diagnosis: 'Non',
                },
              },
            ],
            solution: '1',
          });

          try {
            await moduleSchema.validateAsync(moduleWithShortAnswerContainingHTML, { abortEarly: false });
            throw new Error('Joi validation should have thrown');
          } catch (joiError) {
            expect(joiError.message).to.deep.equal(
              '"sections[0].grains[0].components[0].element.proposals[1].content" failed custom validation because HTML is not allowed in this field. "sections[0].grains" ne contient pas 1 valeur(s) requise(s)',
            );
          }
        });
      });

      describe('when element allows long answers', function() {
        it('should not throw an error when an answer is long', async function() {
          // given
          const moduleWithValidLongAnswer = _createModuleWithElement({
            id: 'ff22d014-ac30-4159-8b49-02a227766151',
            type: 'qcu',
            instruction: 'Hello',
            hasShortProposals: false,
            proposals: [
              {
                id: '1',
                content: 'Une réponse bien',
                feedback: {
                  state: '',
                  diagnosis: 'Oui',
                },
              },
              {
                id: '2',
                content: 'Une réponse bien trop longue',
                feedback: {
                  state: '',
                  diagnosis: 'Non',
                },
              },
            ],
            solution: '1',
          });

          try {
            await moduleSchema.validateAsync(moduleWithValidLongAnswer, { abortEarly: false });
          } catch (joiError) {
            expect(joiError, JSON.stringify(joiError?.details)).to.equal(undefined);
          }
        });
      });
    });
  });
});

function _createModuleWithElement(element) {
  return {
    id: 'b9a8e4f8-07cb-4448-9007-bb296f91e355',
    shortId: '378523fb',
    slug: 'test-module',
    title: 'Test module',
    isBeta: false,
    visibility: 'public',
    details: {
      image: 'https://assets.pix.org/modules/placeholder-details.svg',
      description: 'Module de test',
      duration: 0,
      level: 'novice',
      objectives: ['Tester les modules'],
      tabletSupport: 'comfortable',
    },
    sections: [
      {
        id: '711c3c8a-b761-43a4-a841-588bfcaed6e8',
        type: 'question-yourself',
        grains: [
          {
            id: '94b2eaed-ccc8-41a1-a7d9-875376cd73e8',
            type: 'short-lesson',
            title: '',
            components: [{ type: 'element', element }],
          },
        ],
      },
    ],
    glossary: [
      {
        words: ['Pix'],
        definition:
          'Pix est un service public en ligne pour évaluer, développer, et certifier ses compétences numériques.',
      },
    ],
  };
}

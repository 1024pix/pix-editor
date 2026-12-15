import Joi from 'joi';
import { describe, expect, it } from 'vitest';
import { convertJoiToJsonSchema } from '../../../../lib/domain/services/convert-joi-rules-to-json-schema.js';
import { catchErrSync } from '../../../test-helper.js';

describe('Unit | Domain | Service | convert-joi-rules-to-json-schema', function() {
  it('should throw if not Joi', function() {
    const error = catchErrSync(convertJoiToJsonSchema)({});

    expect(error.message).to.equal('Not a Joi schema');
  });

  describe('boolean', function() {
    it('should convert Joi.boolean to JSON Schema', function() {
      const joiSchema = Joi.boolean();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'boolean' });
    });
  });

  describe('string', function() {
    it('should convert Joi.string to JSON Schema with a default minLength of 1', function() {
      const joiSchema = Joi.string();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'string', format: null, minLength: 1, options: null });
    });

    it('should not set a default minLength when Joi.string allows the empty string', function() {
      const joiSchema = Joi.string().allow('');
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'string', format: null, options: null });
    });

    it('should convert Joi.string.default to JSON Schema with default', function() {
      const joiSchema = Joi.string().default('courgette');
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({
        type: 'string',
        format: null,
        default: 'courgette',
        minLength: 1,
        options: null,
      });
    });

    it('should convert Joi.string.min to JSON Schema with minLength', function() {
      const joiSchema = Joi.string().min(8);
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'string', format: null, minLength: 8, options: null });
    });

    it('should convert Joi.string.max to JSON Schema with maxLength', function() {
      const joiSchema = Joi.string().max(32);
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'string', format: null, maxLength: 32, minLength: 1, options: null });
    });

    it('should convert Joi.string.email to JSON Schema with format email', function() {
      const joiSchema = Joi.string().email();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'string', format: 'email', minLength: 1, options: null });
    });

    it('should convert Joi.string.isoDate to JSON Schema with format date', function() {
      const joiSchema = Joi.string().isoDate();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'string', format: 'date', minLength: 1, options: null });
    });

    it('should convert Joi.string.uri to JSON Schema with format uri', function() {
      const joiSchema = Joi.string().uri();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'string', format: 'uri', minLength: 1, options: null });
    });

    it("should convert Joi.string.uri.allow('') to JSON Schema with anyOf allowing URI or empty string", function() {
      const joiSchema = Joi.string().uri().allow('');
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({
        type: 'string',
        options: null,
        anyOf: [{ format: 'uri' }, { maxLength: 0 }],
      });
    });

    describe('empty', function() {
      it("should not set a default minLength when Joi.string is empty('')", function() {
        const joiSchema = Joi.string().empty('');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({ type: 'string', format: null, options: null });
      });

      it("should convert Joi.string.uri.empty('') to JSON Schema with anyOf allowing URI or empty string", function() {
        const joiSchema = Joi.string().uri().empty('');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({
          type: 'string',
          options: null,
          anyOf: [{ format: 'uri' }, { maxLength: 0 }],
        });
      });

      it("should not set minLength when Joi.string.empty('') is used as an optional object property", function() {
        const joiSchema = Joi.object({ imageTextDisplay: Joi.string().empty('').optional() });
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({
          type: 'object',
          properties: { imageTextDisplay: { type: 'string', format: null, options: null } },
          additionalProperties: false,
        });
      });
    });

    it('should convert Joi.string.guid to JSON Schema with format uuid', function() {
      const joiSchema = Joi.string().guid({ version: 'uuidv4' });
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'string', format: 'uuid', minLength: 1, options: null });
    });

    it('should convert Joi.string.description to JSON Schema with options infoText', function() {
      const joiSchema = Joi.string().description('cool gang');
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({
        type: 'string',
        options: { infoText: 'cool gang' },
        format: null,
        minLength: 1,
      });
    });

    describe('regex', function() {
      it('should convert Joi.string.regex(d) to JSON Schema with converted pattern', function() {
        const joiSchema = Joi.string().regex(/^\d+$/);
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({
          type: 'string',
          format: null,
          pattern: '^[0-9]+$',
          minLength: 1,
          options: null,
        });
      });

      it('should convert Joi.string.regex(*) to JSON Schema with given pattern', function() {
        const joiSchema = Joi.string().regex(/^[a-z0-9-]+$/);
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({
          type: 'string',
          format: null,
          pattern: '^[a-z0-9-]+$',
          minLength: 1,
          options: null,
        });
      });

      it('should convert Joi.string.regex(*, invert) to JSON Schema with no pattern', function() {
        const joiSchema = Joi.string().regex(/<.*?>/, { invert: true });
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({ type: 'string', format: null, minLength: 1, options: null });
      });

      it('should convert Joi.string.regex.message to JSON Schema with errorMessage', function() {
        const joiSchema = Joi.string().regex(/abc/).message('{{:#label}} failed custom validation');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({
          type: 'string',
          pattern: 'abc',
          format: null,
          errorMessage: '{{:#label}} failed custom validation',
          minLength: 1,
          options: null,
        });
      });
    });

    describe('allow', function() {
      it('should convert Joi.string.allow(empty) to JSON Schema with no enum', function() {
        const joiSchema = Joi.string().allow('');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({ type: 'string', format: null, options: null });
      });

      it('should convert Joi.string.allow(*) to JSON Schema with enum', function() {
        const joiSchema = Joi.string().allow('Hello');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({
          type: 'string',
          format: null,
          enum: ['Hello'],
          minLength: 1,
          options: null,
        });
      });
    });

    describe('valid', function() {
      it('should convert Joi.string.valid() with a single value to a readOnly JSON Schema with default', function() {
        const joiSchema = Joi.string().valid('qcm');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({
          type: 'string',
          format: null,
          enum: ['qcm'],
          default: 'qcm',
          readOnly: true,
          minLength: 1,
          options: null,
        });
      });

      it('should convert Joi.string.valid() with several values to JSON Schema with enum and no readOnly', function() {
        const joiSchema = Joi.string().valid('text', 'number');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({
          type: 'string',
          format: null,
          enum: ['text', 'number'],
          minLength: 1,
          options: null,
        });
      });

      it('should not set readOnly when Joi.string allow empty string', function() {
        const joiSchema = Joi.string().valid('qcm').allow('');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema.readOnly).to.be.undefined;
        expect(jsonSchema.default).to.be.undefined;
      });

      it('should keep empty string in enum and display it as "Aucun" when Joi.string.valid() includes it', function() {
        const joiSchema = Joi.string().valid('Eh non.', 'Pas tout à fait.', '').default('Eh non.').required();
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({
          type: 'string',
          format: null,
          default: 'Eh non.',
          enum: [
            'Eh non.',
            'Pas tout à fait.',
            '',
          ],
          options: { enum_titles: [
            'Eh non.',
            'Pas tout à fait.',
            'Aucun',
          ] },
        });
      });

      it('should keep description in options when adding enum titles', function() {
        const joiSchema = Joi.string().valid('qcm', '').description('Type');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema.options).to.deep.equal({ infoText: 'Type', enum_titles: ['qcm', 'Aucun'] });
      });

      it('should not add empty string in enum nor enum titles when Joi.string.allow() is not strict', function() {
        const joiSchema = Joi.string().allow('Hello', '');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema.enum).to.deep.equal(['Hello']);
        expect(jsonSchema.options).to.be.null;
      });
    });

    describe('external', function() {
      describe('htmlValidation', function() {
        it('should convert Joi.string.external(htmlValidation) to JSON Schema with format jodit', function() {
          function htmlValidation() {}
          const joiSchema = Joi.string().external(htmlValidation);

          const jsonSchema = convertJoiToJsonSchema(joiSchema);

          expect(jsonSchema).to.deep.equal({ type: 'string', format: 'jodit', minLength: 1, options: null });
        });
      });
    });
  });

  describe('number', function() {
    it('should convert Joi.number to JSON Schema', function() {
      const joiSchema = Joi.number();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'number', options: null });
    });

    it('should convert Joi.number.integer to JSON Schema with type integer', function() {
      const joiSchema = Joi.number().integer();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'integer', options: null });
    });

    it('should convert Joi.number.positive to JSON Schema with minimum 1', function() {
      const joiSchema = Joi.number().positive();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'number', minimum: 1, options: null });
    });

    it('should convert Joi.number.negative to JSON Schema with maximum -1', function() {
      const joiSchema = Joi.number().negative();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'number', maximum: -1, options: null });
    });

    it('should convert Joi.number.min to JSON Schema with minimum', function() {
      const joiSchema = Joi.number().min(0);
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'number', minimum: 0, options: null });
    });

    it('should convert Joi.number.max to JSON Schema with maximum', function() {
      const joiSchema = Joi.number().max(150);
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'number', maximum: 150, options: null });
    });

    it('should convert Joi.number.description to JSON Schema with options infoText', function() {
      const joiSchema = Joi.number().description('cool gang');
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'number', options: { infoText: 'cool gang' } });
    });
  });

  describe('array', function() {
    it('should convert Joi.array to JSON Schema', function() {
      const joiSchema = Joi.array();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'array', options: null });
    });

    it('should convert Joi.array.min to JSON Schema with minItems', function() {
      const joiSchema = Joi.array().min(3);
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({ type: 'array', minItems: 3, options: null });
    });

    describe('items', function() {
      it('should convert Joi.array.items(string) to JSON Schema with items string', function() {
        const joiSchema = Joi.array().items(Joi.string());
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({
          type: 'array',
          items: { type: 'string', format: null, minLength: 1, options: null },
          options: null,
        });
      });

      it('should convert Joi.array.items(number) to JSON Schema with items number', function() {
        const joiSchema = Joi.array().items(Joi.number());
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({ type: 'array', items: { type: 'number', options: null }, options: null });
      });

      it('should convert Joi.array.items(object) to JSON Schema with items object', function() {
        const joiSchema = Joi.array().items(Joi.object());
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({ type: 'array', items: { type: 'object' }, options: null });
      });

      it('should convert Joi.array.items(array) to JSON Schema with items array', function() {
        const joiSchema = Joi.array().items(Joi.array());
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({ type: 'array', items: { type: 'array', options: null }, options: null });
      });

      it('should convert Joi.array.description to JSON Schema with options infoText', function() {
        const joiSchema = Joi.array().description('cool gang');
        const jsonSchema = convertJoiToJsonSchema(joiSchema);
        expect(jsonSchema).to.deep.equal({ type: 'array', options: { infoText: 'cool gang' } });
      });
    });
  });

  describe('object', function() {
    it('should convert Joi.object to JSON Schema', function() {
      const joiSchema = Joi.object();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(joiSchema.validate({ name: 'John', age: 30, additional: 'property' }).error).to.be.undefined;
      expect(jsonSchema).to.deep.equal({ type: 'object' });
    });

    it('should convert Joi.object.keys to JSON Schema with no additionalProperties', function() {
      const joiSchema = Joi.object({});
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(joiSchema.validate({ additional: 'property' }).error).not.to.be.undefined;
      expect(jsonSchema).to.deep.equal({ type: 'object', additionalProperties: false });
    });

    it('should convert Joi.object.keys.unknown to JSON Schema with additionalProperties', function() {
      const joiSchema = Joi.object({}).unknown();
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(joiSchema.validate({ additional: 'property' }).error).to.be.undefined;
      expect(jsonSchema).to.deep.equal({ type: 'object', additionalProperties: true });
    });

    it('should convert Joi.object.keys to JSON Schema with properties', function() {
      const joiSchema = Joi.object({
        name: Joi.string(),
        age: Joi.number(),
      });
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({
        type: 'object',
        properties: {
          name: { type: 'string', format: null, minLength: 1, options: null },
          age: { type: 'number', options: null },
        },
        additionalProperties: false,
      });
    });

    it('should convert Joi.object.keys.required to JSON Schema with required properties', function() {
      const joiSchema = Joi.object({
        name: Joi.string().required(),
        age: Joi.number(),
      });
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({
        type: 'object',
        properties: {
          name: { type: 'string', format: null, minLength: 1, options: null },
          age: { type: 'number', options: null },
        },
        required: ['name'],
        additionalProperties: false,
      });
    });

    it('should convert Joi.object with nested Joi.object to nested JSON Schema', function() {
      const joiSchema = Joi.object({
        address: Joi.object({
          street: Joi.string(),
          city: Joi.string(),
        }),
      });
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({
        type: 'object',
        properties: {
          address: {
            type: 'object',
            properties: {
              street: { type: 'string', format: null, minLength: 1, options: null },
              city: { type: 'string', format: null, minLength: 1, options: null },
            },
            additionalProperties: false,
          },
        },
        additionalProperties: false,
      });
    });

    it('should convert Joi.object with nested Joi.array to nested JSON Schema', function() {
      const joiSchema = Joi.object({ proposals: Joi.array().items(Joi.string()) });
      const jsonSchema = convertJoiToJsonSchema(joiSchema);
      expect(jsonSchema).to.deep.equal({
        type: 'object',
        properties: {
          proposals: {
            type: 'array',
            options: null,
            items: {
              title: 'proposal',
              headerTemplate: 'proposal {{i0}}',
              type: 'string',
              format: null,
              minLength: 1,
              options: null,
            },
          },
        },
        additionalProperties: false,
      });
    });
  });

  describe('alternatives', function() {
    it('should convert Joi.alternatives.try to JSON Schema', function() {
      const joiSchema = Joi.alternatives().try(Joi.string(), Joi.number());

      const jsonSchema = convertJoiToJsonSchema(joiSchema);

      expect(joiSchema.validate('string').error).to.be.undefined;
      expect(joiSchema.validate(123).error).to.be.undefined;
      expect(jsonSchema).to.deep.equal({ oneOf: [{ type: 'string', format: null, minLength: 1, options: null }, { type: 'number', options: null }] });
    });

    describe('Joi.alternatives.conditional', function() {
      it('should convert conditional deep ref switch is/then to JSON Schema and add title if an allowed property exists', function() {
        const joiSchema = Joi.alternatives().conditional('.sport', {
          switch: [
            {
              is: 'handball',
              then: Joi.object({
                sport: Joi.string().valid('handball').required(),
                value: Joi.string().required(),
              }),
            },
            {
              is: 'volleyball',
              then: Joi.object({
                sport: Joi.string().valid('volleyball').required(),
                value: Joi.number().required(),
              }),
            },
          ],
        });

        const jsonSchema = convertJoiToJsonSchema(joiSchema);

        expect(joiSchema.validate({ sport: 'handball', value: 'hello' }).error).to.be.undefined;
        expect(joiSchema.validate({ sport: 'volleyball', value: 132 }).error).to.be.undefined;
        expect(jsonSchema).to.deep.equal({
          oneOf: [
            {
              additionalProperties: false,
              properties: {
                sport: {
                  enum: ['handball'],
                  default: 'handball',
                  readOnly: true,
                  type: 'string',
                  format: null,
                  minLength: 1,
                  options: null,
                },
                value: {
                  type: 'string',
                  format: null,
                  minLength: 1,
                  options: null,
                },
              },
              required: ['sport', 'value'],
              title: 'handball',
              type: 'object',
            },
            {
              additionalProperties: false,
              properties: {
                sport: {
                  enum: ['volleyball'],
                  default: 'volleyball',
                  readOnly: true,
                  type: 'string',
                  format: null,
                  minLength: 1,
                  options: null,
                },
                value: {
                  type: 'number',
                  options: null,
                },
              },
              required: ['sport', 'value'],
              title: 'volleyball',
              type: 'object',
            },
          ],
        });
      });

      it('should convert conditional deep ref switch is/then to JSON Schema and add title if a .type property exists', function() {
        const joiSchema = Joi.alternatives().conditional('.type', {
          switch: [
            {
              is: 'handball',
              then: Joi.object({
                type: Joi.string().valid('handball').required(),
                value: Joi.string().required(),
              }),
            },
            {
              is: 'volleyball',
              then: Joi.object({
                type: Joi.string().valid('volleyball').required(),
                value: Joi.number().required(),
              }),
            },
          ],
        });

        const jsonSchema = convertJoiToJsonSchema(joiSchema);

        expect(joiSchema.validate({ type: 'handball', value: 'hello' }).error).to.be.undefined;
        expect(joiSchema.validate({ type: 'volleyball', value: 132 }).error).to.be.undefined;
        expect(jsonSchema).to.deep.equal({
          oneOf: [
            {
              title: 'handball',
              additionalProperties: false,
              properties: {
                type: {
                  enum: ['handball'],
                  default: 'handball',
                  readOnly: true,
                  type: 'string',
                  format: null,
                  minLength: 1,
                  options: null,
                },
                value: {
                  type: 'string',
                  format: null,
                  minLength: 1,
                  options: null,
                },
              },
              required: ['type', 'value'],
              type: 'object',
            },
            {
              title: 'volleyball',
              additionalProperties: false,
              properties: {
                type: {
                  enum: ['volleyball'],
                  default: 'volleyball',
                  readOnly: true,
                  type: 'string',
                  format: null,
                  minLength: 1,
                  options: null,
                },
                value: {
                  type: 'number',
                  options: null,
                },
              },
              required: ['type', 'value'],
              type: 'object',
            },
          ],
        });
      });

      it('should convert conditional deep ref switch is/then to JSON Schema and add title if a title metadata exists', function() {
        const joiSchema = Joi.object({
          sport: Joi.string().valid('handball', 'volleyball').required(),
          data: Joi.alternatives()
            .conditional('sport', {
              switch: [
                {
                  is: 'handball',
                  then: Joi.object({ a: Joi.string().valid('a').required() }).meta({ title: 'pix-handball' }),
                },
                {
                  is: 'volleyball',
                  then: Joi.object({ b: Joi.string().valid('b').required() }).meta({ title: 'pix-volleyball' }),
                },
              ],
            })
            .required(),
        });

        const jsonSchema = convertJoiToJsonSchema(joiSchema);

        expect(joiSchema.validate({ sport: 'handball', data: { a: 'a' } }).error).to.be.undefined;
        expect(joiSchema.validate({ sport: 'volleyball', data: { b: 'b' } }).error).to.be.undefined;
        expect(jsonSchema).to.deep.equal({
          additionalProperties: false,
          properties: {
            data: {
              oneOf: [
                {
                  additionalProperties: false,
                  properties: {
                    a: {
                      enum: ['a'],
                      default: 'a',
                      readOnly: true,
                      type: 'string',
                      format: null,
                      minLength: 1,
                      options: null,
                    },
                  },
                  required: ['a'],
                  title: 'pix-handball',
                  type: 'object',
                },
                {
                  additionalProperties: false,
                  properties: {
                    b: {
                      enum: ['b'],
                      default: 'b',
                      readOnly: true,
                      type: 'string',
                      format: null,
                      minLength: 1,
                      options: null,
                    },
                  },
                  required: ['b'],
                  title: 'pix-volleyball',
                  type: 'object',
                },
              ],
            },
            sport: {
              enum: ['handball', 'volleyball'],
              type: 'string',
              format: null,
              minLength: 1,
              options: null,
            },
          },
          required: ['sport', 'data'],
          type: 'object',
        });
      });

      describe('if then otherwise statement', function() {
        it('should convert conditional schema without a type key to json schema (no title added)', function() {
          // given
          const joiSchema = Joi.alternatives().conditional(Joi.object({ isSolution: true }).unknown(), {
            then: Joi.object({
              isSolution: Joi.boolean().required(),
              feedback: Joi.object({ state: Joi.string().required(), diagnosis: Joi.string() }),
            }),
            otherwise: Joi.object({
              isSolution: Joi.boolean().required(),
              feedback: Joi.object({ state: Joi.string().allow('').required(), diagnosis: Joi.string() }),
            }),
          });

          // when
          const jsonSchema = convertJoiToJsonSchema(joiSchema);

          // expect: no title since neither schema has a 'type' key
          expect(jsonSchema.title).to.be.undefined;
          expect(jsonSchema.if).to.deep.equal({ properties: { isSolution: { const: true } } });
          expect(jsonSchema.then.properties.feedback).to.exist;
        });

        it('should not keep otherwise-only constraints in the base schema so that the then branch can be satisfied', function() {
          // given
          const joiSchema = Joi.alternatives().conditional(Joi.object({ isSolution: true }).unknown(), {
            then: Joi.object({
              isSolution: Joi.boolean().required(),
              state: Joi.string().valid('Eh oui !').required(),
            }),
            otherwise: Joi.object({
              isSolution: Joi.boolean().required(),
              state: Joi.string().valid('Eh non.').required(),
            }),
          });

          // when
          const jsonSchema = convertJoiToJsonSchema(joiSchema);

          // then
          expect(jsonSchema.properties).to.deep.equal({ isSolution: { type: 'boolean' }, state: {} });
          expect(jsonSchema.then.properties.state.enum).to.deep.equal(['Eh oui !']);
          expect(jsonSchema.else.properties.state.enum).to.deep.equal(['Eh non.']);
          expect(jsonSchema.additionalProperties).to.be.false;
          expect(jsonSchema.required).to.deep.equal(['isSolution', 'state']);
        });

        it('should convert simple schema to json schema', function() {
          // given
          const joiSchema = Joi.alternatives().conditional(Joi.object({ isNumber: true }).unknown(), {
            then: Joi.object({
              type: Joi.string().valid('qcu').required(),
              value: Joi.number(),
            }),
            otherwise: Joi.object({
              type: Joi.string().valid('qcu').required(),
              value: Joi.string(),
            }),
          });

          const expectedJsonSchema = {
            additionalProperties: false,
            if: { properties: { isNumber: { const: true } } },
            properties: {
              type: {
                enum: ['qcu'],
                default: 'qcu',
                readOnly: true,
                format: null,
                minLength: 1,
                type: 'string',
                options: null,
              },
              value: {},
            },
            required: ['type'],
            else: {
              properties: {
                type: {
                  enum: ['qcu'],
                  default: 'qcu',
                  readOnly: true,
                  format: null,
                  minLength: 1,
                  type: 'string',
                  options: null,
                },
                value: {
                  format: null,
                  minLength: 1,
                  type: 'string',
                  options: null,
                },
              },
            },
            then: {
              properties: {
                type: {
                  enum: ['qcu'],
                  default: 'qcu',
                  readOnly: true,
                  format: null,
                  minLength: 1,
                  type: 'string',
                  options: null,
                },
                value: {
                  type: 'number',
                  options: null,
                },
              },
            },
            title: 'qcu',
            type: 'object',
          };

          // when
          const jsonSchema = convertJoiToJsonSchema(joiSchema);

          // expect
          expect(jsonSchema).to.deep.equal(expectedJsonSchema);
        });
      });
    });
  });
});

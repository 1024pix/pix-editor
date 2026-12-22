import Joi from 'joi';
import _ from 'lodash';

import { child, SCOPES } from '../../infrastructure/logger.js';

const logger = child('devcomp:joi-to-json-schema', { event: SCOPES.DEVCOMP });

export function convertJoiToJsonSchema(joiSchema) {
  if (!Joi.isSchema(joiSchema)) {
    throw new Error('Not a Joi schema');
  }

  return convertFromType(joiSchema.describe());
}

function convertFromType(joiDescribedSchema, key = '') {
  switch (joiDescribedSchema.type) {
    case 'boolean':
      return convertBoolean();
    case 'string':
      return convertString(joiDescribedSchema);
    case 'number':
      return convertNumber(joiDescribedSchema);
    case 'array':
      return convertArray(joiDescribedSchema, key);
    case 'object':
      return convertObject(joiDescribedSchema);
    case 'alternatives':
      return convertAlternatives(joiDescribedSchema);
    default:
      logger.warn({ type: joiDescribedSchema.type, schema: joiDescribedSchema }, 'Unsupported schema type');
  }
}

function convertBoolean() {
  return { type: 'boolean' };
}

function convertString(joiStringDescribedSchema) {
  const jsonSchema = { type: 'string', format: null, options: null };

  const rules = joiStringDescribedSchema.rules;

  if (hasFlag(joiStringDescribedSchema.flags, 'description')) {
    jsonSchema.options = { infoText: joiStringDescribedSchema.flags['description'] };
  }

  if (hasFlag(joiStringDescribedSchema.flags, 'default')) {
    jsonSchema.default = joiStringDescribedSchema.flags['default'];
  }

  const emailRule = findRule(rules, 'email');
  if (emailRule !== undefined) {
    jsonSchema.format = 'email';
  }

  const guidRule = findRule(rules, 'guid');
  if (guidRule !== undefined) {
    jsonSchema.format = 'uuid';
  }

  const isoDateRule = findRule(rules, 'isoDate');
  if (isoDateRule !== undefined) {
    jsonSchema.format = 'date';
  }

  const uriRule = findRule(rules, 'uri');
  if (uriRule !== undefined) {
    jsonSchema.format = 'uri';
  }

  const minRule = findRule(rules, 'min');
  if (minRule !== undefined) {
    jsonSchema.minLength = minRule.args.limit;
  }

  const maxRule = findRule(rules, 'max');
  if (maxRule !== undefined) {
    jsonSchema.maxLength = maxRule.args.limit;
  }

  const allowsEmptyString
    = joiStringDescribedSchema.allow?.includes('') || joiStringDescribedSchema.flags?.empty?.allow?.includes('');
  if (!allowsEmptyString && jsonSchema.minLength === undefined) {
    jsonSchema.minLength = 1;
  }

  const patternRule = findRule(rules, 'pattern');
  if (patternRule) {
    if (!patternRule.args.options?.invert) {
      jsonSchema.pattern = convertRegex(patternRule.args.regex.toString());

      const customErrorMessage = getCustomErrorMessage(rules);
      if (customErrorMessage !== undefined) {
        jsonSchema.errorMessage = customErrorMessage;
      }
    }
  }

  if (joiStringDescribedSchema.allow?.length > 0) {
    const enumValues = joiStringDescribedSchema.allow.filter((allow) => allow.length > 0);
    if (enumValues.length > 0) {
      jsonSchema.enum = enumValues;
    }

    const isEnumWithOnlyOneValidValue
      = hasFlag(joiStringDescribedSchema.flags, 'only', true) && enumValues.length === 1 && !allowsEmptyString;

    if (isEnumWithOnlyOneValidValue) {
      jsonSchema.default = enumValues[0];
      jsonSchema.readOnly = true;
    }
  }

  const processedSchema = handleNonStandardStringProperties(joiStringDescribedSchema, jsonSchema);

  if (processedSchema.format === 'uri' && allowsEmptyString) {
    const schemaWithoutFormat = { ...processedSchema };
    Reflect.deleteProperty(schemaWithoutFormat, 'format');
    return {
      ...schemaWithoutFormat,
      anyOf: [{ format: 'uri' }, { maxLength: 0 }],
    };
  }

  return processedSchema;
}

function handleNonStandardStringProperties(joiStringDescribedSchema, jsonSchema) {
  if (joiStringDescribedSchema.externals?.length > 0) {
    if (joiStringDescribedSchema.externals[0].method.name === 'htmlValidation') {
      jsonSchema.format = 'jodit';
    }
  }

  return jsonSchema;
}

function convertNumber(joiNumberDescribedSchema) {
  const jsonSchema = { type: 'number', options: null };
  const rules = joiNumberDescribedSchema.rules;

  if (hasFlag(joiNumberDescribedSchema.flags, 'description')) {
    jsonSchema.options = { infoText: joiNumberDescribedSchema.flags['description'] };
  }

  const integerRule = findRule(rules, 'integer');
  if (integerRule !== undefined) {
    jsonSchema.type = 'integer';
  }

  const signRule = findRule(rules, 'sign');
  if (signRule !== undefined) {
    if (signRule.args.sign === 'positive') {
      jsonSchema.minimum = 1;
    } else {
      jsonSchema.maximum = -1;
    }
  }

  const minRule = findRule(rules, 'min');
  if (minRule !== undefined) {
    jsonSchema.minimum = minRule.args.limit;
  }

  const maxRule = findRule(rules, 'max');
  if (maxRule !== undefined) {
    jsonSchema.maximum = maxRule.args.limit;
  }

  return jsonSchema;
}

function convertArray(joiArrayDescribedSchema, key = '') {
  const jsonSchema = { type: 'array', options: null };
  const rules = joiArrayDescribedSchema.rules;

  if (hasFlag(joiArrayDescribedSchema.flags, 'description')) {
    jsonSchema.options = { infoText: joiArrayDescribedSchema.flags['description'] };
  }

  const minRule = findRule(rules, 'min');
  if (minRule !== undefined) {
    jsonSchema.minItems = minRule.args.limit;
  }

  if (joiArrayDescribedSchema.items) {
    jsonSchema.items = {};

    const itemTitle = key.endsWith('s') ? key.slice(0, -1) : key;

    for (const item of joiArrayDescribedSchema.items) {
      jsonSchema.items = convertFromType(item);
      if (itemTitle) {
        jsonSchema.items.title = itemTitle;

        // Add headerTemplate for JSON Editor lib
        // See {@link https://github.com/json-editor/json-editor#dynamic-headers}
        // for further information
        jsonSchema.items.headerTemplate = `${itemTitle} {{i0}}`;
      }
    }
  }

  return jsonSchema;
}

function convertObject(joiObjectDescribedSchema) {
  const jsonSchema = { type: 'object' };

  if (joiObjectDescribedSchema.keys) {
    const properties = {};
    const required = [];

    for (const [key, value] of Object.entries(joiObjectDescribedSchema.keys)) {
      properties[key] = convertFromType(value, key);

      if (hasFlag(value?.flags, 'presence', 'required')) {
        required.push(key);
      }
    }

    if (properties && Object.keys(properties).length > 0) {
      jsonSchema.properties = properties;
    }

    if (required && required.length > 0) {
      jsonSchema.required = required;
    }

    jsonSchema.additionalProperties = hasFlag(joiObjectDescribedSchema.flags, 'unknown', true);
  }

  return jsonSchema;
}

// Converts `Joi.alternatives().conditional(condition, { then, otherwise })` into a JSON Schema
// `if` / `then` / `else`. Example with `Joi.object({ isSolution: true })` as condition:
//   {
//     properties: { ...properties shared by both branches },
//     if: { properties: { isSolution: { const: true } }, required: ['isSolution'] },
//     then: { properties: { ...properties used when isSolution is true } },
//     else: { properties: { ...properties used otherwise } },
//   }
function generateIfThenOtherwiseSchema(match) {
  const thenSchema = convertFromType(match.then);
  const otherwiseSchema = convertFromType(match.otherwise);

  const schema = {
    ...otherwiseSchema,
    properties: getCommonBaseProperties(thenSchema.properties, otherwiseSchema.properties),
    if: buildIfCondition(match.is),
    then: { properties: thenSchema.properties },
    else: { properties: otherwiseSchema.properties },
  };

  const title = getTitleFromTypeKey(match.otherwise);
  if (title !== undefined) {
    schema.title = title;
  }

  return schema;
}

// Builds the JSON Schema `if` clause from a Joi condition such as `Joi.object({ isSolution: true })`.
function buildIfCondition(joiCondition) {
  const [conditionKey] = Object.keys(joiCondition.keys);
  const conditionValue = getConditionValue(joiCondition.keys[conditionKey]);

  return {
    properties: { [conditionKey]: { const: conditionValue } },
    // Without `required`, a missing key would be considered as matching the condition.
    required: [conditionKey],
  };
}

// Joi describes a literal condition (`{ isSolution: true }`) as `allow: [{ override: true }, true]`,
// whereas `Joi.valid(true)` gives `allow: [true]`: the override marker must be skipped to get the value.
function getConditionValue(joiConditionKey) {
  return joiConditionKey.allow.find((value) => !isJoiOverrideMarker(value));
}

function isJoiOverrideMarker(value) {
  return value !== null && typeof value === 'object' && 'override' in value;
}

// Elements such as `{ type: 'qcu', ... }` are titled after their `type` value.
function getTitleFromTypeKey(joiObjectDescribedSchema) {
  return joiObjectDescribedSchema.keys?.type?.allow?.[0];
}

// In JSON Schema, `then` / `else` apply ON TOP of the base schema: a property whose definition differs
// between both branches must be left unconstrained ({}) in the base, otherwise it can never be satisfied
// in the `then` branch. Every key stays declared so that `additionalProperties: false` does not reject it.
function getCommonBaseProperties(thenProperties = {}, otherwiseProperties = {}) {
  const allKeys = _.union(Object.keys(thenProperties), Object.keys(otherwiseProperties));

  const baseProperties = {};
  for (const key of allKeys) {
    const isSameInBothBranches = _.isEqual(thenProperties[key], otherwiseProperties[key]);
    baseProperties[key] = isSameInBothBranches ? otherwiseProperties[key] : {};
  }
  return baseProperties;
}

function convertAlternatives(joiAlternativesDescribedSchema) {
  const match = joiAlternativesDescribedSchema.matches[0];

  if (Object.keys(match).includes('is')) {
    return generateIfThenOtherwiseSchema(match);
  }

  const oneOf = joiAlternativesDescribedSchema.matches.flatMap((match) => {
    if (match.ref !== undefined) {
      if (match.switch !== undefined) {
        return match.switch.map(getAlternativeSwitchCaseJsonSchema);
      } else {
        logger.warn({ match }, 'Unsupported conditional schema is/then/otherwise');
      }
    } else {
      return convertFromType(match.schema);
    }
  });

  return { oneOf };
}

function convertRegex(regex) {
  return regex.slice(1, -1).replace(/\\d/g, '[0-9]');
}

function getCustomErrorMessage(rules) {
  return rules?.find((rule) => rule.message?.template?.length > 0)?.message.template;
}

function getAlternativeSwitchCaseJsonSchema(switchCase) {
  const childJsonSchema = convertFromType(switchCase.then);

  const optionalTitle
    = getOptionalTitleBasedOnTitleMetadata(switchCase)
      || getOptionalTitleBasedOnChildrenType(switchCase)
      || getOptionalTitleBasedOnSiblingTagName(switchCase);
  if (optionalTitle !== undefined) {
    childJsonSchema.title = optionalTitle;
  }

  return childJsonSchema;
}

function getOptionalTitleBasedOnTitleMetadata(switchCase) {
  return switchCase.then?.metas?.find(({ title }) => title)?.title;
}

function getOptionalTitleBasedOnSiblingTagName(switchCase) {
  return switchCase.is?.allow[1];
}

function getOptionalTitleBasedOnChildrenType(switchCase) {
  return switchCase.then.keys?.type?.allow[0];
}

function findRule(rules, ruleName) {
  return rules?.find((rule) => rule.name === ruleName);
}

function hasFlag(flags, flagName, flagValue) {
  if (flags !== undefined) {
    return Object.entries(flags).some(([name, value]) => {
      if (!flagValue) {
        return flagName === name;
      }
      return flagName === name && flagValue === value;
    });
  }
  return false;
}

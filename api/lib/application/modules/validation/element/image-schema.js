import Joi from 'joi';

import { htmlNotAllowedSchema, htmlSchema, uuidSchema, withAssetsHostname } from '../utils.js';

const imageElementSchema = Joi.object({
  id: uuidSchema,
  type: Joi.string().valid('image').required(),
  url: withAssetsHostname(Joi.string().uri().required()),
  alt: htmlNotAllowedSchema.allow('').required(),
  alternativeText: htmlSchema.allow(''),
  legend: htmlNotAllowedSchema.allow(''),
  licence: htmlNotAllowedSchema.allow(''),
  maxWidth: Joi.number().strict().integer().min(0).max(700).required()
    .description('Largeur maximale de l’image en pixels (0 à 700). Laisser 0 pour occuper toute la largeur du module.'),
}).required();

export { imageElementSchema };

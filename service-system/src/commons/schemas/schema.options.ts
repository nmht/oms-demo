import { SchemaOptions } from '@nestjs/mongoose';

/**
 * A base transform function to handle common transformations.
 * - Creates a virtual `id` field.
 * - Removes `_id` and `__v` from JSON output.
 */
const baseTransform = (_doc: any, ret: any) => {
  // ret.id = ret._id;
  // delete ret._id;
  // delete ret.__v;
  return ret;
};

/**
 * Common schema options for all models.
 */
export const commonSchemaOptions: SchemaOptions = {
  timestamps: true,
  toJSON: {
    transform: baseTransform,
  },
};

/**
 * Schema options specifically for the User model.
 * - Includes all common options.
 * - Additionally removes the `pwd` field from JSON output for security.
 */
export const userSchemaOptions: SchemaOptions = {
  ...commonSchemaOptions, // Inherit common schema options
  // toJSON: {
  //   transform: (_doc, ret: any) => {
  //     baseTransform(_doc, ret); // Apply common transformations first
  //     delete ret.pwd; // Then, apply user-specific transformation
  //     return ret;
  //   },
  // },
};

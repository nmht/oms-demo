import { Prop } from '@nestjs/mongoose';
// import { Types } from 'mongoose';

/**
 * An abstract base class for Mongoose schemas.
 * It provides a standardized `_id` field using ULID.
 *
 * Note: This class does not have an @Schema() decorator because it is not a standalone schema.
 * It is intended to be extended by other schema classes.
 */
export abstract class BaseSchema {
  // @Prop({ type: Types.ObjectId, required: true })
  // _id: Types.ObjectId;

  @Prop({ type: Date, default: Date.now, required: true, select: false })
  createdAt: Date;

  @Prop({ type: Date, default: Date.now, required: true, select: false })
  updatedAt: Date;

  // @Prop({ required: true, select: false })
  // created_by: string;

  // @Prop({ required: true, select: false })
  // updated_by: string;
}

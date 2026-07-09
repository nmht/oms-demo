import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { BaseSchema } from '../../../commons/base.schema';

@Schema({ timestamps: true, collection: 'product_categories' })
export class ProductCategory extends BaseSchema {
  @Prop({ required: true, unique: true })
  name: string;

  @Prop()
  desc: string;
}

export const ProductCategorySchema =
  SchemaFactory.createForClass(ProductCategory);

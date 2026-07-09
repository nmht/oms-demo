import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { BaseSchema } from '../../../commons/base.schema';

@Schema({ timestamps: true, collection: 'products' })
export class Product extends BaseSchema {
  @Prop({ default: () => `untitled_${Date.now()}` })
  name: string;

  @Prop()
  desc: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, min: 0 })
  stock_quantity: number;

  @Prop({
    type: [{ type: Types.ObjectId, ref: 'ProductCategory' }],
    required: true,
  })
  category_id: Types.ObjectId[];

  // Store ID from service-system; used to filter products by store identity
  @Prop({ type: String, required: true })
  listed_at: string;

  // Public visibility flag for guests
  @Prop({ default: true })
  is_publish: boolean;

  @Prop({ default: true })
  isActive: boolean;

  // Supplier information (from service-system)
  @Prop({ type: String })
  supplier_id?: string;

  @Prop({ type: String })
  supplier_product_link?: string;

  @Prop({ type: String })
  supplier_sku?: string;

  @Prop({ type: Number, min: 0 })
  cost_price?: number;

  @Prop({ type: String, required: true })
  created_by: string;

  @Prop({ type: String, required: true })
  modified_by: string;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

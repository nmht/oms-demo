export class CreateSupplierProductDto {
  supplier_id: string;
  external_sku: string;
  name: string;
  product_url?: string;
  cost_price: number;
  load_status?: string;
  isActive?: boolean;
}

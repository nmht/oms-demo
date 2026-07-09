import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Store, StoreDocument } from './schemas/store.schema';
import { Shop, ShopDocument } from '../shops/schemas/shop.schema';
import { Supplier, SupplierDocument } from '../suppliers/schemas/supplier.schema';
import { Buyer, BuyerDocument } from '../buyers/schemas/buyer.schema';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { QueryStoresDto } from './dto/query-stores.dto';
import { PaginationResponseDto } from '../../commons/dto/base-query.dto';
import { buildQueryOptions } from '../../commons/utils';


@Injectable()
export class StoresService {
  constructor(
    @InjectModel(Store.name) private readonly storeModel: Model<StoreDocument>,
    @InjectModel(Supplier.name) private readonly supplierModel: Model<SupplierDocument>,
    @InjectModel(Buyer.name) private readonly buyerModel: Model<BuyerDocument>,
    @InjectModel(Shop.name) private readonly shopModel: Model<ShopDocument>,
  ) {}

  async create(createStoreDto: CreateStoreDto): Promise<Store> {
    const { code, name } = createStoreDto;
    const existingByCode = await this.storeModel.findOne({ code }).exec();
    if (existingByCode) {
      throw new ConflictException(`Store with code '${code}' already exists.`);
    }
    const existingByName = await this.storeModel.findOne({ name }).exec();
    if (existingByName) {
      throw new ConflictException(`Store with name '${name}' already exists.`);
    }
    const createdStore = new this.storeModel(createStoreDto);
    return createdStore.save();
  }

  async findAll(
    queryDto: QueryStoresDto,
    baseFilter: Record<string, any> = {},
  ): Promise<PaginationResponseDto<Store>> {
    const { skip, limit, filter, sortObject, projection } =
      buildQueryOptions<StoreDocument>(this.storeModel, queryDto);

    const mergedFilter = { ...(filter as any), ...(baseFilter || {}) };

    const [total, data] = await Promise.all([
      this.storeModel.countDocuments(mergedFilter as any).exec(),
      this.storeModel
        .find(mergedFilter as any, projection)
        .populate('shop_ids')
        .populate('active_delivery_ids')
        .populate('active_payment_ids')
        .sort(sortObject as any)
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
    ]);

    // Collect all supplier IDs across all stores for a single bulk lookup
    const allSupplierIds = data.flatMap((store: any) =>
      (store.assigned_suppliers || []).map((s: any) => s.supplier_id),
    );
    const uniqueSupplierIds = [...new Set(allSupplierIds.map((id: any) => String(id)))];
    const suppliers = uniqueSupplierIds.length
      ? await this.supplierModel
          .find({ _id: { $in: uniqueSupplierIds.map((id) => new Types.ObjectId(id)) } })
          .select('_id name code')
          .lean()
          .exec()
      : [];
    const supplierMap = new Map(suppliers.map((s: any) => [String(s._id), s]));

    // Collect all buyer IDs across all stores for a single bulk lookup
    const allBuyerIds = data.flatMap((store: any) =>
      (store.assigned_suppliers || []).map((s: any) => s.buyer_id),
    );
    const uniqueBuyerIds = [...new Set(allBuyerIds.map((id: any) => String(id)))];
    const buyers = uniqueBuyerIds.length
      ? await this.buyerModel
          .find({ _id: { $in: uniqueBuyerIds.map((id) => new Types.ObjectId(id)) } })
          .select('_id name code')
          .lean()
          .exec()
      : [];
    const buyerMap = new Map(buyers.map((b: any) => [String(b._id), b]));

    const transformedData = data.map((store: any) => {
      const { shop_ids, assigned_suppliers, ...rest } = store;
      const enrichedAssignedSuppliers = (assigned_suppliers || []).map((item: any) => {
        const supplier = supplierMap.get(String(item.supplier_id));
        const buyer = buyerMap.get(String(item.buyer_id));
        return {
          supplier_id: item.supplier_id,
          supplier_name: supplier?.name || null,
          supplier_code: supplier?.code || null,
          buyer_id: item.buyer_id,
          buyer_name: buyer?.name || null,
          buyer_code: buyer?.code || null,
        };
      });
      return {
        ...rest,
        assigned_shops: shop_ids,
        assigned_suppliers: enrichedAssignedSuppliers,
      };
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data: transformedData,
      total,
      page: queryDto.page || 1,
      limit,
      totalPages,
    };
  }

  async findOne(id: string): Promise<Store> {
    const store = await this.storeModel.findById(id).exec();
    if (!store) {
      throw new NotFoundException(`Store with ID ${id} not found`);
    }
    return store;
  }

  async findShopsByStore(id: string): Promise<Shop[]> {
    const store = await this.storeModel.findById(id).select('shop_ids').exec();
    if (!store) {
      throw new NotFoundException(`Store with ID ${id} not found`);
    }
    const shops = await this.shopModel.find({ _id: { $in: store.shop_ids } }).exec();
    return shops;
  }

  async update(id: string, updateStoreDto: UpdateStoreDto): Promise<Store> {
    const { code, name } = updateStoreDto;
    if (code) {
      const existingByCode = await this.storeModel
        .findOne({ code, _id: { $ne: id } })
        .exec();
      if (existingByCode) {
        throw new ConflictException(
          `Store with code '${code}' already exists.`,
        );
      }
    }
    if (name) {
      const existingByName = await this.storeModel
        .findOne({ name, _id: { $ne: id } })
        .exec();
      if (existingByName) {
        throw new ConflictException(
          `Store with name '${name}' already exists.`,
        );
      }
    }

    const store = await this.storeModel
      .findByIdAndUpdate(id, updateStoreDto, { new: true })
      .exec();
    if (!store) {
      throw new NotFoundException(`Store with ID ${id} not found`);
    }
    return store;
  }

  async remove(id: string): Promise<any> {
    return this.storeModel.findByIdAndDelete(id).exec();
  }
}

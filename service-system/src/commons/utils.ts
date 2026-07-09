import { Document, Model, FilterQuery } from 'mongoose';
import { get, set } from 'lodash';
import { BaseQueryDto } from './dto/base-query.dto';

export type ProjectionType<T> = { [key in keyof T]?: 1 | 0 };

export function getProjectionAndPopulate<T extends Document>(
  fields?: string,
): {
  projection: ProjectionType<T>;
  populate: any[];
  transformations: { source: string; dest: string }[];
} {
  const projection: ProjectionType<T> = {};
  const populateMap = new Map<string, any>();
  const transformations: { source: string; dest: string }[] = [];

  if (fields) {
    fields.split(',').forEach((field) => {
      const trimmedField = field.trim();
      let path = trimmedField;

      if (trimmedField.includes('>')) {
        const [sourcePath, destPath] = trimmedField.split('>');
        transformations.push({ source: sourcePath, dest: destPath });
        path = sourcePath;
      }

      if (!path.includes('.')) {
        projection[path] = 1;
        return;
      }

      const parts = path.split('.');
      const lastPart = parts.pop()!;

      // Ensure the path chain exists and capture the target node for selection
      let currentLevel = populateMap;
      let targetObject: any = null;
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!currentLevel.has(part)) {
          currentLevel.set(part, {
            path: part,
            select: '',
            populate: new Map<string, any>(),
          });
        }
        const entry = currentLevel.get(part)!;
        if (i === parts.length - 1) {
          targetObject = entry;
        } else {
          currentLevel = entry.populate;
        }
      }

      if (targetObject) {
        targetObject.select =
          (targetObject.select ? targetObject.select + ' ' : '') + lastPart;
      }
    });
  }

  const convertMapToArray = (map: Map<string, any>): any[] => {
    const arr: any[] = [];
    for (const value of map.values()) {
      if (value.populate instanceof Map && value.populate.size > 0) {
        value.populate = convertMapToArray(value.populate as Map<string, any>);
      } else {
        delete value.populate;
      }
      arr.push(value);
    }
    return arr;
  };

  const populate = convertMapToArray(populateMap);
  return { projection, populate, transformations };
}

export function buildFilterQuery<T extends Document>(
  model: Model<T>,
  filterDto?: Record<string, any>,
): FilterQuery<T> {
  const filter: FilterQuery<T> = {};
  if (!filterDto) {
    return filter;
  }

  if (!model.schema || !model.schema.paths) {
    return filter;
  }
  const schemaPaths = Object.keys(model.schema.paths);

  for (const key in filterDto) {
    if (schemaPaths.includes(key)) {
      const value = filterDto[key];
      if (
        typeof value === 'object' &&
        !Array.isArray(value) &&
        value !== null
      ) {
        // Handle nested operators like { gt: 5 }
        // const operators = Object.keys(value).map((op) => `$${op}`);
        const filterValue = {};
        for (const op in value) {
          filterValue[`$${op}`] = value[op];
        }
        (filter as any)[key] = filterValue;
      } else if (typeof value === 'string') {
        (filter as any)[key] = { $regex: new RegExp(value, 'i') };
      } else if (Array.isArray(value)) {
        (filter as any)[key] = { $in: value };
      } else {
        (filter as any)[key] = value;
      }
    }
  }

  return filter;
}

export function buildSortObject(sorts?: string): { [key: string]: 1 | -1 } {
  const sortObject: { [key: string]: 1 | -1 } = {};
  if (sorts) {
    const sortFields = sorts.split(',');
    for (const sortField of sortFields) {
      const [field, order] = sortField.split(':');
      if (field && order) {
        sortObject[field.trim()] =
          order.trim().toLowerCase() === 'desc' ? -1 : 1;
      }
    }
  }
  return sortObject;
}

export function buildQueryOptions<T extends Document>(
  model: Model<T>,
  queryDto: BaseQueryDto,
) {
  const {
    page = 1,
    limit = 10,
    fields,
    filter: filterDto,
    sorts,
  } = queryDto as any;
  const skip = (page - 1) * limit;
  const filter = buildFilterQuery<T>(
    model,
    filterDto as Record<string, any> | undefined,
  );
  const sortObject = buildSortObject(sorts as string | undefined);
  const { projection, populate, transformations } = getProjectionAndPopulate<T>(
    fields as string | undefined,
  );

  return {
    skip,
    limit,
    filter,
    sortObject,
    projection,
    populate,
    transformations,
  };
}

export function transformDocuments(
  docs: any,
  transformations: { source: string; dest: string }[],
  projection: ProjectionType<any>,
): any {
  if (transformations.length === 0) {
    return docs;
  }

  const transformDoc = (doc: any) => {
    if (!doc) return doc;
    const newDoc = {};

    // Keep projected fields that are not part of a transformation
    for (const key in projection) {
      if (
        projection[key] === 1 &&
        !transformations.some((t) => t.source.startsWith(key))
      ) {
        newDoc[key] = doc[key];
      }
    }

    // Apply transformations
    for (const t of transformations) {
      const value = get(doc, t.source);
      if (value !== undefined) {
        set(newDoc, t.dest, value);
      }
    }
    return newDoc;
  };

  if (Array.isArray(docs)) {
    return docs.map(transformDoc);
  }

  return transformDoc(docs);
}

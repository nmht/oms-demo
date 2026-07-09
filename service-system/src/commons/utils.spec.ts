import {
  getProjectionAndPopulate,
  buildFilterQuery,
  buildSortObject,
  buildQueryOptions,
  transformDocuments,
  ProjectionType,
} from './utils';
import { BaseQueryDto } from './dto/base-query.dto';
import { Model, Schema } from 'mongoose';

describe('Utils', () => {
  describe('getProjectionAndPopulate', () => {
    it('should return empty projection, populate, and transformations when fields is undefined', () => {
      const result = getProjectionAndPopulate(undefined);
      expect(result.projection).toEqual({});
      expect(result.populate).toEqual([]);
      expect(result.transformations).toEqual([]);
    });

    it('should return empty projection, populate, and transformations when fields is empty string', () => {
      const result = getProjectionAndPopulate('');
      expect(result.projection).toEqual({});
      expect(result.populate).toEqual([]);
      expect(result.transformations).toEqual([]);
    });

    it('should handle simple field projection', () => {
      const result = getProjectionAndPopulate('name,email,age');
      expect(result.projection).toEqual({
        name: 1,
        email: 1,
        age: 1,
      });
      expect(result.populate).toEqual([]);
      expect(result.transformations).toEqual([]);
    });

    it('should handle nested field with populate', () => {
      const result = getProjectionAndPopulate('user.name,user.email');
      expect(result.projection).toEqual({});
      expect(result.populate).toHaveLength(1);
      expect(result.populate[0]).toEqual({
        path: 'user',
        select: 'name email',
      });
      expect(result.transformations).toEqual([]);
    });

    it('should handle multiple nested levels', () => {
      const result = getProjectionAndPopulate('user.profile.name,user.profile.bio');
      expect(result.projection).toEqual({});
      expect(result.populate).toHaveLength(1);
      expect(result.populate[0].path).toBe('user');
      expect(result.populate[0].populate).toHaveLength(1);
      expect(result.populate[0].populate[0]).toEqual({
        path: 'profile',
        select: 'name bio',
      });
      expect(result.transformations).toEqual([]);
    });

    it('should handle field transformations with > operator', () => {
      const result = getProjectionAndPopulate('user.name>userName,user.email>userEmail');
      expect(result.transformations).toEqual([
        { source: 'user.name', dest: 'userName' },
        { source: 'user.email', dest: 'userEmail' },
      ]);
      expect(result.populate).toHaveLength(1);
      expect(result.populate[0]).toEqual({
        path: 'user',
        select: 'name email',
      });
    });

    it('should handle mixed simple and nested fields', () => {
      const result = getProjectionAndPopulate('id,name,user.email,status');
      expect(result.projection).toEqual({
        id: 1,
        name: 1,
        status: 1,
      });
      expect(result.populate).toHaveLength(1);
      expect(result.populate[0]).toEqual({
        path: 'user',
        select: 'email',
      });
    });

    it('should trim whitespace from field names', () => {
      const result = getProjectionAndPopulate(' name , email , age ');
      expect(result.projection).toEqual({
        name: 1,
        email: 1,
        age: 1,
      });
    });
  });

  describe('buildFilterQuery', () => {
    let mockModel: Model<any>;

    beforeEach(() => {
      mockModel = {
        schema: {
          paths: {
            name: {},
            email: {},
            age: {},
            status: {},
            tags: {},
          },
        },
      } as any;
    });

    it('should return empty filter when filterDto is undefined', () => {
      const result = buildFilterQuery(mockModel, undefined);
      expect(result).toEqual({});
    });

    it('should return empty filter when filterDto is empty object', () => {
      const result = buildFilterQuery(mockModel, {});
      expect(result).toEqual({});
    });

    it('should build regex filter for string values', () => {
      const result = buildFilterQuery(mockModel, { name: 'John' });
      expect(result).toEqual({
        name: { $regex: /John/i },
      });
    });

    it('should build $in filter for array values', () => {
      const result = buildFilterQuery(mockModel, { tags: ['tag1', 'tag2'] });
      expect(result).toEqual({
        tags: { $in: ['tag1', 'tag2'] },
      });
    });

    it('should use direct value for non-string, non-array values', () => {
      const result = buildFilterQuery(mockModel, { age: 25, status: true });
      expect(result).toEqual({
        age: 25,
        status: true,
      });
    });

    it('should ignore fields not in schema paths', () => {
      const result = buildFilterQuery(mockModel, {
        name: 'John',
        invalidField: 'value',
      });
      expect(result).toEqual({
        name: { $regex: /John/i },
      });
      expect(result).not.toHaveProperty('invalidField');
    });

    it('should handle multiple filters', () => {
      const result = buildFilterQuery(mockModel, {
        name: 'John',
        age: 25,
        tags: ['tag1', 'tag2'],
      });
      expect(result).toEqual({
        name: { $regex: /John/i },
        age: 25,
        tags: { $in: ['tag1', 'tag2'] },
      });
    });
  });

  describe('buildSortObject', () => {
    it('should return empty object when sorts is undefined', () => {
      const result = buildSortObject(undefined);
      expect(result).toEqual({});
    });

    it('should return empty object when sorts is empty string', () => {
      const result = buildSortObject('');
      expect(result).toEqual({});
    });

    it('should build sort object with ascending order', () => {
      const result = buildSortObject('name:asc');
      expect(result).toEqual({ name: 1 });
    });

    it('should build sort object with descending order', () => {
      const result = buildSortObject('name:desc');
      expect(result).toEqual({ name: -1 });
    });

    it('should default to ascending for unknown order', () => {
      const result = buildSortObject('name:unknown');
      expect(result).toEqual({ name: 1 });
    });

    it('should handle multiple sort fields', () => {
      const result = buildSortObject('name:asc,age:desc,email:asc');
      expect(result).toEqual({
        name: 1,
        age: -1,
        email: 1,
      });
    });

    it('should trim whitespace from field names and order', () => {
      const result = buildSortObject(' name : asc , age : desc ');
      expect(result).toEqual({
        name: 1,
        age: -1,
      });
    });

    it('should handle case-insensitive order values', () => {
      const result = buildSortObject('name:ASC,age:DESC,email:Desc');
      expect(result).toEqual({
        name: 1,
        age: -1,
        email: -1,
      });
    });

    it('should ignore invalid sort format', () => {
      const result = buildSortObject('name,age:desc');
      expect(result).toEqual({
        age: -1,
      });
    });
  });

  describe('buildQueryOptions', () => {
    let mockModel: Model<any>;

    beforeEach(() => {
      mockModel = {
        schema: {
          paths: {
            name: {},
            email: {},
            age: {},
          },
        },
      } as any;
    });

    it('should build query options with default values', () => {
      const queryDto: BaseQueryDto = {};
      const result = buildQueryOptions(mockModel, queryDto);

      expect(result.skip).toBe(0);
      expect(result.limit).toBe(10);
      expect(result.filter).toEqual({});
      expect(result.sortObject).toEqual({});
      expect(result.projection).toEqual({});
      expect(result.populate).toEqual([]);
      expect(result.transformations).toEqual([]);
    });

    it('should calculate skip correctly based on page and limit', () => {
      const queryDto: BaseQueryDto = { page: 3, limit: 20 };
      const result = buildQueryOptions(mockModel, queryDto);

      expect(result.skip).toBe(40); // (3 - 1) * 20
      expect(result.limit).toBe(20);
    });

    it('should build complete query options', () => {
      const queryDto: BaseQueryDto = {
        page: 2,
        limit: 15,
        fields: 'name,email',
        sorts: 'name:asc,age:desc',
        filter: { name: 'John' },
      };
      const result = buildQueryOptions(mockModel, queryDto);

      expect(result.skip).toBe(15);
      expect(result.limit).toBe(15);
      expect(result.filter).toEqual({
        name: { $regex: /John/i },
      });
      expect(result.sortObject).toEqual({
        name: 1,
        age: -1,
      });
      expect(result.projection).toEqual({
        name: 1,
        email: 1,
      });
    });
  });

  describe('transformDocuments', () => {
    it('should return documents unchanged when transformations is empty', () => {
      const docs = [{ name: 'John', age: 25 }];
      const result = transformDocuments(docs, [], {});
      expect(result).toEqual(docs);
    });

    it('should transform single document', () => {
      const doc = { user: { name: 'John', email: 'john@example.com' } };
      const transformations = [
        { source: 'user.name', dest: 'userName' },
        { source: 'user.email', dest: 'userEmail' },
      ];
      const projection: ProjectionType<any> = {};

      const result = transformDocuments(doc, transformations, projection);
      expect(result).toEqual({
        userName: 'John',
        userEmail: 'john@example.com',
      });
    });

    it('should transform array of documents', () => {
      const docs = [
        { user: { name: 'John' } },
        { user: { name: 'Jane' } },
      ];
      const transformations = [{ source: 'user.name', dest: 'userName' }];
      const projection: ProjectionType<any> = {};

      const result = transformDocuments(docs, transformations, projection);
      expect(result).toEqual([
        { userName: 'John' },
        { userName: 'Jane' },
      ]);
    });

    it('should keep projected fields not part of transformation', () => {
      const doc = { id: '123', name: 'John', user: { email: 'john@example.com' } };
      const transformations = [{ source: 'user.email', dest: 'email' }];
      const projection: ProjectionType<any> = { id: 1, name: 1 };

      const result = transformDocuments(doc, transformations, projection);
      expect(result).toEqual({
        id: '123',
        name: 'John',
        email: 'john@example.com',
      });
    });

    it('should handle undefined values in transformation', () => {
      const doc = { name: 'John' };
      const transformations = [{ source: 'user.email', dest: 'email' }];
      const projection: ProjectionType<any> = {};

      const result = transformDocuments(doc, transformations, projection);
      expect(result).toEqual({});
    });

    it('should handle null document', () => {
      const transformations = [{ source: 'user.name', dest: 'userName' }];
      const projection: ProjectionType<any> = {};

      const result = transformDocuments(null, transformations, projection);
      expect(result).toBeNull();
    });

    it('should handle nested destination paths', () => {
      const doc = { name: 'John', email: 'john@example.com' };
      const transformations = [
        { source: 'name', dest: 'user.name' },
        { source: 'email', dest: 'user.email' },
      ];
      const projection: ProjectionType<any> = {};

      const result = transformDocuments(doc, transformations, projection);
      expect(result).toEqual({
        user: {
          name: 'John',
          email: 'john@example.com',
        },
      });
    });
  });
});


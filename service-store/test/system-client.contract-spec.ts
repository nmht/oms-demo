import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { SystemClientService } from '../src/apis/system-client.service';

describe('contract: SystemClientService envelopes', () => {
  let client: SystemClientService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true })],
      providers: [SystemClientService],
    }).compile();

    client = module.get(SystemClientService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('getStoreIdByCode accepts SuccessResponse envelope with result.data[0]._id', async () => {
    const fakeFetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        message: 'ok',
        result: { data: [{ _id: 'store1', code: 'S1' }], total: 1 },
      }),
    });
    (global as any).fetch = fakeFetch;

    const id = await client.getStoreIdByCode('S1');
    expect(id).toBe('store1');
  });

  it('getUserPermissions accepts raw array response', async () => {
    const fakeFetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ['p1', 'p2'],
    });
    (global as any).fetch = fakeFetch;

    const perms = await client.getUserPermissions('u1');
    expect(perms).toEqual(['p1', 'p2']);
  });

  it('getUserPermissions accepts {result:{data:[...]}} response', async () => {
    const fakeFetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        message: 'ok',
        result: { data: ['p1'] },
      }),
    });
    (global as any).fetch = fakeFetch;

    const perms = await client.getUserPermissions('u1');
    expect(perms).toEqual(['p1']);
  });
});


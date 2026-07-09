import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const Filter = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const query = request.query;
    const filter = {};

    for (const key in query) {
      if (key.startsWith('filter[')) {
        const match = key.match(/filter\[([a-zA-Z0-9_]+)\]/);
        if (match && match[1]) {
          const filterKey = match[1];
          filter[filterKey] = query[key];
        }
      }
    }

    return filter;
  },
);


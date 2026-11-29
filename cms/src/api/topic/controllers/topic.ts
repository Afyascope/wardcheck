import { factories } from '@strapi/strapi';

const toNumber = (value: unknown, fallback: number): number => {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export default factories.createCoreController('api::topic.topic', ({ strapi }) => ({
  /**
   * Topics discovered through the REST API always start as drafts. Publication is a
   * separate, explicit administrator action in the Strapi admin panel.
   */
  async create(ctx) {
    ctx.query = { ...ctx.query, status: 'draft' };
    return super.create(ctx);
  },

  async checkDuplicate(ctx) {
    const service = strapi.service('api::topic.topic') as any;
    const title = Array.isArray(ctx.query.title) ? ctx.query.title[0] : ctx.query.title;

    if (typeof title !== 'string' || !title.trim()) {
      return ctx.badRequest('A non-empty "title" query parameter is required.');
    }

    const topic = await service.findDuplicate(title);

    ctx.body = {
      data: {
        duplicate: Boolean(topic),
        topic: topic ?? null,
      },
    };
  },

  async findPendingArticle(ctx) {
    const service = strapi.service('api::topic.topic') as any;
    const start = Math.max(0, toNumber(ctx.query.start, 0));
    const limit = toNumber(ctx.query.limit, -1);

    const result = await service.findPendingArticleTopics({ start, limit });

    ctx.body = {
      data: result.topics,
      meta: {
        pagination: {
          start: result.start,
          limit: result.limit,
          total: result.total,
        },
      },
    };
  },

  async createArticle(ctx) {
    const service = strapi.service('api::topic.topic') as any;
    const topicDocumentId = Array.isArray(ctx.params.id) ? ctx.params.id[0] : ctx.params.id;
    const body = (ctx.request.body ?? {}) as Record<string, unknown>;

    if (!topicDocumentId) {
      return ctx.badRequest('A topic document id is required.');
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return ctx.badRequest('The request body must be an article data object.');
    }

    const result = await service.createArticleForTopic(topicDocumentId, body);

    if (result.created) {
      ctx.status = 201;
    }

    ctx.body = {
      data: result.article,
      meta: {
        created: result.created,
        topic: {
          documentId: result.topic.documentId,
          title: result.topic.title,
          publishedAt: result.topic.publishedAt,
        },
      },
    };
  },
}));

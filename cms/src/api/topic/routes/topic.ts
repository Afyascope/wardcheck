import { factories } from '@strapi/strapi';

const coreRouter = factories.createCoreRouter('api::topic.topic');

const customRoutes = [
  {
    method: 'GET',
    path: '/topics/check-duplicate',
    handler: 'api::topic.topic.checkDuplicate',
    config: {
      policies: [],
    },
  },
  {
    method: 'GET',
    path: '/topics/pending-article',
    handler: 'api::topic.topic.findPendingArticle',
    config: {
      policies: [],
    },
  },
  {
    method: 'POST',
    path: '/topics/:id/article',
    handler: 'api::topic.topic.createArticle',
    config: {
      policies: [],
    },
  },
];

export default {
  type: 'content-api',
  get routes() {
    const coreRoutes = coreRouter.routes as unknown as any[];
    return [...customRoutes, ...coreRoutes];
  },
};

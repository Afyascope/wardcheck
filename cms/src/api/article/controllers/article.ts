import { factories } from '@strapi/strapi';

import { extractDocumentId } from '../../topic/utils';

export default factories.createCoreController('api::article.article', () => ({
  /**
   * Articles generated from a Topic must remain drafts until an administrator
   * explicitly publishes them. Articles created without a Topic keep Strapi's
   * existing REST behaviour.
   */
  async create(ctx) {
    const data = (ctx.request.body as any)?.data;

    if (extractDocumentId(data?.topic)) {
      ctx.query = { ...ctx.query, status: 'draft' };
    }

    return super.create(ctx);
  },
}));

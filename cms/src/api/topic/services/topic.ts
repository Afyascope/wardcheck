import { factories } from '@strapi/strapi';
import { errors } from '@strapi/utils';

import { cleanTitle, extractDocumentId, normalizeTitle, slugify } from '../utils';

const TOPIC_UID = 'api::topic.topic';
const ARTICLE_UID = 'api::article.article';

type PaginationOptions = {
  start?: number;
  limit?: number;
};

export default factories.createCoreService(TOPIC_UID, ({ strapi }) => {
  const topicDocuments = () => strapi.documents(TOPIC_UID) as any;
  const articleDocuments = () => strapi.documents(ARTICLE_UID) as any;

  async function findDocumentByDocumentId(
    uid: string,
    documentId: string,
    options: Record<string, unknown> = {}
  ) {
    const documents = strapi.documents(uid as any) as any;

    const draft = await documents.findOne({
      documentId,
      ...options,
    });

    if (draft) return draft;

    return documents.findOne({
      documentId,
      status: 'published',
      ...options,
    });
  }

  /**
   * Finds an existing topic by its normalized title across draft and published entries.
   */
  async function findDuplicate(title: string) {
    const normalized = normalizeTitle(title);

    if (!normalized) return null;

    const rows: Array<{ documentId?: string; title?: string }> = await strapi.db
      .query(TOPIC_UID)
      .findMany({
        select: ['documentId', 'title'],
        orderBy: { id: 'asc' },
      });

    const match = rows.find((row) => normalizeTitle(row.title) === normalized);

    if (!match?.documentId) return null;

    return findDocumentByDocumentId(TOPIC_UID, match.documentId, {
      populate: ['article'],
    });
  }

  async function findAvailableArticleSlug(title: string) {
    const base = slugify(title);
    let slug = base;
    let suffix = 2;

    while (
      await strapi.db.query(ARTICLE_UID).findOne({
        where: { slug } as any,
        select: ['id'],
      })
    ) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }

    return slug;
  }

  /**
   * Finds the article associated with a topic document, regardless of status.
   */
  async function findArticleForTopic(topicDocumentId: string) {
    const rows: Array<{ documentId?: string }> = await strapi.db
      .query(ARTICLE_UID)
      .findMany({
        where: { topic: { documentId: topicDocumentId } } as any,
        select: ['documentId'],
        orderBy: { id: 'asc' },
      });

    if (!rows.length || !rows[0].documentId) return null;

    return findDocumentByDocumentId(ARTICLE_UID, rows[0].documentId, {
      populate: ['topic'],
    });
  }

  return {
    normalizeTitle,
    cleanTitle,
    findDuplicate,
    findArticleForTopic,

    /**
     * Creates a topic unless an equivalent title already exists.
     * The title is stored with normalized whitespace, but existing casing is preserved.
     */
    async createUnique(data: Record<string, unknown>) {
      const title = cleanTitle(data.title);

      if (!title) {
        throw new errors.ValidationError('Topic title is required.');
      }

      const existing = await findDuplicate(title);

      if (existing) {
        return { topic: existing, created: false };
      }

      const topic = await topicDocuments().create({
        data: {
          ...data,
          title,
        },
        populate: ['article'],
      });

      return { topic, created: true };
    },

    /**
     * Returns published topics that do not have an article in any publication state.
     */
    async findPendingArticleTopics({ start = 0, limit }: PaginationOptions = {}) {
      const publishedTopics: Array<Record<string, any>> = await topicDocuments().findMany({
        status: 'published',
        sort: { publishedAt: 'asc' },
        pagination: { start: 0, limit: -1 },
        populate: ['article'],
      });

      const pending: Array<Record<string, any>> = [];

      for (const topic of publishedTopics) {
        if (topic.article) continue;

        const article = await findArticleForTopic(topic.documentId);

        if (!article) {
          pending.push(topic);
        }
      }

      const safeStart = Math.max(0, Number(start) || 0);
      const safeLimit =
        limit === undefined || Number(limit) < 0 ? pending.length : Math.max(0, Number(limit));

      return {
        topics: pending.slice(safeStart, safeStart + safeLimit),
        total: pending.length,
        start: safeStart,
        limit: safeLimit,
      };
    },

    /**
     * Creates a draft article for a published topic, unless one already exists.
     */
    async createArticleForTopic(
      topicDocumentId: string,
      articleData: Record<string, unknown> = {}
    ) {
      const topic = await topicDocuments().findOne({
        documentId: topicDocumentId,
        status: 'published',
        populate: ['article'],
      });

      if (!topic) {
        throw new errors.NotFoundError(`Published topic "${topicDocumentId}" was not found.`);
      }

      const existing = await findArticleForTopic(topicDocumentId);

      if (existing) {
        return { topic, article: existing, created: false };
      }

      const title = cleanTitle(articleData.title) || topic.title;
      const data: Record<string, unknown> = {
        ...articleData,
        title,
        topic: topicDocumentId,
      };

      if (!cleanTitle(articleData.slug)) {
        data.slug = await findAvailableArticleSlug(title);
      }

      delete data.publishedAt;

      const article = await articleDocuments().create({
        data,
        populate: ['topic'],
      });

      const updatedTopic =
        (await topicDocuments().findOne({
          documentId: topicDocumentId,
          status: 'published',
          populate: ['article'],
        })) ?? topic;

      return { topic: updatedTopic, article, created: true };
    },

    /**
     * Returns the topic documentId referenced by an article relation payload.
     */
    extractTopicDocumentId(value: unknown) {
      return extractDocumentId(value);
    },
  };
});

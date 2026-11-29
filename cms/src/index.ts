import { cleanTitle, extractDocumentId } from './api/topic/utils';

const PUBLIC_READ_ACTIONS = [
  'api::article.article.find',
  'api::article.article.findOne',
  'api::salary-guide.salary-guide.find',
  'api::salary-guide.salary-guide.findOne',
  'api::career-guide.career-guide.find',
  'api::career-guide.career-guide.findOne',
  'api::workplace-guide.workplace-guide.find',
  'api::workplace-guide.workplace-guide.findOne',
  'api::author.author.find',
  'api::author.author.findOne',
  'api::category.category.find',
  'api::category.category.findOne',
  'api::tag.tag.find',
  'api::tag.tag.findOne',
];

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * Registers WardCheck lifecycle rules and keeps the public/admin configuration idempotent.
   *
   * - Topic discovery creates drafts and ignores duplicate normalized titles.
   * - Generated articles stay drafts and are never generated twice for the same Topic.
   * - The Topic admin list shows title, source, category and the related article.
   * - The public role keeps read-only access to published editorial content.
   */
  async bootstrap({ strapi }: { strapi: import('@strapi/strapi').Core.Strapi }) {
    strapi.documents.use(async (context, next) => {
      if (context.action !== 'create') {
        return next();
      }

      if (context.uid === 'api::topic.topic') {
        const data = context.params?.data as Record<string, unknown> | undefined;

        if (data && typeof data.title === 'string') {
          data.title = cleanTitle(data.title);

          const service = strapi.service('api::topic.topic') as any;
          const existing = await service.findDuplicate(data.title);

          if (existing) {
            strapi.log.info(`Duplicate topic ignored: "${data.title}"`);
            return existing;
          }
        }
      }

      if (context.uid === 'api::article.article') {
        const data = context.params?.data as Record<string, unknown> | undefined;
        const topicDocumentId = extractDocumentId(data?.topic);

        if (topicDocumentId) {
          const service = strapi.service('api::topic.topic') as any;
          const existing = await service.findArticleForTopic(topicDocumentId);

          if (existing) {
            strapi.log.info(
              `Article generation skipped: topic "${topicDocumentId}" already has an article`
            );
            return existing;
          }
        }
      }

      return next();
    });

    await ensureTopicAdminList(strapi);

    const publicRole = await strapi.db
      .query('plugin::users-permissions.role')
      .findOne({ where: { type: 'public' } });

    if (!publicRole) return;

    const existing = await strapi.db
      .query('plugin::users-permissions.permission')
      .findMany({ where: { role: publicRole.id } });

    const existingActions = new Set(existing.map((permission) => permission.action));

    for (const action of PUBLIC_READ_ACTIONS) {
      if (!existingActions.has(action)) {
        await strapi.db.query('plugin::users-permissions.permission').create({
          data: { action, role: publicRole.id },
        });
      }
    }
  },
};

async function ensureTopicAdminList(strapi: import('@strapi/strapi').Core.Strapi) {
  const contentManager = strapi.plugin('content-manager');
  const contentType = strapi.contentType('api::topic.topic');

  if (!contentManager || !contentType) return;

  const configurationService = contentManager.service('content-types');
  const configuration = await configurationService.findConfiguration(contentType);
  const requiredFields = ['title', 'source', 'category', 'article'];
  const currentList: string[] = configuration.layouts?.list ?? [];
  const nextList = [
    ...currentList.filter((field) => !requiredFields.includes(field)),
    ...requiredFields,
  ];

  if (JSON.stringify(currentList) !== JSON.stringify(nextList)) {
    await configurationService.updateConfiguration(contentType, {
      ...configuration,
      layouts: {
        ...configuration.layouts,
        list: nextList,
      },
    });
  }
}

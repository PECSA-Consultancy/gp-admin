import { createTenantCollectionHandlers, requireTitleField } from '@/lib/apiFactory';
import { getNotices, saveNotice } from '@/lib/db';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'notices',
  listKey: 'notices',
  itemKey: 'notice',
  bilingualFields: ['title', 'description'],
  getList: getNotices,
  saveItem: saveNotice,
  validateCreate: requireTitleField('Notice'),
  prepareCreate: (body) => ({
    ...body,
    publishDate: body.publishDate || new Date().toISOString().split('T')[0],
    isPinned: Boolean(body.isPinned),
    status: body.status || 'published',
  }),
});

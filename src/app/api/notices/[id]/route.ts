import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteNotice, saveNotice } from '@/lib/db';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'notices',
  itemKey: 'notice',
  notFoundMessage: 'Notice not found',
  bilingualFields: ['title', 'description'],
  saveItem: saveNotice,
  deleteItem: deleteNotice,
});

import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteOfficial, saveOfficial } from '@/lib/db';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'officials',
  itemKey: 'official',
  notFoundMessage: 'Official not found',
  bilingualFields: ['name', 'designation'],
  saveItem: saveOfficial,
  deleteItem: deleteOfficial,
});

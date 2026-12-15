import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteScheme, saveScheme } from '@/lib/db';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'schemes',
  itemKey: 'scheme',
  notFoundMessage: 'Scheme not found',
  bilingualFields: ['title', 'shortDescription', 'eligibility', 'benefits', 'applicationProcess'],
  saveItem: saveScheme,
  deleteItem: deleteScheme,
});

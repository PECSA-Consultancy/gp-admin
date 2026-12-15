import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteService, saveService } from '@/lib/db';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'services',
  itemKey: 'service',
  notFoundMessage: 'Service not found',
  bilingualFields: ['title', 'description'],
  saveItem: saveService,
  deleteItem: deleteService,
});

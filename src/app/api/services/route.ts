import { createTenantCollectionHandlers, requireTitleField } from '@/lib/apiFactory';
import { getServices, saveService } from '@/lib/db';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'services',
  listKey: 'services',
  itemKey: 'service',
  bilingualFields: ['title', 'description'],
  getList: getServices,
  saveItem: saveService,
  validateCreate: requireTitleField('Service'),
  prepareCreate: (body) => ({
    ...body,
    order: body.order !== undefined ? body.order : 10,
    isActive: body.isActive !== undefined ? body.isActive : true,
  }),
});

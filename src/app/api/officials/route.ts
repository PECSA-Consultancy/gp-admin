import { createTenantCollectionHandlers, requireNameField } from '@/lib/apiFactory';
import { getOfficials, saveOfficial } from '@/lib/db';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'officials',
  listKey: 'officials',
  itemKey: 'official',
  bilingualFields: ['name', 'designation'],
  getList: getOfficials,
  saveItem: saveOfficial,
  validateCreate: requireNameField('Official'),
  prepareCreate: (body) => ({
    ...body,
    order: body.order !== undefined ? body.order : 10,
    isActive: body.isActive !== undefined ? body.isActive : true,
  }),
});

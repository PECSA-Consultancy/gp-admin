import { createTenantCollectionHandlers, requireNameField } from '@/lib/apiFactory';
import { getFacilities, saveFacility } from '@/lib/db';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'facilities',
  listKey: 'facilities',
  itemKey: 'facility',
  bilingualFields: ['name', 'description'],
  getList: getFacilities,
  saveItem: saveFacility,
  validateCreate: requireNameField('Facility'),
  prepareCreate: (body) => ({
    ...body,
    order: body.order !== undefined ? body.order : 10,
  }),
});

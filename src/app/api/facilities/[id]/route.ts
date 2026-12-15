import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteFacility, saveFacility } from '@/lib/db';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'facilities',
  itemKey: 'facility',
  notFoundMessage: 'Facility not found',
  bilingualFields: ['name', 'description'],
  saveItem: saveFacility,
  deleteItem: deleteFacility,
});

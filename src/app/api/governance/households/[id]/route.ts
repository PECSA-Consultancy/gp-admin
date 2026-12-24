import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteHousehold, saveHousehold } from '@/lib/erpDb';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'smart_governance',
  itemKey: 'household',
  notFoundMessage: 'Household record not found',
  bilingualFields: ['headName', 'remarks'],
  saveItem: saveHousehold,
  deleteItem: deleteHousehold,
});

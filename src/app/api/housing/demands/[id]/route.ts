import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteHousingDemand, saveHousingDemand } from '@/lib/db';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'housing',
  itemKey: 'demand',
  notFoundMessage: 'Namuna 9 housing register entry not found',
  bilingualFields: ['householdHead', 'remarks'],
  saveItem: saveHousingDemand,
  deleteItem: deleteHousingDemand,
});

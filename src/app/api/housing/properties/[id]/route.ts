import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteHousingProperty, saveHousingProperty } from '@/lib/db';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'housing',
  itemKey: 'property',
  notFoundMessage: 'Namuna 8 property record not found',
  bilingualFields: [
    'roadOrStreetName',
    'ownerName',
    'fatherOrSpouseName',
    'occupierName',
    'propertyDescription',
    'remarks',
  ],
  saveItem: saveHousingProperty,
  deleteItem: deleteHousingProperty,
});

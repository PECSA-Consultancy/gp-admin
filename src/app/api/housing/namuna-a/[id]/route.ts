import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteHousingNamunaA, saveHousingNamunaA } from '@/lib/db';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'housing',
  itemKey: 'notice',
  notFoundMessage: 'Namuna A writ notice not found',
  bilingualFields: [
    'recipientName',
    'villageName',
    'taxOrDuesDescription',
    'againstDepartment',
    'remarks',
  ],
  saveItem: saveHousingNamunaA,
  deleteItem: deleteHousingNamunaA,
});

import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteHousingLog, saveHousingLog } from '@/lib/db';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'housing',
  itemKey: 'log',
  notFoundMessage: 'Namuna 10 register entry not found',
  bilingualFields: ['applicantName', 'subject', 'details', 'amountInWords'],
  saveItem: saveHousingLog,
  deleteItem: deleteHousingLog,
});

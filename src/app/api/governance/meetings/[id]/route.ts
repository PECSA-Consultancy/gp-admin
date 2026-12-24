import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteMeeting, saveMeeting } from '@/lib/erpDb';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'smart_governance',
  itemKey: 'meeting',
  notFoundMessage: 'Gram Sabha meeting not found',
  bilingualFields: ['title', 'venue', 'agenda', 'minutes'],
  saveItem: saveMeeting,
  deleteItem: deleteMeeting,
});

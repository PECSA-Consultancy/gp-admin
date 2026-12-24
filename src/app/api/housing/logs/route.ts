import { createTenantCollectionHandlers, hasBilingualValue } from '@/lib/apiFactory';
import { getHousingLogs, saveHousingLog } from '@/lib/db';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'housing',
  listKey: 'logs',
  itemKey: 'log',
  bilingualFields: ['applicantName', 'subject', 'details', 'amountInWords'],
  getList: getHousingLogs,
  saveItem: saveHousingLog,
  validateCreate: (body) => {
    if (!String(body.propertyId || '').trim() && !String(body.propertyNumber || '').trim()) {
      return 'Linked Namuna 8 property is required';
    }
    if (!hasBilingualValue(body.subject as { en?: string; mr?: string })) {
      return 'Entry subject (English or Marathi) is required';
    }
    return null;
  },
  prepareCreate: (body) => ({
    ...body,
    entryDate: body.entryDate || new Date().toISOString().split('T')[0],
    financialYear: body.financialYear || '2026-27',
    entryType: body.entryType || 'verification',
    status: body.status || 'verified',
  }),
});

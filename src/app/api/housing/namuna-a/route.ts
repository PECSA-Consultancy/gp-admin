import { createTenantCollectionHandlers } from '@/lib/apiFactory';
import { getHousingNamunaAs, saveHousingNamunaA } from '@/lib/db';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'housing',
  listKey: 'notices',
  itemKey: 'notice',
  bilingualFields: [
    'recipientName',
    'villageName',
    'taxOrDuesDescription',
    'againstDepartment',
    'remarks',
  ],
  getList: getHousingNamunaAs,
  saveItem: saveHousingNamunaA,
  validateCreate: (body) => {
    if (!String(body.propertyId || '').trim() && !String(body.propertyNumber || '').trim()) {
      return 'Linked Namuna 8 house / property is required';
    }
    return null;
  },
  prepareCreate: (body) => ({
    ...body,
    noticeDate: body.noticeDate || new Date().toISOString().split('T')[0],
    financialYear: body.financialYear || '2026-27',
    dueDays: Number(body.dueDays) || 30,
    status: body.status || 'issued',
  }),
});

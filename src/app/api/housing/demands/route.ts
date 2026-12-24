import { createTenantCollectionHandlers } from '@/lib/apiFactory';
import { getHousingDemands, saveHousingDemand } from '@/lib/db';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'housing',
  listKey: 'demands',
  itemKey: 'demand',
  bilingualFields: ['householdHead', 'remarks'],
  getList: getHousingDemands,
  saveItem: saveHousingDemand,
  validateCreate: (body) => {
    if (!String(body.propertyId || '').trim() && !String(body.propertyNumber || '').trim()) {
      return 'Linked Namuna 8 property is required';
    }
    if (!String(body.financialYear || '').trim()) {
      return 'Financial year is required';
    }
    return null;
  },
  prepareCreate: (body) => ({
    ...body,
    occupancyStatus: body.occupancyStatus || 'occupied',
    housingCondition: body.housingCondition || 'good',
    verificationStatus: body.verificationStatus || 'verified',
    taxDeferred: true,
  }),
});

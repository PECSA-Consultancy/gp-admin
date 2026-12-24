import { createTenantCollectionHandlers, hasBilingualValue } from '@/lib/apiFactory';
import { getHouseholds, saveHousehold } from '@/lib/erpDb';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'smart_governance',
  listKey: 'households',
  itemKey: 'household',
  bilingualFields: ['headName', 'remarks'],
  getList: getHouseholds,
  saveItem: saveHousehold,
  validateCreate: (body) => {
    if (!hasBilingualValue(body.headName as { en?: string; mr?: string })) {
      return 'Head of household name is required';
    }
    if (!String(body.wardNumber || '').trim()) {
      return 'Ward number is required';
    }
    return null;
  },
});

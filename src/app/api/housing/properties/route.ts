import { createTenantCollectionHandlers, hasBilingualValue } from '@/lib/apiFactory';
import { getHousingProperties, saveHousingProperty } from '@/lib/db';

const PROPERTY_BILINGUAL_FIELDS = [
  'roadOrStreetName',
  'ownerName',
  'fatherOrSpouseName',
  'occupierName',
  'propertyDescription',
  'remarks',
];

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'housing',
  listKey: 'properties',
  itemKey: 'property',
  bilingualFields: PROPERTY_BILINGUAL_FIELDS,
  getList: getHousingProperties,
  saveItem: saveHousingProperty,
  validateCreate: (body) => {
    if (!String(body.propertyNumber || '').trim()) {
      return 'Property / House number is required';
    }
    if (!String(body.wardNumber || '').trim()) {
      return 'Ward number is required';
    }
    if (!hasBilingualValue(body.ownerName as { en?: string; mr?: string })) {
      return 'Owner name (English or Marathi) is required';
    }
    return null;
  },
  prepareCreate: (body) => ({
    ...body,
    status: body.status || 'verified',
    category: body.category || 'residential',
    constructionType: body.constructionType || 'pakka',
    usageType: body.usageType || 'self_occupied',
  }),
});

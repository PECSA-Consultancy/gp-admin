import { createTenantCollectionHandlers, requireTitleField } from '@/lib/apiFactory';
import { getSchemes, saveScheme } from '@/lib/db';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'schemes',
  listKey: 'schemes',
  itemKey: 'scheme',
  bilingualFields: ['title', 'shortDescription', 'eligibility', 'benefits', 'applicationProcess'],
  getList: getSchemes,
  saveItem: saveScheme,
  validateCreate: requireTitleField('Scheme'),
  prepareCreate: (body) => ({
    ...body,
    order: body.order !== undefined ? body.order : 10,
    isActive: body.isActive !== undefined ? body.isActive : true,
  }),
});

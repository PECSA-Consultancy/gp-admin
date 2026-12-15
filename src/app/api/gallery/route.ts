import { createTenantCollectionHandlers } from '@/lib/apiFactory';
import { getGalleryItems, saveGalleryItem } from '@/lib/db';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'gallery',
  listKey: 'gallery',
  itemKey: 'item',
  bilingualFields: ['title'],
  getList: getGalleryItems,
  saveItem: saveGalleryItem,
  validateCreate: (raw) => (raw.imageUrl ? null : 'Image URL is required'),
  prepareCreate: (body) => ({
    ...body,
    order: body.order !== undefined ? body.order : 10,
  }),
});

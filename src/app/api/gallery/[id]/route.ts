import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteGalleryItem, saveGalleryItem } from '@/lib/db';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'gallery',
  itemKey: 'item',
  notFoundMessage: 'Gallery item not found',
  bilingualFields: ['title'],
  saveItem: saveGalleryItem,
  deleteItem: deleteGalleryItem,
});

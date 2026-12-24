import { createTenantItemHandlers } from '@/lib/apiFactory';
import { deleteCertificate, saveCertificate } from '@/lib/erpDb';

export const { PUT, DELETE } = createTenantItemHandlers({
  moduleKey: 'certificates',
  itemKey: 'certificate',
  notFoundMessage: 'Certificate not found',
  bilingualFields: ['applicantName', 'fatherOrSpouseName', 'purpose', 'remarks'],
  saveItem: saveCertificate,
  deleteItem: deleteCertificate,
});

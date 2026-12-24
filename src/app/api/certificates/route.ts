import { createTenantCollectionHandlers, hasBilingualValue } from '@/lib/apiFactory';
import { getCertificates, saveCertificate } from '@/lib/erpDb';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'certificates',
  listKey: 'certificates',
  itemKey: 'certificate',
  bilingualFields: ['applicantName', 'fatherOrSpouseName', 'purpose', 'remarks'],
  getList: getCertificates,
  saveItem: saveCertificate,
  validateCreate: (body) => {
    if (!hasBilingualValue(body.applicantName as { en?: string; mr?: string })) {
      return 'Applicant name (English or Marathi) is required';
    }
    return null;
  },
  prepareCreate: (body) => ({
    ...body,
    issueDate: body.issueDate || new Date().toISOString().split('T')[0],
    certificateType: body.certificateType || 'residence',
    status: body.status || 'issued',
  }),
});

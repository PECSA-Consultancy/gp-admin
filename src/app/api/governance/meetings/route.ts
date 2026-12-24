import { createTenantCollectionHandlers, requireTitleField } from '@/lib/apiFactory';
import { getMeetings, saveMeeting } from '@/lib/erpDb';

export const { GET, POST } = createTenantCollectionHandlers({
  moduleKey: 'smart_governance',
  listKey: 'meetings',
  itemKey: 'meeting',
  bilingualFields: ['title', 'venue', 'agenda', 'minutes'],
  getList: getMeetings,
  saveItem: saveMeeting,
  validateCreate: requireTitleField('Meeting'),
  prepareCreate: (body) => ({
    ...body,
    meetingDate: body.meetingDate || new Date().toISOString().split('T')[0],
    meetingType: body.meetingType || 'gram_sabha',
    status: body.status || 'scheduled',
  }),
});

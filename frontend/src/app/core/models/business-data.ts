export interface BusinessLocation {
  id: number;
  city: string;
  state: string;
  type: string;
  description: string;
}

export const BUSINESS_LOCATIONS: BusinessLocation[] = [

  {
    id: 1,
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    type: 'Primary Location',
    description:
      'Our primary business location serving customers across Lucknow and surrounding areas.'
  },

  {
    id: 2,
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    type: 'Service Area',
    description:
      'Serving residential, commercial and interior requirements across Varanasi.'
  },

  {
    id: 3,
    city: 'Mughalsarai',
    state: 'Uttar Pradesh',
    type: 'Service Area',
    description:
      'Providing material supply and interior project services in Mughalsarai and nearby areas.'
  }

];
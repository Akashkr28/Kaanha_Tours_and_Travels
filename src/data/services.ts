import type { Service } from './types';

/** Services shown on the Services page. `featured: true` also shows the card on the home page (4 max). */
export const services: Service[] = [
  {
    slug: 'road-trips',
    title: 'Tour packages by road',
    description:
      'Planned trips to pilgrim towns, hill stations and beaches. You get the car, an experienced driver and a day-by-day route. Stays are booked by you.',
    icon: 'package',
    featured: true,
  },
  {
    slug: 'outstation',
    title: 'Outstation cabs',
    description:
      'One-way or round trips from Jamshedpur to any city, with clean cars and drivers who know the highways.',
    icon: 'car',
    featured: true,
  },
  {
    slug: 'local',
    title: 'Local city rides',
    description:
      'Hire a car by the hour or for the full day in Jamshedpur: shopping, hospital visits, family functions or sightseeing.',
    icon: 'map',
    featured: true,
  },
  {
    slug: 'transfers',
    title: 'Airport and station transfers',
    description:
      'On-time pick-up and drop for airports and railway stations, with help loading your luggage.',
    icon: 'plane',
    featured: true,
  },
  {
    slug: 'groups',
    title: 'Tempo travellers for groups',
    description:
      'Tempo travellers and mini buses for families, societies, schools and pilgrimage groups travelling together.',
    icon: 'users',
  },
  {
    slug: 'corporate-events',
    title: 'Corporate and event cars',
    description:
      'Cars for employee travel, guest pick-ups and weddings in and around Jamshedpur, with monthly billing on request.',
    icon: 'briefcase',
  },
];

export const bookingSteps = [
  {
    title: 'Tell us your plan',
    description:
      'Call, WhatsApp or send an enquiry with where you are going, your dates and how many people.',
  },
  {
    title: 'Get a clear quote',
    description:
      'We suggest the right vehicle and route, and share an all-inclusive fare with no hidden charges.',
  },
  {
    title: 'Confirm with an advance',
    description:
      'Pay a small advance to reserve the car and driver for your dates. You get written confirmation.',
  },
  {
    title: 'Travel with support',
    description: 'Your driver and our team stay reachable on the phone through the whole trip.',
  },
];

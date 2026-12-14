import { photos } from './images';
import { site } from './site';

/** Content for the About page. Replace every [PLACEHOLDER] with real details. */
export const about = {
  storyPhoto: photos.groupHill,
  story: [
    'Kaanha Tours and Travels started in Jamshedpur with a simple idea: plan every trip the way you would plan one for your own family. That means honest fares, clean cars, careful drivers and a phone that is always answered.',
    `We started in June 2026 and have completed ${site.tripsCompleted} successful trips so far, from local runs to outstation journeys, including regular trips for ${site.trustedBy.namedClient || site.trustedBy.unnamedClient}. [Add who started Kaanha and why, in a sentence or two.]`,
  ],
  promises: [
    {
      title: 'Clear pricing',
      description:
        'One quote with everything listed. No surprise charges halfway through the trip.',
    },
    {
      title: 'Clean, checked cars',
      description:
        'Every vehicle is cleaned and checked before a trip, and every driver is verified by us.',
    },
    {
      title: 'Always reachable',
      description: 'A real person on the phone or WhatsApp from departure until you are back home.',
    },
    {
      title: 'Plans that fit you',
      description:
        'Elders, kids, extra luggage or tight budgets: we pick the right vehicle and pace for your family.',
    },
  ],
  /** Team members. Leave `photo` empty to show initials. */
  team: [
    { name: '[TEAM MEMBER NAME]', role: '[ROLE, e.g. Founder]', photo: '' },
    { name: '[TEAM MEMBER NAME]', role: '[ROLE, e.g. Tour planner]', photo: '' },
    { name: '[TEAM MEMBER NAME]', role: '[ROLE, e.g. Fleet manager]', photo: '' },
    { name: '[TEAM MEMBER NAME]', role: '[ROLE, e.g. Driver]', photo: '' },
  ],
  /**
   * Customer reviews. Only add real reviews, copied with permission (e.g. from Google).
   * The placeholders below are shown until you replace them.
   */
  reviews: [
    { quote: '[CUSTOMER REVIEW TEXT]', name: '[CUSTOMER NAME]', trip: '[TRIP TAKEN]' },
    { quote: '[CUSTOMER REVIEW TEXT]', name: '[CUSTOMER NAME]', trip: '[TRIP TAKEN]' },
    { quote: '[CUSTOMER REVIEW TEXT]', name: '[CUSTOMER NAME]', trip: '[TRIP TAKEN]' },
  ],
};

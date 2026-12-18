import { site } from './site';

/** Content for the About page. Replace every [PLACEHOLDER] with real details. */
export const about = {
  /**
   * The proprietor, shown in "Our story". To add the photo, put a portrait (vertical, ideally
   * 4:5) in public/images/ and set `photo` to its path, e.g. '/images/abhay-kumar-singh.jpg'.
   * While `photo` is empty, a monogram card is shown instead.
   */
  proprietor: {
    name: 'Abhay Kumar Singh',
    role: 'Proprietor',
    photo: '' as string,
    quote: 'Every passenger who sits in a Kaanha car should feel they are travelling with family.',
  },
  story: [
    'Kaanha Tours and Travels began as a small dream of Abhay Kumar Singh. After retiring from Prabhat Khabar, one of the leading newspapers of Jharkhand, Abhay Kumar Singh wanted to build something new: the first business foundation for a middle-class family, and a spark to do something great.',
    'It started with our first car, a Maruti Suzuki Ertiga VXI. Our first client, and our very first trip, came from Prabhat Khabar, the same newspaper where the journey began.',
    `What makes us different is simple: Kaanha is a family business, so every booking is personal. You get one clear fare up front, a clean and checked car, a careful driver, and a phone that is answered day and night. Since June 2026 we have completed ${site.tripsCompleted} trips this way, and we plan every one as if our own family were on board.`,
  ],
  /** Milestones shown under the story. Only real events. */
  milestones: [
    { label: 'The dream', text: 'A retirement from Prabhat Khabar becomes the start of a family business' },
    { label: 'First car', text: 'A Maruti Suzuki Ertiga VXI joins as our first vehicle' },
    { label: 'June 2026', text: 'Our first trip, for our first client, Prabhat Khabar' },
    { label: 'Today', text: `${site.tripsCompleted} successful trips and growing` },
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
  /**
   * Team members. Leave `photo` empty to show initials; `qualification` is optional.
   * Entries still in [SQUARE BRACKETS] are hidden.
   */
  team: [
    { name: 'Abhay Kumar Singh', role: 'Proprietor', photo: '' },
    { name: 'Rina Singh', role: 'Business Partner', photo: '' },
    {
      name: 'Akash Kumar Singh',
      role: 'Head of Technology & AI',
      qualification: 'MCA, Amity University',
      photo: '',
    },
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

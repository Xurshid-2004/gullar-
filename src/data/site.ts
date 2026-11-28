/**
 * Business details shown across the site.
 * Replace these placeholders with your shop's real contact information before launch.
 */
export const SITE = {
  name: 'Gulzor',
  tagline: 'Plant Studio',
  city: 'Tashkent',
  url: 'https://gulzor.uz',
  phone: '+998 90 123 45 67',
  phoneHref: 'tel:+998901234567',
  email: 'hello@gulzor.uz',
  address: 'Amir Temur Avenue 15, Tashkent',
  mapQuery: 'Amir Temur Avenue, Tashkent',
  hours: [
    { days: 'Mon – Sat', time: '08:00 – 21:00' },
    { days: 'Sunday', time: '09:00 – 19:00' },
  ],
  social: {
    instagram: 'https://instagram.com/gulzor.uz',
    telegram: 'https://t.me/gulzor_uz',
    facebook: 'https://facebook.com/gulzor.uz',
  },
  /** Orders above this amount get free delivery inside the city. */
  freeDeliveryFrom: 300_000,
  deliveryFee: 30_000,
} as const

export const CATEGORIES = [
  { id: 'all', label: 'All', count: 12 },
  { id: 'indian', label: 'Indian & Bowls', count: 4 },
  { id: 'pizza', label: 'Artisan Pizza', count: 2 },
  { id: 'asian', label: 'Asian & Sushi', count: 2 },
  { id: 'groceries', label: 'Fresh Groceries', count: 4 },
  { id: 'healthy', label: 'Salads & Healthy', count: 2 },
];

export const RESTAURANTS = [
  {
    id: 'rest-1',
    name: 'Dasi Spice Kitchen',
    category: 'indian',
    cuisines: ['North Indian', 'Biryani', 'Tandoor'],
    rating: 4.8,
    deliveryMinutes: '20–25 mins',
    priceForTwo: '$28',
    offer: '20% OFF UP TO $8',
    isOpen: true,
    featuredItem: {
      id: 'item-101',
      name: 'Smoked Butter Chicken Bowl',
      price: 14.5,
      description: 'Charred chicken tikka in creamy tomato-fenugreek gravy with saffron basmati.',
    },
    image:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'rest-2',
    name: 'Forno & Crust Pizzeria',
    category: 'pizza',
    cuisines: ['Neapolitan Pizza', 'Pasta', 'Desserts'],
    rating: 4.7,
    deliveryMinutes: '25–30 mins',
    priceForTwo: '$34',
    offer: 'FREE GARLIC KNOTS',
    isOpen: true,
    featuredItem: {
      id: 'item-102',
      name: 'Wood-Fired Margherita',
      price: 16.0,
      description: 'San Marzano tomatoes, fior di latte mozzarella, fresh basil, and olive oil.',
    },
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'rest-3',
    name: 'Kuro Ramen & Sushi Bar',
    category: 'asian',
    cuisines: ['Japanese', 'Ramen', 'Sushi'],
    rating: 4.9,
    deliveryMinutes: '18–24 mins',
    priceForTwo: '$38',
    offer: '$5 OFF OVER $25',
    isOpen: true,
    featuredItem: {
      id: 'item-103',
      name: 'Tonkotsu Miso Ramen',
      price: 15.75,
      description: '18-hour pork broth, chashu belly, ajitama egg, scallions, and nori.',
    },
    image:
      'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'rest-4',
    name: 'Verde Harvest Bowls',
    category: 'healthy',
    cuisines: ['Salads', 'Grain Bowls', 'Cold-Pressed'],
    rating: 4.6,
    deliveryMinutes: '15–20 mins',
    priceForTwo: '$24',
    offer: 'ZERO DELIVERY FEE',
    isOpen: true,
    featuredItem: {
      id: 'item-104',
      name: 'Avocado Quinoa Harvest Bowl',
      price: 13.25,
      description: 'Roasted sweet potato, crispy chickpeas, kale, avocado, and tahini dressing.',
    },
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'rest-5',
    name: 'Bombay Street Tiffin & Chai',
    category: 'indian',
    cuisines: ['Street Food', 'Chaat', 'South Indian'],
    rating: 4.5,
    deliveryMinutes: '22–28 mins',
    priceForTwo: '$20',
    offer: 'BUY 1 GET 1 CHAI',
    isOpen: true,
    featuredItem: {
      id: 'item-105',
      name: 'Crispy Masala Dosa',
      price: 11.5,
      description: 'Fermented rice crepe stuffed with spiced potato masala and coconut chutney.',
    },
    image:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'rest-6',
    name: 'Nonna’s Late Night Slice',
    category: 'pizza',
    cuisines: ['New York Pizza', 'Calzones'],
    rating: 4.4,
    deliveryMinutes: '35–40 mins',
    priceForTwo: '$26',
    offer: 'OPENS AT 11:00 AM',
    isOpen: false,
    featuredItem: {
      id: 'item-106',
      name: 'Hot Honey Pepperoni Pie',
      price: 18.0,
      description: 'Crisp cup-and-char pepperoni drizzled with Calabrian chili honey.',
    },
    image:
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80',
  },
];

export const GROCERY_ITEMS = [
  {
    id: 'groc-1',
    name: 'Organic Hass Avocados (4 Pack)',
    category: 'groceries',
    unit: '4 pcs • Fresh Produce',
    price: 5.99,
    deliveryMinutes: '12 mins',
    inStock: true,
    image:
      'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'groc-2',
    name: 'Artisan Sourdough Boule',
    category: 'groceries',
    unit: '500g • Bakery',
    price: 6.5,
    deliveryMinutes: '12 mins',
    inStock: true,
    image:
      'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'groc-3',
    name: 'Pasture-Raised Eggs (12 ct)',
    category: 'groceries',
    unit: '1 dozen • Dairy & Eggs',
    price: 7.25,
    deliveryMinutes: '12 mins',
    inStock: true,
    image:
      'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'groc-4',
    name: 'Cold-Pressed Valencia Orange Juice',
    category: 'groceries',
    unit: '1 L • Beverages',
    price: 4.75,
    deliveryMinutes: '12 mins',
    inStock: false,
    image:
      'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=600&q=80',
  },
];

export const DIRECTORY_GROUPS = [
  {
    title: 'Explore Food',
    links: [
      { label: 'Top Rated Restaurants', href: '#restaurants' },
      { label: 'Indian & Biryani Bowls', href: '#restaurants' },
      { label: 'Wood-Fired Pizza', href: '#restaurants' },
      { label: 'Ramen & Sushi Bars', href: '#restaurants' },
      { label: 'Healthy Grain Bowls', href: '#restaurants' },
    ],
  },
  {
    title: 'Fresh Groceries',
    links: [
      { label: '12-Min Express Produce', href: '#groceries' },
      { label: 'Artisan Bakery & Breads', href: '#groceries' },
      { label: 'Dairy, Eggs & Breakfast', href: '#groceries' },
      { label: 'Pantry Staples & Spices', href: '#groceries' },
      { label: 'Cold-Pressed Beverages', href: '#groceries' },
    ],
  },
  {
    title: 'Dasi Kitchen',
    links: [
      { label: 'About Dasi Kitchen', href: '#top' },
      { label: 'Partner With Us', href: '#top' },
      { label: 'Delivery Standards', href: '#top' },
      { label: 'Accessibility Statement', href: '#top' },
    ],
  },
];

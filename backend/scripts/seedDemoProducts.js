const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const Product = require('../src/models/Product');
const Category = require('../src/models/Category');
const Settings = require('../src/models/Settings');

const CATEGORY_DEFS = [
  {
    name: 'T-Shirts',
    slug: 't-shirts',
    description: 'Breathable combed cotton and heavyweight jersey tees built for daily rotation.',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    displayOrder: 1,
    isActive: true,
  },
  {
    name: 'Shirts',
    slug: 'shirts',
    description: 'Airy Bengal linen, crisp poplin, and tailored Oxford button-downs.',
    image: 'https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?auto=format&fit=crop&w=900&q=80',
    displayOrder: 2,
    isActive: true,
  },
  {
    name: 'Jeans',
    slug: 'jeans',
    description: 'Structured selvedge, tapered stretch, and heritage relaxed-fit denim.',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
    displayOrder: 3,
    isActive: true,
  },
  {
    name: 'Saris',
    slug: 'saris',
    description: 'Handloom Tant, Jamdani weaves, Chanderi, and festive Banarasi drapes.',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80',
    displayOrder: 4,
    isActive: true,
  },
];

const DEMO_PRODUCTS = [
  // ======================== T-SHIRTS (5) ========================
  {
    name: 'Supima Crewneck Everyday Tee',
    slug: 'supima-crewneck-everyday-tee',
    categorySlug: 't-shirts',
    subCategory: 'Essential Tees',
    brand: 'Ayan Bastralaya',
    gender: 'Unisex',
    price: 699,
    compareAtPrice: 999,
    costPrice: 360,
    shortDescription: 'Ultra-soft long-staple cotton jersey with a clean rib-knit collar.',
    description: 'Crafted from 210 GSM Supima cotton for enduring softness and zero-twist breathability. Pre-shrunk and enzyme-washed so the drape stays crisp wash after wash.',
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1759572095317-3a96f9a98e2b?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Ivory White', value: 'ivory-white', hex: '#F5F4EF', imageIndex: 0 },
      { label: 'Obsidian Black', value: 'obsidian-black', hex: '#1C1C1E', imageIndex: 1 },
      { label: 'Sage Moss', value: 'sage-moss', hex: '#6A7B67', imageIndex: 2 },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    isFeatured: true,
    isNewArrival: true,
    rating: 4.8,
    numReviews: 24,
    tags: ['t-shirt', 'supima', 'cotton', 'everyday', 'unisex'],
  },
  {
    name: 'Heavyweight Drop-Shoulder Tee',
    slug: 'heavyweight-drop-shoulder-tee',
    categorySlug: 't-shirts',
    subCategory: 'Oversized Tees',
    brand: 'Ayan Bastralaya',
    gender: 'Unisex',
    price: 849,
    compareAtPrice: 1199,
    costPrice: 440,
    shortDescription: 'Boxy 260 GSM brushed jersey silhouette with dropped shoulders.',
    description: 'Cut in a relaxed street-ready proportion with heavyweight 260 GSM combed cotton. Features a thick 1-inch collar bind and double-needle hem stitching.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446929/ayan-bastralaya/sample-catalog/sample-everyday-cotton-tee.jpg',
      'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1521498542256-5aeb47ba2b36?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Ecru Sand', value: 'ecru-sand', hex: '#E5DEC9', imageIndex: 0 },
      { label: 'Chalk White', value: 'chalk-white', hex: '#F7F6F2', imageIndex: 1 },
      { label: 'Terracotta', value: 'terracotta', hex: '#B9503E', imageIndex: 2 },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    isFeatured: true,
    isNewArrival: true,
    rating: 4.7,
    numReviews: 18,
    tags: ['t-shirt', 'oversized', 'heavyweight', 'streetwear'],
  },
  {
    name: 'Washed Vintage Pocket Tee',
    slug: 'washed-vintage-pocket-tee',
    categorySlug: 't-shirts',
    subCategory: 'Essential Tees',
    brand: 'Ayan Bastralaya',
    gender: 'Men',
    price: 799,
    compareAtPrice: 1099,
    costPrice: 400,
    shortDescription: 'Garment-dyed cotton tee with a mitered chest pocket.',
    description: 'Individually garment-dyed for a sun-faded character and velvety handfeel from day one. Detailed with a tonal chest pocket and subtle side-seam vents.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446930/ayan-bastralaya/sample-catalog/sample-washed-graphic-tee.jpg',
      'https://images.unsplash.com/photo-1622445275463-afa2ab738c34?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1574180566232-aaad1b5b8450?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Slate Navy', value: 'slate-navy', hex: '#29384C', imageIndex: 0 },
      { label: 'Cloud White', value: 'cloud-white', hex: '#F3F2EE', imageIndex: 1 },
      { label: 'Charcoal', value: 'charcoal', hex: '#2D3033', imageIndex: 2 },
    ],
    sizes: ['M', 'L', 'XL'],
    isFeatured: false,
    isNewArrival: true,
    rating: 4.6,
    numReviews: 14,
    tags: ['t-shirt', 'pocket-tee', 'vintage', 'cotton'],
  },
  {
    name: 'Ribbed Relaxed Polo Tee',
    slug: 'ribbed-relaxed-polo-tee',
    categorySlug: 't-shirts',
    subCategory: 'Polo Tees',
    brand: 'Ayan Bastralaya',
    gender: 'Men',
    price: 999,
    compareAtPrice: 1399,
    costPrice: 510,
    shortDescription: 'Open-placket pique polo with breathable waffle-rib structure.',
    description: 'A refined take on the classic polo featuring a buttonless Johnny collar, breathable honeycomb cotton pique, and clean split hems.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446931/ayan-bastralaya/sample-catalog/sample-classic-crew-t-shirt.jpg',
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446931/ayan-bastralaya/sample-catalog/sample-relaxed-fit-tee.jpg',
      'https://images.unsplash.com/photo-1627225924765-552d49cf47ad?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Forest Green', value: 'forest-green', hex: '#173C31', imageIndex: 0 },
      { label: 'Warm Cream', value: 'warm-cream', hex: '#F1EDE0', imageIndex: 1 },
      { label: 'Espresso', value: 'espresso', hex: '#4B362B', imageIndex: 2 },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    isFeatured: false,
    isNewArrival: true,
    rating: 4.9,
    numReviews: 11,
    tags: ['t-shirt', 'polo', 'smart-casual', 'cotton'],
  },
  {
    name: 'Organic Slub Weekend Tee',
    slug: 'organic-slub-weekend-tee',
    categorySlug: 't-shirts',
    subCategory: 'Essential Tees',
    brand: 'Ayan Bastralaya',
    gender: 'Unisex',
    price: 749,
    compareAtPrice: 999,
    costPrice: 375,
    shortDescription: 'Lightweight textured slub cotton tee tailored for humid summers.',
    description: 'Spun from organic uneven-yarn slub cotton that lets air circulate naturally. Effortless drape for layering or wearing solo.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446932/ayan-bastralaya/sample-catalog/sample-oversized-street-tee.jpg',
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446933/ayan-bastralaya/sample-catalog/sample-weekend-print-tee.jpg',
    ],
    colors: [
      { label: 'Ink Black', value: 'ink-black', hex: '#141517', imageIndex: 0 },
      { label: 'Clay Rust', value: 'clay-rust', hex: '#A84B36', imageIndex: 1 },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    isFeatured: false,
    isNewArrival: false,
    rating: 4.5,
    numReviews: 9,
    tags: ['t-shirt', 'organic', 'slub', 'summer'],
  },

  // ======================== SHIRTS (5) ========================
  {
    name: 'Bespoke Bengal Linen Shirt',
    slug: 'bespoke-bengal-linen-shirt',
    categorySlug: 'shirts',
    subCategory: 'Linen Shirts',
    brand: 'Ayan Bastralaya',
    gender: 'Men',
    price: 1599,
    compareAtPrice: 2199,
    costPrice: 820,
    shortDescription: 'Pure European flax linen shirt washed for airy summer comfort.',
    description: 'Woven from 100% pure linen with mother-of-pearl buttons and a relaxed French placket. Naturally moisture-wicking and softens beautifully with every wear.',
    images: [
      'https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1713881842156-3d9ef36418cc?auto=format&fit=crop&w=900&q=80',
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446934/ayan-bastralaya/sample-catalog/sample-airy-linen-shirt.jpg',
    ],
    colors: [
      { label: 'Natural Oat', value: 'natural-oat', hex: '#E8DFC8', imageIndex: 0 },
      { label: 'Sky Chambray', value: 'sky-chambray', hex: '#8EA8C3', imageIndex: 1 },
      { label: 'Deep Pine', value: 'deep-pine', hex: '#1D4438', imageIndex: 2 },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    isFeatured: true,
    isNewArrival: true,
    rating: 4.9,
    numReviews: 31,
    tags: ['shirt', 'linen', 'summer', 'breathable'],
  },
  {
    name: 'Tailored Oxford Button-Down',
    slug: 'tailored-oxford-button-down',
    categorySlug: 'shirts',
    subCategory: 'Oxford Shirts',
    brand: 'Ayan Bastralaya',
    gender: 'Men',
    price: 1399,
    compareAtPrice: 1899,
    costPrice: 700,
    shortDescription: 'Classic basketweave Oxford cotton with soft button-down collar.',
    description: 'A wardrobe cornerstone tailored in medium-weight combed Oxford cloth. Designed to transition smoothly from workday meetings to evening dinners.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446934/ayan-bastralaya/sample-catalog/sample-oxford-button-shirt.jpg',
      'https://images.unsplash.com/photo-1624835567150-0c530a20d8cc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1713881587420-113c1c43e28a?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Powder Blue', value: 'powder-blue', hex: '#B8CDE0', imageIndex: 0 },
      { label: 'Cobalt Navy', value: 'cobalt-navy', hex: '#233857', imageIndex: 1 },
      { label: 'Crisp White', value: 'crisp-white', hex: '#FFFFFF', imageIndex: 2 },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    isFeatured: true,
    isNewArrival: true,
    rating: 4.8,
    numReviews: 22,
    tags: ['shirt', 'oxford', 'formal', 'smart-casual'],
  },
  {
    name: 'Resort Cuban Collar Shirt',
    slug: 'resort-cuban-collar-shirt',
    categorySlug: 'shirts',
    subCategory: 'Resort Shirts',
    brand: 'Ayan Bastralaya',
    gender: 'Men',
    price: 1499,
    compareAtPrice: 1999,
    costPrice: 740,
    shortDescription: 'Relaxed camp-collar drape in breathable viscose-cotton blend.',
    description: 'Effortless holiday tailoring with an open Cuban lapel, straight hem, and fluid drape that pairs cleanly with chinos or relaxed denim.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446936/ayan-bastralaya/sample-catalog/sample-holiday-print-shirt.jpg',
      'https://images.unsplash.com/photo-1626557981101-aae6f84aa6ff?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Warm Sand', value: 'warm-sand', hex: '#D9C7A8', imageIndex: 0 },
      { label: 'Gingham Blue', value: 'gingham-blue', hex: '#6384A6', imageIndex: 1 },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    isFeatured: false,
    isNewArrival: true,
    rating: 4.7,
    numReviews: 16,
    tags: ['shirt', 'cuban-collar', 'resort', 'casual'],
  },
  {
    name: 'Fine Cotton Poplin Shirt',
    slug: 'fine-cotton-poplin-shirt',
    categorySlug: 'shirts',
    subCategory: 'Poplin Shirts',
    brand: 'Ayan Bastralaya',
    gender: 'Unisex',
    price: 1299,
    compareAtPrice: 1699,
    costPrice: 640,
    shortDescription: 'Crisp high-thread-count poplin weave with a clean concealed placket.',
    description: 'Smooth 2-ply Giza cotton poplin engineered for a polished drape with minimal creasing. Finished with single-needle side seams and adjustable barrel cuffs.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446935/ayan-bastralaya/sample-catalog/sample-everyday-poplin-shirt.jpg',
      'https://images.unsplash.com/photo-1642764873654-9eef0467b342?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1642764873649-5c228ce3fe74?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Pearl White', value: 'pearl-white', hex: '#F8F7F3', imageIndex: 0 },
      { label: 'Indigo Stripe', value: 'indigo-stripe', hex: '#2C4166', imageIndex: 1 },
      { label: 'Stone Grey', value: 'stone-grey', hex: '#B7B1A5', imageIndex: 2 },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    isFeatured: false,
    isNewArrival: false,
    rating: 4.6,
    numReviews: 12,
    tags: ['shirt', 'poplin', 'cotton', 'workwear'],
  },
  {
    name: 'Twill Utility Overshirt',
    slug: 'twill-utility-overshirt',
    categorySlug: 'shirts',
    subCategory: 'Overshirts',
    brand: 'Ayan Bastralaya',
    gender: 'Men',
    price: 1899,
    compareAtPrice: 2499,
    costPrice: 950,
    shortDescription: 'Structured brushed cotton twill shacket with twin utility pockets.',
    description: 'Midweight 310 GSM diagonal twill cut to layer smoothly over crewneck tees. Features horn-style buttons, reinforced elbows, and deep bellows pockets.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446937/ayan-bastralaya/sample-catalog/sample-utility-overshirt.jpg',
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446938/ayan-bastralaya/sample-catalog/sample-relaxed-collar-shirt.jpg',
    ],
    colors: [
      { label: 'Olive Bark', value: 'olive-bark', hex: '#4F5841', imageIndex: 0 },
      { label: 'Umber Brown', value: 'umber-brown', hex: '#6E4D38', imageIndex: 1 },
    ],
    sizes: ['M', 'L', 'XL'],
    isFeatured: true,
    isNewArrival: false,
    rating: 4.8,
    numReviews: 19,
    tags: ['shirt', 'overshirt', 'twill', 'layering'],
  },

  // ======================== JEANS (5) ========================
  {
    name: 'Selvedge Straight Fit Jeans',
    slug: 'selvedge-straight-fit-jeans',
    categorySlug: 'jeans',
    subCategory: 'Straight Denim',
    brand: 'Ayan Bastralaya',
    gender: 'Men',
    price: 1999,
    compareAtPrice: 2699,
    costPrice: 1020,
    shortDescription: '13 oz rope-dyed indigo denim with classic straight leg and selvedge ID.',
    description: 'Cut with a comfortable mid-rise and true straight leg from hip to ankle. Woven on shuttle-inspired looms with antique copper rivets and heavy twill pocket bags.',
    images: [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80',
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446939/ayan-bastralaya/sample-catalog/sample-straight-fit-denim.jpg',
      'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Raw Indigo', value: 'raw-indigo', hex: '#202D44', imageIndex: 0 },
      { label: 'Vintage Wash', value: 'vintage-wash', hex: '#627E9E', imageIndex: 1 },
      { label: 'Coal Black', value: 'coal-black', hex: '#1F2024', imageIndex: 2 },
    ],
    sizes: ['30', '32', '34', '36'],
    isFeatured: true,
    isNewArrival: true,
    rating: 4.9,
    numReviews: 27,
    tags: ['jeans', 'denim', 'selvedge', 'straight-fit'],
  },
  {
    name: 'Tapered Comfort Stretch Denim',
    slug: 'tapered-comfort-stretch-denim',
    categorySlug: 'jeans',
    subCategory: 'Slim Tapered',
    brand: 'Ayan Bastralaya',
    gender: 'Men',
    price: 1799,
    compareAtPrice: 2399,
    costPrice: 900,
    shortDescription: '98% organic cotton, 2% elastane denim tailored for all-day movement.',
    description: 'Engineered with subtle 2% recovery stretch so your knees never bag out. Clean matte hardware and a subtle taper that sits neatly over sneakers or loafers.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446940/ayan-bastralaya/sample-catalog/sample-everyday-slim-jeans.jpg',
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Mid Blue', value: 'mid-blue', hex: '#4A6B8C', imageIndex: 0 },
      { label: 'Dark Rinse', value: 'dark-rinse', hex: '#1C283D', imageIndex: 1 },
    ],
    sizes: ['30', '32', '34', '36'],
    isFeatured: false,
    isNewArrival: true,
    rating: 4.7,
    numReviews: 15,
    tags: ['jeans', 'denim', 'stretch', 'tapered'],
  },
  {
    name: 'Relaxed Carpenter Denim',
    slug: 'relaxed-carpenter-denim',
    categorySlug: 'jeans',
    subCategory: 'Relaxed Denim',
    brand: 'Ayan Bastralaya',
    gender: 'Unisex',
    price: 2199,
    compareAtPrice: 2899,
    costPrice: 1120,
    shortDescription: 'Workwear-inspired wide relaxed denim with contrast bar-tack stitching.',
    description: 'Generously proportioned through the thigh with utility rule pockets, triple-stitched outseams, and a broken-in stone wash.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446941/ayan-bastralaya/sample-catalog/sample-relaxed-blue-denim.jpg',
      'https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1714143136372-ddaf8b606da7?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Stone Indigo', value: 'stone-indigo', hex: '#566D87', imageIndex: 0 },
      { label: 'Ocean Fade', value: 'ocean-fade', hex: '#6F8EAD', imageIndex: 1 },
      { label: 'Ice Blue', value: 'ice-blue', hex: '#A8BED4', imageIndex: 2 },
    ],
    sizes: ['30', '32', '34', '36'],
    isFeatured: true,
    isNewArrival: false,
    rating: 4.8,
    numReviews: 13,
    tags: ['jeans', 'denim', 'carpenter', 'relaxed'],
  },
  {
    name: 'Classic Slim Indigo Jeans',
    slug: 'classic-slim-indigo-jeans',
    categorySlug: 'jeans',
    subCategory: 'Slim Denim',
    brand: 'Ayan Bastralaya',
    gender: 'Men',
    price: 1699,
    compareAtPrice: 2299,
    costPrice: 860,
    shortDescription: 'Clean dark-indigo everyday jeans with zero whiskering.',
    description: 'Dress-up-ready indigo denim with tonal stitching, a crisp silhouette, and reinforced waistband for everyday office or weekend styling.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446942/ayan-bastralaya/sample-catalog/sample-classic-indigo-jeans.jpg',
      'https://images.unsplash.com/photo-1602293589930-45aad59ba3ab?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Classic Indigo', value: 'classic-indigo', hex: '#365578', imageIndex: 0 },
      { label: 'Deep Cobalt', value: 'deep-cobalt', hex: '#233952', imageIndex: 1 },
    ],
    sizes: ['30', '32', '34'],
    isFeatured: false,
    isNewArrival: false,
    rating: 4.6,
    numReviews: 10,
    tags: ['jeans', 'denim', 'slim', 'indigo'],
  },
  {
    name: 'Wide-Leg Heritage Denim',
    slug: 'wide-leg-heritage-denim',
    categorySlug: 'jeans',
    subCategory: 'Wide Leg Denim',
    brand: 'Ayan Bastralaya',
    gender: 'Women',
    price: 2099,
    compareAtPrice: 2799,
    costPrice: 1050,
    shortDescription: 'High-waisted architectural wide-leg jeans in washed organic twill.',
    description: 'Tailored high at the waist with a sweeping wide leg and crisp center press crease. Crafted from non-stretch 12.5 oz heritage cotton denim.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446942/ayan-bastralaya/sample-catalog/sample-wide-leg-denim.jpg',
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446943/ayan-bastralaya/sample-catalog/sample-daily-denim-trousers.jpg',
      'https://images.unsplash.com/photo-1714729382668-7bc3bb261662?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Ocean Wash', value: 'ocean-wash', hex: '#5A7DA1', imageIndex: 0 },
      { label: 'Deep Ink', value: 'deep-ink', hex: '#1B2436', imageIndex: 1 },
      { label: 'Washed Ash', value: 'washed-ash', hex: '#767B82', imageIndex: 2 },
    ],
    sizes: ['30', '32', '34', '36'],
    isFeatured: false,
    isNewArrival: true,
    rating: 4.8,
    numReviews: 21,
    tags: ['jeans', 'denim', 'wide-leg', 'women'],
  },

  // ======================== SARIS (5) ========================
  {
    name: 'Handloom Tant Cotton Sari',
    slug: 'handloom-tant-cotton-sari',
    categorySlug: 'saris',
    subCategory: 'Handloom Tant',
    brand: 'Ayan Bastralaya',
    gender: 'Women',
    price: 2499,
    compareAtPrice: 3299,
    costPrice: 1350,
    shortDescription: 'Featherlight Shantipur handloom cotton sari with woven temple border.',
    description: 'Handwoven by Bengal master weavers in crisp 100-count mercerized cotton. Breathable, luminous, and framed with traditional temple motifs on the pallu.',
    images: [
      'https://images.unsplash.com/photo-1619516388835-2b60acc4049e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1678705730064-a7ecbab4b3fb?auto=format&fit=crop&w=900&q=80',
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446944/ayan-bastralaya/sample-catalog/sample-garden-print-sari.jpg',
    ],
    colors: [
      { label: 'Vermilion & Ivory', value: 'vermilion-ivory', hex: '#B93B2F', imageIndex: 0 },
      { label: 'Alabaster Red', value: 'alabaster-red', hex: '#EFECE6', imageIndex: 1 },
      { label: 'Emerald & Gold', value: 'emerald-gold', hex: '#1B5E43', imageIndex: 2 },
    ],
    sizes: ['5.5m (Classic)', '6.0m (Long Drape)', '6.3m (With Blouse)'],
    isFeatured: true,
    isNewArrival: true,
    rating: 4.9,
    numReviews: 34,
    tags: ['sari', 'saree', 'tant', 'handloom', 'cotton'],
  },
  {
    name: 'Banarasi Silk Zari Sari',
    slug: 'banarasi-silk-zari-sari',
    categorySlug: 'saris',
    subCategory: 'Banarasi Silk',
    brand: 'Ayan Bastralaya',
    gender: 'Women',
    price: 4499,
    compareAtPrice: 5999,
    costPrice: 2600,
    shortDescription: 'Lustrous Katan silk Banarasi weave accented with antique gold zari.',
    description: 'Heirloom-grade mulberry silk woven with intricate kadhua floral jaal motifs and a rich zari pallu. Includes an unstitched brocade blouse piece.',
    images: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1641699862936-be9f49b1c38d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1654764746225-e63f5e90facd?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Crimson Maroon', value: 'crimson-maroon', hex: '#7F1D28', imageIndex: 0 },
      { label: 'Royal Purple', value: 'royal-purple', hex: '#532864', imageIndex: 1 },
      { label: 'Bridal Scarlet', value: 'bridal-scarlet', hex: '#A61C24', imageIndex: 2 },
    ],
    sizes: ['5.5m (Classic)', '6.0m (Long Drape)', '6.3m (With Blouse)'],
    isFeatured: true,
    isNewArrival: true,
    rating: 5.0,
    numReviews: 42,
    tags: ['sari', 'saree', 'banarasi', 'silk', 'festive'],
  },
  {
    name: 'Bengal Jamdani Weave Sari',
    slug: 'bengal-jamdani-weave-sari',
    categorySlug: 'saris',
    subCategory: 'Jamdani',
    brand: 'Ayan Bastralaya',
    gender: 'Women',
    price: 3599,
    compareAtPrice: 4599,
    costPrice: 2050,
    shortDescription: 'Sheer Dhakai Jamdani muslin interlaced with hand-loomed geometric motifs.',
    description: 'An emblem of Bengal craft—translucent hand-spun cotton-silk base inlaid with supplementary weft floral motifs that appear suspended in the fabric.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446945/ayan-bastralaya/sample-catalog/sample-soft-drape-sari.jpg',
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=80',
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446947/ayan-bastralaya/sample-catalog/sample-woven-border-sari.jpg',
    ],
    colors: [
      { label: 'Ivory Gold', value: 'ivory-gold', hex: '#EFE6CF', imageIndex: 0 },
      { label: 'Rose & Tangerine', value: 'rose-tangerine', hex: '#D9848B', imageIndex: 1 },
      { label: 'Peacock Green', value: 'peacock-green', hex: '#1B6859', imageIndex: 2 },
    ],
    sizes: ['5.5m (Classic)', '6.0m (Long Drape)', '6.3m (With Blouse)'],
    isFeatured: true,
    isNewArrival: false,
    rating: 4.9,
    numReviews: 29,
    tags: ['sari', 'saree', 'jamdani', 'bengal', 'handloom'],
  },
  {
    name: 'Chanderi Floral Tissue Sari',
    slug: 'chanderi-floral-tissue-sari',
    categorySlug: 'saris',
    subCategory: 'Chanderi',
    brand: 'Ayan Bastralaya',
    gender: 'Women',
    price: 2899,
    compareAtPrice: 3799,
    costPrice: 1620,
    shortDescription: 'Gossamer Chanderi silk-cotton sari with delicate zari butis.',
    description: 'Celebrated for its luminous sheen and weightless drape. Woven with fine silk warp and cotton weft, finished with hand-knotted tassels along the pallu.',
    images: [
      'https://images.unsplash.com/photo-1710967074868-2041e4f44c17?auto=format&fit=crop&w=900&q=80',
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446946/ayan-bastralaya/sample-catalog/sample-occasion-sari.jpg',
    ],
    colors: [
      { label: 'Lotus Pink', value: 'lotus-pink', hex: '#D6647E', imageIndex: 0 },
      { label: 'Sunlit Ochre', value: 'sunlit-ochre', hex: '#C98A32', imageIndex: 1 },
    ],
    sizes: ['5.5m (Classic)', '6.0m (Long Drape)', '6.3m (With Blouse)'],
    isFeatured: false,
    isNewArrival: true,
    rating: 4.7,
    numReviews: 17,
    tags: ['sari', 'saree', 'chanderi', 'occasion'],
  },
  {
    name: 'Kanjivaram Festive Border Sari',
    slug: 'kanjivaram-festive-border-sari',
    categorySlug: 'saris',
    subCategory: 'Festive Silk',
    brand: 'Ayan Bastralaya',
    gender: 'Women',
    price: 5299,
    compareAtPrice: 6999,
    costPrice: 3100,
    shortDescription: 'Grand Korvai temple-border silk sari woven for milestone celebrations.',
    description: 'Rich double-warp mulberry silk featuring a contrasting gold-woven temple border and classic rudraksha motifs. Comes with a matching running blouse fabric.',
    images: [
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446947/ayan-bastralaya/sample-catalog/sample-festive-sari.jpg',
      'https://res.cloudinary.com/duyxbtqzy/image/upload/v1797446948/ayan-bastralaya/sample-catalog/sample-classic-sari.jpg',
      'https://images.unsplash.com/photo-1727430228383-aa1fb59db8bf?auto=format&fit=crop&w=900&q=80',
    ],
    colors: [
      { label: 'Temple Red', value: 'temple-red', hex: '#9C2224', imageIndex: 0 },
      { label: 'Forest Emerald', value: 'forest-emerald', hex: '#164A38', imageIndex: 1 },
      { label: 'Midnight Gold', value: 'midnight-gold', hex: '#1F2C48', imageIndex: 2 },
    ],
    sizes: ['5.5m (Classic)', '6.0m (Long Drape)', '6.3m (With Blouse)'],
    isFeatured: true,
    isNewArrival: false,
    rating: 4.9,
    numReviews: 26,
    tags: ['sari', 'saree', 'kanjivaram', 'festive', 'silk'],
  },
];

function buildVariants(item) {
  const variants = [];
  const slugCode = item.slug.replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase();

  item.colors.forEach((color, cIdx) => {
    const colorImg = item.images[color.imageIndex] || item.images[0];
    item.sizes.forEach((sizeLabel, sIdx) => {
      const sizeValue = sizeLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      // Vary stock realistically between 4 and 24 so low-stock badges show on a few variants
      const qty = ((cIdx + sIdx) % 5 === 0) ? 4 : 10 + ((cIdx * 5 + sIdx * 3) % 15);
      variants.push({
        attributes: {
          Color: color.value,
          Size: sizeValue,
        },
        sku: `AB-${slugCode}-${color.value.slice(0, 3).toUpperCase()}-${sizeValue.slice(0, 3).toUpperCase()}`,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        costPrice: item.costPrice,
        inventory: {
          quantity: qty,
          reserved: 0,
          lowStockThreshold: 5,
          trackInventory: true,
        },
        images: [colorImg],
        isActive: true,
      });
    });
  });

  return variants;
}

function buildOptions(item) {
  return [
    {
      name: 'Color',
      values: item.colors.map((c) => ({
        label: c.label,
        value: c.value,
        hex: c.hex,
      })),
    },
    {
      name: 'Size',
      values: item.sizes.map((s) => ({
        label: s,
        value: s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      })),
    },
  ];
}

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set in backend/.env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB:', mongoose.connection.host);

  // 1. Upsert main categories
  const categoryMap = new Map();
  for (const catDef of CATEGORY_DEFS) {
    let cat = await Category.findOne({ slug: catDef.slug });
    if (!cat) {
      cat = await Category.create(catDef);
      console.log('Created category:', cat.name);
    } else {
      Object.assign(cat, catDef);
      await cat.save();
      console.log('Updated category:', cat.name);
    }
    categoryMap.set(cat.slug, cat._id);
  }

  // 2. Remove incomplete sample-* products
  const deleted = await Product.deleteMany({ slug: /^sample-/ });
  console.log(`Removed ${deleted.deletedCount} incomplete sample products`);

  // 3. Upgrade the legacy order-referenced product if it exists so all products meet the standard
  const legacyProduct = await Product.findOne({ slug: 'premium-oversized-cotton-t-shirt' });
  if (legacyProduct) {
    const legacyColors = [
      { label: 'Ivory White', value: 'white', hex: '#F4F4F0', image: legacyProduct.images[0] },
      { label: 'Jet Black', value: 'black', hex: '#1B1B1D', image: legacyProduct.images[1] || legacyProduct.images[0] },
      { label: 'Terracotta Orange', value: 'orange', hex: '#D96B43', image: legacyProduct.images[2] || legacyProduct.images[0] },
    ];
    const legacySizes = ['M', 'L', 'XL'];
    legacyProduct.options = [
      { name: 'Color', values: legacyColors.map(({ label, value, hex }) => ({ label, value, hex })) },
      { name: 'Size', values: legacySizes.map((s) => ({ label: s, value: s.toLowerCase() })) },
    ];
    legacyProduct.variants = [];
    for (const c of legacyColors) {
      for (const s of legacySizes) {
        legacyProduct.variants.push({
          attributes: { Color: c.value, Size: s.toLowerCase() },
          sku: `AB-OVRSZ-${c.value.slice(0, 3).toUpperCase()}-${s}`,
          price: 699,
          compareAtPrice: 999,
          inventory: { quantity: 14, reserved: 0, lowStockThreshold: 5, trackInventory: true },
          images: [c.image],
          isActive: true,
        });
      }
    }
    legacyProduct.colors = legacyColors.map((c) => c.label);
    await legacyProduct.save();
    console.log('Upgraded legacy product:', legacyProduct.name);
  }

  // 4. Upsert all 20 demo products
  let createdCount = 0;
  let updatedCount = 0;

  for (const item of DEMO_PRODUCTS) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) {
      throw new Error(`Missing category for slug ${item.categorySlug}`);
    }

    const payload = {
      name: item.name,
      slug: item.slug,
      description: item.description,
      shortDescription: item.shortDescription,
      category: categoryId,
      subCategory: item.subCategory,
      brand: item.brand,
      gender: item.gender,
      price: item.price,
      compareAtPrice: item.compareAtPrice,
      costPrice: item.costPrice,
      images: item.images,
      options: buildOptions(item),
      variants: buildVariants(item),
      colors: item.colors.map((c) => c.label),
      rating: item.rating,
      numReviews: item.numReviews,
      status: 'active',
      isFeatured: item.isFeatured,
      isNewArrival: item.isNewArrival,
      tags: item.tags,
      seoTitle: `${item.name} | Ayan Bastralaya`,
      seoDescription: item.shortDescription,
    };

    const existing = await Product.findOne({ slug: item.slug });
    if (existing) {
      Object.assign(existing, payload);
      await existing.save();
      updatedCount++;
    } else {
      await Product.create(payload);
      createdCount++;
    }
  }

  // 5. Ensure Settings homepage rows are aligned
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  settings.homepageEyebrow = 'AYAN BASTRALAYA · EVERYDAY, CONSIDERED';
  settings.homepageTitle = 'Pieces made to be worn on repeat.';
  settings.homepageDescription = 'Handloom heritage meets modern everyday tailoring — breathable cottons, pure Bengal linen, structured denim, and festive drapes.';
  await settings.save();

  const totalProducts = await Product.countDocuments();
  console.log(`Seed complete! Created: ${createdCount}, Updated: ${updatedCount}, Total products in DB: ${totalProducts}`);

  // Verify every product meets constraints: >= 2 images, >= 2 colors, >= 3 sizes
  const allProducts = await Product.find().lean();
  const violations = allProducts.filter((p) => {
    const colorOpt = (p.options || []).find((o) => /colou?r/i.test(o.name));
    const sizeOpt = (p.options || []).find((o) => /size/i.test(o.name));
    return (p.images?.length || 0) < 2 || (colorOpt?.values?.length || 0) < 2 || (sizeOpt?.values?.length || 0) < 3;
  });

  console.log(`Constraint check — products failing (>=2 imgs, >=2 colors, >=3 sizes): ${violations.length}`);
  if (violations.length > 0) {
    console.error('Violations:', violations.map((v) => v.name));
    process.exit(1);
  }

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

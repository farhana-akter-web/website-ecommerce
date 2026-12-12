/**
 * AURELIA STUDIO — Product Catalog & Promo Definitions
 */
window.AureliaData = {
  FREE_SHIPPING_THRESHOLD: 150,
  STANDARD_SHIPPING_FEE: 12,
  TAX_RATE: 0.08,

  PROMO_CODES: {
    WELCOME15: { type: 'percent', value: 15, label: '15% Off First Order' },
    AURELIA20: { type: 'percent', value: 20, label: '20% Off Studio Offer' },
    FREESHIP: { type: 'shipping', value: 100, label: 'Free Express Shipping' }
  },

  PRODUCTS: [
    {
      id: 1,
      name: 'Aurelia Studio ANC Headphones',
      category: 'Audio & Tech',
      price: 249,
      compareAtPrice: 299,
      rating: 4.9,
      reviews: 412,
      badge: 'Best Seller',
      badgeTone: 'bg-warning text-dark',
      isNew: false,
      stock: 18,
      image: 'assets/images/prod-headphones.svg',
      description: 'Reference-grade hybrid active noise cancellation paired with custom 40mm beryllium drivers and memory-foam lambskin ear cushions.',
      specs: ['45-hour ANC battery life', 'Multipoint Bluetooth 5.4 & USB-C lossless', 'CNC anodized aluminum yokes'],
      colors: [
        { name: 'Obsidian Slate', hex: '#1e293b' },
        { name: 'Warm Sand', hex: '#d6d3d1' },
        { name: 'Copper Bronze', hex: '#b45309' }
      ]
    },
    {
      id: 2,
      name: 'Monolith Acoustic Speaker',
      category: 'Audio & Tech',
      price: 199,
      compareAtPrice: null,
      rating: 4.8,
      reviews: 189,
      badge: 'New',
      badgeTone: 'bg-dark text-white',
      isNew: true,
      stock: 14,
      image: 'assets/images/prod-speaker.svg',
      description: '360-degree omnidirectional room-filling acoustics housed in bead-blasted aluminum and acoustic weave.',
      specs: ['True wireless stereo pairing', '24-bit/96kHz AirPlay & Bluetooth', 'IPX4 splash resistant chassis'],
      colors: [
        { name: 'Charcoal Stone', hex: '#292524' },
        { name: 'Silver Mist', hex: '#cbd5e1' }
      ]
    },
    {
      id: 3,
      name: 'Tactile 75% Mechanical Keyboard',
      category: 'Workspace',
      price: 169,
      compareAtPrice: 195,
      rating: 4.9,
      reviews: 326,
      badge: 'Save $26',
      badgeTone: 'bg-success text-white',
      isNew: false,
      stock: 22,
      image: 'assets/images/prod-keyboard.svg',
      description: 'Gasket-mounted CNC aluminum 75% wireless mechanical keyboard with hot-swappable tactile switches and programmable brass rotary knob.',
      specs: ['Tri-mode 2.4GHz, BT 5.3 & USB-C', 'Double-shot PBT keycaps', 'Mac & Windows dual layout'],
      colors: [
        { name: 'Graphite Amber', hex: '#0f172a' },
        { name: 'Chalk Cream', hex: '#e7e5e4' }
      ]
    },
    {
      id: 4,
      name: 'Architectural LED Desk Lamp',
      category: 'Home & Living',
      price: 149,
      compareAtPrice: null,
      rating: 4.8,
      reviews: 204,
      badge: 'Editor Pick',
      badgeTone: 'bg-warning text-dark',
      isNew: false,
      stock: 9,
      image: 'assets/images/prod-lamp.svg',
      description: 'Counterbalanced cantilevered task lamp featuring CRI 97+ flicker-free illumination and stepless warm-to-daylight touch dimming.',
      specs: ['2700K–5500K stepless color temp', 'Precision machined brass pivot', 'Auto-dimming ambient sensor'],
      colors: [
        { name: 'Matte Onyx', hex: '#0f172a' },
        { name: 'Brushed Brass', hex: '#d97706' }
      ]
    },
    {
      id: 5,
      name: 'Chronos Titanium Smart Watch',
      category: 'Audio & Tech',
      price: 349,
      compareAtPrice: 399,
      rating: 4.9,
      reviews: 278,
      badge: 'New',
      badgeTone: 'bg-dark text-white',
      isNew: true,
      stock: 11,
      image: 'assets/images/prod-watch.svg',
      description: 'Grade-5 brushed titanium timepiece combining sapphire crystal optics with dual-band GPS and 14-day battery autonomy.',
      specs: ['Sapphire glass AMOLED display', '10 ATM water resistance', '24/7 HRV & sleep coaching'],
      colors: [
        { name: 'Raw Titanium', hex: '#64748b' },
        { name: 'Midnight Steel', hex: '#0f172a' }
      ]
    },
    {
      id: 6,
      name: 'Weatherproof Commuter Pack 22L',
      category: 'Carry & Wear',
      price: 179,
      compareAtPrice: null,
      rating: 4.7,
      reviews: 163,
      badge: null,
      badgeTone: '',
      isNew: false,
      stock: 19,
      image: 'assets/images/prod-backpack.svg',
      description: 'Structured daily carry crafted from 840D recycled ballistic nylon with YKK AquaGuard zippers and suspended 16" laptop vault.',
      specs: ['22L modular clamshell layout', 'Hidden luggage pass-through', 'Magnetic quick-access pocket'],
      colors: [
        { name: 'Slate Black', hex: '#1e293b' },
        { name: 'Olive Moss', hex: '#4d5e4a' }
      ]
    },
    {
      id: 7,
      name: 'Precision Pour-Over Kettle',
      category: 'Home & Living',
      price: 129,
      compareAtPrice: 149,
      rating: 4.9,
      reviews: 241,
      badge: 'Best Seller',
      badgeTone: 'bg-warning text-dark',
      isNew: false,
      stock: 16,
      image: 'assets/images/prod-kettle.svg',
      description: 'PID degree-accurate electric gooseneck kettle with solid walnut counterweight handle and built-in brew stopwatch.',
      specs: ['0.9L surgical-grade 304 steel', '1°F PID hold up to 60 mins', 'Solid American walnut accents'],
      colors: [
        { name: 'Matte Black Walnut', hex: '#1c1917' },
        { name: 'Warm Stone', hex: '#d6d3d1' }
      ]
    },
    {
      id: 8,
      name: 'Ergonomic Mesh Studio Chair',
      category: 'Workspace',
      price: 449,
      compareAtPrice: 520,
      rating: 4.8,
      reviews: 145,
      badge: 'Save $71',
      badgeTone: 'bg-success text-white',
      isNew: false,
      stock: 7,
      image: 'assets/images/prod-chair.svg',
      description: 'Dynamic lumbar-tracking studio chair engineered with breathable elastomeric weave and synchronized weight-sensing tilt.',
      specs: ['4D soft-touch armrests', 'Dynamic posture lumbar support', '12-year structural warranty'],
      colors: [
        { name: 'Obsidian Mesh', hex: '#334155' },
        { name: 'Ash Grey', hex: '#94a3b8' }
      ]
    },
    {
      id: 9,
      name: 'Sculpted Precision Mouse',
      category: 'Workspace',
      price: 89,
      compareAtPrice: null,
      rating: 4.7,
      reviews: 298,
      badge: null,
      badgeTone: '',
      isNew: true,
      stock: 34,
      image: 'assets/images/prod-mouse.svg',
      description: 'Ultra-quiet magnetic scroll wheel mouse sculpted for all-day palm comfort with 8000 DPI glass-tracking sensor.',
      specs: ['Tracks cleanly on clear glass', '70-day USB-C quick charge', '3-device instant flow switch'],
      colors: [
        { name: 'Graphite', hex: '#1e293b' },
        { name: 'Glacier Grey', hex: '#cbd5e1' }
      ]
    },
    {
      id: 10,
      name: 'Ceramic-Lined Travel Tumbler',
      category: 'Home & Living',
      price: 42,
      compareAtPrice: null,
      rating: 4.6,
      reviews: 317,
      badge: null,
      badgeTone: '',
      isNew: false,
      stock: 48,
      image: 'assets/images/prod-tumbler.svg',
      description: 'Double-wall vacuum vessel lined with true ceramic coating so your single-origin coffee never picks up metallic notes.',
      specs: ['16 oz / 473 ml capacity', '12h hot / 24h cold retention', 'Leak-proof 360° sip lid'],
      colors: [
        { name: 'Deep Navy', hex: '#1e293b' },
        { name: 'Amber Clay', hex: '#b45309' },
        { name: 'Sage Mist', hex: '#84a98c' }
      ]
    },
    {
      id: 11,
      name: 'Anodized Aluminum Laptop Riser',
      category: 'Workspace',
      price: 74,
      compareAtPrice: 89,
      rating: 4.8,
      reviews: 176,
      badge: null,
      badgeTone: '',
      isNew: false,
      stock: 27,
      image: 'assets/images/prod-stand.svg',
      description: 'Single-piece milled aluminum stand that elevates laptops to ergonomic eye level while routing cables cleanly underneath.',
      specs: ['Supports up to 17" laptops', 'Silicone anti-slip pads', 'Open airflow thermal channel'],
      colors: [
        { name: 'Space Grey', hex: '#64748b' },
        { name: 'Natural Silver', hex: '#e2e8f0' }
      ]
    },
    {
      id: 12,
      name: 'Polarized Acetate Sunglasses',
      category: 'Carry & Wear',
      price: 135,
      compareAtPrice: null,
      rating: 4.7,
      reviews: 112,
      badge: 'New',
      badgeTone: 'bg-dark text-white',
      isNew: true,
      stock: 20,
      image: 'assets/images/prod-sunglasses.svg',
      description: 'Hand-finished Italian bio-acetate frames fitted with anti-reflective CR-39 polarized lenses offering 100% UVA/UVB protection.',
      specs: ['Five-barrel German hinges', 'Scratch-resistant oleophobic lens', 'Includes vegan leather case'],
      colors: [
        { name: 'Havana Tortoise', hex: '#78350f' },
        { name: 'Jet Obsidian', hex: '#0f172a' }
      ]
    }
  ]
};

import { CoffeeProduct, BuyerPersona, CustomerReview, ABTestHypothesis, DashboardMetrics } from "./types";

export const COFFEE_PRODUCTS: CoffeeProduct[] = [
  {
    id: "nitro-cascara",
    name: "Nitro Cascara Cloud",
    tagline: "Slow-dripped with velvet nitrogen cascades & organic cherry husk froth.",
    description: "Our signature cold-brewed Ethiopian Yirgacheffe, slow-dripped through twin charcoal filters for 16 hours. Nitrogen-saturated on tap to build a smooth, creamy cascade, capped with an organic cascara (coffee-cherry) sweet micro-foam. Completely dairy-free and zero added sugar.",
    basePrice: 5.75,
    image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=400&h=400",
    attributes: {
      intensity: 3,
      sweetness: 2,
      texture: "Nitro-Thick",
      carbonOffsetKg: 0.85
    }
  },
  {
    id: "cardamom-oat",
    name: "Cardamom Spiced Oat Latte",
    tagline: "Micro-foamed organic oat milk infused with stone-ground cardamom pods.",
    description: "Two dense ristretto shots of our Dark Horizon roast, pulled short at 9 bars of pressure. Steamed to a silky 140°F (60°C) with carbon-neutral gluten-free oat milk, folded with direct-trade Guatemalan cardamom extract and a single drop of maple reduction.",
    basePrice: 6.25,
    image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=400&h=400",
    attributes: {
      intensity: 4,
      sweetness: 3,
      texture: "Silky",
      carbonOffsetKg: 1.12
    }
  },
  {
    id: "ristretto-cortado",
    name: "Ristretto Cortado Double",
    tagline: "Equal parts dense espresso crema and steamed plant velvet.",
    description: "A pure classic for the minimalist purist. A double shot of Blonde Light single-origin roast pulled at a 1:1 ratio. Paired with exactly 2oz of heavily textured hot organic almond milk, accentuating natural toasted almond and dark cocoa undertones.",
    basePrice: 4.50,
    image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=400&h=400&q=50",
    attributes: {
      intensity: 5,
      sweetness: 1,
      texture: "Dense",
      carbonOffsetKg: 0.65
    }
  },
  {
    id: "cacao-macchiato",
    name: "Raw Cocoa Horizon Macchiato",
    tagline: "Layered espresso over house-cooked raw Madagascar cocoa nectar.",
    description: "Crafted for intense sensory depth. A warm base of direct-trade raw dark chocolate nectar made in house with coconut blossom sugar. Layered with pristine steamed coconut foam, then topped by a rich layer of our Signature Medium espresso crema.",
    basePrice: 6.50,
    image: "https://images.unsplash.com/photo-1570968915860-54d5c301fc9f?auto=format&fit=crop&q=80&w=400&h=400",
    attributes: {
      intensity: 4,
      sweetness: 4,
      texture: "Dense",
      carbonOffsetKg: 0.98
    }
  }
];

export const BUYER_PERSONAS: BuyerPersona[] = [
  {
    id: "eco-sophie",
    name: "Sophie Vance",
    demographics: "Age 28, Brand Designer, San Francisco",
    psychographics: "Eco-conscious, seeks direct-trade validation, willing to pay premium for ethical, low-emission products, values visual design.",
    motivation: "Wants premium caffeination without environmental guilt or excessive sweet syrups. Checks brand ethics first.",
    frictionPoints: "Skeptic of generic 'green' marketing claims. Frustrated by coffee apps that hide sourcing data or hide carbon impact.",
    avatarSeed: "designer-sophie",
    preferredProduct: "Nitro Cascara Cloud"
  },
  {
    id: "tech-marcus",
    name: "Marcus Chen",
    demographics: "Age 34, Cloud Infrastructure Architect, Seattle",
    psychographics: "Highly analytical, busy schedule, runs on automated routines, appreciates speed and exact customization metrics.",
    motivation: "Exact dosing, coffee temperature, and shot extraction statistics. Seeks consistent performance and seamless ordering.",
    frictionPoints: "Hates clunky interfaces, long wait times, lack of detail on custom milk temperatures or roast single-origin parameters.",
    avatarSeed: "coder-marcus",
    preferredProduct: "Ristretto Cortado Double"
  },
  {
    id: "artisan-elena",
    name: "Elena Rostova",
    demographics: "Age 41, Creative Director, London",
    psychographics: "Sensory adventurer, editorial blogger, values exotic ingredients, cardamom extract, craft aesthetics, and brand stories.",
    motivation: "Enjoys organic aroma, botanical pairings, and beautiful presentations that feel premium and curated.",
    frictionPoints: "Bored of generic high-street coffee shop models. Dislikes artificial flavor syrups or over-sweetened franchise formulas.",
    avatarSeed: "artist-elena",
    preferredProduct: "Cardamom Spiced Oat Latte"
  }
];

export const INITIAL_HYPOTHESES: ABTestHypothesis[] = [
  {
    id: "hypothesis-1",
    title: "Sensory Sliders vs Standard Selected Dropdowns",
    goal: "Boost Cart-Add Rate",
    hypothesis: "If we replace text selectors with smooth, tactile sliders indicating liquid foam levels and shot extraction values, then cust-add rates will lift because tactile interfaces increase visual ownership.",
    status: "Active",
    conversionLift: 14.8
  },
  {
    id: "hypothesis-2",
    title: "Carbon Offset Metric Transparency Badge",
    goal: "Reduce Cart Abandonment",
    hypothesis: "If we prominently display the exact carbon-offset metrics (in kg) next to the add-to-cart button, then ethical buyer friction will decrease because carbon-saving validation rationalizes the premium pricing.",
    status: "Active",
    conversionLift: 8.4
  },
  {
    id: "hypothesis-3",
    title: "One-Tap Bottom Drawer Express Pickup Checkout",
    goal: "Elevate Conversion Rate",
    hypothesis: "If we compress the checkout into a tactile sheet that loads instantly underneath the order, checkout times will reduce by 60 seconds, leading to immediate transaction growth.",
    status: "Concluded",
    conversionLift: 18.2
  }
];

export const SEED_REVIEWS: CustomerReview[] = [
  {
    id: "rev-1",
    author: "Liam Montgomery",
    rating: 5,
    date: "May 24, 2026",
    text: "The Nitro Cascara Cloud is a revelation. Clean, perfectly aerated, and completely sweet without tasting like corn syrup. The app's touch-customizer is easily the smoothest I have ever used.",
    sentiment: "positive"
  },
  {
    id: "rev-2",
    author: "Amina K.",
    rating: 4,
    date: "May 25, 2026",
    text: "Sublime espresso pulling. Steaming the oat milk precisely to 140 degrees keeps it incredibly creamy and prevents that bitter, burned milk smell you get at other big chains. Slightly pricey, but ethically worth it.",
    sentiment: "positive"
  },
  {
    id: "rev-3",
    author: "Julian Thorne",
    rating: 2,
    date: "May 28, 2026",
    text: "The coffee was amazing, but my app ordering experience took ages. The customization screen didn't clarify my exact pickup times, and I had to stand by the counter for 8 minutes waiting for my Ristretto cortado. Please add a live tracker!",
    sentiment: "negative"
  }
];

export const INITIAL_METRICS: DashboardMetrics = {
  conversionRate: { current: 3.42, previous: 2.85, goal: 4.50 },
  averageOrderValue: { current: 12.80, previous: 11.20, goal: 15.00 },
  bounceRate: { current: 38.4, previous: 42.1, goal: 35.0 },
  cartAbandonment: { current: 58.2, previous: 64.6, goal: 50.0 }
};

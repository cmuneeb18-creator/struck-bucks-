/**
 * Struckbucks Shared Types & Interfaces
 */

export interface DrinkCustomization {
  size: "Solo" | "Grande" | "Stellar";
  espressoRoast: "Blonde Light" | "Signature Medium" | "Dark Horizon";
  milkType: "Oat Milk" | "Almond Milk" | "Organic Dairy" | "Coconut Foam";
  syrupFlavor: "None" | "Madagascar Vanilla" | "Salted Caramel" | "Spiced Cardamom" | "Dark Cocoa";
  syrupPumps: number;
  espressoShots: number;
  iceLevel: "None" | "Chilled Light" | "Sub-Zero" | "Nitro Saturated";
  temperature: number; // in deg F or celsius representation
  extraHot: boolean;
}

export interface CoffeeProduct {
  id: string;
  name: string;
  tagline: string;
  description: string;
  basePrice: number;
  image: string;
  attributes: {
    intensity: number; // 1-5
    sweetness: number; // 1-5
    texture: "Vaporous" | "Silky" | "Dense" | "Nitro-Thick";
    carbonOffsetKg: number; // environmental CRO metric
  };
}

export interface CartItem {
  id: string;
  product: CoffeeProduct;
  customization: DrinkCustomization;
  quantity: number;
  totalPrice: number;
}

export interface BuyerPersona {
  id: string;
  name: string;
  demographics: string;
  psychographics: string;
  frictionPoints: string;
  motivation: string;
  avatarSeed: string;
  preferredProduct: string;
}

export interface ABTestHypothesis {
  id: string;
  title: string;
  goal: string;
  hypothesis: string;
  status: "Active" | "Ideation" | "Concluded";
  conversionLift: number; // expected or actual percentage lift
}

export interface CustomerReview {
  id: string;
  author: string;
  rating: number; // 1-5
  date: string;
  text: string;
  sentiment: "positive" | "negative" | "neutral";
}

export interface DashboardMetrics {
  conversionRate: { current: number; previous: number; goal: number };
  averageOrderValue: { current: number; previous: number; goal: number };
  bounceRate: { current: number; previous: number; goal: number };
  cartAbandonment: { current: number; previous: number; goal: number };
}

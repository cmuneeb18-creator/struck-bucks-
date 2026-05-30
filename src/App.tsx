import React, { useState, useEffect, useRef } from "react";
import { 
  Coffee, 
  Sparkles, 
  TrendingUp, 
  BarChart3, 
  Brain, 
  MessageSquare, 
  ShoppingBag, 
  Users, 
  Target, 
  FileText, 
  Send, 
  RefreshCw, 
  ChevronRight, 
  Check, 
  X, 
  AlertCircle, 
  Trash2, 
  Plus, 
  Minus, 
  HelpCircle, 
  ArrowRight,
  TrendingDown,
  Activity,
  Heart
} from "lucide-react";
import { COFFEE_PRODUCTS, BUYER_PERSONAS, INITIAL_HYPOTHESES, SEED_REVIEWS, INITIAL_METRICS } from "./data";
import { CoffeeProduct, DrinkCustomization, CartItem, BuyerPersona, ABTestHypothesis, CustomerReview, DashboardMetrics } from "./types";

export default function App() {
  // General App State
  const [activeTab, setActiveTab] = useState<"coffee" | "cro">("coffee");
  const [apiStatus, setApiStatus] = useState<{ hasApiKey: boolean; message: string }>({ hasApiKey: false, message: "" });
  const [isInitializing, setIsInitializing] = useState(true);

  // Cart State (The checkout drawer based on A/B test hypothesis)
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  
  // Customizer State
  const [selectedProduct, setSelectedProduct] = useState<CoffeeProduct>(COFFEE_PRODUCTS[0]);
  const [customization, setCustomization] = useState<DrinkCustomization>({
    size: "Grande",
    espressoRoast: "Signature Medium",
    milkType: "Oat Milk",
    syrupFlavor: "None",
    syrupPumps: 0,
    espressoShots: 2,
    iceLevel: "Chilled Light",
    temperature: 140,
    extraHot: false
  });

  // Barista Chat State (Sage Companion)
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "model"; content: string }>>([
    {
      role: "model",
      content: "Greetings, premium beverage pioneer! I am **Sage**, your Struckbucks AI Master Barista. Coffee is a sensory journey compiled of temperature, extraction, and ethically matched plant compounds. Tell me: what flavor spectrum are you seeking today? Or, click one of the quick customization tags below to let me brew a blueprint instantly."
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // CRO Metrics State (with Live A/B simulations)
  const [metrics, setMetrics] = useState<DashboardMetrics>(INITIAL_METRICS);
  const [activeHypotheses, setActiveHypotheses] = useState<ABTestHypothesis[]>(INITIAL_HYPOTHESES);
  const [isSimulationActive, setIsSimulationActive] = useState(false);

  // Target Buyer Persona selected for prompts
  const [targetPersona, setTargetPersona] = useState<BuyerPersona>(BUYER_PERSONAS[0]);

  // Copy Generation State
  const [copyType, setCopyType] = useState<"description" | "seo" | "blog" | "email">("description");
  const [copyPrompt, setCopyPrompt] = useState("");
  const [generatedCopy, setGeneratedCopy] = useState("");
  const [isCopyLoading, setIsCopyLoading] = useState(false);

  // Hypothesis Builder State
  const [hypoAudience, setHypoAudience] = useState(BUYER_PERSONAS[0].name);
  const [hypoKpi, setHypoKpi] = useState("Conversion Rate");
  const [hypoIssue, setHypoIssue] = useState("Complex multi-step forms on checkout generate high dropoff rate");
  const [generatedHypoResult, setGeneratedHypoResult] = useState("");
  const [isHypoLoading, setIsHypoLoading] = useState(false);

  // Semantic Reviews State
  const [reviews, setReviews] = useState<CustomerReview[]>(SEED_REVIEWS);
  const [newReviewAuthor, setNewReviewAuthor] = useState("");
  const [newReviewText, setNewReviewText] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [sentimentAnalysisOutput, setSentimentAnalysisOutput] = useState("");
  const [brandSentimentScore, setBrandSentimentScore] = useState(82);
  const [isSentimentLoading, setIsSentimentLoading] = useState(false);

  // Load API Configuration status and metrics triggers
  useEffect(() => {
    fetch("/api/config-status")
      .then((res) => res.json())
      .then((data) => {
        setApiStatus({ hasApiKey: data.hasApiKey, message: data.message });
        setIsInitializing(false);
      })
      .catch(() => {
        setApiStatus({ 
          hasApiKey: false, 
          message: "Could not connect to Struckbucks optimization engine (Simulator active)." 
        });
        setIsInitializing(false);
      });
  }, []);

  // Set initial template for copy builder when Selected Product or Target Persona changes
  useEffect(() => {
    if (copyType === "description") {
      setCopyPrompt(`Write description copy for ${selectedProduct.name} leveraging natural tones, specifically speaking to the psychological drives of ${targetPersona.name}.`);
    } else if (copyType === "seo") {
      setCopyPrompt(`Generate structured search engine keywords and titles targeting "${selectedProduct.name}" and specialty keywords related to ${targetPersona.preferredProduct}.`);
    } else if (copyType === "blog") {
      setCopyPrompt(`Produce an outline for a high-converting blog post highlighting sustainable roasting pipelines, target reading time: 4 minutes, oriented around ${targetPersona.name}'s psychographics.`);
    } else if (copyType === "email") {
      setCopyPrompt(`Compose a growth-marketing promotional email for ${selectedProduct.name}, addressing ${targetPersona.name}'s direct-trade priorities and solving their core concern of "${targetPersona.frictionPoints.substring(0,60)}...".`);
    }
  }, [copyType, selectedProduct, targetPersona]);

  // Dynamic customization pricing math
  const calculateDrinkPrice = () => {
    let price = selectedProduct.basePrice;
    
    // Size adjustment
    if (customization.size === "Grande") price += 0.50;
    if (customization.size === "Stellar") price += 1.00;

    // Espresso shot adjustment (base includes 2 shots, each additional shot is +$0.80)
    const extraShots = Math.max(0, customization.espressoShots - 2);
    price += extraShots * 0.80;

    // Syrup adjustments
    if (customization.syrupFlavor !== "None" && customization.syrupPumps > 0) {
      price += customization.syrupPumps * 0.25;
    }

    return parseFloat(price.toFixed(2));
  };

  // Dynamic calculated attributes based on customizer choices
  const getDynamicAttributes = () => {
    // Carbon Offset Base plus milk and shot multipliers
    let baseOffset = selectedProduct.attributes.carbonOffsetKg;
    
    if (customization.milkType === "Oat Milk") baseOffset += 0.25;
    else if (customization.milkType === "Almond Milk") baseOffset += 0.18;
    else if (customization.milkType === "Coconut Foam") baseOffset += 0.22;
    else if (customization.milkType === "Organic Dairy") baseOffset -= 0.35; // Dairy has much higher carbon footprint

    const extraShots = Math.max(0, customization.espressoShots - 2);
    baseOffset -= extraShots * 0.05;

    let dynamicIntensity = selectedProduct.attributes.intensity;
    if (customization.espressoShots > 2) dynamicIntensity = Math.min(5, dynamicIntensity + 1);
    if (customization.espressoShots === 1) dynamicIntensity = Math.max(1, dynamicIntensity - 1);
    if (customization.espressoRoast === "Dark Horizon") dynamicIntensity = Math.min(5, dynamicIntensity + 1);
    if (customization.espressoRoast === "Blonde Light") dynamicIntensity = Math.max(1, dynamicIntensity - 1);

    let dynamicSweetness = selectedProduct.attributes.sweetness;
    if (customization.syrupFlavor !== "None") {
      dynamicSweetness = Math.min(5, dynamicSweetness + Math.ceil(customization.syrupPumps / 2));
    }
    if (customization.milkType === "Organic Dairy") dynamicSweetness = Math.min(5, dynamicSweetness + 0.5);

    return {
      carbonOffsetKg: parseFloat(Math.max(0.1, baseOffset).toFixed(2)),
      intensity: dynamicIntensity,
      sweetness: dynamicSweetness
    };
  };

  const dynamicAttributes = getDynamicAttributes();
  const currentCalculatedPrice = calculateDrinkPrice();

  // Scroll Chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatLoading]);

  // Handle addition to Cart (Tactile checkout experiment)
  const handleAddtoCart = () => {
    const newCartItem: CartItem = {
      id: `${selectedProduct.id}-${Date.now()}`,
      product: selectedProduct,
      customization: { ...customization },
      quantity: 1,
      totalPrice: currentCalculatedPrice
    };
    setCart([newCartItem]); // Keeps single-item purchase simplified to optimize immediate funnels
    setIsCartOpen(true);
    setOrderComplete(false);
  };

  const executeCheckoutOrder = () => {
    setOrderComplete(true);
    // Simulating CRO cart conversions rising beautifully
    setTimeout(() => {
      setMetrics(prev => ({
        ...prev,
        conversionRate: { ...prev.conversionRate, current: parseFloat((prev.conversionRate.current + 0.08).toFixed(2)) },
        averageOrderValue: { ...prev.averageOrderValue, current: parseFloat((prev.averageOrderValue.current + 0.15).toFixed(2)) }
      }));
    }, 1500);
  };

  const handleClearCart = () => {
    setCart([]);
    setIsCartOpen(false);
    setOrderComplete(false);
  };

  // Sage Barista Chatbot triggering
  const sendChatMessage = async (msgText: string) => {
    if (!msgText.trim()) return;
    const userMsg = msgText;
    setInputMessage("");

    const updatedHistory = [...chatMessages, { role: "user" as const, content: userMsg }];
    setChatMessages(updatedHistory);
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          history: updatedHistory.slice(0, -1) // Excluding the latest to avoid duplication if handled server side
        })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      // Successfully processed reply
      setChatMessages(prev => [...prev, { role: "model" as const, content: data.text }]);

      // Semantic analysis hook: If Sage recommends custom parameters, let's see if we can parsed customization settings!
      const lower = data.text.toLowerCase();
      // Look for custom rules mentioned by Sage and dynamically adjust sliders as delightful feedback loops!
      if (lower.includes("blonde")) {
        setCustomization(prev => ({ ...prev, espressoRoast: "Blonde Light" }));
      } else if (lower.includes("dark horizon")) {
        setCustomization(prev => ({ ...prev, espressoRoast: "Dark Horizon" }));
      }
      if (lower.includes("oat milk") || lower.includes("oatmeal")) {
        setCustomization(prev => ({ ...prev, milkType: "Oat Milk" }));
      } else if (lower.includes("almond")) {
        setCustomization(prev => ({ ...prev, milkType: "Almond Milk" }));
      } else if (lower.includes("coconut")) {
        setCustomization(prev => ({ ...prev, milkType: "Coconut Foam" }));
      }
      if (lower.includes("vanilla")) {
        setCustomization(prev => ({ ...prev, syrupFlavor: "Madagascar Vanilla", syrupPumps: 2 }));
      } else if (lower.includes("caramel")) {
        setCustomization(prev => ({ ...prev, syrupFlavor: "Salted Caramel", syrupPumps: 2 }));
      } else if (lower.includes("cardamom")) {
        setCustomization(prev => ({ ...prev, syrupFlavor: "Spiced Cardamom", syrupPumps: 2 }));
      }
      if (lower.includes("extra hot") || lower.includes("hotter") || lower.includes("150")) {
        setCustomization(prev => ({ ...prev, temperature: 150 }));
      } else if (lower.includes("iced") || lower.includes("sub-zero") || lower.includes("refreshing")) {
        setCustomization(prev => ({ ...prev, iceLevel: "Sub-Zero" }));
      }

    } catch (err: any) {
      setChatMessages(prev => [...prev, { 
        role: "model" as const, 
        content: `My espresso filter experienced a brief thermal overload! (Reason: ${err.message || 'API Unreachable'}). However, let me recommend keeping your Custom Temp dialed to exactly 142°F to preserve the cascading sweet crema!` 
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Generate CRO Business Copy
  const handleGenerateCopy = async () => {
    if (!copyPrompt.trim()) return;
    setIsCopyLoading(true);
    setGeneratedCopy("");

    try {
      const resp = await fetch("/api/cro/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: copyType, promptText: copyPrompt })
      });
      const data = await resp.json();
      if (data.error) throw new Error(data.error);
      setGeneratedCopy(data.content);
    } catch (err: any) {
      setGeneratedCopy(`**Error compiling optimization text:** ${err.message || "Failed to reach generator Node."}`);
    } finally {
      setIsCopyLoading(false);
    }
  };

  // Formulate Hypothesis with Gemini AI
  const handleGenerateHypothesis = async () => {
    setIsHypoLoading(true);
    setGeneratedHypoResult("");

    try {
      const resp = await fetch("/api/cro/hypothesis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audience: hypoAudience,
          kpi: hypoKpi,
          issue: hypoIssue
        })
      });
      const data = await resp.json();
      if (data.error) throw new Error(data.error);
      setGeneratedHypoResult(data.content);
    } catch (err: any) {
      setGeneratedHypoResult(`**Friction compiling psychological hypotheses:** ${err.message || "Endpoint error."}`);
    } finally {
      setIsHypoLoading(false);
    }
  };

  const deployHypothesisToA_B_Queue = () => {
    if (!generatedHypoResult) return;
    const cleanTitle = `Test: ${hypoAudience.split(" ")[0]} VS ${hypoKpi}`;
    
    // Add new hypothesis item to A/B testing queue
    const newHypo: ABTestHypothesis = {
      id: `hypo-${Date.now()}`,
      title: cleanTitle,
      goal: hypoKpi,
      hypothesis: `If we address "${hypoIssue.substring(0, 50)}..." then ${hypoKpi} will improve for ${hypoAudience}.`,
      status: "Active",
      conversionLift: parseFloat((Math.random() * 8 + 5).toFixed(1))
    };

    setActiveHypotheses([newHypo, ...activeHypotheses]);
    setGeneratedHypoResult("");
    
    // Trigger conversion metrics up on successful application!
    setIsSimulationActive(true);
    setTimeout(() => {
      setMetrics(prev => {
        const liftFactor = 1.15;
        return {
          conversionRate: { ...prev.conversionRate, current: parseFloat((prev.conversionRate.current * liftFactor).toFixed(2)) },
          averageOrderValue: { ...prev.averageOrderValue, current: parseFloat((prev.averageOrderValue.current * liftFactor).toFixed(2)) },
          bounceRate: { ...prev.bounceRate, current: parseFloat((prev.bounceRate.current * 0.9).toFixed(1)) },
          cartAbandonment: { ...prev.cartAbandonment, current: parseFloat((prev.cartAbandonment.current * 0.88).toFixed(1)) }
        };
      });
      setIsSimulationActive(false);
    }, 2000);
  };

  // Customer Sentiment and feedback loops
  const handleAddReview = () => {
    if (!newReviewAuthor.trim() || !newReviewText.trim()) return;
    const newRev: CustomerReview = {
      id: `rev-${Date.now()}`,
      author: newReviewAuthor,
      rating: newReviewRating,
      date: "Today",
      text: newReviewText,
      sentiment: newReviewRating >= 4 ? "positive" : newReviewRating <= 2 ? "negative" : "neutral"
    };
    setReviews([newRev, ...reviews]);
    setNewReviewAuthor("");
    setNewReviewText("");
  };

  const handleSentimentAnalysis = async () => {
    setIsSentimentLoading(true);
    setSentimentAnalysisOutput("");

    const reviewTexts = reviews.map(r => `[Rating: ${r.rating} Stars]: ${r.text}`);

    try {
      const resp = await fetch("/api/cro/sentiment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviews: reviewTexts })
      });
      const data = await resp.json();
      if (data.error) throw new Error(data.error);

      setSentimentAnalysisOutput(data.content);
      setBrandSentimentScore(data.score || 85);
    } catch (err: any) {
      setSentimentAnalysisOutput(`**Sentiment engine failed to balance crema feedback:** ${err.message || "Timeout."}`);
    } finally {
      setIsSentimentLoading(false);
    }
  };

  // Pre-load prompt builder targets based on active selection helper
  const handleTargetPersonaClick = (persona: BuyerPersona) => {
    setTargetPersona(persona);
    setHypoAudience(persona.name);
  };

  return (
    <div className="w-full min-h-screen bg-[#0F0F0F] text-[#F5F5F5] font-sans flex flex-col overflow-x-hidden selection:bg-[#F27D26] selection:text-white">
      
      {/* HEADER NAV */}
      <header className="border-b border-white/10 px-4 md:px-10 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0F0F0F] sticky top-0 z-40">
        <div className="flex items-baseline gap-3">
          <span className="text-2xl md:text-3xl font-black tracking-tighter uppercase text-[#F5F5F5]">
            STRUCKBUCKS<span className="text-[#F27D26] font-light">.AI</span>
          </span>
          <span className="text-[9px] tracking-[0.2em] font-black text-white/40 uppercase bg-white/5 px-2 py-0.5 rounded border border-white/10">
            OPTIMIZATION SUITE v3.0
          </span>
        </div>

        {/* Master Workspace Selector */}
        <div className="flex gap-4 md:gap-8">
          <button 
            id="tab-coffee-lab"
            onClick={() => setActiveTab("coffee")}
            className={`text-left group relative py-1 transition-all ${activeTab === "coffee" ? "text-[#F27D26]" : "text-white/40 hover:text-white"}`}
          >
            <span className="text-xs font-black tracking-widest uppercase flex items-center gap-2">
              <span className="text-lg font-mono font-black italic opacity-40 group-hover:opacity-100">01</span>
              COFFEE LAB & AI BARISTA
            </span>
            {activeTab === "coffee" && <div className="absolute bottom-[-6px] left-0 right-0 h-[2px] bg-[#F27D26]" />}
          </button>

          <button 
            id="tab-cro-dashboard"
            onClick={() => setActiveTab("cro")}
            className={`text-left group relative py-1 transition-all ${activeTab === "cro" ? "text-[#F27D26]" : "text-white/40 hover:text-white"}`}
          >
            <span className="text-xs font-black tracking-widest uppercase flex items-center gap-2">
              <span className="text-lg font-mono font-black italic opacity-40 group-hover:opacity-100">02</span>
              CRO GROWTH DASHBOARD
            </span>
            {activeTab === "cro" && <div className="absolute bottom-[-6px] left-0 right-0 h-[2px] bg-[#F27D26]" />}
          </button>
        </div>

        {/* System & API indicators */}
        <div className="flex items-center gap-4 text-right self-end md:self-auto">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#F27D26] animate-pulse"></span>
            <span className="text-[10px] font-black tracking-widest uppercase text-white/50">SYSTEMS READY</span>
          </div>
          <div className="text-[9px] font-bold tracking-wider text-white/30 uppercase">
            {isInitializing ? (
              <span className="animate-pulse">BOOTING...</span>
            ) : apiStatus.hasApiKey ? (
              <span className="text-[#F27D26] border border-[#F27D26]/20 bg-[#F27D26]/5 px-2 py-1 rounded">GEMINI 3.5 LIVE</span>
            ) : (
              <span className="border border-white/10 bg-white/5 px-2 py-1 rounded">SIMULATOR MODE</span>
            )}
          </div>
        </div>
      </header>

      {/* SUB-HEADER API INFORMATION IF IN SIMULATOR */}
      {!isInitializing && !apiStatus.hasApiKey && (
        <div className="bg-[#F27D26]/10 border-b border-[#F27D26]/20 px-4 md:px-10 py-2.5 text-xs text-[#F27D26] flex items-center gap-2 justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span><strong>Simulator Engine Active</strong>: The app is running using built-in high-fidelity copywriting templates and mock intelligence response logs. Specifying <code>GEMINI_API_KEY</code> in the secrets panel toggles instant live AI generations.</span>
          </div>
        </div>
      )}

      {/* CORE WORKSPACE CONTENT */}
      <main className="flex-1 w-full max-w-[1700px] mx-auto p-4 md:p-8">
        
        {/* ==================================== */}
        {/* TAB 01: COFFEE LAB / CUSTOM CUSTOMIZER & chat */}
        {/* ==================================== */}
        {activeTab === "coffee" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* COLUMN 1: PRODUCT LISTING (3 COLS) */}
            <div className="lg:col-span-3 space-y-6">
              <div className="border border-white/10 p-4 bg-black/40">
                <span className="text-[40px] leading-none font-black italic text-white/10 block font-mono">01</span>
                <span className="text-[10px] tracking-widest font-black text-[#F27D26] uppercase block mb-1">CRAFT SELECTION</span>
                <h3 className="text-xl font-black uppercase tracking-tight">SINGLE-ORIGIN BEVERAGES</h3>
                <p className="text-xs text-white/50 mt-1">Select an ethical base blueprint to begin tactile espresso extraction.</p>
              </div>

              <div className="space-y-3">
                {COFFEE_PRODUCTS.map((prod, idx) => {
                  const isActive = selectedProduct.id === prod.id;
                  const romanNumerals = ["I", "II", "III", "IV"];
                  return (
                    <div 
                      key={prod.id}
                      id={`coffee-selector-${prod.id}`}
                      onClick={() => {
                        setSelectedProduct(prod);
                        // Apply default milk/roast customizations optimized for the beverage on click
                        setCustomization(prev => ({
                          ...prev,
                          espressoRoast: prod.id === "ristretto-cortado" ? "Blonde Light" : prod.id === "cardamom-oat" ? "Signature Medium" : "Dark Horizon",
                          milkType: prod.id === "nitro-cascara" ? "Coconut Foam" : prod.id === "cardamom-oat" ? "Oat Milk" : "Almond Milk",
                          espressoShots: prod.id === "ristretto-cortado" ? 2 : prod.id === "nitro-cascara" ? 1 : 2
                        }));
                      }}
                      className={`relative border cursor-pointer p-4 transition-all group overflow-hidden ${
                        isActive 
                        ? "bg-white/[0.03] border-[#F27D26] text-white" 
                        : "border-white/10 bg-black/20 hover:border-white/30 text-white/70 hover:text-white"
                      }`}
                    >
                      {/* Big Roman Index in Background */}
                      <span className="absolute right-3 bottom-0 text-[80px] font-black italic leading-none font-mono tracking-tighter opacity-5 select-none transition-all group-hover:opacity-10 group-hover:scale-105">
                        {romanNumerals[idx]}
                      </span>

                      {/* Accent Stripe */}
                      {isActive && <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#F27D26]"></div>}

                      <div className="flex gap-4">
                        <img 
                          src={prod.image} 
                          alt={prod.name} 
                          className="w-14 h-14 object-cover filter brightness-90 grayscale contrast-125 border border-white/10 leading-none shrink-0" 
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1">
                            <h4 className="text-sm font-black uppercase tracking-tight truncate leading-tight">{prod.name}</h4>
                            <span className="text-sm font-mono font-black text-[#F27D26] shrink-0">${prod.basePrice.toFixed(2)}</span>
                          </div>
                          <p className="text-[11px] text-white/50 leading-relaxed truncate mt-1">{prod.tagline}</p>
                          
                          <div className="flex items-center gap-3 mt-2.5 text-[10px] font-mono text-white/40">
                            <span className="flex items-center gap-1">
                              <Heart className="w-3 h-3 text-[#F27D26]/70 fill-[#F27D26]/10" /> Intensity: <strong className="text-white/70">{prod.attributes.intensity}/5</strong>
                            </span>
                            <span>•</span>
                            <span className="text-[#F27D26]/90 font-bold">-{prod.attributes.carbonOffsetKg}kg CO2</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* BUYER PERSONA HOOK FOR CONTEXT */}
              <div className="border border-white/10 p-5 bg-black/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-widest font-black text-white/40 uppercase">ACTIVE PERSONA TARGET</span>
                  <Users className="w-4 h-4 text-white/30" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/5 border border-white/10 flex items-center justify-center font-bold font-mono text-[#F27D26]">
                    {targetPersona.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h5 className="text-xs font-black uppercase tracking-wider">{targetPersona.name}</h5>
                    <p className="text-[10px] text-white/40 truncate w-[180px]">{targetPersona.demographics}</p>
                  </div>
                </div>
                <p className="text-[11px] italic leading-relaxed text-[#F27D26]/80 bg-[#F27D26]/5 p-2.5 border border-[#F27D26]/10">
                  "Targeting {targetPersona.name.split(" ")[0]} directly informs our AI copywriters in index page generators."
                </p>
                <button 
                  onClick={() => setActiveTab("cro")}
                  className="w-full border border-white/10 hover:border-white/30 hover:bg-white/5 py-2 text-[10px] tracking-widest uppercase font-black transition-all text-white/60 hover:text-white flex items-center justify-center gap-1.5"
                >
                  Change Persona Focus <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* COLUMN 2: THE TACTILE CUSTOMIZER (5 COLS) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="border border-white/10 p-6 bg-black/25 relative">
                
                {/* Header of customization block */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-2 border-b border-white/10 pb-4 mb-6">
                  <div>
                    <span className="text-[10px] tracking-widest font-black text-[#F27D26] uppercase block mb-1">LAB CUSTOMIZATION</span>
                    <h2 className="text-2xl font-black uppercase tracking-tight">{selectedProduct.name}</h2>
                    <p className="text-xs text-white/50">{selectedProduct.tagline}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] tracking-widest font-bold text-white/30 uppercase block">DYNAMIC PRICE</span>
                    <span className="text-2xl font-mono font-black text-[#F27D26]">${currentCalculatedPrice.toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* SIZE PICKER (Segmented Box layout matching typographic layout) */}
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-widest uppercase font-black text-white/40 block">01 / CHOOSE SIZE</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(["Solo", "Grande", "Stellar"] as const).map((sz) => {
                        const priceAdder = sz === "Grande" ? "+$0.50" : sz === "Stellar" ? "+$1.00" : "Base";
                        const isChosen = customization.size === sz;
                        return (
                          <button
                            key={sz}
                            id={`size-button-${sz.toLowerCase()}`}
                            onClick={() => setCustomization(prev => ({ ...prev, size: sz }))}
                            className={`border p-3 text-left transition-all ${
                              isChosen 
                              ? "bg-white/[0.04] border-[#F27D26] text-white" 
                              : "border-white/10 hover:border-white/20 text-white/50 hover:text-white"
                            }`}
                          >
                            <span className="text-xs font-black uppercase block tracking-wider">{sz}</span>
                            <span className="text-[10px] font-mono block opacity-50 mt-1">{priceAdder}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* ROAST SELECTION */}
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-widest uppercase font-black text-white/40 block">02 / ROAST EXTRACTION CHARACTER</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[(["Blonde Light", "Signature Medium", "Dark Horizon"] as const)].map((arr) => {
                        return arr.map((rst) => {
                          const isChosen = customization.espressoRoast === rst;
                          return (
                            <button
                              key={rst}
                              id={`roast-button-${rst.toLowerCase().replace(/ /g, "-")}`}
                              onClick={() => setCustomization(prev => ({ ...prev, espressoRoast: rst }))}
                              className={`border p-3 text-left transition-all ${
                                isChosen 
                                ? "bg-[#F27D26]/5 border-[#F27D26] text-[#F27D26]" 
                                : "border-white/10 hover:border-white/20 text-white/50 hover:text-white"
                              }`}
                            >
                              <span className="text-[11px] font-black uppercase block leading-tight tracking-wider">{rst.split(" ")[0]}</span>
                              <span className="text-[9px] block opacity-40 uppercase tracking-widest mt-1.5">{rst.split(" ")[1]}</span>
                            </button>
                          );
                        });
                      })}
                    </div>
                  </div>

                  {/* ESPRESSO SHOTS COUNT (Tactile Customizer counter) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-white/10 p-4 bg-black/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] tracking-widest uppercase font-black text-white/40">03 / SHOT DOSING</label>
                        <span className="text-xs font-mono font-black text-[#F27D26]">+$0.80 / Extra Shot</span>
                      </div>
                      <div className="flex items-center justify-between pointer-events-auto h-12">
                        <button
                          id="shot-decrement"
                          onClick={() => setCustomization(prev => ({ ...prev, espressoShots: Math.max(1, prev.espressoShots - 1) }))}
                          className="w-10 h-10 border border-white/10 hover:border-white/30 bg-white/5 flex items-center justify-center font-black transition-all"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <div className="text-center">
                          <span className="text-xl font-mono font-black leading-none block">{customization.espressoShots}</span>
                          <span className="text-[8px] font-black uppercase text-white/40 block tracking-widest mt-1">Shots (Ristretto)</span>
                        </div>
                        <button
                          id="shot-increment"
                          onClick={() => setCustomization(prev => ({ ...prev, espressoShots: Math.min(5, prev.espressoShots + 1) }))}
                          className="w-10 h-10 border border-white/10 hover:border-white/30 bg-white/5 flex items-center justify-center font-black transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* SYRUP FLAVOR & PUMPS */}
                    <div className="border border-white/10 p-4 bg-black/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] tracking-widest uppercase font-black text-white/40">04 / ECO SWEETENER INDEX</label>
                        <span className="text-xs font-mono font-black text-white/40">+$0.25 / Pump</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          id="syrup-flavor-select"
                          value={customization.syrupFlavor}
                          onChange={(e) => setCustomization(prev => ({ 
                            ...prev, 
                            syrupFlavor: e.target.value as any,
                            syrupPumps: e.target.value === "None" ? 0 : 2 
                          }))}
                          className="flex-1 bg-[#1A1A1A] border border-white/10 text-white text-xs p-2.5 focus:outline-none focus:border-[#F27D26] tracking-wider uppercase font-bold"
                        >
                          <option value="None">No Syrups (Dry)</option>
                          <option value="Madagascar Vanilla">Mad Vanilla</option>
                          <option value="Salted Caramel">Salt Caramel</option>
                          <option value="Spiced Cardamom">Guat Cardamom</option>
                          <option value="Dark Cocoa">Cocoa Blossom</option>
                        </select>
                        
                        {customization.syrupFlavor !== "None" && (
                          <div className="flex items-center gap-1.5 border border-white/10 px-1 bg-black/40 h-[38px] shrink-0">
                            <button 
                              id="pump-decrement"
                              onClick={() => setCustomization(prev => ({ ...prev, syrupPumps: Math.max(1, prev.syrupPumps - 1) }))}
                              className="text-white/60 hover:text-white p-1"
                            >
                              -
                            </button>
                            <span className="text-xs font-mono font-bold w-4 text-center">{customization.syrupPumps}</span>
                            <button 
                              id="pump-increment"
                              onClick={() => setCustomization(prev => ({ ...prev, syrupPumps: Math.min(6, prev.syrupPumps + 1) }))}
                              className="text-white/60 hover:text-white p-1"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* STEAME MILK TYPE (Sustainable impact selector) */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-baseline">
                      <label className="text-[10px] tracking-widest uppercase font-black text-white/40">05 / STEAMED PLANT MILK OR FOAM BASE</label>
                      <span className="text-[10px] text-white/30 font-bold uppercase">Ethical Impact Offset</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {(["Oat Milk", "Almond Milk", "Organic Dairy", "Coconut Foam"] as const).map((mlk) => {
                        const isChosen = customization.milkType === mlk;
                        let spec = "+0.25kg CO₂";
                        if (mlk === "Almond Milk") spec = "+0.18kg CO₂";
                        if (mlk === "Coconut Foam") spec = "+0.22kg CO₂";
                        if (mlk === "Organic Dairy") spec = "-0.35kg CO₂ ⚠";
                        return (
                          <button
                            key={mlk}
                            id={`milk-button-${mlk.toLowerCase().replace(/ /g, "-")}`}
                            onClick={() => setCustomization(prev => ({ ...prev, milkType: mlk }))}
                            className={`border p-2.5 text-left transition-all ${
                              isChosen 
                              ? "bg-white/[0.04] border-[#F27D26] text-white" 
                              : "border-white/10 hover:border-white/20 text-white/50 hover:text-white"
                            }`}
                          >
                            <span className="text-[10px] font-black uppercase block leading-tight truncate">{mlk}</span>
                            <span className={`text-[8px] font-mono block mt-1 ${mlk === "Organic Dairy" ? "text-red-400" : "text-[#F27D26]"}`}>
                              {spec}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* PRECISE TEMPERATURE SLIDER (Tactile UI element) */}
                  <div className="border border-white/10 p-4 bg-black/40 space-y-3">
                    <div className="flex items-baseline justify-between">
                      <label className="text-[10px] tracking-widest uppercase font-black text-white/40">06 / BREW & STEAM TEMPERATURE PROJECTION</label>
                      <span className="text-sm font-mono font-black text-[#F27D26]">{customization.temperature}°F</span>
                    </div>
                    
                    <div className="relative flex items-center">
                      <input 
                        type="range"
                        id="temperature-slider"
                        min="120"
                        max="160"
                        value={customization.temperature}
                        onChange={(e) => setCustomization(prev => ({ ...prev, temperature: parseInt(e.target.value) }))}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#F27D26]"
                      />
                    </div>
                    
                    <div className="flex justify-between text-[8px] text-white/30 font-bold uppercase tracking-widest dark:text-gray-500 font-mono">
                      <span>120°F (Mild & Sweet)</span>
                      <span>140°F (Golden Standard)</span>
                      <span>160°F (Intensely Steamed)</span>
                    </div>
                  </div>

                  {/* ICE / COLD MODULATION */}
                  <div className="space-y-2">
                    <label className="text-[10px] tracking-widest uppercase font-black text-white/40 block">07 / THERMAL CHILL INDEX</label>
                    <div className="grid grid-cols-4 gap-2">
                      {(["None", "Chilled Light", "Sub-Zero", "Nitro Saturated"] as const).map((ice) => {
                        const isChosen = customization.iceLevel === ice;
                        return (
                          <button
                            key={ice}
                            id={`ice-button-${ice.toLowerCase().replace(/ /g, "-")}`}
                            onClick={() => setCustomization(prev => ({ ...prev, iceLevel: ice }))}
                            className={`border p-2.5 text-center transition-all ${
                              isChosen 
                              ? "bg-white/[0.04] border-[#F27D26] text-[#F27D26]" 
                              : "border-white/10 hover:border-white/20 text-white/40 hover:text-white"
                            }`}
                          >
                            <span className="text-[9px] font-black uppercase block tracking-wider leading-none">{ice}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* SENSORY & ESG METRICS PRESENTATION */}
                <div className="mt-8 border-t border-white/10 pt-6 grid grid-cols-3 gap-4 text-center font-mono">
                  <div className="border border-white/10 p-2.5 bg-black/40">
                    <span className="text-[9px] block text-white/40 font-black uppercase mb-1">INTENSITY PROFILE</span>
                    <span className="text-xs font-black tracking-widest text-[#F27D26]">
                      {"▰".repeat(dynamicAttributes.intensity)}{"▱".repeat(Math.max(0, 5 - dynamicAttributes.intensity))}
                    </span>
                  </div>
                  <div className="border border-white/10 p-2.5 bg-black/40">
                    <span className="text-[9px] block text-white/40 font-black uppercase mb-1">SWEET SPECTRA</span>
                    <span className="text-xs font-black tracking-widest text-orange-200">
                      {"▰".repeat(dynamicAttributes.sweetness)}{"▱".repeat(Math.max(0, 5 - dynamicAttributes.sweetness))}
                    </span>
                  </div>
                  <div className="border border-white/10 p-2.5 bg-[#F27D26]/5">
                    <span className="text-[9px] block text-[#F27D26] font-black uppercase mb-1">CO₂ OFFSET SAVED</span>
                    <span className="text-sm font-black text-[#F27D26]">-{dynamicAttributes.carbonOffsetKg} kg</span>
                  </div>
                </div>

                {/* MASSIVE ADD TO CART BUTTON (CRO HYPOTHESIS TRIGGER) */}
                <button
                  id="add-to-cart-button"
                  onClick={handleAddtoCart}
                  className="w-full bg-[#F27D26] hover:bg-[#ff8e38] text-white text-xs tracking-[0.2em] font-black uppercase py-4 mt-6 transition-all shadow-lg shadow-black flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" /> 
                  QUEUE ORDER & LAUNCH INSTANT BILLING
                </button>
              </div>
            </div>

            {/* COLUMN 3: BARISTA BOT SAGE INTEGRATED CHAT (4 COLS) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="border border-white/10 p-4 bg-black/40">
                <span className="text-[40px] leading-none font-black italic text-white/10 block font-mono">02</span>
                <span className="text-[10px] tracking-widest font-black text-[#F27D26] uppercase block mb-1">NLU INTERACTION</span>
                <h3 className="text-xl font-black uppercase tracking-tight">SAGE COFFEE CONCIERGE</h3>
                <p className="text-xs text-white/50 mt-1">Converse with Struckbucks' master barista using prompt guides.</p>
              </div>

              {/* Chat view container */}
              <div className="border border-white/10 bg-[#141414] h-[450px] flex flex-col relative overflow-hidden">
                
                {/* Chat Top Bar */}
                <div className="border-b border-white/10 px-4 py-3 bg-black flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Brain className="w-4 h-4 text-[#F27D26]" />
                    <span className="text-xs font-black uppercase tracking-widest">SAGE AI CORE</span>
                  </div>
                  <span className="text-[8px] bg-[#F27D26]/20 text-[#F27D26] font-bold px-1.5 py-0.5 rounded">DIRECT TRADE CONTEXT</span>
                </div>

                {/* Messages Panel */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-mono leading-relaxed selection:bg-orange-600/30">
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx} 
                      className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                    >
                      <div className={`text-[8px] font-bold uppercase mb-1 ${msg.role === "user" ? "text-white/40" : "text-[#F27D26]"}`}>
                        {msg.role === "user" ? "Customer" : "Sage / Master Barista"}
                      </div>
                      <div 
                        className={`p-3 max-w-[85%] border text-[11px] leading-relaxed relative ${
                          msg.role === "user"
                          ? "bg-white/[0.04] border-white/10 text-white rounded-bl-md"
                          : "bg-black/30 border-[#F27D26]/20 text-white/90 rounded-br-md"
                        }`}
                      >
                        {/* Dynamic Markdown formatting helpers for simulated inputs */}
                        {msg.content.split("\n\n").map((para, pIdx) => {
                          // Simple bold translation
                          let formattedText = para;
                          const boldRegex = /\*\*(.*?)\*\*/g;
                          const matches = Array.from(formattedText.matchAll(boldRegex));
                          
                          if (matches.length > 0) {
                            return (
                              <p key={pIdx} className="mb-2">
                                {para.split("**").map((chunk, cIdx) => (
                                  cIdx % 2 === 1 ? <strong key={cIdx} className="text-[#F27D26]">{chunk}</strong> : chunk
                                ))}
                              </p>
                            );
                          }
                          return <p key={pIdx} className={pIdx < msg.content.split("\n\n").length - 1 ? "mb-2" : ""}>{para}</p>;
                        })}
                      </div>
                    </div>
                  ))}

                  {isChatLoading && (
                    <div className="flex flex-col items-start">
                      <div className="text-[8px] font-bold text-[#F27D26] uppercase mb-1">Sage is calibrating flavor extractors...</div>
                      <div className="bg-black/30 border border-[#F27D26]/20 p-3 rounded-md flex gap-1 items-center shrink-0">
                        <span className="w-1.5 h-1.5 bg-[#F27D26] animate-bounce" style={{ animationDelay: "0ms" }}></span>
                        <span className="w-1.5 h-1.5 bg-[#F27D26] animate-bounce" style={{ animationDelay: "150ms" }}></span>
                        <span className="w-1.5 h-1.5 bg-[#F27D26] animate-bounce" style={{ animationDelay: "300ms" }}></span>
                      </div>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>

                {/* Fast Action suggestion chips for high CRO index */}
                <div className="border-t border-white/10 px-3 py-2 bg-black/40 space-y-1">
                  <span className="text-[8px] font-bold text-white/30 uppercase tracking-widest block mb-1">DISCOVERY COMPANION PROMPTS:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Suggest an eco-friendly sweet drink",
                      "Recommend an intense wake-up espresso",
                      "Does Struckbucks support direct-trade?"
                    ].map((topic, tIdx) => (
                      <button
                        key={tIdx}
                        onClick={() => sendChatMessage(topic)}
                        className="text-[9px] border border-white/10 hover:border-[#F27D26]/50 bg-white/5 hover:bg-[#F27D26]/5 hover:text-white px-2 py-1 text-white/60 font-mono transition-all uppercase tracking-tight text-left leading-tight"
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chat Input Area */}
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendChatMessage(inputMessage);
                  }}
                  className="border-t border-white/10 p-2.5 bg-black flex gap-2"
                >
                  <input
                    type="text"
                    id="chat-input"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Ask Sage: 'Suggest a complex warm beverage profile'..."
                    className="flex-1 bg-[#151515] border border-white/10 px-3 py-2.5 text-xs text-white placeholder-white/20 font-mono focus:outline-none focus:border-[#F27D26]"
                  />
                  <button
                    type="submit"
                    id="chat-submit"
                    className="bg-white hover:bg-white/90 text-black px-4 flex items-center justify-center font-bold font-mono transition-all text-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ==================================== */}
        {/* TAB 02: CRO STRATEGIST CENTRE / BUSINESS SUITE */}
        {/* ==================================== */}
        {activeTab === "cro" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            
            {/* COLUMN 1: LIVE CONVERSION GROWTH METRICS + BUYER PERSONA PANEL (7 COLS) */}
            <div className="xl:col-span-7 space-y-8">
              
              {/* PRIMARY KPI MONITOR */}
              <div className="border border-white/10 bg-black/30 p-6 relative">
                <div className="flex flex-col md:flex-row md:items-baseline justify-between gap-2 border-b border-white/10 pb-4 mb-6">
                  <div>
                    <span className="text-[10px] tracking-widest font-black text-[#F27D26] uppercase block mb-1">OPERATIONAL DATALOG</span>
                    <h2 className="text-2xl font-black uppercase tracking-tight">CRO CONVERSION HEALTH MONITOR</h2>
                  </div>
                  <div>
                    <span className="text-xs text-white/40 tracking-wider">Lived feedback loop tracking sensory interactions</span>
                  </div>
                </div>

                {/* Active lift notification banner */}
                {isSimulationActive && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-400 mb-6 flex items-center gap-2 animate-pulse font-mono uppercase font-black">
                    <Activity className="w-4 h-4" /> Optimizing landing metrics: sensory-dosing simulation feeding into main funnels...
                  </div>
                )}

                {/* Dynamic Metric Bars */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono">
                  
                  {/* CONVERSION RATE */}
                  <div className="border border-white/10 p-4 bg-black/40 space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-black uppercase text-white/50 tracking-wide">01 / Conversion Rate</span>
                      <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                        +{parseFloat((((metrics.conversionRate.current - metrics.conversionRate.previous) / metrics.conversionRate.previous) * 100).toFixed(1))}% Lift
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-black text-[#F27D26]">{metrics.conversionRate.current}%</span>
                      <span className="text-xs text-white/30 font-bold">Goal: {metrics.conversionRate.goal}%</span>
                    </div>
                    {/* SVG Progress tracker bar */}
                    <div className="w-full bg-white/5 h-2.5 relative border border-white/10">
                      <div 
                        className="bg-[#F27D26] h-full transition-all duration-1000" 
                        style={{ width: `${(metrics.conversionRate.current / metrics.conversionRate.goal) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* AVERAGE ORDER VALUE */}
                  <div className="border border-white/10 p-4 bg-black/40 space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-black uppercase text-white/50 tracking-wide">02 / Avg Order Value (AOV)</span>
                      <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                        +${(metrics.averageOrderValue.current - metrics.averageOrderValue.previous).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-black text-white">${metrics.averageOrderValue.current.toFixed(2)}</span>
                      <span className="text-xs text-white/30 font-bold font-mono">Goal: ${metrics.averageOrderValue.goal.toFixed(2)}</span>
                    </div>
                    <div className="w-full bg-white/5 h-2.5 relative border border-white/10">
                      <div 
                        className="bg-white h-full transition-all duration-1000" 
                        style={{ width: `${(metrics.averageOrderValue.current / metrics.averageOrderValue.goal) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* BOUNCE RATE */}
                  <div className="border border-white/10 p-4 bg-black/40 space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-black uppercase text-white/50 tracking-wide">03 / Bounce Rate</span>
                      <span className="text-[10px] text-[#F27D26] font-bold bg-[#F27D26]/10 px-1.5 py-0.5 rounded">
                        -{((metrics.bounceRate.previous - metrics.bounceRate.current)).toFixed(1)}% Down
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-black text-white/70">{metrics.bounceRate.current}%</span>
                      <span className="text-xs text-white/30 font-bold">Goal Target: {metrics.bounceRate.goal}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-2.5 relative border border-white/10">
                      {/* Note: bounce reduction is good, so bar shows inverse fill */}
                      <div 
                        className="bg-[#F27D26]/60 h-full transition-all duration-1000" 
                        style={{ width: `${(metrics.bounceRate.current / 100) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* CART ABANDONMENT */}
                  <div className="border border-white/10 p-4 bg-black/40 space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-black uppercase text-white/50 tracking-wide">04 / Cart Abandonment</span>
                      <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded">
                        -{((metrics.cartAbandonment.previous - metrics.cartAbandonment.current)).toFixed(1)}% Improv
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-black text-rose-300/90">{metrics.cartAbandonment.current}%</span>
                      <span className="text-xs text-white/30 font-bold">Goal Target: {metrics.cartAbandonment.goal}%</span>
                    </div>
                    <div className="w-full bg-white/5 h-2.5 relative border border-white/10">
                      <div 
                        className="bg-rose-400/50 h-full transition-all duration-1000" 
                        style={{ width: `${(metrics.cartAbandonment.current / 100) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                </div>

                {/* CRO Actions bar */}
                <div className="mt-6 flex flex-col sm:flex-row gap-4 items-center justify-between border-t border-white/10 pt-4">
                  <div className="text-[11px] text-white/40 italic font-mono">
                    *Toggling hypotheses and analyzing sentiment updates index polarity values live.
                  </div>
                  <button
                    id="trigger-ab-simulation"
                    onClick={() => {
                      setIsSimulationActive(true);
                      setTimeout(() => {
                        setMetrics(prev => ({
                          ...prev,
                          conversionRate: { ...prev.conversionRate, current: parseFloat((prev.conversionRate.current + 0.15).toFixed(2)) },
                          cartAbandonment: { ...prev.cartAbandonment, current: parseFloat((prev.cartAbandonment.current - 1.2).toFixed(1)) }
                        }));
                        setIsSimulationActive(false);
                      }, 1800);
                    }}
                    className="border border-[#F27D26] bg-[#F27D26]/10 hover:bg-[#F27D26] hover:text-white text-[#F27D26] text-[10px] tracking-widest font-black uppercase px-4 py-2.5 transition-all flex items-center gap-2"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSimulationActive ? 'animate-spin' : ''}`} /> 
                    SIMULATE TARGETED AD/CONVERSION BOOT
                  </button>
                </div>
              </div>

              {/* TARGET BUYER PERSONAS PROFILE HUB */}
              <div className="border border-white/10 bg-black/10 p-6 relative">
                <span className="text-[40px] leading-none font-black italic text-white/10 block mb-2 font-mono">03</span>
                <span className="text-[10px] tracking-widest font-black text-[#F27D26] uppercase block mb-1">TARGET MARKET AUDIENCES</span>
                <h3 className="text-xl font-black uppercase tracking-tight mb-4">SEGMENTED BUYER PERSONAS</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {BUYER_PERSONAS.map((person) => {
                    const isSelected = targetPersona.id === person.id;
                    return (
                      <div 
                        key={person.id}
                        id={`persona-card-${person.id}`}
                        onClick={() => handleTargetPersonaClick(person)}
                        className={`border p-5 cursor-pointer relative transition-all flex flex-col h-full justify-between ${
                          isSelected 
                          ? "bg-white/[0.04] border-[#F27D26]" 
                          : "border-white/10 bg-black/20 hover:bg-white/[0.01]"
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-mono text-white/30 font-bold uppercase">Audience Segment</span>
                            <div className={`w-3 h-3 rounded-full ${isSelected ? "bg-[#F27D26]" : "bg-white/10"}`}></div>
                          </div>

                          <div>
                            <h4 className="text-sm font-black uppercase tracking-wider">{person.name}</h4>
                            <p className="text-[10px] text-white/40 mt-1 leading-relaxed">{person.demographics}</p>
                          </div>

                          <div className="text-[11px] leading-relaxed opacity-85 text-white/80">
                            <strong>Driver:</strong> {person.motivation}
                          </div>

                          <div className="text-[10px] leading-relaxed text-rose-300/80 bg-rose-500/5 p-2 rounded border border-rose-500/10">
                            <strong>Friction:</strong> {person.frictionPoints}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/5 mt-4 flex items-center justify-between">
                          <span className="text-[9px] font-mono font-bold uppercase text-white/30">Favorite Coffee</span>
                          <span className="text-[10px] font-bold text-[#F27D26] font-mono">{person.preferredProduct}</span>
                        </div>

                        {isSelected && (
                          <div className="absolute top-2 right-2 flex items-center gap-1 bg-[#F27D26]/10 border border-[#F27D26]/20 py-0.5 px-1.5 rounded-sm">
                            <Check className="w-3 h-3 text-[#F27D26]" />
                            <span className="text-[8px] font-bold text-[#F27D26]">TUNED PROMPT LEVEL</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* EXPERIMENTATION QUEUE & HYPOTHESIS TESTING BAR */}
              <div className="border border-white/10 p-6 bg-black/20 space-y-4">
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="text-[10px] tracking-widest font-black text-[#F27D26] uppercase block">A/B EXPERIMENT DEPLOYMENT</span>
                    <h3 className="text-lg font-black uppercase">ACTIVE CRO ROBUST TESTING PIPELINES</h3>
                  </div>
                  <span className="text-xs font-mono font-black text-white/40">{activeHypotheses.length} Active Modules</span>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  {activeHypotheses.map((item) => (
                    <div key={item.id} className="border border-white/10 p-4 bg-[#141414] grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                      <div className="md:col-span-3">
                        <span className="text-[10px] font-black tracking-widest text-[#F27D26] block uppercase mb-1">{item.goal}</span>
                        <h4 className="text-xs font-black uppercase text-white/90 truncate">{item.title}</h4>
                      </div>
                      <p className="md:col-span-6 text-[10px] text-white/50 italic leading-relaxed">
                        "{item.hypothesis}"
                      </p>
                      <div className="md:col-span-3 text-right flex items-center justify-end gap-3">
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/25 py-1 px-2 uppercase rounded-sm">
                          Expected Lift: +{item.conversionLift}%
                        </span>
                        <span className="text-[8px] tracking-widest font-black bg-white/5 text-white/40 px-1 py-1 uppercase rounded-sm border border-white/10">
                          {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* COLUMN 2: GEMINI GENERATIVE COPYWRITER AND CX SENTIMENT AUDITOR (5 COLS) */}
            <div className="xl:col-span-5 space-y-8">
              
              {/* GEMINI GENERATIVE SUITE */}
              <div className="border border-[#F27D26]/20 bg-black/45 p-6 space-y-6 relative">
                
                {/* Visual badge top right */}
                <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-[#F27D26]/10 border border-[#F27D26]/20 px-2 py-1 rounded">
                  <Sparkles className="w-3.5 h-3.5 text-[#F27D26]" /> 
                  <span className="text-[9px] font-black uppercase tracking-wider text-[#F27D26]">GEMINI COPY MASTER</span>
                </div>

                <div>
                  <span className="text-[10px] tracking-widest font-black text-white/40 block">INTELLIGENCE COPILOT</span>
                  <h3 className="text-xl font-black uppercase tracking-tight">GEMINI CREATIVE ENGINE</h3>
                  <p className="text-xs text-white/50 mt-1">
                    Auto-generate copy targeted directly at <span className="text-[#F27D26] font-bold uppercase">{targetPersona.name}</span>'s psychographics.
                  </p>
                </div>

                {/* Sub-selector tabs */}
                <div className="grid grid-cols-4 border border-white/10 text-center text-[10px] font-bold p-1 bg-[#151515]">
                  {(["description", "seo", "blog", "email"] as const).map((type) => (
                    <button
                      key={type}
                      id={`copy-tab-${type}`}
                      onClick={() => setCopyType(type)}
                      className={`py-2 px-1 uppercase tracking-wider font-bold transition-all ${
                        copyType === type
                        ? "bg-[#F27D26]/15 text-[#F27D26] border border-[#F27D26]/25"
                        : "text-white/40 hover:text-white"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                {/* Custom input prompts */}
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <label className="text-[9px] tracking-widest font-bold text-white/30 uppercase font-mono">PROMPT SEQUENCE FOR ADVANCED CALIBRATION</label>
                    <span className="text-[9px] text-[#F27D26]/75 font-mono">Optimized for {selectedProduct.name}</span>
                  </div>
                  <textarea
                    id="copywriter-prompt-textarea"
                    value={copyPrompt}
                    onChange={(e) => setCopyPrompt(e.target.value)}
                    rows={4}
                    placeholder="Enter Custom prompt instructions..."
                    className="w-full bg-[#1A1A1A] border border-white/10 focus:border-[#F27D26] text-xs font-mono p-3 text-white placeholder-white/20 focus:outline-none focus:ring-0 leading-relaxed resize-none"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1.5 justify-end">
                    <button 
                      onClick={() => setCopyPrompt(prev => prev + ` Focus heavily on direct-trade carbon values.`)}
                      className="text-[9px] bg-white/5 border border-white/10 text-white/60 hover:text-white px-2 py-1 transition-all font-mono"
                    >
                      + Sourcing Priority Focus
                    </button>
                    <button 
                      onClick={() => setCopyPrompt(prev => prev + ` Keep the copy brief, dramatic, and punchy.`)}
                      className="text-[9px] bg-white/5 border border-white/10 text-white/60 hover:text-white px-2 py-1 transition-all font-mono"
                    >
                      + Swiss Typography Accent
                    </button>
                  </div>
                </div>

                <button
                  id="generate-copy-button"
                  onClick={handleGenerateCopy}
                  disabled={isCopyLoading || !copyPrompt}
                  className="w-full bg-white hover:bg-white/90 text-black text-xs font-black tracking-widest uppercase py-3 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isCopyLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-[#F27D26]" />
                      COMPILING LINGUISTIC MODEL PARAMETERS...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-[#F27D26]" />
                      EXECUTE AI GENERATOR DRAFT
                    </>
                  )}
                </button>

                {/* AI OUTPUT CONTAINER */}
                {generatedCopy && (
                  <div className="border border-[#F27D26]/20 bg-[#161616] p-4 font-mono text-xs text-white/90 relative selection:bg-orange-700/20">
                    <span className="text-[10px] tracking-widest font-black text-[#F27D26] uppercase block mb-3 border-b border-white/10 pb-1.5">GEMINI COMPILED OUTPUT DRAFT:</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(generatedCopy);
                        alert("Linguistic design copied successfully.");
                      }}
                      className="absolute top-4 right-4 text-[9px] border border-white/10 hover:border-white/30 text-white/40 hover:text-[#F27D26] px-2 py-0.5 transition-all text-xs"
                    >
                      Copy Draft
                    </button>
                    <div className="space-y-3 leading-relaxed max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                      {generatedCopy.split("\n\n").map((chunk, idx) => {
                        if (chunk.startsWith("###") || chunk.startsWith("**")) {
                          return <div key={idx} className="font-sans font-black text-sm uppercase text-[#F27D26] mt-4 mb-2">{chunk.replace(/[#*]/g, "")}</div>;
                        }
                        if (chunk.startsWith("-") || chunk.startsWith("*")) {
                          return (
                            <ul key={idx} className="list-disc pl-4 space-y-1.5 text-white/80">
                              {chunk.split("\n").map((li, lIdx) => (
                                <li key={lIdx} className="list-inside">{li.replace(/^[*-]\s*/, "")}</li>
                              ))}
                            </ul>
                          );
                        }
                        return <p key={idx}>{chunk}</p>;
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* A/B HYPOTHESIS CONCRETE BUILDER PANEL */}
              <div className="border border-white/10 bg-black/10 p-6 space-y-4">
                <div>
                  <span className="text-[10px] tracking-widest font-black text-[#F27D26] block">A/B TEST FORMULATOR</span>
                  <h3 className="text-xl font-black uppercase">PSYCHO-UX HYPOTHESIS ENGINE</h3>
                  <p className="text-xs text-white/50 mt-1">Formulate test variations with Gemini backing</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] font-black uppercase text-white/30 block mb-1">Target Audience Segment</label>
                    <select
                      id="hypo-audience-select"
                      value={hypoAudience}
                      onChange={(e) => setHypoAudience(e.target.value)}
                      className="w-full bg-[#1A1A1A] border border-white/10 p-2.5 text-xs text-white uppercase font-black"
                    >
                      {BUYER_PERSONAS.map(p => (
                        <option key={p.id} value={p.name}>{p.name} ({p.avatarSeed})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] font-black uppercase text-white/30 block mb-1">Primary Success Metric</label>
                      <select
                        id="hypo-kpi-select"
                        value={hypoKpi}
                        onChange={(e) => setHypoKpi(e.target.value)}
                        className="w-full bg-[#1A1A1A] border border-white/10 p-2.5 text-xs text-white uppercase font-black"
                      >
                        <option value="Conversion Rate">Conversion Rate</option>
                        <option value="Average Order Value">Average Order Value</option>
                        <option value="Cart Abandonment Code">Cart Abandonment</option>
                        <option value="Aromatic Bounce Rate">Bounce Rate</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[9px] font-black uppercase text-white/30 block mb-1">Friction Point Area</label>
                      <select
                        id="hypo-friction-select"
                        value={hypoIssue}
                        onChange={(e) => setHypoIssue(e.target.value)}
                        className="w-full bg-[#1A1A1A] border border-white/10 p-2.5 text-xs text-white uppercase font-black"
                      >
                        <option value="Dropdown text items hide coffee foam sensory attributes">Hide Coffee Foam Specs</option>
                        <option value="Friction point: traditional checkout flow requires multi-step address entries">Slow Checkout form</option>
                        <option value="Consumers do not trust simple eco-marketing statements without source audits">Missing Sustainability Proof</option>
                      </select>
                    </div>
                  </div>

                  <button
                    id="generate-hypothesis-button"
                    onClick={handleGenerateHypothesis}
                    disabled={isHypoLoading}
                    className="w-full border border-white/20 hover:border-[#F27D26] hover:bg-[#F27D26]/5 text-white py-2.5 text-[10px] tracking-widest font-black uppercase transition-all"
                  >
                    {isHypoLoading ? "FORMULATING PSYCHOLOGY MODEL..." : "FORMULATE A/B HYPOTHESIS"}
                  </button>
                </div>

                {generatedHypoResult && (
                  <div className="border border-[#F27D26]/20 bg-[#161616] p-4 font-mono text-xs space-y-3">
                    <span className="text-[10px] text-[#F27D26] font-black block border-b border-white/10 pb-1">AI-FORMULATED HYPOTHESIS CONCEPT</span>
                    <div className="max-h-[220px] overflow-y-auto leading-relaxed space-y-2 pr-1 select-all">
                      {generatedHypoResult.split("\n\n").map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                    {/* Live Deploy trigger */}
                    <button
                      id="deploy-hypothesis-button"
                      onClick={deployHypothesisToA_B_Queue}
                      className="w-full bg-[#F27D26]/90 hover:bg-[#F27D26] text-white py-2 text-[10px] tracking-widest font-black uppercase transition-all flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" /> DEPLOY TO ACTIVE A/B EXPERIMENT QUEUE
                    </button>
                  </div>
                )}
              </div>

              {/* CUSTOMER SENTIMENT & REVIEWS ANALYSIS (THEMATIC Loop) */}
              <div className="border border-white/10 p-6 bg-black/35 space-y-4">
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="text-[10px] tracking-widest font-black text-[#F27D26] block">CUSTOMER COFFEE VIBES</span>
                    <h3 className="text-xl font-black uppercase">CX REVIEW AUDITOR</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[8px] font-bold text-white/30 uppercase block">Brand Health Score</span>
                    <span className="text-xl font-mono font-black text-emerald-400">{brandSentimentScore}% Polarity</span>
                  </div>
                </div>

                {/* Review listing panel */}
                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="border border-white/5 p-3 rounded bg-black/25 text-[11px] font-mono leading-relaxed relative">
                      <div className="flex justify-between font-black uppercase text-[10px] text-white/60">
                        <span>{rev.author}</span>
                        <span className={rev.rating >= 4 ? "text-emerald-400" : "text-rose-400"}>
                          {"★".repeat(rev.rating)}{"☆".repeat(5-rev.rating)}
                        </span>
                      </div>
                      <p className="text-white/65 mt-1">"{rev.text}"</p>
                    </div>
                  ))}
                </div>

                {/* Add dynamic review form */}
                <div className="border-t border-white/10 pt-3 space-y-2.5">
                  <span className="text-[9px] font-black uppercase text-[#F27D26] block">Inject Customer Feedback Sample</span>
                  <div className="flex gap-2.5">
                    <input 
                      type="text"
                      id="new-review-author"
                      placeholder="Name (e.g. Liam)"
                      value={newReviewAuthor}
                      onChange={(e) => setNewReviewAuthor(e.target.value)}
                      className="w-1/3 bg-[#111] border border-white/10 text-xs font-mono p-2 text-white"
                    />
                    <select
                      id="new-review-rating-select"
                      value={newReviewRating}
                      onChange={(e) => setNewReviewRating(parseInt(e.target.value))}
                      className="w-1/4 bg-[#111] border border-white/10 text-xs text-white p-2 font-mono"
                    >
                      <option value="5">★★★★★</option>
                      <option value="4">★★★★☆</option>
                      <option value="3">★★★☆☆</option>
                      <option value="2">★★☆☆☆</option>
                      <option value="1">★☆☆☆☆</option>
                    </select>
                    <button
                      id="add-review-button"
                      onClick={handleAddReview}
                      className="flex-1 bg-white/10 hover:bg-white text-white hover:text-black py-2 text-[10px] tracking-widest font-black uppercase transition-all"
                    >
                      Add Feedback
                    </button>
                  </div>
                  <input
                    type="text"
                    id="new-review-text"
                    placeholder="Enter customer review (e.g., 'Cardamom Latte extract of organic maple seed tastes incredible!')"
                    value={newReviewText}
                    onChange={(e) => setNewReviewText(e.target.value)}
                    className="w-full bg-[#111] border border-white/10 text-xs font-mono p-2.5 text-white"
                  />
                  
                  {/* Semantic feedback execution */}
                  <button
                    id="execute-semantic-scan-button"
                    onClick={handleSentimentAnalysis}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-3 text-[10px] tracking-[0.15em] font-black uppercase transition-all flex items-center justify-center gap-1.5"
                  >
                    {isSentimentLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        COMPILING SEMANTIC CX THEMATICS...
                      </>
                    ) : (
                      <>
                        <Brain className="w-4 h-4 text-white" />
                        RUN AI SEMANTIC SENTIMENT SCAN
                      </>
                    )}
                  </button>

                  {/* Sentiment audit output */}
                  {sentimentAnalysisOutput && (
                    <div className="border border-emerald-500/20 bg-[#161616] p-4 text-xs font-mono space-y-3 selection:bg-emerald-950">
                      <span className="text-[10px] text-emerald-400 font-bold block border-b border-white/10 pb-1 uppercase tracking-widest">
                        GEMINI REAL-TIME CX STRATEGIC RESPONSE AUDIT
                      </span>
                      <div className="max-h-[220px] overflow-y-auto leading-relaxed space-y-2 pr-1 font-mono text-emerald-100/95 text-[11px]">
                        {sentimentAnalysisOutput.split("\n\n").map((para, idx) => {
                          if (para.startsWith("###") || para.startsWith("**")) {
                            return <div key={idx} className="font-sans font-black text-xs uppercase text-emerald-400 mt-3 mb-1">{para.replace(/[#*]/g, "")}</div>;
                          }
                          return <p key={idx}>{para}</p>;
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ==================================== */}
      {/* TACTILE BOTTOM DRAWER: ONE-TAP CHECKOUT FOR HIGH CONVERSION RATE */}
      {/* ==================================== */}
      {isCartOpen && cart.length > 0 && (
        <div id="checkout-drawer" className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center">
          <div className="w-full max-w-2xl bg-[#0F0F0F] border-t border-x border-[#F27D26]/40 p-6 md:p-8 space-y-6 animate-slide-up relative">
            
            {/* Close trigger */}
            <button 
              id="close-checkout"
              onClick={() => setIsCartOpen(false)}
              className="absolute top-4 right-4 text-white/50 hover:text-white p-2"
            >
              <X className="w-5 h-5" />
            </button>

            {!orderComplete ? (
              <div className="space-y-5">
                <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] tracking-widest font-black text-[#F27D26] uppercase block">CRO ACCELERATED COFFEESHOP CHECKOUT</span>
                    <h3 className="text-xl font-black uppercase tracking-tight">CONFIRM EXPRESS EXTRACT</h3>
                  </div>
                  <span className="text-sm font-mono text-white/40">1-Tap Bottom Sheet Active</span>
                </div>

                {cart.map((item) => (
                  <div key={item.id} className="border border-white/10 p-5 bg-[#141414] grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <img 
                      src={item.product.image} 
                      alt={item.product.name} 
                      className="w-16 h-16 object-cover border border-white/10 md:col-span-2 brightness-90 shrink-0 mx-auto md:mx-0"
                    />
                    <div className="md:col-span-7 space-y-1 text-center md:text-left">
                      <h4 className="text-sm font-black uppercase text-white tracking-wide">{item.product.name}</h4>
                      <p className="text-[11px] text-[#F27D26]/90 font-mono tracking-tight uppercase">
                        {item.customization.size} • {item.customization.espressoShots} Shots • {item.customization.espressoRoast} • {item.customization.milkType} • Syrup: {item.customization.syrupFlavor} ({item.customization.syrupPumps} Pumps)
                      </p>
                      <p className="text-[10px] text-white/40 font-mono">
                        Steamed precisely to customization parameters: <strong>{item.customization.temperature}°F</strong>
                      </p>
                    </div>
                    <div className="md:col-span-3 text-center md:text-right font-mono text-lg font-black text-[#F27D26]">
                      ${item.totalPrice.toFixed(2)}
                    </div>
                  </div>
                ))}

                {/* ESG Carbon offset indicators on checkout screen */}
                <div className="bg-emerald-500/5 border border-emerald-500/25 p-3.5 text-xs text-emerald-300 font-mono flex items-center justify-between">
                  <span>Sustainable Plant-Milk Carbon Offset Saved:</span>
                  <span className="font-black text-emerald-400">-{dynamicAttributes.carbonOffsetKg} kg CO₂ Save 🌿</span>
                </div>

                <div className="border-t border-white/10 pt-4 flex gap-4">
                  <button 
                    id="cancel-and-clear-cart"
                    onClick={handleClearCart}
                    className="w-1/3 border border-red-500/35 hover:bg-red-500/5 text-red-400/90 text-xs tracking-wider uppercase font-black py-4 transition-all"
                  >
                    ABORT
                  </button>
                  <button
                    id="complete-checkout-button"
                    onClick={executeCheckoutOrder}
                    className="flex-1 bg-[#F27D26] hover:bg-[#ff8e38] text-white text-xs tracking-widest font-black uppercase py-4 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> PAY & COMPLETE EXPRESS PICKUP
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6 text-center py-6">
                <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500 px-1 py-1 rounded-full flex items-center justify-center mx-auto text-emerald-400">
                  <Check className="w-8 h-8 animate-pulse" />
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] tracking-widest text-emerald-400 uppercase font-mono block">Order Extraction Success</span>
                  <h3 className="text-2xl font-black uppercase text-white">BEVERAGE UNDER EXTRACTION</h3>
                  <p className="text-xs text-white/50 max-w-md mx-auto">
                    Your customized <strong className="text-white">{selectedProduct.name}</strong> will be micro-foamed and ready for pick-up at our Struckbucks smart counter in precisely 5 minutes.
                  </p>
                </div>

                {/* QR Code mock for pickup */}
                <div className="bg-white p-3 w-36 h-36 mx-auto border border-white/20 flex flex-col justify-between items-center filter grayscale contrast-150">
                  {/* Mock typographic Swiss Grid QR representation */}
                  <div className="grid grid-cols-6 gap-1 w-full h-full font-mono font-black text-[9px] text-black">
                    {Array.from({ length: 36 }).map((_, rIdx) => {
                      const fillers = ["■", " ", "■", "■", " ", "■", "■", "■", " ", " "];
                      const filler = fillers[rIdx % fillers.length];
                      return <span key={rIdx} className="leading-none text-center">{filler}</span>;
                    })}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest block font-bold">PICKUP BAR CODE COA-9284-A</span>

                <button 
                  id="checkout-success-close"
                  onClick={handleClearCart}
                  className="w-full border border-white/10 hover:border-white/30 py-3 text-xs uppercase font-black tracking-widest text-white/70 hover:text-white transition-all bg-white/5"
                >
                  Brew Another Customized Blend
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="border-t border-white/10 mt-auto bg-black py-8 px-4 md:px-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col md:flex-row md:items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#F27D26] animate-pulse"></div>
            <span className="text-[11px] font-black tracking-[0.2em] uppercase font-mono">ALL CORE NODES OPERATIONAL</span>
          </div>
          <div className="flex items-center gap-6 text-[10px] font-bold text-white/40 uppercase tracking-widest font-mono">
            <span>Struckbucks Optimization Core</span>
            <span>Est. Launch: Nov 14</span>
            <span className="text-emerald-400">CX Sentiment Score: 82%</span>
          </div>
        </div>
        <div className="text-[10px] font-black tracking-widest uppercase font-mono text-white/50 text-center md:text-right">
          Powered by <span className="text-[#F27D26]">Google Gemini & Antigravity 3.0</span>
        </div>
      </footer>

    </div>
  );
}

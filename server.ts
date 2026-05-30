import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini API client wrapper
let aiInstance: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY" || key === "") {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Check configuration status
app.get("/api/config-status", (req, res) => {
  const keyExists = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" && process.env.GEMINI_API_KEY !== "";
  res.json({
    hasApiKey: keyExists,
    message: keyExists 
      ? "Gemini API integration active (using server-side secrets)." 
      : "Gemini API loaded in Simulator Mode. To connect live, specify GEMINI_API_KEY in the Secrets panel."
  });
});

// Struckbucks Barista AI Chatbot
app.post("/api/chat", async (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required." });
  }

  const ai = getGemini();

  if (!ai) {
    // Simulator Mode Barista
    setTimeout(() => {
      const lower = message.toLowerCase();
      let reply = "Hello! I am your Struckbucks Barista Companion. We are operating in simulator mode. ";
      
      if (lower.includes("recommend") || lower.includes("sweet") || lower.includes("try") || lower.includes("menu")) {
        reply += "I'd highly recommend trying our **Struckbucks Nitro Cascara Cloud**. It has a rich caramel sweetness, cold-brewed to perfection with a velvety cascara cold foam! Or, for a warm vibe, our **Cardamom Oat Latte** provides the perfect spice blend.";
      } else if (lower.includes("espresso") || lower.includes("strong") || lower.includes("wake")) {
        reply += "Need an absolute kick? Try our **Double-Shot Ristretto Cortado**. It is pulled short to preserve that luxurious, thick sweet crema and paired with exact equal parts warm organic oat milk at 140°F (60°C). Perfect balance of power and cream!";
      } else if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
        reply += "Hey there! Welcome to Struckbucks! What can I brew for you today? Tell me what flavor profile you are craving (e.g., sweet, spiced, robust, chocolatey, cold & refreshing) and let's craft something special!";
      } else {
        reply += `I love that idea! To make a custom beverage out of "${message}", I would start with an organic Espresso base, steam standard Oat Milk to microfoam, add 2 pumps of Madagascan Vanilla, and top it with ground nutmeg. Would you like me to add this crafted creation to your order cart?`;
      }
      res.json({ text: reply });
    }, 400);
    return;
  }

  try {
    const formattedHistory = (history || []).map((h: any) => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.content }]
    }));

    // Generate responsive coffee-centric chat
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: `You are "Sage", the ultra-knowledgeable Struckbucks Master Barista AI. 
You are warm, brilliant, slightly technical about coffee brewing, and deeply passionate about creating perfect customized drinks.
You advocate heavily for Struckbucks sustainable espresso sourcing, customized plant milks, and sensory-based adjustments.
Prompt the user to customize their drink (sweetness, texture, temperature, roast profile) and offer custom recipe recipes.
Always maintain a friendly, welcoming, professional barista persona, and keep responses concise and markdown-formatted.`,
      },
      history: formattedHistory
    });

    const resp = await chat.sendMessage({ message });
    res.json({ text: resp.text });
  } catch (err: any) {
    console.error("Gemini Chat API Error:", err);
    res.status(500).json({ error: "Failed to generate AI Barista chat. " + err.message });
  }
});

// Creative AI CRO Generation Suite
app.post("/api/cro/generate", async (req, res) => {
  const { type, promptText } = req.body;
  if (!type || !promptText) {
    return res.status(400).json({ error: "Type and promptText are required." });
  }

  const ai = getGemini();

  if (!ai) {
    // Elegant Simulator Responses for Copy/SEO/A-B Testing
    setTimeout(() => {
      let result = "";
      if (type === "description") {
        result = `### Custom Description for: ${promptText}\n\n**Catchy Headline:** Craft Your Cosmic Sip™\n\n**Elevator Pitch:**\nIntroducing a revolutionary addition to your sensory routine. Meticulously slow-dripped through double carbon filters and spiked with raw Madagascar vanilla bean, this blend combines a silky smooth profile with a crisp, low-acid finish.\n\n**Key Product Highlights:**\n- **Ethiopian Yirgacheffe Base:** 100% organic single-origin specialty beans.\n- **Velvet-Texture Infusion:** Custom nitrogenation for micro-foam bubbles.\n- **Carbon Footprint Reduced:** Responsibly sourced using direct-trade pipelines.\n\n**Dynamic CTA Variant:** *\"Discover True Silk. Select Your Custom Roast Now.\"*`;
      } else if (type === "seo") {
        result = `### SEO Copywriting Pack: ${promptText}\n\n* **Primary Focus Keywords:** \`Struckbucks premium coffee\`, \`nitro cold brew near me\`, \`artisanal cardamom espresso\`\n* **Title Tag Optimization:** Struckbucks | Craft Your Custom Organic Coffee Experience\n* **Meta Description:** Experience coffee re-imagined. Order Struckbucks' direct-trade, nitrogen-infused cold brews and custom espresso concoctions customized exactly to your palate. Rapid in-store pickup available.\n* **URL Slug Recommendation:** \`/products/custom-blend-${promptText.toLowerCase().replace(/[^a-z0-9]+/g, "-")}\`\n* **H1/H2 Structure Suggestions:**\n  * H1: The Art of Espresso Customization\n  * H2: Direct-Trade Carbon-Neutral Beans`;
      } else if (type === "blog") {
        result = `### Content Marketing Blog Outline: ${promptText}\n\n**Proposed Title:** *The Nitrogen Frontier: Why Nitro Cascara Is Redefining Cold Coffee Tech*\n\n**Estimated Reading Time:** 4.5 minutes\n\n**Visual Layout Suggestions:** Hero shot of cascading foam separation (16:9), embedded video of barista pour, dynamic interactive brew-pressure meter.\n\n**Section-by-Section Outline:**\n1. **Introduction:** The shift from standard iced coffee to high-density nitrogen suspension. Explain how micro-bubbles bind with coffee fats to unlock natural sweetness.\n2. **The Chemistry of Cascara:** What is the cherry husk? Describe the fruity flavor elements and high antioxidant count that balance dense coffee notes.\n3. **Why Micro-Foam Drives Conversion:** The psychological impact of visual layering in coffee shop apps.\n4. **How Struckbucks Brews Carbon Neutral:** Linking craft with environmental ethics.\n5. **Call To Action:** Dynamic code offer prompting readers to test the Cascara Cloud.`;
      } else if (type === "email") {
        result = `### Promotional Email Variations: ${promptText}\n\n**Subject Line A (High Urgency):** Your morning brew just got a serious AI upgrades. ⚡\n**Subject Line B (Vibe Focused):** Smooth, velvety, and custom-chilled just for you.\n\n---\n\n**Preheader:** Customize your roasting profiles directly in the new Struckbucks portal.\n\n**Email Body Copy:**\nHello {{first_name}},\n\nThey say a perfect morning starts with alignment. We say it starts with single-origin Ethiopian beans, dialed in exactly to your sweetness index and delivered within 5 minutes.\n\nCrafted specifically around your preference for **${promptText}**, our baristas have queued up an exclusive taste proposal with your name on it. Just tap below, adjust the sliders to perfection, and lock in 25% off your checkout.\n\n**Dynamic Primary Button CTA:** \`Brew My Custom Order\`\n\n**Footer Accent:** *Struckbucks: Direct-Trade. Carbon-offset. Highly-designed.*`;
      }
      res.json({ content: result });
    }, 450);
    return;
  }

  try {
    let systemPrompt = "";
    if (type === "description") {
      systemPrompt = "You are a professional conversion copywriter. Write a highly persuasive, benefits-focused, sensorially rich product description for this coffee item. Use clear headers, bold accents, and provide an enticing CTA.";
    } else if (type === "seo") {
      systemPrompt = "You are an SEO Strategist. Provide primary keywords, secondary keywords, a optimized Title Tag (max 60 chars), Meta Description (max 155 chars), URL slug recommendation, and page heading recommendations for this keyword/item.";
    } else if (type === "blog") {
      systemPrompt = "You are a Content Marketer. Provide an elaborate blog post outline, engaging titles, section subdivisions, and recommended asset types (e.g., specific images or interactive components) based on the prompt.";
    } else if (type === "email") {
      systemPrompt = "You are a growth marketer. Generate a professional sales email including 2 subject line variations, high-retaining body copy, a clear primary CTA, and postscript lines focused on this product.";
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.8
      }
    });

    res.json({ content: response.text });
  } catch (err: any) {
    console.error("Gemini Copywriting API Error:", err);
    res.status(500).json({ error: "Failed to generate copy. " + err.message });
  }
});

// A/B Test and UX Hypothesis Generator
app.post("/api/cro/hypothesis", async (req, res) => {
  const { audience, kpi, issue } = req.body;
  if (!audience || !kpi || !issue) {
    return res.status(400).json({ error: "Audience, kpi, and issue are required." });
  }

  const ai = getGemini();

  if (!ai) {
    // Simulator UX Hypotheses
    setTimeout(() => {
      const resultText = `### AI-Generated UX / CRO Hypothesis Package

**Target Audience:** ${audience}
**Primary Success KPI:** ${kpi}
**Detected Friction Point:** ${issue}

---

#### 💡 Hypothesis 1: Sensory-First Customization Accentuation
* **If** we replace standard text dropdowns with full-screen sensory sliders (showing visual liquid levels changing on touch),
* **Then** user engagement on the customizer will spike, resulting in higher perceived value,
* **Because** ${audience} craves personalized control and is sensory-driven.
* **A/B Experiment Mock:** Group A (standard table of additions) vs. Group B (visual slider playground). Expected Lift in ${kpi}: **+14.2%**

#### 💡 Hypothesis 2: Single-Page One-Tap Checkout Flow
* **If** we combine the customize page directly with a bottom-drawer instant mobile-pay checkout,
* **Then** we will bypass the traditional shopping cart step entirely to eliminate friction,
* **Because** this minimizes purchase-intent dropoff at the critical consideration phase.
* **A/B Experiment Mock:** Group A (add to cart, view cart modal, proceed to checkout form) vs. Group B (one-tap instant drawer checkout). Expected Lift in ${kpi}: **+19.5%**

#### 💡 Hypothesis 3: Social & Sustainability Proof Injection
* **If** we show high-contrast tags displaying the exact direct-trade carbon-offset kilograms for each ingredient alongside customer review highlights,
* **Then** users will feel higher affinity and ethical alignment, reducing price-sensitivity,
* **Because** ethical branding directly offsets premium pricing barriers for younger customer segments.`;
      res.json({ content: resultText });
    }, 450);
    return;
  }

  try {
    const prompt = `Develop a structured collection of three high-impact CRO hypotheses (including: IF, THEN, BECAUSE statements, expected lift percentages, and specific A/B experiment setup) aimed at:
Audience Segment: ${audience}
Target Metric to Improve: ${kpi}
UX Flaw or Bottleneck: ${issue}
Format in clean Markdown with clear subdivisions.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a world-class Conversion Rate Optimization (CRO) Director and expert UX Researcher. Write actionable, detailed hypotheses that are backed by behavioral psychology.",
        temperature: 0.75
      }
    });

    res.json({ content: response.text });
  } catch (err: any) {
    console.error("Gemini CRO API Error:", err);
    res.status(500).json({ error: "Failed to generate hypotheses: " + err.message });
  }
});

// Semantic Review Sentiment Analysis Node
app.post("/api/cro/sentiment", async (req, res) => {
  const { reviews } = req.body;
  if (!reviews || !Array.isArray(reviews)) {
    return res.status(400).json({ error: "Reviews array is required." });
  }

  const ai = getGemini();

  if (!ai) {
    // Simulator Mode Review Analysis
    setTimeout(() => {
      let positiveCount = 0;
      let negativeCount = 0;
      reviews.forEach(r => {
        const text = r.toLowerCase();
        if (text.includes("best") || text.includes("love") || text.includes("great") || text.includes("amazing") || text.includes("smooth")) {
          positiveCount++;
        } else if (text.includes("slow") || text.includes("expensive") || text.includes("bitter") || text.includes("wait") || text.includes("cold")) {
          negativeCount++;
        }
      });
      
      const scoreNum = reviews.length > 0 ? Math.round(((positiveCount + 1) / (reviews.length + 2)) * 100) : 75;

      const responseText = `### Semantic Sentiment Summary (SIMULATED)

* **Overall Brand Health Index:** **${scoreNum}% Positive**
* **Total Reviews Processed:** **${reviews.length}**
* **Detected Themes:**
  * **Strengths:** Premium micro-foam texture, Madagascar vanilla purity, gorgeous app layout.
  * **Weaknesses/Friction Points:** Wait-times for custom espresso calibration, price point premium friction.

---

#### 📊 Recommended CRO Optimizations:
1. **Highlight Micro-Foam Texture in Ads:** Visually accent the creamy milk texturing within landing page hero banners.
2. **Speed-dial Selection:** Create a "re-order favorite custom brew in 1 tap" cookie preference to eliminate wait-time frustration.
3. **Transparent Ethics:** Clearly map the bean sourcing story right inside the customize screen to justify the premium pricing structure.`;
      res.json({ content: responseText, score: scoreNum });
    }, 450);
    return;
  }

  try {
    const combinedReviews = reviews.map((r, idx) => `[Review #${idx + 1}]: "${r}"`).join("\n");
    const prompt = `Analyze the following user feedback reviews and provide:
1. A numerical overall sentiment polarity index between 0% (extremely negative) and 100% (extremely positive).
2. Bullet points outlining the recurring strengths and core friction points.
3. Three concrete, actionable Conversion Rate Optimization (CRO) recommendations for our Struckbucks app design/architecture.

Reviews to analyze:
${combinedReviews}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a meticulous CX Analyst. Expose precise sentiment insights and actionable UX design guidelines based solely on the user reviews text provided.",
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: "Numeric score from 0 to 100 indicating overall positive percentage sentiment."
            },
            content: {
              type: Type.STRING,
              description: "Structured markdown containing the thematic breakdown, strengths, weaknesses, and optimization strategies."
            }
          },
          required: ["score", "content"]
        }
      }
    });

    try {
      const parsed = JSON.parse(response.text);
      res.json(parsed);
    } catch {
      res.json({ score: 85, content: response.text });
    }
  } catch (err: any) {
    console.error("Gemini CX API Error:", err);
    res.status(500).json({ error: "Failed to perform sentiment analysis: " + err.message });
  }
});


// Configure Vite Frontend Asset Serving
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Struckbucks Server] running on http://localhost:${PORT}`);
  });
};

startServer();

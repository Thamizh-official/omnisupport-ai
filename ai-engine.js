// OmniSupport AI - Upgraded Fuzzy Matching & Response Engine
window.OmniAIEngine = {
  
  // Custom Token Overlap score calculator
  computeMatchScore: function(userTokens, keywords) {
    let matchCount = 0;
    keywords.forEach(kw => {
      userTokens.forEach(token => {
        if (kw === token) {
          matchCount += 1.0;
        } else if (token.length > 2 && (kw.includes(token) || token.includes(kw))) {
          matchCount += 0.5;
        }
      });
    });
    return userTokens.length > 0 ? (matchCount / userTokens.length) : 0;
  },

  // Tokenizer that filters common stop words
  tokenize: function(str) {
    const stopWords = new Set(["a", "an", "the", "is", "are", "am", "was", "were", "of", "to", "for", "in", "on", "at", "by", "with", "my", "your", "our", "me", "you", "please", "can", "how", "what", "where", "who", "why", "which"]);
    return str
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?\\]/g, "")
      .split(/\s+/)
      .filter(token => token.length > 0 && !stopWords.has(token));
  },

  // Main local query processor
  generateResponseLocal: function(industryKey, userQuery, tone) {
    const industry = window.OmniKnowledgeBase[industryKey];
    if (!industry) return { text: "System error: Invalid industry selected." };

    const queryClean = userQuery.toLowerCase().trim();
    
    // 1. Core greetings matches
    if (/^(hi|hello|hey|greetings|good morning|good afternoon|good evening|yo|hola|hello bot)/.test(queryClean)) {
      return {
        text: this.applyToneModifier(industry.greeting, tone)
      };
    }

    // 2. Clear small talk / gratitude
    if (queryClean.includes("thank") || queryClean.includes("thanks") || queryClean.includes("perfect") || queryClean.includes("awesome") || queryClean.includes("great")) {
      const thanksReplies = {
        professional: "You are welcome! Please let me know if there is anything else I can assist you with today.",
        casual: "No problem at all! Let me know if you need anything else. Happy to help! 😎",
        empathetic: "It is my absolute pleasure to help you. Your satisfaction means a lot to us. Do you have any other questions?",
        technical: "[SYS // SUCCESS] Transaction completed. Standing by for next developer input."
      };
      return { text: thanksReplies[tone] || thanksReplies.professional };
    }

    // 3. Human Handoff triggers
    if (queryClean.includes("human") || queryClean.includes("agent") || queryClean.includes("person") || queryClean.includes("speak to") || queryClean.includes("chat with someone") || queryClean.includes("operator")) {
      return {
        text: "Understood. I am pausing AI responses and transferring your channel to our live support desk. One of our support operators will takeover this chat window shortly. Please wait."
      };
    }

    // 4. Run fuzzy matches against the entire FAQs list of the industry
    const queryTokens = this.tokenize(queryClean);
    let matches = [];

    // If query is empty after filtering stop-words, add original words back
    const tokensToUse = queryTokens.length > 0 ? queryTokens : queryClean.split(/\s+/);

    industry.faqs.forEach(faq => {
      const score = this.computeMatchScore(tokensToUse, faq.keywords);
      if (score > 0.05) {
        matches.push({ faq, score });
      }
    });

    // Sort by descending match score
    matches.sort((a, b) => b.score - a.score);

    console.log("Fuzzy Match Results for:", queryClean, matches);

    // Threshold check
    const MATCH_THRESHOLD = 0.35;

    // A. We have a clear winner above threshold
    if (matches.length > 0 && matches[0].score >= MATCH_THRESHOLD) {
      return {
        text: this.applyToneModifier(matches[0].faq.answer, tone)
      };
    }

    // B. No clear winner, but we have some close suggestions (Top 3 matches)
    if (matches.length > 0) {
      const suggestions = matches.slice(0, 3).map(m => m.faq);
      
      let replyHtml = "I couldn't quite matching that question in my database. Did you mean one of these common inquiries?<br><br>";
      
      suggestions.forEach(faq => {
        replyHtml += `<button class="did-you-mean-btn" data-query="${faq.title}">${faq.title}</button>`;
      });
      
      replyHtml += `<button class="did-you-mean-btn" style="background:transparent; border-color:var(--border-color); color:var(--text-secondary);" data-query="Talk to Human">Talk to human representative</button>`;

      return {
        text: this.applyToneModifier(replyHtml, tone),
        isSuggestions: true
      };
    }

    // C. Complete fallback
    let fallbackText = "";
    switch (industryKey) {
      case "ecommerce":
        fallbackText = "I don't have records matching that query. You can ask about order #AC-9921 status, check refund logs, return policies, or specs of the Apex Jacket and Neural Sneakers.";
        break;
      case "banking":
        fallbackText = "I couldn't identify that transaction question. You can block your card ending in 8829, check Checked/Savings balances, or view loan APR limits.";
        break;
      case "telecom":
        fallbackText = "I'm unsure about that mobile carrier question. Try checking your data usage caps, global roaming pass details, billing invoice surcharges, or local tower outages.";
        break;
      case "hospitals":
        fallbackText = "I couldn't find that healthcare item. You can schedule doctor appointments, request your MRN blood panels, view outpatient hours (8 AM - 8 PM), or dial the ER desk.";
        break;
      case "travel":
        fallbackText = "I'm not sure how to assist with that route details. Check flight AP-302 status, baggage rates ($30 bag), boarding pass check-ins, or cancel fees ($50).";
        break;
      case "education":
        fallbackText = "I could not locate academic logs for that query. Try checking tuition fee deadlines (Aug 15), midterm exams, hostel Neptune allotting, or GPA lists.";
        break;
      case "software":
        fallbackText = "I can't diagnose that API system node. Ask about server latency reports (42ms), troubleshooting HTTP 500/429 limits, webhooks, or Pro tier pricing ($49/mo).";
        break;
    }

    return {
      text: this.applyToneModifier(fallbackText, tone)
    };
  },

  // Apply Tone Modifiers
  applyToneModifier: function(text, tone) {
    if (!tone) tone = "professional";
    
    switch (tone.toLowerCase()) {
      case "casual":
        // Add emojis and casual structures
        let casualText = text
          .replace("is currently", "is currently on its way! 🚚")
          .replace("Estimated Delivery", "Expected arrival")
          .replace("We accept", "We support")
          .replace("Please wait", "Hang tight, just a sec!");
        return `Hey Tamil! 😊 ${casualText} Hope this helps! 🚀`;
      
      case "empathetic":
        return `I completely understand how important this is to you, Tamil. Let's get this resolved. ${text} We are here to support you every step of the way.`;
      
      case "technical":
        return `<div class="code-header">DEV_LOG // INTENT_RESOLVED</div><pre><code>${text}</code></pre>`;
      
      case "professional":
      default:
        return text;
    }
  },

  // Gemini API integration
  generateResponseGemini: async function(apiKey, industryKey, userQuery, tone, chatHistory = []) {
    const industry = window.OmniKnowledgeBase[industryKey];
    if (!industry) throw new Error("Invalid industry specified.");

    const toneInstructions = {
      casual: "Adopt a friendly, energetic, and casual tone. Use common emojis and short conversational phrases. Act like a helpful friend. Address the user as Tamil Selvan.",
      empathetic: "Adopt a highly empathetic, patient, and warm tone. Validate user feelings, use comfort-oriented vocabulary, and show genuine care for their issues. Address them as Tamil Selvan.",
      technical: "Adopt a crisp, technical, structured, and developer-oriented tone. Output clear logs, markdown blocks, precise definitions, and system metrics. Target developer Tamil Selvan.",
      professional: "Adopt a polite, formal, helpful, and concise customer support agent tone. Use standard greetings and structural formatting. Address them as Tamil Selvan."
    };

    const systemInstruction = `
      You are ${industry.botName}, a customer support AI assistant for ${industry.name}.
      
      ROLE & RULES:
      1. ${industry.systemPrompt}
      2. TONE RULE: ${toneInstructions[tone] || toneInstructions.professional}
      3. Here is the context of the user's dashboard (they can see these values, match your answers with this data):
         ${JSON.stringify(industry.portalData)}
      4. DO NOT hallucinate tracking numbers or personal details not provided. If a user asks about an order, balance, appointment, etc., reference the values in the dashboard details above.
      5. If the user asks you to "speak to a human" or "transfer to human agent", respond by saying you are transferring them to a live operator console.
      6. Use clean Markdown formatting in your answers.
    `;

    const contents = [];
    
    chatHistory.slice(-6).forEach(msg => {
      contents.push({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      });
    });

    contents.push({
      role: 'user',
      parts: [{ text: userQuery }]
    });

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const payload = {
      contents: contents,
      systemInstruction: {
        parts: [{ text: systemInstruction }]
      },
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 500
      }
    };

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData.error?.message || "Failed to contact Gemini API.");
    }

    const data = await response.json();
    const botText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!botText) {
      throw new Error("No response generated from model.");
    }

    return botText;
  }
};

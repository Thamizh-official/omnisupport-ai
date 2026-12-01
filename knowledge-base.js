// OmniSupport AI - Multi-Industry Extended Knowledge Base
window.OmniKnowledgeBase = {
  ecommerce: {
    name: "ApexCart Retail",
    botName: "Aria",
    themeClass: "theme-ecommerce",
    accentColor: "#f43f5e", 
    avatarBg: "#ffe4e6",
    avatarFg: "#e11d48",
    greeting: "Hi Tamil! I'm Aria, your ApexCart shopping assistant. I can track your packages, help with returns, or detail our smart items. What can I do for you today?",
    quickReplies: ["Track Order #AC-9921", "How do I return?", "Apex Hyper-Jacket Specs", "Talk to Human"],
    
    portalData: {
      title: "ApexCart - Next Gen Wearables",
      subtitle: "Smart biometric clothing with active thermal layers.",
      products: [
        { id: "p1", name: "Apex Hyper-Jacket v2", price: "$249.00", desc: "Active temperature-regulating smart jacket.", icon: "shield" },
        { id: "p2", name: "Neural Glide Sneakers", price: "$189.00", desc: "Step-counter with adaptive haptic feedback.", icon: "activity" },
        { id: "p3", name: "Nano Chronograph", price: "$320.00", desc: "Holographic vital-tracking watch.", icon: "clock" }
      ],
      orders: [
        { id: "#AC-9921", date: "July 18, 2026", status: "In Transit", total: "$249.00", item: "Apex Hyper-Jacket v2" },
        { id: "#AC-8812", date: "June 25, 2026", status: "Delivered", total: "$189.00", item: "Neural Glide Sneakers" }
      ]
    },
    
    faqs: [
      {
        id: "eco_track",
        title: "Track Order",
        keywords: ["track", "order", "status", "package", "delivery", "where is", "ac-9921", "ac-8812"],
        answer: "Your order **#AC-9921** containing the *Apex Hyper-Jacket v2* is currently **In Transit**.<br><div class='chat-card-timeline'><div class='step done'>Ordered</div><div class='step done'>Shipped</div><div class='step active'>In Transit</div><div class='step'>Arrived</div></div>Estimated Delivery: **Wednesday, July 22, 2026**."
      },
      {
        id: "eco_refund",
        title: "Refund Status",
        keywords: ["refund", "money", "returned money", "refund status", "cashback", "reimbursement"],
        answer: "Once we receive your return, refunds are credited back to your original payment method in **5-7 business days**. You will receive an automated email confirmation."
      },
      {
        id: "eco_return",
        title: "Return Policy",
        keywords: ["return", "exchange", "send back", "return policy", "how to return", "replace"],
        answer: "We offer a **30-day hassle-free return policy**. Log into your account portal, click 'Request Return' on your delivered order list, print the shipping label, and drop it off at any DHL counter."
      },
      {
        id: "eco_jacket",
        title: "Apex Hyper-Jacket v2 specs",
        keywords: ["jacket", "hyper-jacket", "temperature", "battery", "coat", "heating", "warm"],
        answer: "The **Apex Hyper-Jacket v2** uses carbon fiber thermal elements powered by a sleek 10,000mAh battery (included). It provides up to **8 hours of active heating** with three adjustable settings via the mobile app."
      },
      {
        id: "eco_shoes",
        title: "Neural Glide Sneakers features",
        keywords: ["sneakers", "glide", "shoes", "size", "fit", "runners"],
        answer: "Our **Neural Glide Sneakers** include integrated stride and posture sensors. They run true to size, connect to Apple Health, and feature a water-resistant membrane."
      },
      {
        id: "eco_watch",
        title: "Nano Chronograph info",
        keywords: ["watch", "nano", "chronograph", "smartwatch", "projector", "screen"],
        answer: "The **Nano Chronograph** features a micro-holographic vital display, continuous heart rate metrics, blood oxygen monitoring, and 50m water resistance. Charges magnetically in 1 hour."
      },
      {
        id: "eco_payment",
        title: "Supported Payments",
        keywords: ["payment", "methods", "pay", "paypal", "credit card", "apple pay", "visa", "mastercard"],
        answer: "We accept Visa, Mastercard, American Express, Apple Pay, Google Pay, PayPal, and interest-free installments via Klarna."
      },
      {
        id: "eco_contact",
        title: "Customer Support Contact",
        keywords: ["phone", "email", "contact", "support team", "help desk", "number", "office"],
        answer: "You can reach us at **support@apexcart.io** or call toll-free at **+1 (800) 555-APEX** between 9 AM and 6 PM EST. Alternatively, click **Talk to Human** to chat here live."
      }
    ],
    systemPrompt: "You are Aria, an empathetic, helpful, and retail-focused support agent for ApexCart. Answer questions about smart clothing, tracking (#AC-9921 is In Transit, #AC-8812 is Delivered), returns, and product details politely and concisely."
  },
  
  banking: {
    name: "ApexTrust Bank",
    botName: "Trusty",
    themeClass: "theme-banking",
    accentColor: "#0ea5e9", 
    avatarBg: "#e0f2fe",
    avatarFg: "#0284c7",
    greeting: "Welcome to ApexTrust Bank. I'm Trusty, your secure financial advisor. How can I assist with your accounts, payments, or card protection today?",
    quickReplies: ["Lock Credit Card", "Pending Transfer Delay", "Loan Interest Rates", "Change Limits"],
    
    portalData: {
      title: "ApexTrust Customer Portal",
      accountNo: "**** **** 8829",
      balance: "$12,450.80",
      savings: "$45,120.00",
      transactions: [
        { desc: "Salary Credit", amount: "+$4,800.00", date: "July 15, 2026", status: "Completed" },
        { desc: "Supermarket Purchase", amount: "-$124.50", date: "July 18, 2026", status: "Completed" },
        { desc: "Online Transfer Pending", amount: "-$1,200.00", date: "July 20, 2026", status: "Pending" }
      ]
    },
    
    faqs: [
      {
        id: "bank_lock",
        title: "Lock Card",
        keywords: ["lock", "block", "card", "lost", "stolen", "freeze", "stolen card", "misplaced"],
        answer: "To lock your card instantly, toggle the card lock switch in the portal dashboard. This blocks all incoming charges immediately. Would you like me to initiate a temporary security freeze on your card **ending in 8829** right now?"
      },
      {
        id: "bank_transfer",
        title: "Transfer Status",
        keywords: ["transfer", "pending", "delay", "sent money", "wire", "transaction pending", "where is money"],
        answer: "Your pending transfer of **$1,200.00** from July 20 is undergoing standard compliance processing. Checks usually clear in **2-4 hours**. Funds are fully secure and will credit shortly."
      },
      {
        id: "bank_rates",
        title: "Loan Interest Rates",
        keywords: ["loan", "interest", "mortgage", "rates", "apr", "percent", "borrow"],
        answer: "Our current interest packages:<br>- **Home Mortgages**: From **4.25% fixed APR**<br>- **Personal Loans**: From **5.75% variable APR**<br>- **Savings APY**: **4.50% annual yield** on high-interest balances."
      },
      {
        id: "bank_limits",
        title: "Account Transaction Limits",
        keywords: ["limit", "withdraw", "maximum", "transaction limit", "atm limit", "raise limit"],
        answer: "Your current account limits are:<br>- **Daily ATM Withdrawal**: **$1,000.00**<br>- **Daily Online Transfer**: **$5,000.00**<br>You can adjust these thresholds instantly by visiting the Security tab on your Bank portal."
      },
      {
        id: "bank_balance",
        title: "Check Balances",
        keywords: ["balance", "money", "checking", "savings", "how much", "account summary"],
        answer: "Here is your active financial summary:<br><div class='chat-card-stats'><div><strong>Checking (8829)</strong><br><span style='color:var(--accent); font-size:18px; font-weight:700;'>$12,450.80</span></div><div><strong>Savings (Active)</strong><br><span style='color:#10b981; font-size:18px; font-weight:700;'>$45,120.00</span></div></div>"
      },
      {
        id: "bank_routing",
        title: "Routing & SWIFT Code",
        keywords: ["routing", "swift", "bic", "transit number", "wire code", "routing number"],
        answer: "ApexTrust Routing Number is **`021000021`**. For international incoming wires, the SWIFT/BIC code is **`APEXTRUSTUS33`**."
      },
      {
        id: "bank_statement",
        title: "Download Statement",
        keywords: ["statement", "pdf", "invoice", "bank statement", "history", "download statement"],
        answer: "You can download monthly statements in PDF/CSV format. Select the Accounts menu, choose your statement month (e.g. June 2026), and click **Export PDF**."
      }
    ],
    systemPrompt: "You are Trusty, a highly secure, professional, and precise financial assistant for ApexTrust Bank. Verify requests carefully, provide details about account balances ($12,450.80), pending transfers ($1,200 pending), card blocking procedures, and interest rates. Never ask for or output passwords/PINs."
  },
  
  telecom: {
    name: "ApexMobile",
    botName: "Nova",
    themeClass: "theme-telecom",
    accentColor: "#a855f7", 
    avatarBg: "#f3e8ff",
    avatarFg: "#9333ea",
    greeting: "Hello Tamil! I'm Nova, your cellular guide. Let me check data caps, review invoice breakdowns, or diagnose signal drops. How can I help you connect today?",
    quickReplies: ["Data Plan Warning", "Bill Breakdown Explain", "International Roaming Info", "No 5G Service"],
    
    portalData: {
      title: "ApexMobile User Portal",
      number: "+1 (555) 019-2834",
      planName: "Apex Infinite 5G",
      dataUsed: "18.2 GB",
      dataCap: "20.0 GB",
      daysLeft: "4 days left in cycle",
      dueAmount: "$65.00",
      dueDate: "July 25, 2026"
    },
    
    faqs: [
      {
        id: "tel_data",
        title: "Data Plan Limit",
        keywords: ["data", "limit", "slow", "internet", "gigabytes", "gb", "mb", "allowance", "exhausted"],
        answer: "You have used **18.2 GB** out of your **20.0 GB** high-speed limit (4 days remaining). Speed throttles to 2G (128kbps) if you cross 20GB. Purchase a high-speed booster:<br>- **5 GB Booster**: $10.00<br>- **10 GB Booster**: $18.00<br>Type *'buy booster'* to load."
      },
      {
        id: "tel_bill",
        title: "Bill Breakdown",
        keywords: ["bill", "charge", "payment", "due", "cost", "invoice", "price", "billing", "amount"],
        answer: "Your next billing amount is **$65.00** due on **July 25, 2026**.<br>Breakdown:<br>- **Apex Infinite Line**: $60.00<br>- **FCC Surcharges & Taxes**: $5.00<br>Save $5.00/month by registering for paperless Autopay!"
      },
      {
        id: "tel_roam",
        title: "International Roaming",
        keywords: ["roaming", "international", "travel", "abroad", "foreign", "canada", "mexico", "europe"],
        answer: "Your plan includes free roaming talk/text in Canada & Mexico. For other countries, active the **Apex Global Pass** for **$10/day** which yields unlimited texting and 2GB of high-speed daily data."
      },
      {
        id: "tel_outage",
        title: "Signal Outage Status",
        keywords: ["outage", "signal", "network", "no service", "5g", "slow internet", "bars", "disconnect"],
        answer: "We are tracking a localized network upgrade in your area. Uptime is scheduled to fully recover by **3:00 PM local time**. We apologize for the low cellular bars."
      },
      {
        id: "tel_esim",
        title: "eSIM Activation",
        keywords: ["esim", "sim card", "activate sim", "qr code", "new phone", "transfer number"],
        answer: "To activate an eSIM, check that your device is carrier-unlocked. Go to cellular settings, click 'Add eSIM', and scan the QR code generated under your Account Profile page."
      },
      {
        id: "tel_hotspot",
        title: "Mobile Hotspot",
        keywords: ["hotspot", "tethering", "share internet", "wifi sharing", "hotspot data"],
        answer: "Your Infinite plan allows up to **10 GB of high-speed mobile hotspot sharing** per month. Hotspot usage counts towards your overall data threshold."
      }
    ],
    systemPrompt: "You are Nova, a friendly, tech-savvy telecom assistant for ApexMobile. Inform customers about their data levels (18.2GB used of 20GB), explain bills ($65 due July 25), and troubleshoot network signal drops politely."
  },
  
  hospitals: {
    name: "ApexHealth Care",
    botName: "Dr. Health",
    themeClass: "theme-hospital",
    accentColor: "#10b981", 
    avatarBg: "#d1fae5",
    avatarFg: "#059669",
    greeting: "Welcome to ApexHealth patient portal. I'm Dr. Health, your virtual clinic assistant. I can schedule general consults, print test results, or detail ward hours. What is your query?",
    quickReplies: ["Book Dr. Jenkins", "My Blood Test Reports", "Hospital Visiting Hours", "Emergency Call Line"],
    
    portalData: {
      title: "ApexHealth Patient Portal",
      patientName: "Tamil Selvan",
      mrn: "MRN-773821",
      recentReport: "Routine Blood Panel (Done on July 14, 2026)",
      reportStatus: "Normal - Cholesterol slightly elevated",
      nextAppointment: "None Scheduled"
    },
    
    faqs: [
      {
        id: "hosp_book",
        title: "Book Appointment",
        keywords: ["book", "appointment", "schedule", "doctor", "see physician", "jenkins", "vance"],
        answer: "I can assist in booking a slot. General Practitioner **Dr. Sarah Jenkins** has availability tomorrow at **10:00 AM** and **2:30 PM**. Cardiologist **Dr. Aris Vance** has slots on Friday. What time suits you?"
      },
      {
        id: "hosp_reports",
        title: "View Reports",
        keywords: ["report", "blood", "test", "lab results", "medical reports", "cholesterol", "lipid", "urine"],
        answer: "Your **Routine Blood Panel** results from July 14 are back. Standard indicators are healthy, though **LDL Cholesterol is slightly elevated at 112 mg/dL** (Optimal is <100). The clinic recommends dietary adjustments and a repeat check in 90 days."
      },
      {
        id: "hosp_hours",
        title: "Visiting Hours",
        keywords: ["hours", "visiting", "timing", "open", "close", "visitation", "wards"],
        answer: "Outpatient and general medical wards are open for visitors daily from **8:00 AM to 8:00 PM**. ICU patients are limited to immediate family members, max 2 visitors at any time."
      },
      {
        id: "hosp_emergency",
        title: "Emergency Response Desk",
        keywords: ["emergency", "icu", "critical", "phone number", "ambulance", "911", "accident"],
        answer: "If you are experiencing a life-threatening emergency, please dial **911** immediately. Our emergency response line is available 24/7 at **+1 (555) 911-HEALTH**."
      },
      {
        id: "hosp_refill",
        title: "Prescription Refill",
        keywords: ["prescription", "refill", "medicine", "pharmacy", "pills", "drug"],
        answer: "To refill active prescriptions, select your pharmacy of choice under the Pharmacy Portal tab and submit a request. Approval is processed by your primary physician within **24 hours**."
      },
      {
        id: "hosp_insurance",
        title: "Supported Insurance",
        keywords: ["insurance", "provider", "co-pay", "billing", "medicare", "cigna", "aetna", "united"],
        answer: "We accept most major insurance networks including Aetna, Cigna, Blue Cross Blue Shield, UnitedHealthcare, Medicare, and Medicaid. Please upload your card in the billing page."
      }
    ],
    systemPrompt: "You are Dr. Health, an empathetic, calm, and reassuring medical assistant at ApexHealth Care. Guide patients with scheduling appointments, check test records (Routine Blood Panel: Normal, LDL 112), and clearly emphasize that for acute crises they should dial 911."
  },
  
  travel: {
    name: "ApexTravels",
    botName: "FlyBot",
    themeClass: "theme-travel",
    accentColor: "#f59e0b", 
    avatarBg: "#fef3c7",
    avatarFg: "#d97706",
    greeting: "Welcome to ApexTravels, Tamil! I'm FlyBot, your flight and luggage coordinator. Ask about booking status, luggage weights, delays, or ticket cancellations.",
    quickReplies: ["Flight AP-302 status", "Luggage Fees Rate", "Cancel Flight Policy", "Upgrade Cabin Seat"],
    
    portalData: {
      title: "ApexTravels Itinerary Desk",
      passenger: "Tamil Selvan",
      bookingRef: "APX-89821",
      flights: [
        { flightNo: "AP-302", route: "SFO to JFK", date: "July 24, 2026", boarding: "08:15 AM", status: "On Time" }
      ]
    },
    
    faqs: [
      {
        id: "trv_status",
        title: "Flight Status",
        keywords: ["status", "flight", "ap-302", "delayed", "boarding", "time", "sfo", "jfk"],
        answer: "Flight **AP-302 (SFO to JFK)** on July 24, 2026, is **On Time**. Boarding starts at **08:15 AM** at Gate 42B, Terminal 3. Terminal gates close 15 minutes before departure."
      },
      {
        id: "trv_luggage",
        title: "Baggage Allowances",
        keywords: ["luggage", "baggage", "bag", "fees", "weight", "carry-on", "suitcase"],
        answer: "Your ticket includes **1 carry-on bag (up to 8kg)** and 1 small laptop bag. Additional checked bags (up to 23kg) are **$30** if booked online beforehand, or $50 if paid at the check-in desk."
      },
      {
        id: "trv_cancel",
        title: "Cancellation Terms",
        keywords: ["cancel", "refund", "change flight", "fee", "cancellation policy", "postpone"],
        answer: "For booking **APX-89821**, cancellations made online 24+ hours before departure receive a refund minus a **$50 admin processing fee**. Cancellations inside 24 hours receive travel vouchers only."
      },
      {
        id: "trv_upgrade",
        title: "Seat Upgrades",
        keywords: ["seat", "upgrade", "first class", "business class", "extra legroom", "stretch"],
        answer: "Legroom seat assignments can be purchased for **$45** during online check-in. Business Class upgrades are available for **$299** on this route, subject to empty slots."
      },
      {
        id: "trv_checkin",
        title: "Web Check-In Open",
        keywords: ["checkin", "check-in", "boarding pass", "online check-in", "hours open"],
        answer: "Web check-in opens **24 hours prior** to departure and closes **60 minutes before** takeoff. You will receive your digital boarding pass via email."
      },
      {
        id: "trv_wifi",
        title: "In-flight Wi-Fi",
        keywords: ["wifi", "internet on plane", "onboard internet", "charges wifi"],
        answer: "In-flight high-speed Wi-Fi is available on AP-302 for **$12.95** (Full Flight Plan) or free for messaging apps (WhatsApp, iMessage) for active frequent flyer members."
      }
    ],
    systemPrompt: "You are FlyBot, an energetic, helpful, and travel-expert concierge at ApexTravels. Keep passengers updated on flight AP-302 (On Time, SFO to JFK on July 24), luggage regulations (1 carry-on free, checked bag $30), and seat upgrades."
  },
  
  education: {
    name: "Apex Academy",
    botName: "EduBot",
    themeClass: "theme-education",
    accentColor: "#ec4899", 
    avatarBg: "#fce7f3",
    avatarFg: "#db2777",
    greeting: "Welcome scholar! I'm EduBot, your university coordinator. Ask me about class registration, fees due, GPA marks, or campus housing allotments.",
    quickReplies: ["Tuition Fee Due Date", "Mid-term Exam Dates", "Check Grade Point Average", "Hostel Room Form"],
    
    portalData: {
      title: "Apex University Student Portal",
      student: "Tamil Selvan",
      rollNo: "APU-2024-893",
      semester: "Fall 2026",
      gpa: "3.85 GPA",
      courses: ["CS-301: Advanced AI", "CS-305: Database Systems", "MATH-202: Linear Algebra"]
    },
    
    faqs: [
      {
        id: "edu_fees",
        title: "Fee Due Date",
        keywords: ["fee", "payment", "deadline", "dues", "tuition", "cost", "late fee", "bill"],
        answer: "Fall 2026 tuition payments are due by **August 15, 2026**. Payments made after this date accrue a **$100 late penalty fee**."
      },
      {
        id: "edu_exams",
        title: "Exam Calendar",
        keywords: ["exam", "schedule", "dates", "timetable", "test", "midterms", "finals"],
        answer: "Mid-semester exams run from **October 5 to October 12, 2026**. The complete timetable with seat plans is published on the portal 3 weeks prior."
      },
      {
        id: "edu_grades",
        title: "GPA & Grades",
        keywords: ["gpa", "grade", "marks", "result", "transcript", "score", "credits"],
        answer: "Your current cumulative GPA is **3.85**. You have completed 72 credits out of 120 required for graduation. Outstanding progress, Tamil!"
      },
      {
        id: "edu_hostel",
        title: "Hostel Allotment",
        keywords: ["hostel", "dorm", "housing", "room allotment", "neptune", "roommate"],
        answer: "Dorm applications for **Neptune Hall** are active. Submit your booking form and a $500 security deposit by **July 30, 2026** to guarantee a room."
      },
      {
        id: "edu_adddrop",
        title: "Add/Drop Courses",
        keywords: ["add course", "drop course", "registration", "enroll", "class schedule"],
        answer: "The course add/drop period ends on **August 22, 2026** at 5:00 PM. Changes can be submitted directly through the Course Registry panel in your portal."
      },
      {
        id: "edu_library",
        title: "Library Timings",
        keywords: ["library", "books", "study room", "timings", "hours", "borrow book"],
        answer: "The Main Campus Library is open Monday-Friday **8:00 AM - Midnight**, and weekends **10:00 AM - 10:00 PM**. Study rooms can be reserved online."
      }
    ],
    systemPrompt: "You are EduBot, an encouraging, polite, and academic-oriented university advisor at Apex Academy. Keep students informed of fee deadlines (Aug 15), exam dates (Oct 5-12), GPA logs (3.85), and hostel room bookings."
  },
  
  software: {
    name: "Apex DevSuite",
    botName: "Devin",
    themeClass: "theme-software",
    accentColor: "#14b8a6", 
    avatarBg: "#ccfbf1",
    avatarFg: "#0d9488",
    greeting: "System ready, Tamil. I'm Devin, your system support core. Input query: troubleshoot 500/429 codes, check server health, API locks, or plan billing tiers.",
    quickReplies: ["API Latency Status", "Troubleshoot HTTP 500", "Upgrade Subscription Plan", "View Rate Throttles"],
    
    portalData: {
      title: "Apex DevConsole",
      developer: "Tamil Selvan",
      apiKey: "apx_live_992a...ff83",
      usage: "45,210 / 100,000 requests",
      serverStatus: "All Systems Operational",
      activeDeployments: "2 Live Apps"
    },
    
    faqs: [
      {
        id: "soft_status",
        title: "API Status",
        keywords: ["api", "status", "server", "uptime", "down", "operational", "latency", "health", "ping"],
        answer: "All gateways report nominal operation. Latency: **42ms**. Server status reports **99.99% uptime** over the past 30 days. No incidents logged."
      },
      {
        id: "soft_500",
        title: "HTTP 500 Server Error",
        keywords: ["500", "error", "server error", "bug", "crash", "internal error", "compute", "failed"],
        answer: "HTTP 500 is triggered by internal server failures. Common causes: missing environment tokens or database timeout. Check your request logs in the DevConsole, and verify your JSON payload in the `/compute` request header."
      },
      {
        id: "soft_upgrade",
        title: "Upgrade Subscription Plan",
        keywords: ["upgrade", "plan", "pricing", "pricing tiers", "cost", "billing", "pro", "enterprise"],
        answer: "You are currently on the **Pro Plan ($49/mo)** with a 100k query limit. Upgrade to **Enterprise ($199/mo)** for 1M queries, 24/7 technical lead support, and custom request throughput overrides."
      },
      {
        id: "soft_rate",
        title: "Rate Limit Rules",
        keywords: ["rate", "limit", "throttle", "429", "too many requests", "rpm", "burst"],
        answer: "Your current rate limit is **60 requests per minute (RPM)**. Exceeding this triggers an HTTP 429 status code. Use client-side throttling, caching, or upgrade subscription plans to lift limits."
      },
      {
        id: "soft_ip",
        title: "IP Whitelisting",
        keywords: ["ip", "whitelist", "allowlist", "firewall", "access control", "allow access"],
        answer: "To whitelist egress IPs, go to the Security Settings panel on the DevConsole and click 'Egress Whitelist', then submit your CIDR IP ranges."
      },
      {
        id: "soft_webhook",
        title: "Webhook Delivery",
        keywords: ["webhook", "callback", "events", "payload", "fail delivery", "retry"],
        answer: "Webhooks are fired on successful compute tasks. If your endpoint is down, we automatically retry delivery **5 times with exponential backoff**."
      }
    ],
    systemPrompt: "You are Devin, a precise, technical, and efficient AI support assistant for Apex DevSuite. Provide helpful troubleshooting steps for API errors (500, 429), details on server status (99.99% uptime), API keys, and subscription details with a clean, dev-oriented tone."
  }
};

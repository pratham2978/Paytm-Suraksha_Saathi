const { gigProfile } = require("../data/store");

const REPLIES = {
  scam: {
    en: "Don't panic! I have pre-filled your 1930 Cybercrime & NPCI dispute draft. Open the Grievance tab to freeze the transaction in 1 tap.",
    hi: "घबराएं नहीं! मैंने आपका 1930 साइबर क्राइम ड्राफ्ट तैयार कर दिया है। 'शिकायत' टैब में जाकर 1-टैप में बैंक फ्रीज़ शुरू करें।",
    mr: "घाबरू नका! तुमचा 1930 सायबर क्राइम ड्राफ्ट तयार आहे. 'तक्रार' टॅबमध्ये जाऊन 1-टॅपमध्ये बँक फ्रीझ सुरू करा.",
    ta: "பதற வேண்டாம்! உங்கள் 1930 சைபர் கிரைம் புகார் தயார். 'புகார்' தாவலில் 1-தட்டில் வங்கி முடக்கத்தைத் தொடங்குங்கள்."
  },
  credit: {
    en: `Based on your ₹${gigProfile.dailyEarning}/day gig earnings, ₹${gigProfile.creditLimit - gigProfile.creditUsed} Flexi Credit is ready (zero CIBIL). Repaid as 5% of daily payouts.`,
    hi: `आपकी रोज़ की ₹${gigProfile.dailyEarning} कमाई के आधार पर ₹${gigProfile.creditLimit - gigProfile.creditUsed} फ्लेक्सी क्रेडिट तैयार है (बिना CIBIL)।`,
    mr: `तुमच्या दररोजच्या ₹${gigProfile.dailyEarning} कमाईवर ₹${gigProfile.creditLimit - gigProfile.creditUsed} फ्लेक्सी क्रेडिट तयार आहे (CIBIL शिवाय).`,
    ta: `உங்கள் தினசரி ₹${gigProfile.dailyEarning} வருமானத்தின் அடிப்படையில் ₹${gigProfile.creditLimit - gigProfile.creditUsed} கடன் தயார்.`
  },
  claim: {
    en: "Your ₹9/shift Accident & Cyber Cover is active! Upload a bill photo or voice note here — cashless approval within 4 hours.",
    hi: "आपका ₹9/शिफ्ट दुर्घटना और साइबर कवर चालू है! बस बिल या फोटो भेजें — 4 घंटे में क्लेम सेटल।",
    mr: "तुमचे ₹9/शिफ्ट अपघात व सायबर कव्हर सुरू आहे! फक्त बिल फोटो पाठवा — 4 तासांत क्लेम सेटल.",
    ta: "உங்கள் ₹9/ஷிப்ட் விபத்து & சைபர் காப்பீடு செயலில் உள்ளது! பில் புகைப்படம் அனுப்பவும் — 4 மணி நேரத்தில் தீர்வு."
  },
  savings: {
    en: `Your Auto-Gullak has ₹${gigProfile.gullakBalance.toLocaleString("en-IN")} saved from daily shift roundups. Withdraw anytime with zero penalty.`,
    hi: `आपके ऑटो-गुल्लक में ₹${gigProfile.gullakBalance.toLocaleString("en-IN")} सुरक्षित हैं। आप कभी भी बिना चार्ज निकाल सकते हैं।`,
    mr: `तुमच्या ऑटो-गुल्लकमध्ये ₹${gigProfile.gullakBalance.toLocaleString("en-IN")} सुरक्षित आहेत. कधीही काढता येतील.`,
    ta: `உங்கள் ஆட்டோ-குல்லக்கில் ₹${gigProfile.gullakBalance.toLocaleString("en-IN")} சேமிக்கப்பட்டுள்ளது.`
  },
  fallback: {
    en: "I can help with Pre-PIN Scam Checks, 1930 Fraud Recovery, ₹9/Shift Insurance Claims, or Daily-Earning Credit. Try a quick option below!",
    hi: "मैं आपकी फ्रॉड जांच, 1930 शिकायत, ₹9 शिफ्ट बीमा, या डेली क्रेडिट में मदद कर सकता हूँ। नीचे दिए बटन दबाएं!",
    mr: "मी तुम्हाला फ्रॉड तपासणी, 1930 तक्रार, ₹9 शिफ्ट विमा किंवा डेली क्रेडिटसाठी मदत करू शकतो.",
    ta: "மோசடி சோதனை, 1930 புகார், ₹9 ஷிப்ட் காப்பீடு அல்லது தினசரி கடனுக்கு நான் உதவ முடியும்."
  }
};

function detectIntent(message = "") {
  const txt = String(message).toLowerCase();
  if (/scam|fraud|kyc|1930|qr|refund|paisa|धोखा|फसवणूक|மோசடி/.test(txt)) return "scam";
  if (/loan|credit|fuel|ev|repair|उधार|कर्ज|कடன்/.test(txt)) return "credit";
  if (/claim|accident|insurance|बीमा|विमा|காப்பீடு/.test(txt)) return "claim";
  if (/save|gullak|बचत|गुल्लक|சேமிப்பு/.test(txt)) return "savings";
  return "fallback";
}

function generateChatReply({ message = "", lang = "en" }) {
  const intent = detectIntent(message);
  const bucket = REPLIES[intent] || REPLIES.fallback;
  return {
    intent,
    lang,
    reply: bucket[lang] || bucket.en
  };
}

module.exports = {
  detectIntent,
  generateChatReply
};

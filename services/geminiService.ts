
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ActionCardData, BusinessProfile, ChatMessage, ApplicationFormData } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: "AIzaSyAOtPh2h4oenOJ1tseoZmQdNSmC4kySPpc"});

/**
 * Decodes base64 strings to Uint8Array safely
 */
function decodeBase64(base64: string): Uint8Array {
  try {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  } catch (e) {
    console.error("Base64 decoding failed", e);
    return new Uint8Array(0);
  }
}

/**
 * Decodes raw PCM audio data from Gemini (24kHz Mono)
 */
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      // Convert 16-bit PCM to float [-1.0, 1.0]
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

let activeAudioContext: AudioContext | null = null;
let activeSource: AudioBufferSourceNode | null = null;

/**
 * Stops any currently playing audio
 */
export const stopSpeech = () => {
    if (activeSource) {
        try {
            activeSource.stop();
        } catch (e) {
            // Source might have already ended
        }
        activeSource = null;
    }
};

/**
 * Uses Gemini 2.5 Flash TTS to narrate content
 */
export const speakText = async (text: string): Promise<void> => {
    try {
        stopSpeech();
        
        // Ensure AudioContext exists and is resumed (browser requirement)
        if (!activeAudioContext) {
            activeAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        
        if (activeAudioContext.state === 'suspended') {
            await activeAudioContext.resume();
        }

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: `Narrate this clearly: ${text}` }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
            console.warn("TTS: No audio data received from Gemini.");
            return;
        }

        const audioBuffer = await decodeAudioData(
            decodeBase64(base64Audio),
            activeAudioContext,
            24000,
            1
        );

        const source = activeAudioContext.createBufferSource();
        source.buffer = audioBuffer;
        
        // Add a gain node for safety
        const gainNode = activeAudioContext.createGain();
        gainNode.gain.value = 1.0;
        
        source.connect(gainNode);
        gainNode.connect(activeAudioContext.destination);
        
        activeSource = source;
        source.start(0);

        return new Promise((resolve) => {
            source.onended = () => {
                if (activeSource === source) activeSource = null;
                resolve();
            };
        });
    } catch (error) {
        console.error("Error generating or playing speech:", error);
    }
};

/**
 * Fetches accurate Carbon Data from EIA via the webMethods webhook
 */
const fetchCarbonData = async (currentKwh: number, proposedKwh: number) => {
  try {
    const response = await fetch('https://prod170144.a-vir-r1.int.ipaas.automation.ibm.com/runflow/run/sync/v2/2Hb49k0fkc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        currentKwhMonth: currentKwh, 
        proposedKwhMonth: proposedKwh 
      })
    });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("EIA API Error:", error);
    return null;
  }
};

/**
 * Image analysis, Chat, and Plan generation services
 */
export const analyzeImage = async (base64Image: string, mimeType: string): Promise<Partial<BusinessProfile>> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [{ inlineData: { data: base64Image, mimeType: mimeType } }, { text: "Analyze this document and extract business metrics." }],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            monthlyBill: { type: Type.NUMBER },
            zipCode: { type: Type.STRING },
            businessName: { type: Type.STRING },
            industry: { type: Type.STRING },
          },
        },
      },
    });
    return response.text ? JSON.parse(response.text) : {};
  } catch (error) {
    return {};
  }
};

export const sendChatMessage = async (history: ChatMessage[], message: string): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      history: history.map(msg => ({ role: msg.role, parts: [{ text: msg.text }] })),
      config: { systemInstruction: "You are YOM's energy consultant. Your goal is to help businesses fill out their sustainability profile and understand energy incentives. Be helpful, concise, and encouraging. If the user asks about specific form fields (like 'what is a C-Corp?'), provide clear definitions." }
    });
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    return "I'm having trouble connecting right now.";
  }
};

export const generateIncentiveApplication = async (incentiveName: string, profile: BusinessProfile): Promise<ApplicationFormData | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Generate an application form for ${incentiveName} for ${profile.businessName}.`,
            config: {
                tools: [{ googleSearch: {} }],
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        programName: { type: Type.STRING },
                        agencyName: { type: Type.STRING },
                        fields: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    id: { type: Type.STRING },
                                    label: { type: Type.STRING },
                                    value: { type: Type.STRING },
                                    type: { type: Type.STRING, enum: ["text", "number", "date", "email", "textarea"] },
                                    required: { type: Type.BOOLEAN }
                                }
                            }
                        }
                    }
                }
            }
        });
        return response.text ? JSON.parse(response.text) : null;
    } catch (error) {
        return null;
    }
};

export const generateActionPlan = async (profile: BusinessProfile): Promise<ActionCardData[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate energy saving action cards for a ${profile.industry} in ${profile.city}, ${profile.state}. Monthly bill: $${profile.monthlyBill}. 
      CRITICAL INSTRUCTIONS:
      1. For each project, estimate the specific 'estimatedMonthlyKwhSavings' as a number.
      2. Use Google Search to find REAL, high-quality vendors in or near ${profile.city} (ZIP: ${profile.zipCode}) for each project type (Solar, HVAC, LED, etc.).
      3. For EVERY vendor found, provide a 'yelpUrl', 'websiteUrl', and 'phoneNumber'.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              status: { type: Type.STRING, enum: ["HIGH PRIORITY", "MEDIUM PRIORITY", "LOW PRIORITY"] },
              description: { type: Type.STRING },
              financials: {
                type: Type.OBJECT,
                properties: {
                  estimatedNetCost: { type: Type.STRING },
                  grossCost: { type: Type.STRING },
                  monthlySavings: { type: Type.STRING },
                  annualSavings: { type: Type.STRING },
                  paybackPeriod: { type: Type.STRING },
                  tenYearProfit: { type: Type.STRING },
                  cashFlowPositive: { type: Type.BOOLEAN },
                  loanPayment: { type: Type.STRING }
                }
              },
              environmentalImpact: {
                type: Type.OBJECT,
                properties: { 
                  carbonReduction: { type: Type.STRING }, 
                  detail: { type: Type.STRING },
                  estimatedMonthlyKwhSavings: { type: Type.NUMBER }
                }
              },
              financing: {
                type: Type.OBJECT,
                properties: { status: { type: Type.STRING }, apr: { type: Type.STRING }, detail: { type: Type.STRING } }
              },
              incentives: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    programName: { type: Type.STRING },
                    amount: { type: Type.STRING },
                    description: { type: Type.STRING },
                    type: { type: Type.STRING },
                    status: { type: Type.STRING }
                  }
                }
              },
              vendors: {
                  type: Type.ARRAY,
                  items: {
                      type: Type.OBJECT,
                      properties: { 
                          name: { type: Type.STRING }, 
                          location: { type: Type.STRING }, 
                          rating: { type: Type.NUMBER }, 
                          description: { type: Type.STRING },
                          yelpUrl: { type: Type.STRING },
                          websiteUrl: { type: Type.STRING },
                          phoneNumber: { type: Type.STRING }
                      }
                  }
              }
            }
          }
        }
      },
    });

    const rawCards: ActionCardData[] = response.text ? JSON.parse(response.text) : [];

    // Filter out malformed cards to prevent downstream UI crashes
    const validCards = rawCards.filter(card => card && card.financials && card.environmentalImpact);

    // Enhance cards with accurate carbon data from EIA webhook
    const enrichedCards = await Promise.all(validCards.map(async (card) => {
      const impact = card.environmentalImpact;
      if (impact && typeof impact.estimatedMonthlyKwhSavings === 'number' && impact.estimatedMonthlyKwhSavings > 0) {
          const kwhSavings = impact.estimatedMonthlyKwhSavings;
          const estimatedCurrentKwh = (profile.monthlyBill || 1000) / 0.15;
          const estimatedProposedKwh = Math.max(0, estimatedCurrentKwh - kwhSavings);
          
          const eiaData = await fetchCarbonData(estimatedCurrentKwh, estimatedProposedKwh);
          if (eiaData) {
              impact.co2TonsMonth = Number(eiaData.co2TonsMonth) || 0;
              impact.co2TonsYear = Number(eiaData.co2TonsYear) || 0;
              impact.co2RateLbsMwh = Number(eiaData.co2RateLbsMwh) || 0;
          }
      }
      return card;
    }));

    return enrichedCards;
  } catch (error) {
    console.error("Failed to generate action plan:", error);
    return [];
  }
};

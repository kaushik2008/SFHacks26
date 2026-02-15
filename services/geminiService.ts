import { GoogleGenAI, Type } from "@google/genai";
import { ActionCardData, BusinessProfile, ChatMessage, ApplicationFormData } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes an uploaded image (e.g., utility bill or equipment) to extract business data.
 */
export const analyzeImage = async (base64Image: string, mimeType: string): Promise<Partial<BusinessProfile>> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: "Analyze this image. If it is a utility bill, extract the Monthly Total Amount, Zip Code (or address), and try to infer the Business Name. If it is equipment, describe what it is and suggest an industry. Return a JSON object.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            monthlyBill: { type: Type.NUMBER, description: "The total monthly amount due found on the bill." },
            zipCode: { type: Type.STRING, description: "The zip code found on the document." },
            businessName: { type: Type.STRING, description: "The name of the business or customer." },
            industry: { type: Type.STRING, description: "Inferred industry based on equipment or bill type." },
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return {};
  } catch (error) {
    console.error("Error analyzing image:", error);
    return {};
  }
};

/**
 * Sends a chat message to Gemini with history context.
 */
export const sendChatMessage = async (history: ChatMessage[], message: string): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      history: history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }],
      })),
      config: {
        systemInstruction: "You are an expert energy consultant for EcoPulse. Your goal is to help small and mid-sized businesses identify energy savings, understand government incentives (like ITC, SGIP), and sustainable upgrades. Be concise, helpful, and professional.",
      }
    });

    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Chat error:", error);
    return "I apologize, but I'm having trouble processing your request right now. Please try again later.";
  }
};

/**
 * Generates an autofilled application form for a specific incentive.
 */
export const generateIncentiveApplication = async (incentiveName: string, profile: BusinessProfile): Promise<ApplicationFormData | null> => {
    try {
        const prompt = `
            Act as a professional grant writer and administrative assistant.
            Target Incentive: "${incentiveName}"
            Business Location: ${profile.city}, ${profile.state}
            
            Business Profile:
            - Name: ${profile.businessName}
            - Address: ${profile.city}, ${profile.state} ${profile.zipCode}
            - Industry: ${profile.industry}
            - Tax ID: (Generate a placeholder like XX-XXXXXXX)
            - Contact Person: (Leave blank for user to fill)
            - Monthly Bill: $${profile.monthlyBill}
            - Building Size: ${profile.buildingSize}

            Task:
            1. Search for the likely application requirements for this specific incentive (e.g., Form number, Agency name).
            2. Generate a JSON object representing the application form.
            3. PRE-FILL the fields with the Business Profile data provided above.
            4. Include standard fields usually required for this type of application (e.g., System Size, Total Cost, Installation Date).
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        programName: { type: Type.STRING, description: "The official name of the incentive program" },
                        agencyName: { type: Type.STRING, description: "The agency administering the grant (e.g. IRS, DOE, PG&E)" },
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

        if (response.text) {
            return JSON.parse(response.text);
        }
        return null;

    } catch (error) {
        console.error("Error generating application:", error);
        // Fallback mock
        return {
            programName: incentiveName,
            agencyName: "Agency",
            fields: [
                { id: "biz_name", label: "Business Name", value: profile.businessName, type: "text", required: true },
                { id: "tax_id", label: "Tax ID / EIN", value: "", type: "text", required: true },
                { id: "address", label: "Service Address", value: `${profile.city}, ${profile.state} ${profile.zipCode}`, type: "text", required: true },
                { id: "est_cost", label: "Estimated Project Cost", value: "", type: "number", required: true }
            ]
        };
    }
};

/**
 * Generates Action Cards based on business profile using Search Grounding.
 */
export const generateActionPlan = async (profile: BusinessProfile): Promise<ActionCardData[]> => {
  try {
    const prompt = `
      Act as an energy consultant for EcoPulse.
      Business Profile:
      - Name: ${profile.businessName}
      - Industry: ${profile.industry}
      - Location: ${profile.city}, ${profile.state} ${profile.zipCode}
      - Monthly Elec Bill: $${profile.monthlyBill}
      - Monthly Gas Bill: $${profile.monthlyGasBill || 0}
      - Building Size: ${profile.buildingSize || 'N/A'} sq ft
      - Major Equipment: ${profile.majorEquipment?.join(', ') || 'N/A'}
      - Credit Score: ${profile.creditScore}

      Task:
      1. Search for real government incentives (Federal ITC, SGIP, local utility rebates) for this specific location (City/State/Zip) and industry using googleSearch.
      2. Identify the top 2 high-impact energy upgrades.
      3. For each upgrade, create a detailed "Action Card" with estimated financials.
      4. For each incentive, provide a clear 1-sentence description of the benefit.
      5. Suggest 2 realistic local vendors (names, location, rating 4.0-5.0) for each upgrade. Include a 1-sentence description of what they can provide to help the business.

      Return a raw JSON array of ActionCardData objects.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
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
                  detail: { type: Type.STRING }
                }
              },
              financing: {
                type: Type.OBJECT,
                properties: {
                  status: { type: Type.STRING, enum: ["APPROVED", "PENDING", "DENIED"] },
                  apr: { type: Type.STRING },
                  detail: { type: Type.STRING }
                }
              },
              incentives: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    programName: { type: Type.STRING },
                    amount: { type: Type.STRING },
                    description: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ["tax_credit", "rebate", "grant"] },
                    status: { type: Type.STRING, enum: ["Applied", "In Progress", "To Do", "Approved"]}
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
                          description: { type: Type.STRING }
                      }
                  }
              }
            }
          }
        }
      },
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];

  } catch (error) {
    console.error("Error generating action plan:", error);
    // Fallback mock data
    return [
      {
        id: "1",
        title: "30kW Commercial Solar PV System",
        status: "HIGH PRIORITY",
        description: "Based on your high monthly bill and location peak sunlight hours, switching to solar is your highest ROI move.",
        financials: {
          estimatedNetCost: "$63,000",
          grossCost: "$90,000",
          monthlySavings: "$1,080",
          annualSavings: "$12,960",
          paybackPeriod: "4.8 Years",
          tenYearProfit: "$66,600",
          cashFlowPositive: true,
          loanPayment: "$550"
        },
        environmentalImpact: {
          carbonReduction: "-4.2 tons/mo",
          detail: "You will drop from 5 tons to ~0.8 tons monthly"
        },
        financing: {
          status: "APPROVED",
          apr: "5.9 - 6.5%",
          detail: "With a 710 Credit Score, you qualify for Tier 1 Green Equipment Financing."
        },
        incentives: [
          { programName: "Federal ITC (30%)", amount: "$27,000", description: "Offers a 30% tax credit on the total system cost to reduce your tax liability.", type: "tax_credit", status: "Applied" },
          { programName: "CA SGIP Rebate", amount: "$5,000", description: "Provides an upfront rebate for installing battery storage alongside your solar system.", type: "rebate", status: "In Progress" }
        ],
        vendors: [
            { name: "SunPower Solutions", location: "San Francisco, CA", rating: 4.8, description: "Specializes in high-efficiency commercial solar panel installation and maintenance." },
            { name: "Pacific Solar Group", location: "Oakland, CA", rating: 4.6, description: "Provides turnkey solar and battery storage solutions for small businesses." }
        ]
      },
      {
        id: "2",
        title: "Complete LED Lighting Retrofit",
        status: "HIGH PRIORITY",
        description: "Replace all fluorescent lighting with commercial LED fixtures. Immediate energy savings with minimal disruption.",
        financials: {
          estimatedNetCost: "$4,200",
          grossCost: "$6,000",
          monthlySavings: "$280",
          annualSavings: "$3,360",
          paybackPeriod: "~1.3 Years",
          tenYearProfit: "$29,400",
          cashFlowPositive: true,
          loanPayment: "N/A"
        },
        environmentalImpact: {
          carbonReduction: "-0.8 tons/mo",
          detail: "Reduction in cooling load and direct lighting usage."
        },
        financing: {
          status: "APPROVED",
          apr: "0%",
          detail: "Qualifies for 0% On-Bill Financing."
        },
        incentives: [
          { programName: "Utility LED Rebate", amount: "$1,800", description: "Direct rebate per fixture replaced to lower upfront equipment costs.", type: "rebate", status: "To Do" },
          { programName: "179D Tax Deduction", amount: "$2,100", description: "Tax deduction for energy-efficient commercial building envelope improvements.", type: "tax_credit", status: "Approved" }
        ],
        vendors: [
            { name: "BrightLights Commercial", location: "San Jose, CA", rating: 4.9, description: "Expert lighting designers offering full LED retrofit packages and disposal services." },
            { name: "EcoRetrofitters", location: "Fremont, CA", rating: 4.5, description: "Focuses on energy-efficient lighting upgrades with minimal downtime for retail spaces." }
        ]
      }
    ];
  }
};
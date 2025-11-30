import { GoogleGenAI, Type } from '@google/genai';
import { GraphNode, NodeType } from '../types';

// Safe initialization - handles missing key gracefully for the demo environment
const apiKey = process.env.API_KEY || 'dummy-key'; 
const ai = new GoogleGenAI({ apiKey });

export const generateSmartInsights = async (nodes: GraphNode[]): Promise<string> => {
  if (apiKey === 'dummy-key') {
    return "Gemini API Key missing. Showing mock insight: Sarah recently changed her title to CTO.";
  }

  try {
    const nodeSummary = nodes.slice(0, 10).map(n => `${n.label} (${n.type})`).join(', ');
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Given these network nodes: ${nodeSummary}. Generate one short, actionable business insight (max 15 words) regarding a potential connection opportunity.`,
    });
    
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return "Could not generate insights at this time.";
  }
};

export const getRelationshipSummary = async (targetNode: GraphNode, contextNodes: GraphNode[]): Promise<string> => {
  if (apiKey === 'dummy-key') {
    return `You met ${targetNode.label} through shared connections at TechCorp. Key common interests include AI and Sales.`;
  }

  try {
     const context = contextNodes.map(n => `${n.label} (${n.type})`).join(', ');
     const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Explain how "You (Alex)" are connected to "${targetNode.label}" based on these network nodes: ${context}. 
        Keep it to 2 concise sentences focused on business context (e.g., "Met at...", "Connected via...").`
     });
     return response.text || "Connection context unavailable.";
  } catch (error) {
      return "Unable to analyze relationship context.";
  }
}

export const parseBusinessCard = async (base64Image: string): Promise<any> => {
  if (apiKey === 'dummy-key') {
    // Mock return for demo if no key
    return {
      name: "John Doe",
      title: "Senior Engineer",
      company: "Acme Corp",
      email: "john@acme.com",
      phone: "555-0123"
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
             inlineData: {
               mimeType: 'image/jpeg',
               data: base64Image
             }
          },
          {
            text: "Extract the following details from this business card in JSON format: name, title, company, email, phone. If a field is missing, use null."
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            title: { type: Type.STRING },
            company: { type: Type.STRING },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini OCR Error:", error);
    throw new Error("Failed to process card image.");
  }
};

export const semanticSearch = async (query: string, nodes: GraphNode[]): Promise<string[]> => {
    // Returns a list of Node IDs that match the semantic query
    if (apiKey === 'dummy-key') {
      // Simple client-side fallback
      const lowerQ = query.toLowerCase();
      return nodes
        .filter(n => n.label.toLowerCase().includes(lowerQ) || n.properties?.role?.toLowerCase().includes(lowerQ))
        .map(n => n.id);
    }

    try {
      const nodeList = nodes.map(n => ({ id: n.id, text: `${n.label} is a ${n.type} ${n.properties?.role ? 'working as ' + n.properties.role : ''} ${n.properties?.description || ''}` }));
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are a search engine for a knowledge graph. 
        User Query: "${query}"
        
        Available Nodes:
        ${JSON.stringify(nodeList)}
        
        Return a JSON array of Node IDs that best match the query context. Sort by relevance.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        }
      });
      
      return JSON.parse(response.text);
    } catch (e) {
        console.error("Search error", e);
        return [];
    }
}
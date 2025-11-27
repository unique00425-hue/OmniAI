import { GoogleGenAI } from "@google/genai";

// Ensure API key is present (handled by environment in this context)
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Converts a File object to a Base64 string suitable for the Gemini API.
 */
const fileToPart = async (file: File) => {
  return new Promise<{ inlineData: { mimeType: string; data: string } }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the Data URL prefix (e.g., "data:image/png;base64,")
      const base64 = result.split(',')[1];
      resolve({
        inlineData: {
          mimeType: file.type,
          data: base64
        }
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Extracts text from an image file using Gemini Vision.
 */
export const extractTextFromImage = async (file: File): Promise<string> => {
  try {
    const imagePart = await fileToPart(file);
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          imagePart,
          {
            text: "Extract all text from this image directly. Preserve layout structure where possible using spacing. Do not add conversational filler."
          }
        ]
      }
    });

    return response.text || "No text detected.";
  } catch (error) {
    console.error("OCR Error:", error);
    throw new Error("Failed to extract text from image.");
  }
};

/**
 * Analyzes prompt and files to produce a technical plan or recommendation.
 */
export const generateAnalysis = async (prompt: string, files: File[]): Promise<string> => {
  try {
    const fileParts = await Promise.all(files.map(fileToPart));
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          ...fileParts,
          {
            text: `Analyze the provided files (images, PDFs, docs) and the user's request: "${prompt}". 
            
            Provide a concise technical analysis and a recommended plan of action. 
            - If it's a coding task, outline the architecture, libraries, and logic you plan to use.
            - If it's a debugging task, identify the potential issue based on the provided context.
            - If it's a design to code task, analyze the visual elements (colors, layout, typography).
            
            Format the output as a clear, bulleted "Execution Plan" that the user can review before code generation.`
          }
        ]
      }
    });

    return response.text || "Analysis failed.";
  } catch (error) {
    console.error("Analysis Error:", error);
    throw new Error("Failed to analyze inputs.");
  }
};

/**
 * Generates a "Blue Guide" - a visual text script/blueprint of the components.
 */
export const generateBlueprint = async (prompt: string, plan: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            text: `Based on the User Request: "${prompt}" and the Approved Plan: "${plan}".
            
            Create a "Blue Guide" - a Visual Text Script for the development.
            
            The output MUST include:
            1. ASCII Wireframes/Sketches of the UI components.
            2. A Component Tree hierarchy diagram.
            3. Data Flow visualization (using text arrows ->).
            4. A specific "Style & Structure" definition block (Tailwind classes to be used).
            
            This guide will be used as the specific blueprint for the final code generation. Make it visual, technical, and precise.`
          }
        ]
      }
    });

    return response.text || "Blueprint generation failed.";
  } catch (error) {
    console.error("Blueprint Error:", error);
    throw new Error("Failed to generate blueprint.");
  }
};

/**
 * Generates HTML/Tailwind code for a specific web component/page type.
 */
export const generateWebComponent = async (
  prompt: string, 
  type: 'LANDING' | 'APP' | 'SAAS' | 'SOFTWARE' | 'PM', 
  files: File[] = [],
  approvedPlan?: string,
  blueprint?: string
): Promise<string> => {
  let systemInstruction = "";
  
  switch (type) {
    case 'LANDING':
      systemInstruction = "You are an expert conversion-optimized landing page designer. Generate a SINGLE HTML file containing a modern, responsive landing page using Tailwind CSS (via CDN). The design should be high-quality, clean, and include a hero section, features, testimonials, and a footer. Do not use markdown code fences, just return the raw HTML code.";
      break;
    case 'APP':
      systemInstruction = "You are a senior frontend engineer. Generate a SINGLE HTML file representing a functional web application interface (e.g., a dashboard, a tool, a calculator) using Tailwind CSS. Use vanilla JavaScript within <script> tags for interactivity. Make it look production-ready. Do not use markdown code fences, just return the raw HTML code.";
      break;
    case 'SAAS':
      systemInstruction = "You are a SaaS product architect. Generate a SINGLE HTML file for a SaaS pricing page or dashboard overview using Tailwind CSS. Focus on pricing tables, feature comparison, or analytics charts (simulated with CSS/SVG). Do not use markdown code fences, just return the raw HTML code.";
      break;
    case 'SOFTWARE':
      systemInstruction = "You are an expert Senior Software Developer. Generate a SINGLE HTML file using Tailwind CSS that renders code snippets, technical documentation, or system architecture diagrams. Use a dark, developer-centric theme (like VS Code dark mode). If code is requested, it MUST be wrapped in <pre><code class='language-name'> tags with inline styles for syntax highlighting colors (e.g., keywords in pink/blue, strings in green) to look like a real IDE. Ensure the layout is clean, readable, and professional. Do not use markdown code fences, just return the raw HTML code.";
      break;
    case 'PM':
      systemInstruction = "You are a Technical Project Manager. Generate a SINGLE HTML file using Tailwind CSS representing a detailed Project Plan, Roadmap, Agile Board, Jira-style ticket view, or PRD. Use professional typography, data tables, gantt-chart style visualizations, or kanban board layouts. The design should be clean, corporate, and facilitate project tracking. Do not use markdown code fences, just return the raw HTML code.";
      break;
  }

  try {
    const fileParts = await Promise.all(files.map(fileToPart));
    
    let finalPrompt = prompt;
    
    if (approvedPlan) {
      finalPrompt += `\n\nCONTEXT & APPROVED PLAN:\n${approvedPlan}`;
    }
    
    if (blueprint) {
      finalPrompt += `\n\nBLUE GUIDE / VISUAL BLUEPRINT:\n${blueprint}\n\nUse the visual structure defined in the Blue Guide above to construct the final code.`;
    }

    finalPrompt += `\n\nExecute the code generation based strictly on the context above and the user's original request.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          ...fileParts,
          { text: finalPrompt }
        ]
      },
      config: {
        systemInstruction: systemInstruction,
      }
    });

    let text = response.text || "<!-- Failed to generate content -->";
    
    // Cleanup markdown fences if the model accidentally includes them
    text = text.replace(/```html/g, '').replace(/```/g, '');
    
    return text;
  } catch (error) {
    console.error("Generation Error:", error);
    throw new Error("Failed to generate code.");
  }
};
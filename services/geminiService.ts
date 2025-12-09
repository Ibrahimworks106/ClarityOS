import { GoogleGenAI } from "@google/genai";
import { DigitalItem, ItemType, StudySet, Flashcard, Exam, QuizQuestion, ChatMessage } from "../types";

const apiKey = process.env.API_KEY;
// Initialize casually; strict checks happen inside functions
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const MODEL_NAME = "gemini-2.5-flash";

export const generateClaritySummary = async (items: DigitalItem[]): Promise<string> => {
  if (!ai) return "Connect API Key to see AI insights.";

  const itemDescriptions = items.slice(0, 20).map(item => 
    `- [${item.type}] ${item.title} (${item.date})`
  ).join("\n");

  const prompt = `
    You are ClarityOS, a highly intelligent digital organization system.
    Analyze the user's recent digital workspace activity below.
    Produce a concise, professional 2-sentence insight about their current workload, focus areas, or potential clutter.
    Tone: Calm, clear, helpful.
    
    Items:
    ${itemDescriptions}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    return response.text || "Your digital workspace is synced.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to generate summary right now.";
  }
};

export const analyzeClutter = async (items: DigitalItem[]): Promise<{ clutterIds: string[], reason: string }> => {
  if (!ai) {
    // Mock fallback logic if no API key
    const mockClutter = items.filter(i => i.title.toLowerCase().includes('copy') || i.title.toLowerCase().includes('screenshot') || i.title.toLowerCase().includes('untitled'));
    return { 
        clutterIds: mockClutter.map(i => i.id), 
        reason: "Detected potential duplicates and temporary screenshots (Offline Mode)." 
    };
  }

  const itemList = items.map(item => ({ id: item.id, title: item.title, type: item.type, date: item.date }));
  
  const prompt = `
    Analyze these digital items for "digital clutter".
    Clutter criteria:
    - Duplicates (e.g., "copy of", "(1)")
    - Old temporary screenshots
    - Generic names like "Untitled"
    - Files that seem temporary or irrelevant based on name
    
    Return JSON:
    {
      "clutterIds": ["id1", "id2"],
      "reason": "Summarize why these are clutter in 1 sentence."
    }
    
    Items:
    ${JSON.stringify(itemList)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const text = response.text;
    if (!text) return { clutterIds: [], reason: "No response." };
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Clutter analysis failed", error);
    return { clutterIds: [], reason: "Analysis failed." };
  }
};

export const organizeItems = async (items: DigitalItem[]): Promise<{ folderName: string, itemIds: string[] }[]> => {
    if (!ai) {
        // Simple offline fallback
        return [
            { folderName: "Documents", itemIds: items.filter(i => i.type === ItemType.FILE).map(i => i.id) },
            { folderName: "Images", itemIds: items.filter(i => i.type === ItemType.SCREENSHOT).map(i => i.id) }
        ];
    }
  
    const itemDescriptions = items.map(item => `${item.id}: ${item.title} (${item.type})`).join("\n");
  
    const prompt = `
      Organize these files into 3-6 smart, logical collections based on their semantic content inferred from titles.
      Examples: "Financials", "Creative Assets", "Project Alpha", "Personal", "Legal".
      Avoid generic names like "Files" or "Misc".
      
      Return JSON array: [{ "folderName": "Name", "itemIds": ["id1", "id2"] }]
      
      Items:
      ${itemDescriptions}
    `;
  
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      
      const text = response.text;
      if (!text) return [];
      
      return JSON.parse(text);
    } catch (error) {
      console.error("Organization failed", error);
      return [];
    }
  };

export const chatWithTwin = async (message: string, contextItems: DigitalItem[]): Promise<string> => {
    if (!ai) return "I need an API Key to think deeply. Currently, I only see what you see.";

    const context = contextItems.map(i => `${i.title} (${i.type}) - ${i.date}`).join("\n");

    const prompt = `
        System: You are ClarityOS Digital Twin. You are an AI OS that manages the user's digital life.
        You have access to their file metadata.
        User's Files:
        ${context}
        
        Instructions:
        - Answer the user's question based on their files.
        - If they ask to find something, look in the list.
        - Be concise, helpful, and slightly futuristic.
        
        User: ${message}
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt
        });
        return response.text || "I'm thinking...";
    } catch (e) {
        return "I'm having trouble connecting to the cloud right now.";
    }
};

// --- STUDY ENGINE AI ---

export const generateStudySet = async (item: DigitalItem): Promise<Partial<StudySet> | null> => {
  if (!ai) {
    // Offline Mock Return
    return {
        title: `Study Guide: ${item.title}`,
        notes: [{ id: '1', title: 'Key Concepts', content: '# Introduction\nThis is a generated study guide based on your file.\n\n- Point A\n- Point B' }],
        flashcards: [
            { id: 'f1', front: 'What is the main topic?', back: item.title, status: 'new' },
            { id: 'f2', front: 'Type of file?', back: item.type, status: 'new' }
        ],
        quiz: [
            { id: 'q1', question: 'Is this a valid file?', type: 'mcq', options: ['Yes', 'No', 'Maybe'], correctAnswer: 0, explanation: 'It exists in your system.' }
        ],
        exams: [],
        tutorHistory: []
    };
  }

  const prompt = `
    You are an expert tutor. Create a comprehensive study set for the file titled "${item.title}" (Type: ${item.type}).
    Since you cannot read the file content directly, infer the likely educational content based on the title and type.
    If the title implies a topic (e.g., "History Essay", "Biology Notes", "Project Specs"), generate relevant generic study material for that topic.
    
    Output structured JSON with:
    1. "notes": Array of objects {id, title, content} (Markdown supported).
    2. "flashcards": Array of objects {id, front, back, hint (optional), status: "new"}.
    3. "quiz": Array of objects {id, type: "mcq", question, options (array of 4 strings), correctAnswer (index 0-3), explanation}.
    
    Ensure at least 3 notes, 5 flashcards, and 3 quiz questions.
  `;

  try {
      const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: { responseMimeType: "application/json" }
      });
      
      const text = response.text;
      if(!text) return null;
      
      return JSON.parse(text);
  } catch (error) {
      console.error("Study generation failed", error);
      return null;
  }
};

export const generateFlashcardsFromText = async (text: string): Promise<Flashcard[]> => {
    if (!ai) return [];

    const prompt = `
        Create 5-10 high-quality flashcards from the following text.
        Focus on key concepts, definitions, and important facts.
        
        Text: "${text.substring(0, 5000)}"
        
        Output JSON array of objects:
        { "front": "Question/Term", "back": "Answer/Definition", "hint": "Short clue (optional)" }
    `;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        
        const raw = JSON.parse(response.text || '[]');
        return raw.map((c: any) => ({
            id: Math.random().toString(36).substring(7),
            front: c.front,
            back: c.back,
            hint: c.hint,
            status: 'new'
        }));
    } catch (e) {
        console.error("Flashcard gen failed", e);
        return [];
    }
};

export const generateExam = async (topic: string, config: { count: number, difficulty: string, types: string[] }): Promise<QuizQuestion[]> => {
    if (!ai) return [];

    const prompt = `
        Create a ${config.difficulty} exam with ${config.count} questions about "${topic}".
        Include ONLY these question types: ${config.types.join(', ')}.
        
        Question Types Rules:
        - 'mcq': Multiple choice. Include "options" (array of 4 strings) and "correctAnswer" (index 0-3).
        - 'true_false': True/False. Include "correctAnswer" as string "true" or "false".
        - 'fill_blank': Fill in the blank. Include "correctAnswer" as the string word/phrase. Question text should contain "______".
        - 'short_answer': Short open ended. Include "correctAnswer" as a sample correct response string.

        Output JSON array of objects:
        { 
            "id": "unique_id", 
            "type": "mcq" | "true_false" | "fill_blank" | "short_answer",
            "question": "Question text...", 
            "options": ["A", "B", "C", "D"], // Only for mcq
            "correctAnswer": 0 | "true" | "word", 
            "explanation": "Why this is correct..." 
        }
    `;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        
        const raw = JSON.parse(response.text || '[]');
        return raw.map((q: any) => ({
            id: Math.random().toString(36).substring(7),
            type: q.type,
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            explanation: q.explanation
        }));
    } catch (e) {
        console.error("Exam gen failed", e);
        return [];
    }
};

export const chatWithTutor = async (userMessage: string, contextNotes: any[], history: ChatMessage[]): Promise<string> => {
    if (!ai) return "I'm offline. Connect your API key to chat with me!";

    // Prepare context from notes (Knowledge Base)
    const knowledgeBase = contextNotes.map(n => `Title: ${n.title}\nContent: ${n.content}`).join("\n\n");
    
    // Prepare history context (last 5 messages)
    const recentHistory = history.slice(-5).map(m => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text}`).join("\n");

    const prompt = `
        You are "Tutor Me", an expert AI tutor inside ClarityOS. 
        Your goal is to explain concepts clearly based ONLY on the provided study materials.
        
        --- STUDY MATERIAL (KNOWLEDGE BASE) ---
        ${knowledgeBase.substring(0, 10000)} 
        ---------------------------------------

        --- RECENT CONVERSATION ---
        ${recentHistory}
        ---------------------------

        Student: "${userMessage}"

        Instructions:
        1. Answer the student's question using the study material.
        2. If the answer isn't in the material, say "I don't see that in your notes, but generally..." and then answer.
        3. Be encouraging, concise, and educational.
        4. If the user asks to "Explain like I'm 5", use simple analogies.
        5. If the user asks for "Key Concepts", list the main topics in bullet points.
        
        Tutor:
    `;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt,
        });
        return response.text || "I'm having trouble thinking right now.";
    } catch (e) {
        console.error("Tutor chat failed", e);
        return "I encountered an error. Please try again.";
    }
};

// --- SMART NOTES AI ---

export const generateSmartNote = async (item: DigitalItem): Promise<string> => {
    if (!ai) {
        return `<h1>${item.title}</h1><h2>Executive Summary</h2><p>This is a simulated smart note based on the file <b>${item.title}</b>.</p><h2>Key Points</h2><ul><li>Item detected in workspace.</li><li>Type: ${item.type}</li></ul><p><i>(Connect API key for full analysis)</i></p>`;
    }

    const prompt = `
        You are an elite academic assistant. Create a structured, beautifully formatted HTML note based on the file:
        Title: "${item.title}"
        Type: ${item.type}
        
        Since you cannot read the file, infer plausible high-quality content based on the title.
        Structure requirements:
        - Use <h1> for main title
        - Use <h2> for section headers (e.g., "Core Concepts", "Analysis", "Action Items")
        - Use <ul> or <ol> for lists
        - Use <b> and <i> for emphasis
        - Use <p> for paragraphs
        - Keep it clean, professional, and dense with information.
        
        Return ONLY the HTML string inside the body tag (do not include <html> or <body> tags).
    `;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt
        });
        return response.text || "<p>Could not generate note.</p>";
    } catch (e) {
        return "<p>Error generating note.</p>";
    }
};

export const aiEditNote = async (text: string, mode: 'rewrite' | 'simplify' | 'expand' | 'fix_grammar'): Promise<string> => {
    if (!ai) return text + " (AI simulation)";

    const instructions = {
        'rewrite': "Rewrite this text to be more professional, clear, and impactful.",
        'simplify': "Simplify this text for easier understanding. Use simple words.",
        'expand': "Expand on this text with more details, examples, and context.",
        'fix_grammar': "Fix all grammar, punctuation, and spelling errors."
    };

    const prompt = `
        Task: ${instructions[mode]}
        
        Original Text:
        "${text}"
        
        Return ONLY the processed text.
    `;

    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: prompt
        });
        return response.text || text;
    } catch (e) {
        return text;
    }
};
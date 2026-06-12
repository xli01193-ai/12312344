import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent header for telemetry
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey 
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    })
  : null;

// API Route: Generate example sentence and translation for an English word
app.post("/api/gemini/generate-example", async (req, res) => {
  try {
    const { word, translation } = req.body;
    if (!word) {
      return res.status(400).json({ error: "Word is required" });
    }

    if (!ai) {
      // Graceful fallback for missing key
      return res.json({
        exampleSentence: `Learn the word '${word}' in context.`,
        exampleTranslation: `在情境中學習單字 '${word}'。（請在右上角 Settings > Secrets 中設定 GEMINI_API_KEY 以啟用真實 AI 例句生成）`
      });
    }

    const prompt = `請為英文單字 "${word}" (中文意思: "${translation || "不詳"}") 生成一個簡單、實用、生活化的英文例句，並提供對應的繁體中文翻譯。請確保句子中包含該單字射入。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "你是一個專業的英文老師及翻譯專家。你總是生成正確的生活化英漢例句，並以 JSON 形式回傳結果，包含例句的英文與其繁體中文翻譯。",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            exampleSentence: {
              type: Type.STRING,
              description: "The generated English example sentence including the target vocabulary word.",
            },
            exampleTranslation: {
              type: Type.STRING,
              description: "The Traditional Chinese translation of the example sentence.",
            },
          },
          required: ["exampleSentence", "exampleTranslation"],
        },
      },
    });

    const text = response.text;
    if (text) {
      const result = JSON.parse(text.trim());
      return res.json(result);
    } else {
      throw new Error("No response text from Gemini");
    }
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({
      error: "AI 生成失敗",
      exampleSentence: `Could not generate sentence for this word.`,
      exampleTranslation: `無法为此單字生成情境例句。錯誤訊息 [${error.message || error}]`
    });
  }
});

// API Route: AI assistant chat interface
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    if (!ai) {
      return res.json({
        reply: "您好！我是您的 AI 單字學習夥伴。請在右上方 Settings > Secrets 設定您的 GEMINI_API_KEY 以便開始進行智慧問答與複習規劃！"
      });
    }

    // Format history if available for chat structure
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: "你是由 SmartSprout 提供支援的智慧單字學習 AI 複習助手。你的目標是協助使用者複習英文單字、說明字彙用法、分析同義詞及文法，並提供實用的背單字技巧。請務必使用繁體中文（台灣）作答，語氣親切專業，且格式美化易讀。"
      }
    });

    // Send chat message
    const response = await chat.sendMessage({ message });
    return res.json({ reply: response.text });
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    return res.status(500).json({ error: "AI 助手目前無法回應，請稍後再試。" });
  }
});

// Configure Vite middleware or serve static files based on environment
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SmartSprout Express server running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();

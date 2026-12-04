import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  app.use(express.json());

  const apiKey = process.env.GEMINI_API_KEY;
  const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

  app.post('/api/ai-cat-flavor', async (req, res) => {
    try {
      const { catName, catRole } = req.body;
      if (!ai) {
        return res.json({ flavor: `${catName}は、${catRole}として今日もマイペースに戦う伝説の猫である。お腹が空くと動けなくなる。` });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `にゃんこ大戦争風のゲームに登場する猫キャラクター「${catName}（役割: ${catRole}）」の、シュールで笑える面白フレーバーテキスト（解説文）を日本語で80文字程度で生成してください。`,
      });

      res.json({ flavor: response.text?.trim() || `${catName}の伝説は始まったばかりだ！` });
    } catch (error: any) {
      console.error('AI error:', error);
      res.status(500).json({ flavor: 'AI通信エラー：お魚を食べて機嫌を直しているようだ。' });
    }
  });

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();

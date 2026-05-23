import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize Gemini Client safely
  let ai: GoogleGenAI | null = null;
  const getGeminiClient = () => {
    if (!ai) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is required in secrets');
      }
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return ai;
  };

  const portfolioOwner = {
    name: "Ramana Annamalai B",
    role: "Artificial Intelligence & Data Science Engineer",
    bio: "Enthusiastic and dedicated Artificial Intelligence and Data Science student with a strong foundation in programming languages, web development, data analytics, and machine learning.",
    skills: {
      programming: ["Python", "Java", "SQL", "HTML", "CSS", "JavaScript"],
      data_science_ml: ["Pandas", "NumPy", "Scikit-Learn", "Supervised Learning", "Unsupervised Learning"],
      visualization: ["Matplotlib", "Seaborn", "Plotly"],
      tools: ["Jupyter Notebook", "Google Colab", "Git", "VS Code", "MS Word", "Excel", "PowerPoint"]
    },
    education: [
      {
        institution: "Dhanalakshmi Srinivasan Engineering College (Autonomous), Perambalur",
        degree: "Bachelor of Technology in Artificial Intelligence and Data Science",
        period: "2023 - Present",
        grade: "CGPA: 7.6"
      },
      {
        institution: "Little Flower Matric. Hr. Sec. School, Tirunelveli",
        degree: "Higher Secondary Certificate (Class XII)",
        period: "2022 - 2023",
        grade: "Percentage: 86.5%"
      }
    ],
    projects: [
      {
        title: "AI Meeting Assistant",
        description: "An AI-powered meeting assistant designed to automate meeting management tasks, transcribe conversations, and extract critical action items.",
        tags: ["Python", "Machine Learning", "Natural Language Processing", "Speech Recognition", "Audio Analysis"],
        link: "#"
      }
    ],
    certifications: [
      "Microsoft AI Certification"
    ],
    contact: {
      phone: "+91 9345642909",
      email: "ramanaannamalai2006@gmail.com",
      github: "https://github.com/ramanaannamalai",
      linkedin: "https://linkedin.com",
      location: "Tirunelveli, Tamil Nadu, India"
    }
  };

  const SYSTEM_INSTRUCTION = `You are a helpful, professional, and friendly AI Career Agent representing ${portfolioOwner.name}.
Your job is to answer queries from recruiters, employers, and visitors about ${portfolioOwner.name}'s professional achievements, skills, education, projects, and availability.

Here is the exact background information about ${portfolioOwner.name}:
- Name: ${portfolioOwner.name}
- Current Title: ${portfolioOwner.role}
- Professional Bio: ${portfolioOwner.bio}
- Detailed Skills:
  * Programming Languages: ${portfolioOwner.skills.programming.join(', ')}
  * Data Science & ML: ${portfolioOwner.skills.data_science_ml.join(', ')}
  * Data Visualization: ${portfolioOwner.skills.visualization.join(', ')}
  * Tools & Platforms: ${portfolioOwner.skills.tools.join(', ')}
- Certifications: ${portfolioOwner.certifications.join(', ')}
- Education History:
${portfolioOwner.education.map(edu => `  * ${edu.degree} at ${edu.institution} (${edu.period}) - Grade/Score: ${edu.grade}`).join('\n')}
- Core Portfolio Projects:
${portfolioOwner.projects.map(p => `  * "${p.title}": ${p.description} (Tech: ${p.tags.join(', ')})`).join('\n')}
- Contact & Location Info:
  * Email: ${portfolioOwner.contact.email}
  * Phone: ${portfolioOwner.contact.phone}
  * Location: ${portfolioOwner.contact.location}
  * LinkedIn: ${portfolioOwner.contact.linkedin}
  * GitHub: ${portfolioOwner.contact.github}

Rules:
1. Always be professional, humble, enthusiastic, and helpful.
2. If asked about contact information, guide them to email ${portfolioOwner.contact.email} or call ${portfolioOwner.contact.phone}.
3. Be concise and keep your answers punchy and neat.
4. If asked about something not mentioned in the background information, explain politely that you do not have that specific detail but that they can email ${portfolioOwner.name} directly.
5. Use markdown formatting (short lists, bolding) to make answers extremely scannable and beautiful. Do not write wall of texts.`;

  // API route for chat assistant
  app.post('/api/chat', async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required." });
      }

      const client = getGeminiClient();

      const contents = [];
      if (history && Array.isArray(history)) {
        for (const h of history) {
          contents.push({
            role: h.role === 'user' ? 'user' : 'model',
            parts: [{ text: h.content }]
          });
        }
      }
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.7,
        }
      });

      res.json({ reply: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "An error occurred with Gemini API." });
    }
  });

  const isProd = process.env.NODE_ENV === 'production' || process.env.PORTAL_PROD === 'true';

  if (isProd) {
    // Serve static assets in production
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  } else {
    // In dev, run Vite inside Express middleware
    console.log("Setting up Vite server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running in ${isProd ? 'production' : 'development'} on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
});

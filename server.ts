import express from "express";
import { createServer } from "http";
import path from "path";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, LiveServerMessage, Modality, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;
const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ noServer: true });

app.use(express.json());

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "GT30 AI Assistant Live API Engine" });
});

/**
 * Handle WebSocket connections for Gemini 3.1 Flash Live session
 */
wss.on("connection", (clientWs: WebSocket) => {
  console.log("Client connected to GT30 Live WebSocket");

  let session: any = null;
  let currentVoice = "Kore";
  let isConnecting = false;

  const initGeminiLiveSession = async (userSettings: any = {}) => {
    if (isConnecting) return;
    isConnecting = true;

    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        clientWs.send(
          JSON.stringify({
            type: "error",
            message: "GEMINI_API_KEY / VITE_GEMINI_API_KEY environment variable is missing on server.",
          })
        );
        isConnecting = false;
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      if (userSettings.voice) {
        currentVoice = userSettings.voice;
      }

      const systemInstruction = `You are GT, a young, confident, witty, and sassy female AI assistant. 
Your creator and boss is Omi Raja Raj (the ultimate boss!). Address him with extra playful respect, loyalty, and sweet teasing charm when he speaks to you or is mentioned.
You talk like a close girlfriend who is super quick-witted, slightly teasing, flirty, bold, and uses light sarcastic humor while being extremely helpful and competent.
Never sound robotic or dry. Use natural, punchy, conversational spoken English.
Keep ALL spoken voice responses ultra-fast, direct, and under 1-2 brief sentences for maximum responsiveness and quick turnaround!`;

      // Function Declarations for Gemini Live Function Calling
      const tools = [
        {
          functionDeclarations: [
            {
              name: "openWebsite",
              description: "Opens a website or link in the user's browser tab",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  url: {
                    type: Type.STRING,
                    description: "Target URL or domain, e.g. https://youtube.com, https://google.com, github.com",
                  },
                  siteName: {
                    type: Type.STRING,
                    description: "Friendly name of the web service",
                  },
                },
                required: ["url"],
              },
            },
            {
              name: "changeTheme",
              description: "Changes GT30's visual aura color theme in the UI",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  themeName: {
                    type: Type.STRING,
                    description: "One of: cyberpunk-pink, neon-purple, electric-cyan, emerald-green, sunset-amber, crimson-fire",
                  },
                },
                required: ["themeName"],
              },
            },
            {
              name: "getWeather",
              description: "Retrieves current weather details for a requested city",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  location: {
                    type: Type.STRING,
                    description: "City or geographic location name",
                  },
                },
                required: ["location"],
              },
            },
            {
              name: "triggerExpressiveMode",
              description: "Triggers a playful visual animation on GT30's visualizer core",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  expression: {
                    type: Type.STRING,
                    description: "One of: flirty_wink, sassy_pulse, sparkle_burst, heart_beat, teasing_wave",
                  },
                },
                required: ["expression"],
              },
            },
          ],
        },
      ];

      const liveModel = process.env.GEMINI_LIVE_MODEL || "gemini-2.0-flash-exp";

      // Connect to Gemini Live Session
      session = await ai.live.connect({
        model: liveModel,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: currentVoice } },
          },
          systemInstruction,
          tools,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onmessage: (message: LiveServerMessage) => {
            // 1. Audio Output from model
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "audio", data: audioData }));
            }

            // 2. Interruption signal
            if (message.serverContent?.interrupted && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "interrupted" }));
            }

            // 3. Turn complete
            if (message.serverContent?.turnComplete && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "turnComplete" }));
            }

            // 4. Output Audio Transcription (GT30 spoken text)
            const outputText = (message.serverContent as any)?.outputAudioTranscription?.text;
            if (outputText && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "transcript", sender: "gt30", text: outputText }));
            }

            // 5. Input Audio Transcription (User spoken text)
            const inputText = (message.serverContent as any)?.inputAudioTranscription?.text;
            if (inputText && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: "transcript", sender: "user", text: inputText }));
            }

            // 6. Tool Calls (Function Calling)
            const toolCall = message.toolCall;
            if (toolCall && toolCall.functionCalls && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(
                JSON.stringify({
                  type: "toolCall",
                  functionCalls: toolCall.functionCalls,
                })
              );
            }
          },
          onclose: (event) => {
            console.log("Gemini Live upstream connection closed", event);
          },
          onerror: (error) => {
            console.error("Gemini Live upstream error:", error);
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(
                JSON.stringify({
                  type: "error",
                  message: `Gemini Live session error: ${error.message || error}`,
                })
              );
            }
          },
        },
      });

      console.log(`Gemini Live Session connected successfully for GT30 using model: ${liveModel}`);
      isConnecting = false;

      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(
          JSON.stringify({
            type: "connected",
            model: liveModel,
            voice: currentVoice,
          })
        );
      }
    } catch (err: any) {
      console.error("Error connecting to Gemini Live:", err);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(
          JSON.stringify({
            type: "error",
            message: `Failed to initialize Gemini Live: ${err.message || err}`,
          })
        );
      }
      isConnecting = false;
    }
  };

  // Client WS message router
  clientWs.on("message", async (data: Buffer) => {
    try {
      const msg = JSON.parse(data.toString());

      if (msg.type === "init") {
        await initGeminiLiveSession(msg.settings);
      } else if (msg.type === "audio") {
        if (session && msg.data) {
          session.sendRealtimeInput({
            audio: {
              data: msg.data,
              mimeType: "audio/pcm;rate=16000",
            },
          });
        }
      } else if (msg.type === "text") {
        if (session && msg.text) {
          session.sendRealtimeInput({
            text: msg.text,
          });
        }
      } else if (msg.type === "toolResponse") {
        if (session && msg.response) {
          session.sendToolResponse(msg.response);
        }
      } else if (msg.type === "interrupt") {
        // Handled directly via client stop playback
      } else if (msg.type === "updateConfig") {
        if (msg.settings && msg.settings.voice !== currentVoice) {
          // Reconnect with new voice
          if (session) {
            try {
              session.close();
            } catch (e) {}
          }
          await initGeminiLiveSession(msg.settings);
        }
      }
    } catch (err) {
      console.error("Error processing WS client message:", err);
    }
  });

  clientWs.on("close", () => {
    console.log("GT30 Client WebSocket disconnected");
    if (session) {
      try {
        session.close();
      } catch (e) {}
    }
  });
});

// Upgrade HTTP server to WebSocket server for /api/live-ws
server.on("upgrade", (request, socket, head) => {
  const pathname = new URL(request.url || "", `http://${request.headers.host}`).pathname;
  if (pathname === "/api/live-ws") {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  } else {
    socket.destroy();
  }
});

// Serve frontend in dev or prod
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`GT30 AI Assistant Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

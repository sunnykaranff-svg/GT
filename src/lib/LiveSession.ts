import { SessionState, UserSettings, ToolCallData, TranscriptItem, ExpressionType } from '../types';
import { AudioStreamer } from './AudioStreamer';

export interface LiveSessionCallbacks {
  onStateChange: (state: SessionState) => void;
  onMicVolume: (vol: number) => void;
  onSpeakerVolume: (vol: number) => void;
  onToolCall: (toolData: ToolCallData) => void;
  onTranscript: (item: TranscriptItem) => void;
  onExpressionTrigger: (expression: ExpressionType) => void;
  onError: (msg: string) => void;
}

export class LiveSession {
  private ws: WebSocket | null = null;
  private streamer: AudioStreamer;
  private state: SessionState = 'disconnected';
  private callbacks: LiveSessionCallbacks;
  private settings: UserSettings;

  constructor(settings: UserSettings, callbacks: LiveSessionCallbacks) {
    this.settings = settings;
    this.callbacks = callbacks;
    this.streamer = new AudioStreamer();
  }

  public updateSettings(newSettings: Partial<UserSettings>): void {
    this.settings = { ...this.settings, ...newSettings };
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'updateConfig',
          settings: this.settings,
        })
      );
    }
  }

  public getState(): SessionState {
    return this.state;
  }

  private setState(newState: SessionState): void {
    this.state = newState;
    this.callbacks.onStateChange(newState);
  }

  /**
   * Connect to backend Gemini Live WebSocket server & start audio
   */
  public async connect(): Promise<void> {
    if (this.state !== 'disconnected' && this.state !== 'error') {
      return;
    }

    this.setState('connecting');

    try {
      // 1. Initialize Microphone AudioStreamer
      await this.streamer.startMicrophone(
        (base64Pcm) => {
          this.sendAudioInput(base64Pcm);
        },
        (micVol) => {
          this.callbacks.onMicVolume(micVol);
          // If state is listening or idle and mic is picking up sound, update state dynamically
          if (this.state === 'idle' && micVol > 0.08) {
            this.setState('listening');
          } else if (this.state === 'listening' && micVol <= 0.03) {
            this.setState('idle');
          }
        },
        this.settings.micNoiseSuppression
      );

      // 2. Initialize Speaker AudioStreamer
      this.streamer.initSpeaker((speakerVol) => {
        this.callbacks.onSpeakerVolume(speakerVol);
        if (speakerVol > 0.05 && this.state !== 'speaking') {
          this.setState('speaking');
        } else if (speakerVol <= 0.02 && this.state === 'speaking') {
          this.setState('idle');
        }
      });

      // 3. Setup WebSocket connection
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live-ws`;

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.setState('idle');
        // Send initial config session greeting
        this.ws?.send(
          JSON.stringify({
            type: 'init',
            settings: this.settings,
          })
        );
      };

      this.ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data);
          this.handleServerMessage(msg);
        } catch (err) {
          console.error('Error parsing WS message:', err);
        }
      };

      this.ws.onerror = (err) => {
        console.error('WebSocket error:', err);
        this.callbacks.onError('Connection to GT30 Live engine failed.');
        this.setState('error');
      };

      this.ws.onclose = () => {
        if (this.state !== 'disconnected') {
          this.setState('disconnected');
        }
        this.streamer.stopPlayback();
        this.streamer.stopMicrophone();
      };
    } catch (err: any) {
      console.error('Connection setup error:', err);
      this.callbacks.onError(err.message || 'Microphone or engine initialization failed.');
      this.setState('error');
      this.streamer.cleanup();
    }
  }

  /**
   * Handle incoming WebSocket messages from Gemini Live server
   */
  private async handleServerMessage(msg: any): Promise<void> {
    switch (msg.type) {
      case 'audio':
        if (msg.data) {
          this.setState('speaking');
          this.streamer.playAudioChunk(msg.data);
        }
        break;

      case 'interrupted':
        this.streamer.stopPlayback();
        this.callbacks.onExpressionTrigger('sassy_pulse');
        this.setState('listening');
        break;

      case 'turnComplete':
        if (this.state === 'speaking') {
          this.setState('idle');
        }
        break;

      case 'transcript':
        this.callbacks.onTranscript({
          id: Math.random().toString(36).substring(2, 9),
          sender: msg.sender || 'gt30',
          text: msg.text,
          timestamp: Date.now(),
          isFinal: msg.isFinal ?? true,
        });
        break;

      case 'toolCall':
        if (msg.functionCalls && Array.isArray(msg.functionCalls)) {
          for (const call of msg.functionCalls) {
            await this.executeToolCall(call.id, call.name, call.args);
          }
        }
        break;

      case 'connected':
        this.setState('idle');
        break;

      case 'error':
        this.setState('error');
        this.callbacks.onError(msg.message || 'Gemini Live error encountered.');
        break;

      default:
        break;
    }
  }

  /**
   * Execute client-side browser actions and send toolResponse back to Gemini Live session
   */
  private async executeToolCall(id: string, name: string, args: any): Promise<void> {
    const toolData: ToolCallData = {
      id,
      name,
      args,
      timestamp: Date.now(),
      status: 'executing',
    };

    this.callbacks.onToolCall(toolData);
    let result: any = { success: true };

    try {
      if (name === 'openWebsite') {
        let url = args.url || args.domain || '';
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          url = 'https://' + url;
        }
        window.open(url, '_blank');
        result = { success: true, openedUrl: url, message: `Opened website ${url} in a new tab.` };
      } else if (name === 'changeTheme') {
        const themeName = args.themeName || 'cyberpunk-pink';
        this.updateSettings({ theme: themeName });
        result = { success: true, newTheme: themeName, message: `Theme changed to ${themeName}.` };
      } else if (name === 'triggerExpressiveMode') {
        const expression = args.expression || 'flirty_wink';
        this.callbacks.onExpressionTrigger(expression);
        result = { success: true, expression, message: `GT30 triggered expression ${expression}.` };
      } else if (name === 'getWeather') {
        // Mock or real weather fetch helper
        const location = args.location || 'San Francisco';
        const weatherData = {
          location,
          temp: '72°F (22°C)',
          condition: 'Sunny with a playful breeze',
          humidity: '45%',
          comment: 'Perfect weather for a casual date!',
        };
        result = weatherData;
      }

      toolData.status = 'completed';
      toolData.result = result;
      this.callbacks.onToolCall(toolData);

      // Send toolResponse back to Gemini Live
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(
          JSON.stringify({
            type: 'toolResponse',
            response: {
              functionResponses: [
                {
                  id,
                  name,
                  response: { result },
                },
              ],
            },
          })
        );
      }
    } catch (err: any) {
      toolData.status = 'failed';
      toolData.result = { error: err.message };
      this.callbacks.onToolCall(toolData);

      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(
          JSON.stringify({
            type: 'toolResponse',
            response: {
              functionResponses: [
                {
                  id,
                  name,
                  response: { error: err.message },
                },
              ],
            },
          })
        );
      }
    }
  }

  /**
   * Send audio input base64 PCM16 chunk over WebSocket
   */
  public sendAudioInput(base64Pcm: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'audio',
          data: base64Pcm,
        })
      );
    }
  }

  /**
   * Send text prompt to Gemini Live session (e.g. from Icebreaker buttons)
   */
  public sendTextPrompt(text: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.setState('thinking');
      this.ws.send(
        JSON.stringify({
          type: 'text',
          text,
        })
      );
    }
  }

  /**
   * User taps Interrupt or Stop button
   */
  public interrupt(): void {
    this.streamer.stopPlayback();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'interrupt',
        })
      );
    }
    this.setState('idle');
  }

  /**
   * Toggle Mute Microphone
   */
  public setMuted(muted: boolean): void {
    this.streamer.setMuted(muted);
  }

  public getMuted(): boolean {
    return this.streamer.getMuted();
  }

  /**
   * Disconnect and cleanup
   */
  public disconnect(): void {
    this.setState('disconnected');
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.streamer.cleanup();
  }
}

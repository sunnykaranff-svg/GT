/**
 * AudioStreamer manages Web Audio API for:
 * 1. Capturing Microphone input at 16kHz PCM16 LE and streaming base64 chunks.
 * 2. Playing back Gemini 24kHz PCM16 LE audio chunks with gapless scheduling & interruption handling.
 */

export class AudioStreamer {
  private inputAudioCtx: AudioContext | null = null;
  private outputAudioCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private micAnalyser: AnalyserNode | null = null;
  private speakerAnalyser: AnalyserNode | null = null;

  private activeSourceNodes: AudioBufferSourceNode[] = [];
  private nextStartTime: number = 0;
  private isMuted: boolean = false;

  private onAudioChunkCallback: ((base64Pcm: string) => void) | null = null;
  private onMicVolumeCallback: ((vol: number) => void) | null = null;
  private onSpeakerVolumeCallback: ((vol: number) => void) | null = null;
  private volumeInterval: number | null = null;

  constructor() {}

  /**
   * Start microphone capture at 16kHz
   */
  public async startMicrophone(
    onAudioChunk: (base64Pcm: string) => void,
    onVolume?: (vol: number) => void,
    noiseSuppression = true
  ): Promise<void> {
    this.onAudioChunkCallback = onAudioChunk;
    this.onMicVolumeCallback = onVolume || null;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microphone access is not supported by this browser or security context.');
      }

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: noiseSuppression,
          autoGainControl: true,
        },
      });

      // Initialize AudioContext at 16000Hz for Gemini input
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.inputAudioCtx = new AudioCtxClass({ sampleRate: 16000 });

      if (this.inputAudioCtx.state === 'suspended') {
        await this.inputAudioCtx.resume();
      }

      const source = this.inputAudioCtx.createMediaStreamSource(this.mediaStream);
      this.micAnalyser = this.inputAudioCtx.createAnalyser();
      this.micAnalyser.fftSize = 256;

      // ScriptProcessor for PCM extraction
      this.scriptProcessor = this.inputAudioCtx.createScriptProcessor(2048, 1, 1);

      this.scriptProcessor.onaudioprocess = (e) => {
        if (this.isMuted) return;

        const inputData = e.inputBuffer.getChannelData(0);
        const pcm16Buffer = this.float32ToPCM16(inputData);
        const base64 = this.arrayBufferToBase64(pcm16Buffer);

        if (this.onAudioChunkCallback) {
          this.onAudioChunkCallback(base64);
        }
      };

      source.connect(this.micAnalyser);
      source.connect(this.scriptProcessor);
      this.scriptProcessor.connect(this.inputAudioCtx.destination);

      this.startVolumeMonitoring();
    } catch (err: any) {
      console.error('Failed to start microphone:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError' || (err.message && err.message.includes('Permission denied'))) {
        throw new Error('Microphone permission was denied. Please allow microphone access in your browser or app settings and try again.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        throw new Error('No microphone device found on your device.');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        throw new Error('Microphone is in use by another app or process.');
      }
      throw new Error(err.message || 'Failed to start microphone.');
    }
  }

  /**
   * Stop microphone stream
   */
  public stopMicrophone(): void {
    if (this.scriptProcessor) {
      this.scriptProcessor.disconnect();
      this.scriptProcessor = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
    if (this.inputAudioCtx) {
      this.inputAudioCtx.close();
      this.inputAudioCtx = null;
    }
  }

  /**
   * Initialize output audio context for 24kHz model playback
   */
  public initSpeaker(onVolume?: (vol: number) => void): void {
    this.onSpeakerVolumeCallback = onVolume || null;

    if (!this.outputAudioCtx || this.outputAudioCtx.state === 'closed') {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.outputAudioCtx = new AudioCtxClass({ sampleRate: 24000 });
      this.speakerAnalyser = this.outputAudioCtx.createAnalyser();
      this.speakerAnalyser.fftSize = 256;
      this.speakerAnalyser.connect(this.outputAudioCtx.destination);
    }

    if (this.outputAudioCtx.state === 'suspended') {
      this.outputAudioCtx.resume();
    }
  }

  /**
   * Play base64 PCM16 audio chunk at 24kHz
   */
  public playAudioChunk(base64Pcm: string): void {
    if (!this.outputAudioCtx || this.outputAudioCtx.state === 'closed') {
      this.initSpeaker();
    }

    if (this.outputAudioCtx?.state === 'suspended') {
      this.outputAudioCtx.resume();
    }

    try {
      const arrayBuffer = this.base64ToArrayBuffer(base64Pcm);
      const int16Array = new Int16Array(arrayBuffer);
      const float32Array = this.pcm16ToFloat32(int16Array);

      const audioCtx = this.outputAudioCtx!;
      const audioBuffer = audioCtx.createBuffer(1, float32Array.length, 24000);
      audioBuffer.getChannelData(0).set(float32Array);

      const currentTime = audioCtx.currentTime;
      const startTime = Math.max(currentTime, this.nextStartTime);

      const sourceNode = audioCtx.createBufferSource();
      sourceNode.buffer = audioBuffer;

      if (this.speakerAnalyser) {
        sourceNode.connect(this.speakerAnalyser);
      } else {
        sourceNode.connect(audioCtx.destination);
      }

      sourceNode.onended = () => {
        const index = this.activeSourceNodes.indexOf(sourceNode);
        if (index !== -1) {
          this.activeSourceNodes.splice(index, 1);
        }
      };

      sourceNode.start(startTime);
      this.activeSourceNodes.push(sourceNode);

      this.nextStartTime = startTime + audioBuffer.duration;
    } catch (err) {
      console.error('Error playing audio chunk:', err);
    }
  }

  /**
   * Stop all playing & queued output audio immediately (e.g. on interruption)
   */
  public stopPlayback(): void {
    for (const source of this.activeSourceNodes) {
      try {
        source.stop();
        source.disconnect();
      } catch (e) {
        // Source may already have ended
      }
    }
    this.activeSourceNodes = [];
    if (this.outputAudioCtx) {
      this.nextStartTime = this.outputAudioCtx.currentTime;
    } else {
      this.nextStartTime = 0;
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  private startVolumeMonitoring(): void {
    if (this.volumeInterval) {
      window.clearInterval(this.volumeInterval);
    }

    const micData = new Uint8Array(128);
    const speakerData = new Uint8Array(128);

    this.volumeInterval = window.setInterval(() => {
      // Mic Volume
      if (this.micAnalyser && this.onMicVolumeCallback) {
        this.micAnalyser.getByteFrequencyData(micData);
        let sum = 0;
        for (let i = 0; i < micData.length; i++) {
          sum += micData[i];
        }
        const avg = sum / micData.length;
        const normalized = Math.min(1.0, avg / 128.0);
        this.onMicVolumeCallback(normalized);
      }

      // Speaker Volume
      if (this.speakerAnalyser && this.onSpeakerVolumeCallback) {
        this.speakerAnalyser.getByteFrequencyData(speakerData);
        let sum = 0;
        for (let i = 0; i < speakerData.length; i++) {
          sum += speakerData[i];
        }
        const avg = sum / speakerData.length;
        const normalized = Math.min(1.0, avg / 128.0);
        this.onSpeakerVolumeCallback(normalized);
      }
    }, 50);
  }

  public stopVolumeMonitoring(): void {
    if (this.volumeInterval) {
      window.clearInterval(this.volumeInterval);
      this.volumeInterval = null;
    }
  }

  // --- Utility conversion functions ---

  private float32ToPCM16(float32: Float32Array): ArrayBuffer {
    const buffer = new ArrayBuffer(float32.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < float32.length; i++) {
      let s = Math.max(-1, Math.min(1, float32[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return buffer;
  }

  private pcm16ToFloat32(pcm16: Int16Array): Float32Array {
    const float32 = new Float32Array(pcm16.length);
    for (let i = 0; i < pcm16.length; i++) {
      float32[i] = pcm16[i] / (pcm16[i] < 0 ? 0x8000 : 0x7fff);
    }
    return float32;
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  public cleanup(): void {
    this.stopMicrophone();
    this.stopPlayback();
    this.stopVolumeMonitoring();
    if (this.outputAudioCtx) {
      this.outputAudioCtx.close();
      this.outputAudioCtx = null;
    }
  }
}

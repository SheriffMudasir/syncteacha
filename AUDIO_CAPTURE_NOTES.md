# Audio Capture Limitation & Workaround

## The Problem

The screen recording feature currently **cannot capture Web Speech API (`speechSynthesis`) audio** even when "Share tab audio" is checked. This is a fundamental browser limitation.

### Why This Happens

- **Web Speech API** is rendered directly by the browser's speech engine (not through the web page's audio system)
- **`getDisplayMedia` API** can only capture audio that flows through the tab's audio graph
- The two systems are completely separate - speechSynthesis bypasses the tab's audio context

## Current Status

✅ **Video recording**: Works perfectly  
✅ **Tab audio**: Captured if checkbox is checked  
❌ **TTS audio (speechSynthesis)**: Cannot be captured  

## Solutions & Workarounds

### Option 1: Use System Audio Capture (Recommended)
Instead of tab audio, capture your entire system audio:

1. Click "Download Video"
2. When browser prompts, select:
   - **Windows**: "Entire Screen" instead of "This Tab"
   - Enable "Share audio" > "System Audio"
3. Make sure no other audio is playing

**Pros**: Captures everything including TTS  
**Cons**: Captures ALL system sounds  

### Option 2: Switch to Pre-Recorded Audio (Best Quality)

Instead of live TTS, we could:
1. Generate audio files using Google Cloud TTS or ElevenLabs
2. Play pre-recorded MP3 files (which CAN be captured)
3. Sync text reveal to the audio file

**Implementation needed**:
- Add TTS provider integration (Google Cloud TTS / ElevenLabs)
- Modify `useSpeechPlayer` to use `<audio>` element instead of `speechSynthesis`
- Audio files CAN be captured by screen recording

### Option 3: External Screen Recorder
Use external tools that can capture system audio:
- **OBS Studio** (Free, cross-platform)
- **ShareX** (Windows)
- **QuickTime** (Mac)

## Recommended Next Step

### Implement Pre-Recorded TTS Audio

**Changes needed**:

1. **Update `generateLesson` server action** to also call TTS API:
```typescript
// app/actions/generateLesson.ts
export async function generateLessonAudio(text: string) {
  // Call Google Cloud TTS or ElevenLabs
  // Return audio file URL or base64
}
```

2. **Replace speechSynthesis with HTML5 Audio**:
```typescript
// hooks/useSpeechPlayer.ts
const audioRef = useRef<HTMLAudioElement>(null);

// Instead of: speechSynthesis.speak(utterance)
// Use: audioRef.current = new Audio(audioUrl);
//      audioRef.current.play();
```

3. **Benefits**:
   - ✅ Audio IS capturable by screen recording
   - ✅ Better voice quality (professional TTS)
   - ✅ Consistent playback speed
   - ✅ Can pause/seek precisely
   - ❌ Requires API costs (Google TTS: $4/1M chars)

## Current Workaround for Users

**Until we implement pre-recorded audio, users should:**

1. Use **System Audio** capture mode (not tab audio)
2. Or use external screen recording software
3. Or export lesson as text + images only (skip video)

---

**Bottom Line**: The enhanced audio capture code I added will improve tab audio quality, but won't solve the fundamental speechSynthesis limitation. To truly fix this, we need to replace `speechSynthesis` with pre-recorded audio files from a TTS API.

'use client';

import { useState, useRef } from 'react';

export const useScreenRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);

  const startRecording = async (): Promise<boolean> => {
    try {
      // Step 1: Get screen/tab video stream
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          mediaSource: "screen",
          displaySurface: "browser" // Prefer browser tab
        } as any,
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          sampleRate: 44100
        }
      });

      // Step 2: Create AudioContext to capture Web Speech API audio
      const audioContext = new AudioContext({ sampleRate: 44100 });
      audioContextRef.current = audioContext;

      // Create destination for our custom audio stream
      const audioDestination = audioContext.createMediaStreamDestination();

      // Step 3: Check if display stream has audio tracks (tab audio)
      const displayAudioTracks = displayStream.getAudioTracks();

      if (displayAudioTracks.length > 0) {
        // If tab audio was captured, route it through AudioContext
        const tabAudioSource = audioContext.createMediaStreamSource(
          new MediaStream(displayAudioTracks)
        );
        tabAudioSource.connect(audioDestination);
        console.log('✓ Tab audio captured');
      } else {
        console.warn('⚠ No tab audio captured - user may not have checked "Share tab audio"');
      }

      // Step 4: Create a combined stream with video from display and our processed audio
      const videoTrack = displayStream.getVideoTracks()[0];
      const audioTrack = audioDestination.stream.getAudioTracks()[0];

      const combinedStream = new MediaStream([videoTrack]);
      if (audioTrack) {
        combinedStream.addTrack(audioTrack);
      }

      // Step 5: Setup MediaRecorder with combined stream
      const mimeType = MediaRecorder.isTypeSupported("video/webm; codecs=vp9,opus")
        ? "video/webm; codecs=vp9,opus"
        : MediaRecorder.isTypeSupported("video/webm; codecs=vp8,opus")
          ? "video/webm; codecs=vp8,opus"
          : "video/webm";

      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType,
        audioBitsPerSecond: 128000,
        videoBitsPerSecond: 2500000
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      // Start recording with timeslice for smoother capture
      mediaRecorder.start(100);
      setIsRecording(true);

      // Cleanup if user stops sharing via browser UI
      videoTrack.onended = () => {
        stopRecording();
      };

      return true;
    } catch (err) {
      console.error("Error starting screen record:", err);
      alert(`Recording failed: ${err instanceof Error ? err.message : 'Unknown error'}\n\nMake sure to:\n1. Select "This Tab" when prompted\n2. Check "Share tab audio" checkbox\n3. Allow microphone access if prompted`);
      return false;
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();

      // The actual download happens in onstop
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `syncteacha-lesson-${Date.now()}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        setIsRecording(false);

        // Stop all tracks and close audio context
        if (mediaRecorderRef.current?.stream) {
          mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }

        if (audioContextRef.current) {
          audioContextRef.current.close();
          audioContextRef.current = null;
        }
      };
    } else {
      setIsRecording(false);
    }
  };

  return { isRecording, startRecording, stopRecording };
};

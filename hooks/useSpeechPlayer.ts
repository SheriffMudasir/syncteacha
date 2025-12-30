'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { PlayerStatus, Token } from '@/lib/types';

interface UseSpeechPlayerProps {
  onComplete?: () => void;
}

export const useSpeechPlayer = ({ onComplete }: UseSpeechPlayerProps = {}) => {
  const [status, setStatus] = useState<PlayerStatus>(PlayerStatus.IDLE);
  const [revealedIndex, setRevealedIndex] = useState<number>(-1);
  const [voiceRate, setVoiceRate] = useState<number>(1.0);

  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const tokensRef = useRef<Token[]>([]);

  // Initialize speechSynthesis only on client-side
  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const play = useCallback((text: string, tokens: Token[]) => {
    if (!synthRef.current) return; // Guard: only run on client-side

    // Reset state
    synthRef.current.cancel();
    tokensRef.current = tokens;
    setRevealedIndex(-1);
    setStatus(PlayerStatus.PLAYING);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = voiceRate;
    utteranceRef.current = utterance;

    // Determine boundaries to map char index to token index
    const charStarts = tokens.map(t => t.startCharIndex);
    const totalChars = text.length;

    // Handle boundary events for sync
    utterance.onboundary = (event) => {
      if (event.name !== 'word' && event.name !== 'sentence') return;

      const charIndex = event.charIndex;

      // Find the token corresponding to this character index
      // We look for the token where start <= charIndex < nextStart
      let idx = charStarts.findIndex((start, i) => {
        const nextStart = charStarts[i + 1] ?? (totalChars + 1);
        return charIndex >= start && charIndex < nextStart;
      });

      // Fallback: If exact match fails (sometimes happens with punctuation), find closest previous
      if (idx === -1) {
        for (let k = charStarts.length - 1; k >= 0; k--) {
          if (charIndex >= charStarts[k]) {
            idx = k;
            break;
          }
        }
      }

      if (idx !== -1) {
        setRevealedIndex(idx);
      }
    };

    utterance.onend = () => {
      setStatus(PlayerStatus.COMPLETED);
      setRevealedIndex(tokens.length - 1); // Reveal all
      if (onComplete) onComplete();
    };

    utterance.onerror = (e) => {
      console.error("Speech Error", e);
      setStatus(PlayerStatus.ERROR);
    };

    synthRef.current.speak(utterance);
  }, [voiceRate, onComplete]);

  const pause = useCallback(() => {
    if (status === PlayerStatus.PLAYING && synthRef.current) {
      synthRef.current.pause();
      setStatus(PlayerStatus.PAUSED);
    }
  }, [status]);

  const resume = useCallback(() => {
    if (status === PlayerStatus.PAUSED && synthRef.current) {
      synthRef.current.resume();
      setStatus(PlayerStatus.PLAYING);
    }
  }, [status]);

  const stop = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setStatus(PlayerStatus.IDLE);
    setRevealedIndex(-1);
  }, []);

  return {
    status,
    setStatus,
    revealedIndex,
    voiceRate,
    setVoiceRate,
    play,
    pause,
    resume,
    stop
  };
};

'use client';

import React from 'react';
import { PlayerStatus } from '@/lib/types';
import {
  PlayIcon,
  PauseIcon,
  StopIcon,
  SparklesIcon,
  SpeakerWaveIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/solid';

interface ControlPanelProps {
  prompt: string;
  setPrompt: (s: string) => void;
  status: PlayerStatus;
  onGenerate: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onDownload: () => void;
  rate: number;
  setRate: (r: number) => void;
  isRecording: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  prompt,
  setPrompt,
  status,
  onGenerate,
  onPause,
  onResume,
  onStop,
  onDownload,
  rate,
  setRate,
  isRecording
}) => {
  const isGenerating = status === PlayerStatus.GENERATING;
  const isPlaying = status === PlayerStatus.PLAYING;
  const isPaused = status === PlayerStatus.PAUSED;
  const hasContent = status !== PlayerStatus.IDLE && status !== PlayerStatus.GENERATING;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 flex flex-col gap-6 h-full border border-gray-100">
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
          <span className="bg-indigo-600 text-white p-1 rounded-md">
            <SparklesIcon className="w-5 h-5" />
          </span>
          SyncTeacha
        </h1>
        <p className="text-gray-500 text-sm">Enter a topic, generate a lesson, and watch the whiteboard.</p>
      </div>

      <div className="flex-1 flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="font-semibold text-gray-700">What do you want to learn?</span>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isPlaying || isGenerating || isRecording}
            className="w-full h-32 p-4 rounded-xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 resize-none transition-colors bg-gray-50 text-gray-800 disabled:opacity-50"
            placeholder="e.g. Teach me about photosynthesis..."
          />
        </label>

        <button
          onClick={onGenerate}
          disabled={!prompt.trim() || isGenerating || isPlaying || isRecording}
          className={`
            w-full py-4 rounded-xl font-bold text-lg shadow-md transition-all transform active:scale-95 flex items-center justify-center gap-2
            ${!prompt.trim() || isGenerating || isPlaying || isRecording
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg'
            }
          `}
        >
          {isGenerating ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Thinking...
            </>
          ) : (
            <>Generate Lesson</>
          )}
        </button>
      </div>

      {hasContent && (
        <div className="border-t border-gray-100 pt-6 flex flex-col gap-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-600 flex items-center gap-2">
              <SpeakerWaveIcon className="w-4 h-4" />
              Speech Speed
            </span>
            <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">{rate.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value))}
            className="w-full accent-indigo-600 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />

          <div className="flex gap-2 mt-2">
            {!isPlaying ? (
              <button
                onClick={onResume}
                disabled={isRecording}
                className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <PlayIcon className="w-5 h-5" />
                {status === PlayerStatus.COMPLETED ? 'Replay' : 'Play'}
              </button>
            ) : (
              <button
                onClick={onPause}
                disabled={isRecording}
                className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <PauseIcon className="w-5 h-5" />
                Pause
              </button>
            )}

            <button
              onClick={onStop}
              className="px-4 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg flex items-center justify-center transition-colors"
            >
              <StopIcon className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={onDownload}
            disabled={isRecording || isGenerating || isPlaying}
            className={`
               w-full py-3 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 border-2 border-dashed
               ${isRecording
                ? 'bg-red-50 border-red-200 text-red-600 animate-pulse'
                : 'border-gray-300 text-gray-600 hover:border-indigo-400 hover:text-indigo-600'
              }
            `}
          >
            {isRecording ? (
              <>Recording... (Wait for end)</>
            ) : (
              <>
                <ArrowDownTrayIcon className="w-5 h-5" />
                Download Video
              </>
            )}
          </button>
          {isRecording && <p className="text-xs text-center text-red-400">Recording... Keep this tab visible!</p>}
        </div>
      )}
    </div>
  );
};

export default ControlPanel;

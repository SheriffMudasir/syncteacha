'use client';

import React from 'react';
import { PlayerStatus, QuestionData } from '@/lib/types';
import QuestionInput from './QuestionInput';
import {
  PlayIcon,
  PauseIcon,
  StopIcon,
  SparklesIcon,
  SpeakerWaveIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/solid';

interface ControlPanelProps {
  questionData: QuestionData;
  setQuestionData: (data: QuestionData) => void;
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
  questionData,
  setQuestionData,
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
  const hasContent = status !== PlayerStatus.IDLE && status !== PlayerStatus.GENERATING;

  // Check if we have enough info to generate
  const canGenerate = (questionData.questionText.trim() || questionData.imageBase64) && !isGenerating && !isPlaying && !isRecording;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 flex flex-col gap-5 h-full border border-gray-100 overflow-y-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-1 flex items-center gap-2">
          <span className="bg-indigo-600 text-white p-1.5 rounded-lg">
            <SparklesIcon className="w-5 h-5" />
          </span>
          SyncTeacha
        </h1>
        <p className="text-gray-500 text-sm">Solve JAMB, WAEC, NECO questions with AI-powered explanations</p>
      </div>

      {/* Question Input */}
      <div className="flex-1 overflow-y-auto">
        <QuestionInput
          questionData={questionData}
          setQuestionData={setQuestionData}
          status={status}
          isRecording={isRecording}
        />
      </div>

      {/* Generate Button */}
      <button
        onClick={onGenerate}
        disabled={!canGenerate}
        className={`
          w-full py-4 rounded-xl font-bold text-lg shadow-md transition-all transform active:scale-95 flex items-center justify-center gap-2
          ${!canGenerate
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
            Solving Question...
          </>
        ) : (
          <>
            <SparklesIcon className="w-5 h-5" />
            Solve Question
          </>
        )}
      </button>

      {/* Playback Controls */}
      {hasContent && (
        <div className="border-t border-gray-100 pt-5 flex flex-col gap-4 animate-fade-in">
          {/* Speed Control */}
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

          {/* Play/Pause/Stop Buttons */}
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

          {/* Download Button */}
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

'use client';

import React, { useState, useRef } from 'react';
import ControlPanel from '@/components/ControlPanel';
import QuestionPreview from '@/components/QuestionPreview';
import Whiteboard from '@/components/Whiteboard';
import { useSpeechPlayer } from '@/hooks/useSpeechPlayer';
import { useScreenRecorder } from '@/hooks/useScreenRecorder';
import { generateExamSolution } from '@/app/actions/generateLesson';
import { processBlocks } from '@/lib/textUtils';
import { PlayerStatus, Token, LessonBlock, QuestionData } from '@/lib/types';

const initialQuestionData: QuestionData = {
    examType: 'JAMB',
    subject: 'Mathematics',
    year: '2024',
    questionNumber: '',
    questionText: '',
    imageBase64: undefined
};

export default function Home() {
    const [questionData, setQuestionData] = useState<QuestionData>(initialQuestionData);
    const [blocks, setBlocks] = useState<LessonBlock[]>([]);
    const [tokens, setTokens] = useState<Token[]>([]);
    const [fullText, setFullText] = useState<string>('');
    const [questionContext, setQuestionContext] = useState<string>('');

    // Track if we are in a "recording session" to stop recorder automatically
    const isRecordingSession = useRef(false);

    const { isRecording, startRecording, stopRecording } = useScreenRecorder();

    const handlePlaybackComplete = () => {
        if (isRecordingSession.current) {
            stopRecording();
            isRecordingSession.current = false;
        }
    };

    const {
        status,
        setStatus,
        revealedIndex,
        voiceRate,
        setVoiceRate,
        play,
        pause,
        resume,
        stop
    } = useSpeechPlayer({ onComplete: handlePlaybackComplete });

    const onGenerateClick = async () => {
        stop();
        setStatus(PlayerStatus.GENERATING); // Set generating status immediately
        setBlocks([]);
        setTokens([]);
        setFullText('');

        // Build context string for whiteboard header
        const context = `${questionData.examType} ${questionData.year} - ${questionData.subject}${questionData.questionNumber ? ` - Q${questionData.questionNumber}` : ''}`;
        setQuestionContext(context);

        try {
            const generatedBlocks = await generateExamSolution(questionData);
            const { tokens: newTokens, fullText: newFullText } = processBlocks(generatedBlocks);

            setBlocks(generatedBlocks);
            setTokens(newTokens);
            setFullText(newFullText);

            // Auto-play
            if (newTokens.length > 0) {
                play(newFullText, newTokens);
            }

        } catch (err) {
            console.error(err);
            setStatus(PlayerStatus.IDLE); // Reset status on error
            alert("Failed to solve the question. Please try again.");
        }
    };

    const handleReplay = () => {
        if (fullText && tokens.length > 0) {
            play(fullText, tokens);
        }
    };

    const handleDownloadClick = async () => {
        if (blocks.length === 0) return;

        const confirmed = window.confirm(
            "📹 RECORD LESSON AS VIDEO\n\n" +
            "To capture audio WITH the lesson:\n\n" +
            "✅ RECOMMENDED: System Audio\n" +
            "1. Select \"Entire Screen\" (not \"This Tab\")\n" +
            "2. Check \"Share audio\" → \"System Audio\"\n" +
            "3. Click \"Share\"\n\n" +
            "⚠️ Important:\n" +
            "- Make sure no other apps are playing audio\n" +
            "- This captures your entire screen + system sounds\n" +
            "- Lesson will replay automatically\n\n" +
            "Alternative: Select \"This Tab\" + \"Share tab audio\"\n" +
            "(May not capture voice - system audio works better)\n\n" +
            "Continue?"
        );
        if (!confirmed) return;

        const started = await startRecording();
        if (started) {
            isRecordingSession.current = true;
            // Stop current playback if any
            stop();
            // Restart playback for recording
            setTimeout(() => {
                play(fullText, tokens);
            }, 1000); // Delay to ensure recorder is ready
        }
    };

    // Show QuestionPreview during playback or recording
    const showQuestionPreview = status === PlayerStatus.PLAYING || isRecording;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row p-4 md:p-8 gap-6 h-screen overflow-hidden">
            {/* Sidebar - switches between ControlPanel and QuestionPreview */}
            <div className="w-full md:w-1/3 lg:w-1/4 h-full shrink-0">
                {showQuestionPreview ? (
                    <QuestionPreview
                        questionData={questionData}
                        questionContext={questionContext}
                    />
                ) : (
                    <ControlPanel
                        questionData={questionData}
                        setQuestionData={setQuestionData}
                        status={status}
                        onGenerate={onGenerateClick}
                        onPause={pause}
                        onResume={() => status === PlayerStatus.COMPLETED ? handleReplay() : resume()}
                        onStop={stop}
                        onDownload={handleDownloadClick}
                        rate={voiceRate}
                        setRate={setVoiceRate}
                        isRecording={isRecording}
                    />
                )}
            </div>

            {/* Main Whiteboard Area */}
            <div className="flex-1 h-full min-h-[500px]">
                <Whiteboard
                    blocks={blocks}
                    tokens={tokens}
                    revealedIndex={revealedIndex}
                    status={status}
                    questionContext={questionContext}
                    questionImage={questionData.imageBase64}
                />
            </div>
        </div>
    );
}


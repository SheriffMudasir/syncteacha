export interface Token {
    text: string;
    startCharIndex: number;
    endCharIndex: number;
    isWhitespace: boolean;
    blockIndex: number;
}

export type BlockType = 'text' | 'mermaid' | 'image_prompt' | 'plot';

export interface LessonBlock {
    type: BlockType;
    content: string;
}

export enum PlayerStatus {
    IDLE = 'IDLE',
    GENERATING = 'GENERATING',
    PLAYING = 'PLAYING',
    PAUSED = 'PAUSED',
    COMPLETED = 'COMPLETED',
    ERROR = 'ERROR'
}

export interface LessonData {
    topic: string;
    content: string;
}

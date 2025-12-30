import { Token, LessonBlock } from './types';

export const processBlocks = (blocks: LessonBlock[]): { tokens: Token[], fullText: string } => {
    let fullText = '';
    const tokens: Token[] = [];

    blocks.forEach((block, blockIndex) => {
        // Process both text and equation blocks for spoken text and tokens
        if (block.type === 'text' || block.type === 'equation') {
            const blockStartChar = fullText.length;
            const text = block.content;

            // Regex to capture words, punctuation, or whitespace
            const regex = /([^\s]+)|(\s+)/g;

            let match;
            while ((match = regex.exec(text)) !== null) {
                const tokenText = match[0];
                const isWhitespace = /^\s+$/.test(tokenText);

                tokens.push({
                    text: tokenText,
                    startCharIndex: blockStartChar + match.index,
                    endCharIndex: blockStartChar + match.index + tokenText.length,
                    isWhitespace,
                    blockIndex
                });
            }

            fullText += text;

            // Add a pause/space between blocks in the spoken text
            if (blockIndex < blocks.length - 1) {
                fullText += ' ';
                // We don't necessarily need a token for this joiner space, 
                // but it ensures words don't merge.
            }
        } else {
            // For visual blocks (mermaid, plot, image_prompt), we don't add tokens or text to TTS directly.
            // They will be rendered based on the blockIndex of the surrounding text.
        }
    });

    return { tokens, fullText };
};

// Deprecated: kept for backward compatibility if needed, but not used in new flow
export const tokenizeText = (text: string): Token[] => {
    return processBlocks([{ type: 'text', content: text }]).tokens;
};

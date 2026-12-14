import React from 'react';
import { MessageAttachment } from '../types/chat';
import { GlowingOrb } from './GlowingOrb';
import { Greeting } from './Greeting';
import { MessageInput } from './MessageInput';

interface WelcomeScreenProps {
  displayName: string;
  onSend: (message: string, attachment: MessageAttachment | null) => void;
  isLoading: boolean;
  reasoningMode: boolean;
  onToggleReasoning: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  displayName,
  onSend,
  isLoading,
  reasoningMode,
  onToggleReasoning,
}) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 pb-10 min-h-0 overflow-y-auto leo-scroll">
      <div className="w-full max-w-[720px] flex flex-col items-center -mt-6">
        <GlowingOrb />
        <Greeting displayName={displayName} />
        <MessageInput
          onSend={onSend}
          isLoading={isLoading}
          reasoningMode={reasoningMode}
          onToggleReasoning={onToggleReasoning}
        />
      </div>
    </div>
  );
};

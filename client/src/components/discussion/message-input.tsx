import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";

interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function MessageInput({
  value,
  onChange,
  onSend,
  onKeyPress,
  disabled = false,
  placeholder = "Type your message..."
}: MessageInputProps) {
  return (
    <div className="flex space-x-3" data-testid="message-input">
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyPress={onKeyPress}
        disabled={disabled}
        placeholder={placeholder}
        className="flex-1 min-h-[44px] max-h-32 resize-none bg-white/10 dark:bg-black/20 border-white/20 text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-primary"
        data-testid="input-message-text"
      />
      <Button
        onClick={onSend}
        disabled={disabled || !value.trim()}
        className="px-4 py-2 bg-gradient-to-r from-primary to-purple-500 text-white rounded-lg hover:shadow-lg transition-all"
        data-testid="button-send-message"
      >
        <Send className="w-4 h-4" />
      </Button>
    </div>
  );
}

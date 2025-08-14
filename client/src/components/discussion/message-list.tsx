import { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import type { DiscussionMessage, User } from "@shared/schema";

interface MessageListProps {
  messages: (DiscussionMessage & { user: User })[];
  isLoading: boolean;
  currentUserId?: string;
}

export default function MessageList({ messages, isLoading, currentUserId }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return 'U';
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  const getUserName = (user: User) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.email || 'Anonymous';
  };

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex space-x-3">
            <Skeleton className="w-8 h-8 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center text-gray-500 dark:text-gray-400">
          <p className="text-lg font-medium mb-2">No messages yet</p>
          <p className="text-sm">Be the first to share your thoughts on this topic!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-4" data-testid="message-list">
      {messages.map((message) => {
        const isCurrentUser = message.userId === currentUserId;
        
        return (
          <div 
            key={message.id} 
            className={`flex space-x-3 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
            data-testid={`message-${message.id}`}
          >
            {!isCurrentUser && (
              <Avatar className="w-8 h-8">
                <AvatarImage src={message.user.profileImageUrl || undefined} />
                <AvatarFallback className="bg-gradient-to-r from-primary to-purple-500 text-white text-xs">
                  {getInitials(message.user.firstName || undefined, message.user.lastName || undefined)}
                </AvatarFallback>
              </Avatar>
            )}
            
            <div className={`flex-1 max-w-[70%] ${isCurrentUser ? 'text-right' : 'text-left'}`}>
              <div className={`inline-block p-3 rounded-lg ${
                isCurrentUser 
                  ? 'bg-gradient-to-r from-primary to-purple-500 text-white' 
                  : 'bg-white/10 dark:bg-black/20 text-gray-900 dark:text-white'
              }`}>
                {!isCurrentUser && (
                  <p className="text-xs font-medium mb-1 opacity-80">
                    {getUserName(message.user)}
                  </p>
                )}
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {message.message}
                </p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {message.createdAt ? formatDistanceToNow(new Date(message.createdAt), { addSuffix: true }) : 'Unknown time'}
              </p>
            </div>

            {isCurrentUser && (
              <Avatar className="w-8 h-8">
                <AvatarImage src={message.user.profileImageUrl || undefined} />
                <AvatarFallback className="bg-gradient-to-r from-primary to-purple-500 text-white text-xs">
                  {getInitials(message.user.firstName || undefined, message.user.lastName || undefined)}
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}

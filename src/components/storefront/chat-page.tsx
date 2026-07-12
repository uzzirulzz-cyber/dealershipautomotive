'use client';

import { useState, useRef, useEffect } from 'react';
import { useNavigationStore } from '@/stores/navigation';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search,
  Phone,
  MoreVertical,
  Paperclip,
  ImagePlus,
  Mic,
  Smile,
  Send,
  ArrowLeft,
  Check,
  CheckCheck,
  Play,
  Pause,
  FileText,
  X,
  User,
  Video,
  Pin,
  Trash2,
  Volume2,
  CircleDot,
  MessageSquare,
  Car,
  Wrench,
  ShieldCheck,
} from 'lucide-react';

/* ── Types ── */
interface ChatUser {
  id: string;
  name: string;
  avatar?: string;
  initials: string;
  isOnline: boolean;
  role: string;
}

interface ChatMessage {
  id: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'file' | 'voice';
  timestamp: string;
  isRead: boolean;
  fileName?: string;
  fileSize?: string;
  voiceDuration?: string;
}

interface Conversation {
  id: string;
  user: ChatUser;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  messages: ChatMessage[];
}

/* ── Demo Data ── */
const demoUsers: ChatUser[] = [
  { id: 'u1', name: 'Ahmed Raza', initials: 'AR', isOnline: true, role: 'Buyer' },
  { id: 'u2', name: 'Fatima Khan', initials: 'FK', isOnline: true, role: 'Seller' },
  { id: 'u3', name: 'Usman Motors', initials: 'UM', isOnline: false, role: 'Dealer' },
  { id: 'u4', name: 'Ayesha Siddiqui', initials: 'AS', isOnline: true, role: 'Buyer' },
  { id: 'u5', name: 'Ali Auto Services', initials: 'AA', isOnline: false, role: 'Service Provider' },
  { id: 'u6', name: 'Hassan Sheikh', initials: 'HS', isOnline: true, role: 'Buyer' },
];

const getInitialsColor = (name: string) => {
  const colors = [
    'from-blue-500 to-blue-700',
    'from-blue-400 to-indigo-600',
    'from-cyan-500 to-blue-600',
    'from-blue-600 to-purple-600',
    'from-sky-500 to-blue-700',
    'from-blue-500 to-cyan-600',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

const demoConversations: Conversation[] = [
  {
    id: 'c1',
    user: demoUsers[0],
    lastMessage: 'Is the Honda Civic 2024 still available?',
    timestamp: '2 min ago',
    unreadCount: 3,
    messages: [
      { id: 'm1', senderId: 'me', content: 'Salam Ahmed! Welcome to Friends Motor. How can I help you today?', type: 'text', timestamp: '10:15 AM', isRead: true },
      { id: 'm2', senderId: 'u1', content: 'Walaikum Assalam! I saw the Honda Civic Turbo RS 2024 listed on your website. Is it still available?', type: 'text', timestamp: '10:18 AM', isRead: true },
      { id: 'm3', senderId: 'me', content: 'Yes, the Civic Turbo RS is still available! It\'s in excellent condition with only 5,000 km on the odometer. Would you like to schedule a test drive?', type: 'text', timestamp: '10:20 AM', isRead: true },
      { id: 'm4', senderId: 'u1', content: 'That sounds great! What\'s the final price? The listing shows PKR 8,499,000.', type: 'text', timestamp: '10:22 AM', isRead: true },
      { id: 'm5', senderId: 'me', content: 'We can offer a slight discount for a cash deal. Let me share some photos of the actual vehicle.', type: 'text', timestamp: '10:24 AM', isRead: true },
      { id: 'm6', senderId: 'me', content: '/vehicles/civic-turbo-1.jpg', type: 'image', timestamp: '10:24 AM', isRead: true },
      { id: 'm7', senderId: 'u1', content: 'Mashallah, the car looks amazing in white! Can I schedule a test drive for Saturday?', type: 'text', timestamp: '10:30 AM', isRead: true },
      { id: 'm8', senderId: 'me', content: 'Absolutely! Saturday works perfectly. We\'re open from 10 AM to 7 PM. Here\'s the inspection report for your reference.', type: 'text', timestamp: '10:32 AM', isRead: false },
      { id: 'm9', senderId: 'me', content: 'Civic_2024_Inspection_Report.pdf', type: 'file', fileName: 'Civic_2024_Inspection_Report.pdf', fileSize: '2.4 MB', timestamp: '10:33 AM', isRead: false },
      { id: 'm10', senderId: 'u1', content: 'Is the Honda Civic 2024 still available?', type: 'text', timestamp: '10:35 AM', isRead: false },
      { id: 'm11', senderId: 'u1', content: 'What\'s your best price for the Corolla?', type: 'text', timestamp: '10:36 AM', isRead: false },
      { id: 'm12', senderId: 'u1', content: 'Also, do you offer bank financing?', type: 'text', timestamp: '10:37 AM', isRead: false },
    ],
  },
  {
    id: 'c2',
    user: demoUsers[1],
    lastMessage: 'The BMW 3 Series has been delivered. Thank you!',
    timestamp: '25 min ago',
    unreadCount: 0,
    messages: [
      { id: 'm20', senderId: 'u2', content: 'Hi, I\'m interested in selling my BMW 3 Series 2022 through your platform.', type: 'text', timestamp: '9:00 AM', isRead: true },
      { id: 'm21', senderId: 'me', content: 'Welcome Fatima! We\'d love to help you sell your BMW. Could you share the details - mileage, color, and any modifications?', type: 'text', timestamp: '9:05 AM', isRead: true },
      { id: 'm22', senderId: 'u2', content: 'It\'s a 320i M Sport, mineral grey, 18,000 km, completely stock. Full service history from BMW Lahore.', type: 'text', timestamp: '9:08 AM', isRead: true },
      { id: 'm23', senderId: 'me', content: 'Excellent! Based on the market, we can list it at around PKR 15,500,000. Shall I send over the seller agreement?', type: 'text', timestamp: '9:12 AM', isRead: true },
      { id: 'm24', senderId: 'u2', content: 'Seller_Agreement_2024.pdf', type: 'file', fileName: 'Seller_Agreement_2024.pdf', fileSize: '1.8 MB', timestamp: '9:45 AM', isRead: true },
      { id: 'm25', senderId: 'u2', content: 'The BMW 3 Series has been delivered. Thank you!', type: 'text', timestamp: '10:10 AM', isRead: true },
    ],
  },
  {
    id: 'c3',
    user: demoUsers[2],
    lastMessage: 'We have 5 new Toyota Yaris units arriving next week',
    timestamp: '1 hour ago',
    unreadCount: 1,
    messages: [
      { id: 'm30', senderId: 'u3', content: 'Assalam o Alaikum, this is Usman from Usman Motors. We\'d like to list our new inventory on Friends Motor.', type: 'text', timestamp: 'Yesterday', isRead: true },
      { id: 'm31', senderId: 'me', content: 'Walaikum Assalam Usman bhai! Great to hear from you. Please share the vehicle details and we\'ll get them listed right away.', type: 'text', timestamp: 'Yesterday', isRead: true },
      { id: 'm32', senderId: 'u3', content: 'We have 5 new Toyota Yaris units arriving next week', type: 'text', timestamp: '9:15 AM', isRead: false },
      { id: 'm33', senderId: 'u3', content: 'Yaris_Inventory_List.xlsx', type: 'file', fileName: 'Yaris_Inventory_List.xlsx', fileSize: '340 KB', timestamp: '9:16 AM', isRead: false },
    ],
  },
  {
    id: 'c4',
    user: demoUsers[3],
    lastMessage: 'Can you send me the complete service history?',
    timestamp: '3 hours ago',
    unreadCount: 2,
    messages: [
      { id: 'm40', senderId: 'u4', content: 'Hi, I\'m looking for a family car within PKR 5 million budget. Any recommendations?', type: 'text', timestamp: '8:00 AM', isRead: true },
      { id: 'm41', senderId: 'me', content: 'Hi Ayesha! For PKR 5 million, I\'d recommend the Toyota Corolla XLi AT 2023 or Honda City 1.5L Aspire. Both are excellent family cars.', type: 'text', timestamp: '8:05 AM', isRead: true },
      { id: 'm42', senderId: 'u4', content: 'I\'m leaning towards the Corolla. Can you send me the complete service history?', type: 'text', timestamp: '8:10 AM', isRead: true },
      { id: 'm43', senderId: 'me', content: '/vehicles/corolla-xli-1.jpg', type: 'image', timestamp: '8:12 AM', isRead: true },
      { id: 'm44', senderId: 'me', content: '/vehicles/corolla-xli-2.jpg', type: 'image', timestamp: '8:12 AM', isRead: true },
      { id: 'm45', senderId: 'me', content: 'Here are the photos! The car is in pristine condition.', type: 'text', timestamp: '8:13 AM', isRead: false },
      { id: 'm46', senderId: 'u4', content: 'Can you send me the complete service history?', type: 'text', timestamp: '8:20 AM', isRead: false },
      { id: 'm47', senderId: 'u4', content: 'Also, what about insurance options?', type: 'text', timestamp: '8:25 AM', isRead: false },
    ],
  },
  {
    id: 'c5',
    user: demoUsers[4],
    lastMessage: 'Your car is ready for pickup!',
    timestamp: 'Yesterday',
    unreadCount: 0,
    messages: [
      { id: 'm50', senderId: 'me', content: 'Hi, I need to get my Honda Civic serviced. It\'s due for a 10,000 km service.', type: 'text', timestamp: 'Yesterday', isRead: true },
      { id: 'm51', senderId: 'u5', content: 'Sure! Please bring it in tomorrow morning. We\'ll do the oil change, filter replacement, and a full inspection. Estimated cost: PKR 15,000.', type: 'text', timestamp: 'Yesterday', isRead: true },
      { id: 'm52', senderId: 'me', content: 'Sounds good. What time should I come?', type: 'text', timestamp: 'Yesterday', isRead: true },
      { id: 'm53', senderId: 'u5', content: 'Anytime after 9 AM. We usually finish same-day services by 5 PM.', type: 'text', timestamp: 'Yesterday', isRead: true },
      { id: 'm54', senderId: 'u5', content: 'Your car is ready for pickup!', type: 'text', timestamp: 'Yesterday', isRead: true },
      { id: 'm55', senderId: 'u5', content: 'Service_Complete_Civic.mp3', type: 'voice', voiceDuration: '0:12', timestamp: 'Yesterday', isRead: true },
    ],
  },
  {
    id: 'c6',
    user: demoUsers[5],
    lastMessage: 'JazakAllah, the Mercedes is perfect!',
    timestamp: '2 days ago',
    unreadCount: 0,
    messages: [
      { id: 'm60', senderId: 'u6', content: 'I\'m interested in the Mercedes C200 2023. Can I see it in person?', type: 'text', timestamp: '2 days ago', isRead: true },
      { id: 'm61', senderId: 'me', content: 'Of course Hassan! The C200 is one of our premium listings. Visit us at our DHA showroom anytime.', type: 'text', timestamp: '2 days ago', isRead: true },
      { id: 'm62', senderId: 'u6', content: 'JazakAllah, the Mercedes is perfect!', type: 'text', timestamp: '2 days ago', isRead: true },
    ],
  },
];

/* ── Helper: format timestamp for message grouping ── */
function getDateLabel(timestamp: string): string | null {
  const t = timestamp.toLowerCase();
  if (t === 'today') return 'Today';
  if (t === 'yesterday') return 'Yesterday';
  if (/am|pm/i.test(t)) return 'Today';
  return null;
}

/* ── Typing Indicator ── */
function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 px-4 py-2">
      <div className="glass-card rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
        <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}

/* ── Voice Message Waveform ── */
function VoiceWaveform({ duration, isPlaying, onToggle }: { duration: string; isPlaying: boolean; onToggle: () => void }) {
  const bars = Array.from({ length: 24 }, (_, i) => {
    const h = 6 + Math.sin(i * 0.5) * 8 + Math.random() * 4;
    return h;
  });

  return (
    <button
      onClick={onToggle}
      className="flex items-center gap-3 px-1 py-1 group"
    >
      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0 group-hover:bg-primary/30 transition-colors">
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5 text-primary" />
        ) : (
          <Play className="h-3.5 w-3.5 text-primary ml-0.5" />
        )}
      </div>
      <div className="flex items-center gap-[2px] h-6">
        {bars.map((h, i) => (
          <div
            key={i}
            className={cn(
              'w-[3px] rounded-full transition-all duration-300',
              isPlaying ? 'bg-primary/70' : 'bg-muted-foreground/40'
            )}
            style={{
              height: isPlaying ? `${h}px` : `${Math.min(h, 8)}px`,
              animationDelay: isPlaying ? `${i * 50}ms` : undefined,
            }}
          />
        ))}
      </div>
      <span className="text-xs text-muted-foreground ml-1">{duration}</span>
    </button>
  );
}

/* ── Message Bubble ── */
function MessageBubble({
  message,
  isSent,
  showTail,
}: {
  message: ChatMessage;
  isSent: boolean;
  showTail?: boolean;
}) {
  return (
    <div className={cn('flex', isSent ? 'justify-end' : 'justify-start')}>
      <div className={cn('max-w-[75%] sm:max-w-[65%]', isSent ? 'items-end' : 'items-start')}>
        {/* Text Message */}
        {message.type === 'text' && (
          <div
            className={cn(
              'px-4 py-2.5 text-sm leading-relaxed',
              isSent
                ? cn(
                    'bg-gradient-to-br from-blue-600 to-blue-800 text-white rounded-2xl',
                    showTail ? 'rounded-br-sm' : 'rounded-br-2xl'
                  )
                : cn(
                    'glass-card text-foreground',
                    showTail ? 'rounded-bl-sm' : 'rounded-bl-2xl'
                  )
            )}
          >
            {message.content}
          </div>
        )}

        {/* Image Message */}
        {message.type === 'image' && (
          <div
            className={cn(
              'rounded-2xl overflow-hidden',
              isSent
                ? showTail ? 'rounded-br-sm' : 'rounded-br-2xl'
                : showTail ? 'rounded-bl-sm' : 'rounded-bl-2xl'
            )}
          >
            <div className="glass-card p-1">
              <div className="w-56 h-40 bg-muted/30 rounded-xl flex items-center justify-center">
                <div className="text-center">
                  <ImagePlus className="h-8 w-8 text-muted-foreground/50 mx-auto mb-1" />
                  <span className="text-[11px] text-muted-foreground">Vehicle Photo</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* File Message */}
        {message.type === 'file' && (
          <div
            className={cn(
              'glass-card rounded-2xl overflow-hidden',
              isSent
                ? 'bg-gradient-to-br from-blue-600/20 to-blue-800/20 border-blue-500/20'
                : '',
              isSent
                ? showTail ? 'rounded-br-sm' : 'rounded-br-2xl'
                : showTail ? 'rounded-bl-sm' : 'rounded-bl-2xl'
            )}
          >
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{message.fileName || 'Document'}</p>
                <p className="text-xs text-muted-foreground">{message.fileSize || 'File'}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                <CircleDot className="h-4 w-4 text-primary" />
              </Button>
            </div>
          </div>
        )}

        {/* Voice Message */}
        {message.type === 'voice' && (
          <div
            className={cn(
              'glass-card rounded-2xl px-2 py-1',
              isSent
                ? 'bg-gradient-to-br from-blue-600/20 to-blue-800/20 border-blue-500/20'
                : '',
              isSent
                ? showTail ? 'rounded-br-sm' : 'rounded-br-2xl'
                : showTail ? 'rounded-bl-sm' : 'rounded-bl-2xl'
            )}
          >
            <VoiceMessageWrapper message={message} />
          </div>
        )}

        {/* Timestamp + Read Receipt */}
        <div className={cn('flex items-center gap-1.5 mt-1 px-1', isSent ? 'justify-end' : 'justify-start')}>
          <span className="text-[10px] text-muted-foreground/70">{message.timestamp}</span>
          {isSent && (
            message.isRead ? (
              <CheckCheck className="h-3 w-3 text-primary" />
            ) : (
              <Check className="h-3 w-3 text-muted-foreground/50" />
            )
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Voice Message with state ── */
function VoiceMessageWrapper({ message }: { message: ChatMessage }) {
  const [isPlaying, setIsPlaying] = useState(false);
  return (
    <VoiceWaveform
      duration={message.voiceDuration || '0:00'}
      isPlaying={isPlaying}
      onToggle={() => setIsPlaying(!isPlaying)}
    />
  );
}

/* ── Main Chat Page ── */
export default function ChatPage() {
  const { navigate, goBack } = useNavigationStore();
  const [conversations, setConversations] = useState<Conversation[]>(demoConversations);
  const [activeConvId, setActiveConvId] = useState<string>('c1');
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const [showMobileConv, setShowMobileConv] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeConv = conversations.find((c) => c.id === activeConvId);
  const filteredConversations = conversations.filter(
    (c) =>
      c.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, isTyping]);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !activeConvId) return;
    const newMessage: ChatMessage = {
      id: `m-${Date.now()}`,
      senderId: 'me',
      content: messageInput.trim(),
      type: 'text',
      timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      isRead: false,
    };
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConvId
          ? { ...c, messages: [...c.messages, newMessage], lastMessage: messageInput.trim(), timestamp: 'Just now' }
          : c
      )
    );
    setMessageInput('');

    // Simulate typing response
    setTimeout(() => setIsTyping(true), 800);
    setTimeout(() => {
      setIsTyping(false);
      const reply: ChatMessage = {
        id: `m-${Date.now()}-reply`,
        senderId: activeConv?.user.id || 'u1',
        content: 'Thank you for your message! We\'ll get back to you shortly.',
        type: 'text',
        timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
        isRead: false,
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConvId
            ? {
                ...c,
                messages: [...c.messages, reply],
                lastMessage: reply.content,
                timestamp: 'Just now',
              }
            : c
        )
      );
      // Mark our sent message as read
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConvId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === newMessage.id ? { ...m, isRead: true } : m
                ),
              }
            : c
        )
      );
    }, 3000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSelectConv = (id: string) => {
    setActiveConvId(id);
    setShowMobileConv(true);
    // Mark all messages in conversation as read
    setConversations((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              unreadCount: 0,
              messages: c.messages.map((m) =>
                m.senderId !== 'me' ? { ...m, isRead: true } : m
              ),
            }
          : c
      )
    );
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Buyer': return <User className="h-3 w-3" />;
      case 'Seller': return <Car className="h-3 w-3" />;
      case 'Dealer': return <ShieldCheck className="h-3 w-3" />;
      case 'Service Provider': return <Wrench className="h-3 w-3" />;
      default: return <MessageSquare className="h-3 w-3" />;
    }
  };

  /* ── Group messages by date ── */
  const renderMessages = (messages: ChatMessage[]) => {
    const groups: { label: string; messages: ChatMessage[] }[] = [];
    let currentGroup: { label: string; messages: ChatMessage[] } | null = null;

    messages.forEach((msg) => {
      const label = getDateLabel(msg.timestamp) || msg.timestamp;
      if (!currentGroup || currentGroup.label !== label) {
        currentGroup = { label, messages: [] };
        groups.push(currentGroup);
      }
      currentGroup.messages.push(msg);
    });

    return groups.map((group, gi) => (
      <div key={gi}>
        {/* Date separator */}
        <div className="flex items-center justify-center my-4">
          <div className="glass-card rounded-full px-4 py-1">
            <span className="text-[11px] text-muted-foreground font-medium">{group.label}</span>
          </div>
        </div>
        {/* Messages */}
        {group.messages.map((msg, mi) => {
          const isSent = msg.senderId === 'me';
          const prevMsg = mi > 0 ? group.messages[mi - 1] : null;
          const showTail = !prevMsg || prevMsg.senderId !== msg.senderId;
          return (
            <div key={msg.id} className="mb-1">
              <MessageBubble message={msg} isSent={isSent} showTail={showTail} />
            </div>
          );
        })}
      </div>
    ));
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col">
      {/* Page Header - Mobile */}
      <div className="lg:hidden flex items-center gap-3 px-4 py-3 glass-strong">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={goBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-lg font-semibold">Messages</h1>
        <div className="ml-auto">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setShowSidebar(!showSidebar)}
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden rounded-xl border border-border/50 mx-0 lg:mx-4 my-0 lg:my-2">
        {/* ── Left Panel: Conversations ── */}
        <div
          className={cn(
            'w-full lg:w-80 xl:w-96 shrink-0 border-r border-border/50 flex flex-col glass-strong transition-all duration-300',
            showMobileConv ? 'hidden lg:flex' : 'flex'
          )}
        >
          {/* Search Header */}
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Chats</h2>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 lg:hidden"
                    onClick={() => setShowMobileConv(true)}
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Search</TooltipContent>
              </Tooltip>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 bg-background/50 border-border/50"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                  onClick={() => setSearchQuery('')}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>

          <Separator className="opacity-50" />

          {/* Conversation List */}
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-0.5">
              {filteredConversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                  <MessageSquare className="h-10 w-10 mb-3 opacity-30" />
                  <p className="text-sm">No conversations found</p>
                </div>
              ) : (
                filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => handleSelectConv(conv.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 text-left group',
                      activeConvId === conv.id
                        ? 'bg-primary/10 border border-primary/20'
                        : 'hover:bg-white/[0.03] border border-transparent'
                    )}
                  >
                    {/* Avatar with online indicator */}
                    <div className="relative shrink-0">
                      <Avatar className="h-11 w-11">
                        <AvatarFallback
                          className={cn(
                            'bg-gradient-to-br text-white text-sm font-semibold',
                            getInitialsColor(conv.user.name)
                          )}
                        >
                          {conv.user.initials}
                        </AvatarFallback>
                      </Avatar>
                      {conv.user.isOnline && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-background" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-sm font-medium truncate">{conv.user.name}</span>
                          <span className="text-[10px] text-muted-foreground/70 flex items-center gap-0.5 shrink-0">
                            {getRoleIcon(conv.user.role)}
                          </span>
                        </div>
                        <span className={cn(
                          'text-[11px] shrink-0',
                          conv.unreadCount > 0 ? 'text-primary font-medium' : 'text-muted-foreground/60'
                        )}>
                          {conv.timestamp}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p className="text-xs text-muted-foreground truncate">{conv.lastMessage}</p>
                        {conv.unreadCount > 0 && (
                          <span className="shrink-0 min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* ── Right Panel: Active Chat ── */}
        <div
          className={cn(
            'flex-1 flex flex-col bg-background/50',
            showMobileConv ? 'flex' : 'hidden lg:flex'
          )}
        >
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between px-4 py-3 glass-strong border-b border-border/30">
                <div className="flex items-center gap-3">
                  {/* Back button (mobile) */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 lg:hidden shrink-0"
                    onClick={() => setShowMobileConv(false)}
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>

                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback
                        className={cn(
                          'bg-gradient-to-br text-white text-sm font-semibold',
                          getInitialsColor(activeConv.user.name)
                        )}
                      >
                        {activeConv.user.initials}
                      </AvatarFallback>
                    </Avatar>
                    {activeConv.user.isOnline && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-background" />
                    )}
                  </div>

                  {/* Name & Status */}
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold truncate">{activeConv.user.name}</h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      {activeConv.user.isOnline ? (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Online
                        </>
                      ) : (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />
                          {activeConv.user.role} · Last seen 2h ago
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        onClick={() => navigate('customer-dashboard')}
                      >
                        <User className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>View Profile</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                        <Phone className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Call</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                        <Video className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Video Call</TooltipContent>
                  </Tooltip>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem>
                        <Pin className="h-4 w-4 mr-2" />
                        Pin Conversation
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Volume2 className="h-4 w-4 mr-2" />
                        Mute Notifications
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive focus:text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Chat
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Messages Area */}
              <ScrollArea className="flex-1 px-2 sm:px-4 py-2">
                <div className="max-w-3xl mx-auto space-y-1">
                  {/* Chat start indicator */}
                  <div className="flex items-center justify-center my-6">
                    <div className="glass-card rounded-xl px-6 py-3 text-center max-w-xs">
                      <div
                        className={cn(
                          'w-14 h-14 rounded-full bg-gradient-to-br text-white text-lg font-bold flex items-center justify-center mx-auto mb-2',
                          getInitialsColor(activeConv.user.name)
                        )}
                      >
                        {activeConv.user.initials}
                      </div>
                      <p className="text-sm font-medium">{activeConv.user.name}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{activeConv.user.role} · Friends Motor</p>
                    </div>
                  </div>

                  {renderMessages(activeConv.messages)}

                  {isTyping && <TypingIndicator />}

                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              {/* Input Area */}
              <div className="border-t border-border/30 glass-strong">
                <div className="max-w-3xl mx-auto px-3 sm:px-4 py-3">
                  <div className="flex items-end gap-2">
                    {/* Action buttons */}
                    <div className="flex items-center gap-0.5 shrink-0 pb-0.5">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <Paperclip className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Attach File</TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <ImagePlus className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Send Image</TooltipContent>
                      </Tooltip>

                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <Mic className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Voice Message</TooltipContent>
                      </Tooltip>
                    </div>

                    {/* Text Input */}
                    <div className="flex-1 relative">
                      <Input
                        placeholder="Type a message..."
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="pr-10 h-10 bg-background/50 border-border/50 rounded-xl resize-none"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-foreground"
                      >
                        <Smile className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Send Button */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="icon"
                          className={cn(
                            'h-10 w-10 shrink-0 rounded-xl transition-all duration-200',
                            messageInput.trim()
                              ? 'bg-gradient-to-br from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white shadow-lg shadow-blue-500/20'
                              : 'bg-muted text-muted-foreground hover:bg-muted/80'
                          )}
                          onClick={handleSendMessage}
                          disabled={!messageInput.trim()}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Send Message</TooltipContent>
                    </Tooltip>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Empty State */
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 rounded-full glass-card flex items-center justify-center mx-auto">
                  <MessageSquare className="h-10 w-10 text-muted-foreground/40" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-muted-foreground">No conversation selected</h3>
                  <p className="text-sm text-muted-foreground/60 mt-1">Choose a conversation from the list to start messaging</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
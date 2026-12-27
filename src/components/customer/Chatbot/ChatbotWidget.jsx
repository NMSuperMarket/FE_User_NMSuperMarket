import { useState, useRef, useEffect } from 'react';
import { X, Send, RefreshCw, Loader2, Trash2 } from 'lucide-react';
import client from '@/api/client';
import useAuthStore from '@/store/authStore';
import ProductCard from '../ProductCard';

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuthStore();
  const storageKey = `chat_history_${user?.id || 'guest'}`;
  const prevStorageKeyRef = useRef(storageKey);

  const [messages, setMessages] = useState(() => {
    const currentUser = useAuthStore.getState().user;
    const initialKey = `chat_history_${currentUser?.id || 'guest'}`;
    const saved = localStorage.getItem(initialKey);
    return saved
      ? JSON.parse(saved)
      : [{ role: 'model', content: 'Xin chào, tôi có thể giúp bạn chọn nguyên liệu hoặc tìm sản phẩm tươi ngon hôm nay.', products: [] }];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [lastUserMessage, setLastUserMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      setMessages([{ role: 'model', content: 'Xin chào, tôi có thể giúp bạn chọn nguyên liệu hoặc tìm sản phẩm tươi ngon hôm nay.', products: [] }]);
    }
    prevStorageKeyRef.current = storageKey;
  }, [user, storageKey]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (prevStorageKeyRef.current === storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    }
  }, [messages, storageKey, isOpen]);

  const handleClearHistory = () => {
    const defaultMessages = [{ role: 'model', content: 'Xin chào, tôi có thể giúp bạn chọn nguyên liệu hoặc tìm sản phẩm tươi ngon hôm nay.', products: [] }];
    setMessages(defaultMessages);
    localStorage.setItem(storageKey, JSON.stringify(defaultMessages));
  };

  const callApi = async (userMessage, history) => {
    try {
      const recentHistory = history.slice(1, -1).slice(-14);
      const response = await client.post('/chatbot', {
        message: userMessage,
        history: recentHistory.map((m) => ({ role: m.role, content: m.content })),
      });
      const { reply, suggested_products } = response.data.data;
      return { success: true, reply, products: (suggested_products || []).slice(0, 5) };
    } catch {
      return { success: false };
    }
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() && !isRetrying) return;
    const userMessage = isRetrying ? lastUserMessage : input.trim();
    if (!isRetrying) {
      setInput('');
      setLastUserMessage(userMessage);
      setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    }

    setIsLoading(true);
    setIsRetrying(false);

    const currentHistory = isRetrying ? messages.filter((m) => !m.isError) : [...messages, { role: 'user', content: userMessage }];
    if (isRetrying) setMessages(currentHistory);

    const result = await callApi(userMessage, currentHistory);
    if (result.success) {
      setMessages((prev) => [...prev, { role: 'model', content: result.reply, products: result.products }]);
    } else {
      setMessages((prev) => [...prev, { role: 'model', content: 'Không thể kết nối máy chủ trợ lý lúc này. Vui lòng thử lại.', isError: true }]);
    }
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Living Plasma Orb Trigger (#458 style - clean, no generic bot icon) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Mở trợ lý mua sắm NMS"
          className="ux-press relative w-14 h-14 rounded-full group"
        >
          <span className="ux-orb-ring absolute inset-0 rounded-full border border-[#119c72]/50" />
          <span
            className="relative block w-full h-full rounded-full overflow-hidden shadow-[0_14px_28px_-8px_rgba(17,156,114,0.65)]"
            style={{ background: 'radial-gradient(circle at 45% 35%, #34d399, #0f766e 58%, #064e3b)' }}
          >
            <i className="ux-orb-blob absolute -left-2 top-2 w-8 h-8 rounded-full bg-cyan-300/70 blur-md" />
            <i className="ux-orb-blob absolute right-0 bottom-0 w-7 h-7 rounded-full bg-emerald-200/70 blur-md" style={{ animationDelay: '-1.8s' }} />
            <span className="absolute inset-0 grid place-items-center text-[11px] font-extrabold tracking-tight text-white">
              AI
            </span>
          </span>
        </button>
      )}

      {isOpen && (
        <div className="ux-in bg-white rounded-3xl shadow-2xl border border-black/[0.08] w-[370px] max-w-[calc(100vw-2rem)] h-[540px] max-h-[calc(100vh-4rem)] flex flex-col overflow-hidden">
          <div className="bg-[#16151b] text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span
                className="w-8 h-8 rounded-full grid place-items-center text-[11px] font-extrabold"
                style={{ background: 'radial-gradient(circle at 40% 35%, #34d399, #0f766e)' }}
              >
                AI
              </span>
              <div>
                <h3 className="font-bold text-sm leading-tight">Trợ lý NMSuperMarket</h3>
                <span className="text-[11px] text-emerald-300">Tư vấn thực đơn & sản phẩm</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={handleClearHistory} title="Xóa lịch sử" className="hover:bg-white/10 p-2 rounded-full transition-colors">
                <Trash2 size={15} />
              </button>
              <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-2 rounded-full transition-colors">
                <X size={17} />
              </button>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-y-auto bg-[#f4f2ee] flex flex-col gap-3.5">
            {messages.map((msg, index) => (
              <div key={index} className={`flex max-w-[88%] flex-col gap-2 ${msg.role === 'user' ? 'self-end' : 'self-start'}`}>
                <div
                  className={`px-3.5 py-2.5 rounded-2xl text-[13.5px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#16151b] text-white rounded-tr-sm'
                      : msg.isError
                        ? 'bg-red-50 border border-red-200 text-red-600 rounded-tl-sm'
                        : 'bg-white border border-black/[0.07] text-[#16151b] rounded-tl-sm shadow-xs'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.isError && (
                  <button
                    onClick={() => {
                      setIsRetrying(true);
                      handleSend();
                    }}
                    className="flex items-center gap-1 text-xs text-red-600 font-semibold self-start bg-white px-2.5 py-1 rounded-full border border-red-200"
                  >
                    <RefreshCw size={12} /> Thử lại
                  </button>
                )}
                {msg.products && msg.products.length > 0 && (
                  <div className="flex gap-2.5 overflow-x-auto pb-1 max-w-[290px]">
                    {msg.products.slice(0, 5).map((p) => (
                      <div key={p.id} className="w-[190px] shrink-0">
                        <ProductCard product={p} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="self-start bg-white border border-black/[0.07] px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-[#8e8a97] rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-[#8e8a97] rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                <span className="w-1.5 h-1.5 bg-[#8e8a97] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="p-3 bg-white border-t border-black/[0.07]">
            <div className="flex items-center gap-2 bg-[#f5f3ef] rounded-full pl-4 pr-1.5 py-1">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Hỏi món ăn, nguyên liệu..."
                className="flex-1 py-2 bg-transparent focus:outline-none text-sm text-[#16151b]"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="ux-press bg-[#119c72] text-white w-9 h-9 rounded-full flex items-center justify-center disabled:opacity-40"
              >
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={15} />}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

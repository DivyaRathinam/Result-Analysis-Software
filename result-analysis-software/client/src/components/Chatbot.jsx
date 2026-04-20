import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Paperclip, Trash2 } from "lucide-react";
import api from "../utils/api";
import toast from "react-hot-toast";

/**
 * Floating chatbot widget.
 * - Optional file upload (.txt / .md / .csv / .json) — text read in browser.
 * - Multi-turn history kept in component state (session only).
 * - Sends documentText + history to POST /api/chat.
 */
export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [docText, setDocText] = useState("");
  const [docName, setDocName] = useState("");
  const fileRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading, open]);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = [".txt", ".md", ".csv", ".json", ".log"];
    const ok = allowed.some((ext) => file.name.toLowerCase().endsWith(ext)) || file.type.startsWith("text/");
    if (!ok) {
      toast.error("Use .txt, .md, .csv, .json or .log");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Max 2MB");
      return;
    }
    const text = await file.text();
    setDocText(text);
    setDocName(file.name);
    toast.success(`Loaded ${file.name}`);
  }

  function clearDoc() {
    setDocText("");
    setDocName("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function clearChat() {
    setMessages([]);
  }

  async function send() {
    const q = input.trim();
    if (!q || loading) return;
    const next = [...messages, { role: "user", content: q }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const { data } = await api.post("/chat", { documentText: docText, messages: next });
      setMessages([...next, { role: "assistant", content: data.content || "(no response)" }]);
    } catch (err) {
      const msg = err.response?.data?.error || "Chat failed";
      toast.error(msg);
      setMessages(next);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg hover:scale-105 transition-transform flex items-center justify-center"
          title="Open chatbot"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-3rem)] bg-dark-800 border border-surface-300/20 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-surface-300/10 bg-dark-900/60">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">AI Assistant</div>
                <div className="text-[11px] text-surface-300">
                  {docName ? `📄 ${docName}` : "No document loaded"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={clearChat} title="Clear chat" className="p-1.5 text-surface-300 hover:text-white">
                <Trash2 className="w-4 h-4" />
              </button>
              <button onClick={() => setOpen(false)} title="Close" className="p-1.5 text-surface-300 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.length === 0 && (
              <div className="text-center text-sm text-surface-300 py-10">
                Ask anything about your data.<br />
                Optionally attach a text/CSV/JSON file for context.
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                  m.role === "user"
                    ? "ml-auto bg-brand-600 text-white"
                    : "mr-auto bg-dark-700 text-surface-100"
                }`}
              >
                {m.content}
              </div>
            ))}
            {loading && (
              <div className="mr-auto max-w-[85%] rounded-2xl px-3 py-2 text-sm bg-dark-700 text-surface-300">
                Thinking…
              </div>
            )}
          </div>

          {docName && (
            <div className="px-4 py-1.5 text-[11px] text-surface-300 border-t border-surface-300/10 flex items-center justify-between">
              <span>📄 {docName} · {docText.length.toLocaleString()} chars</span>
              <button onClick={clearDoc} className="text-red-400 hover:text-red-300">remove</button>
            </div>
          )}

          <div className="border-t border-surface-300/10 p-3 flex items-end gap-2 bg-dark-900/40">
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.csv,.json,.log,text/plain,text/csv,application/json"
              onChange={handleFile}
              className="hidden"
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="p-2 text-surface-300 hover:text-white"
              title="Attach text file"
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder="Ask a question…"
              className="flex-1 resize-none bg-dark-700 text-white text-sm rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500 max-h-32"
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="p-2 rounded-lg bg-brand-600 hover:bg-brand-500 disabled:opacity-40 text-white"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

'use client';

import React, { useState } from 'react';
import { useChatAdmin } from '@/hooks/use-chat-admin';
import { Paperclip, Send, X, AlertCircle } from 'lucide-react';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_SECONDS = 60; // 1 minute

function isVideoUrl(url: string) {
  return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url);
}

function isImageUrl(url: string) {
  return /\.(jpeg|jpg|gif|png|webp)(\?.*)?$/i.test(url);
}

function validateMedia(file: File): Promise<string | null> {
  if (file.type.startsWith('image/')) {
    if (file.size > MAX_IMAGE_BYTES) {
      return Promise.resolve('Ukuran foto maksimal 10 MB.');
    }
    return Promise.resolve(null);
  }
  if (file.type.startsWith('video/')) {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      const objUrl = URL.createObjectURL(file);
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(objUrl);
        if (video.duration > MAX_VIDEO_SECONDS) {
          resolve('Durasi video maksimal 1 menit (60 detik).');
        } else {
          resolve(null);
        }
      };
      video.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve('File video tidak dapat dibaca.');
      };
      video.src = objUrl;
    });
  }
  return Promise.resolve('Hanya lampiran foto (max 10 MB) atau video (max 1 menit) yang didukung.');
}

export default function ChatAdmin({ roomId = 'general' }: { roomId?: string }) {
  const {
    messages,
    inputMessage,
    setInputMessage,
    file,
    setFile,
    isConnected,
    sendMessage,
  } = useChatAdmin(roomId);

  const [fileError, setFileError] = useState('');
  const messagesContainerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = '';
    if (!selected) return;
    setFileError('');
    const err = await validateMedia(selected);
    if (err) {
      setFileError(err);
      return;
    }
    setFile(selected);
  };

  return (
    <div className="flex flex-col h-full w-full min-h-0 bg-white dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="shrink-0 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
              Live Support Chat
            </h3>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isConnected
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'
                  : 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              {isConnected ? 'Online' : 'Menghubungkan...'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono truncate">Room: {roomId}</p>
        </div>
        <span className="hidden sm:inline-flex text-[10px] font-medium text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
          Foto max 10MB · Video max 1 mnt
        </span>
      </div>

      {/* Messages */}
      <div ref={messagesContainerRef} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/70 dark:bg-slate-950/50">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 text-sm">
            Belum ada pesan dalam room ini.
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div key={idx} className={`flex flex-col ${msg.senderRole === 'ADMIN' ? 'items-end' : 'items-start'}`}>
              {msg.type === 'JOIN' || msg.type === 'LEAVE' || msg.type === 'TYPING' ? null : msg.type === 'ERROR_COOLDOWN' ? (
                <div className="self-center bg-amber-50 border border-amber-200 text-amber-800 text-xs px-3 py-1.5 rounded-full my-1 font-medium shadow-xs">
                  ⚠️ {msg.content}
                </div>
              ) : (
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 shadow-xs ${
                    msg.senderRole === 'ADMIN'
                      ? 'bg-linear-to-br from-pink-600 to-rose-500 text-white rounded-br-sm'
                      : msg.senderRole === 'AI'
                        ? 'bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/50 text-purple-950 dark:text-purple-100 rounded-bl-sm'
                        : 'bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-white rounded-bl-sm'
                  }`}
                >
                  <div
                    className={`text-[10px] font-bold mb-1 ${
                      msg.senderRole === 'ADMIN'
                        ? 'text-pink-100'
                        : msg.senderRole === 'AI'
                          ? 'text-purple-600 dark:text-purple-300'
                          : 'text-slate-400'
                    }`}
                  >
                    {msg.senderRole === 'AI' ? '🤖 Zelvira AI Assistant' : msg.senderId}
                  </div>
                  {msg.content && <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>}
                  {msg.attachmentUrl && (
                    <div className="mt-2">
                      {isImageUrl(msg.attachmentUrl) ? (
                        <a href={msg.attachmentUrl} target="_blank" rel="noreferrer">
                          <img src={msg.attachmentUrl} alt="attachment" className="max-w-xs max-h-72 rounded-xl object-cover shadow-xs" />
                        </a>
                      ) : isVideoUrl(msg.attachmentUrl) ? (
                        <video src={msg.attachmentUrl} controls className="max-w-xs max-h-72 rounded-xl shadow-xs bg-black" />
                      ) : (
                        <a href={msg.attachmentUrl} target="_blank" rel="noreferrer" className="text-xs underline flex items-center gap-1">
                          📎 Lihat Lampiran
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0 p-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
        {fileError && (
          <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 px-3 py-1.5 rounded-xl">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{fileError}</span>
          </div>
        )}
        {file && (
          <div className="flex items-center justify-between gap-2 text-xs text-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 px-3 py-1.5 rounded-xl">
            <span className="truncate font-medium">
              📎 {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
            </span>
            <button type="button" onClick={() => setFile(null)} className="text-emerald-700 hover:text-red-500">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        <div className="flex items-center gap-2">
          <input
            type="file"
            id={`chat-file-${roomId}`}
            accept="image/*,video/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <label
            htmlFor={`chat-file-${roomId}`}
            title="Lampirkan foto (max 10 MB) atau video (max 1 menit)"
            className="cursor-pointer h-10 w-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-pink-50 hover:text-pink-600 hover:border-pink-200 flex items-center justify-center text-slate-500 transition shrink-0"
          >
            <Paperclip className="h-4 w-4" />
          </label>
          <input
            type="text"
            className="flex-1 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-pink-500 transition"
            placeholder="Ketik balasan untuk pelanggan..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button
            onClick={sendMessage}
            disabled={!isConnected}
            className="h-10 px-4 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 transition shrink-0"
          >
            <Send className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Kirim</span>
          </button>
        </div>
      </div>
    </div>
  );
}

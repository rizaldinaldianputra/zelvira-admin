'use client';

import ChatAdmin from '@/components/admin/ChatAdmin';
import { MessagesSquare, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useSupportRooms } from '@/hooks/use-support-rooms';

export default function SupportChatPage() {
  const {
    selectedRoomId,
    setSelectedRoomId,
    searchTerm,
    setSearchTerm,
    filteredRooms,
  } = useSupportRooms();

  return (
    <div className="flex flex-col h-[calc(100dvh-132px)] max-h-[calc(100dvh-132px)] w-full overflow-hidden gap-3">
      <div className="shrink-0 flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-pink-500/10 flex items-center justify-center text-pink-600">
            <MessagesSquare className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight">
              Customer Support & Live Chat
            </h1>
            <p className="text-slate-500 text-xs">
              Layanan bantuan pelanggan real-time • Foto max 10 MB • Video max 1 menit
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden flex">
        {/* Room List */}
        <div className="w-72 sm:w-80 lg:w-96 shrink-0 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-950/30 min-h-0">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800 shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                placeholder="Cari pelanggan atau room..."
                className="pl-9 h-9 text-xs rounded-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-2 space-y-1">
            {filteredRooms.length === 0 ? (
              <div className="text-center p-8 text-slate-400 text-xs font-medium">
                Belum ada percakapan aktif.
              </div>
            ) : (
              filteredRooms.map((room) => {
                const active = selectedRoomId === room.roomId;
                return (
                  <button
                    key={room.id}
                    onClick={() => setSelectedRoomId(room.roomId)}
                    className={`w-full text-left p-3 rounded-xl transition-all border ${
                      active
                        ? 'bg-pink-50 border-pink-200 text-pink-900 dark:bg-pink-950/30 dark:border-pink-900 dark:text-white'
                        : 'border-transparent hover:bg-white dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {room.customerAvatar ? (
                        <img
                          src={room.customerAvatar}
                          alt={room.customerName || 'Avatar'}
                          className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                        />
                      ) : (
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                            active ? 'bg-pink-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {(room.customerName || room.roomId).substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-bold truncate text-xs sm:text-sm">
                            {room.customerName || room.roomId}
                          </span>
                          <span className="text-[10px] font-medium shrink-0 ml-1 text-slate-400">
                            {room.updatedAt ? new Date(room.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                          </span>
                        </div>
                        <div className="text-xs truncate text-slate-500 dark:text-slate-400">
                          {room.lastMessage || 'Belum ada pesan'}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
          {selectedRoomId ? (
            <ChatAdmin roomId={selectedRoomId} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-2 p-6 text-center">
              <MessagesSquare size={44} className="opacity-25" />
              <p className="font-medium text-sm">Pilih percakapan di sebelah kiri untuk mulai membalas</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, LogOut, MessageCircle } from "lucide-react";
import { CminioLogo } from "@/components/CminioLogo";
import { Condominium, UserProfile } from "@/types/minio";

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface InstagramShellProps {
  user: UserProfile;
  condo?: Condominium;
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export function InstagramShell({
  user,
  condo,
  navItems,
  activeTab,
  onSelectTab,
  onLogout,
  children,
}: InstagramShellProps) {
  const roleBadge =
    user.role === "super_admin"
      ? "Super Admin"
      : user.role === "sindico"
        ? "Síndico"
        : `Apto ${user.apartmentNumber || "---"}`;

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar Desktop estilo Instagram Web */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 md:fixed md:inset-y-0 bg-[#142d21] border-r border-white/15 p-4 justify-between z-30">
        <div className="space-y-5">
          <div className="flex items-center gap-3 px-2">
            {condo?.imageUrl ? (
              <img
                src={condo.imageUrl}
                alt={condo.name}
                className="w-11 h-11 rounded-full object-cover border-2 border-[#f4d35e]"
              />
            ) : (
              <CminioLogo size={42} />
            )}
            <div className="min-w-0">
              <h1 className="text-lg font-black tracking-wider text-[#f4f7f2] leading-none">
                C<span className="text-[#f4d35e]">MINIO</span>
              </h1>
              <p className="text-xs text-[#c2d4c8] truncate mt-1">
                {condo ? `Cond. #${condo.number} • ${condo.name}` : "Painel Global"}
              </p>
            </div>
          </div>

          <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs">
            <p className="font-semibold text-[#f4f7f2] truncate">{user.name}</p>
            <p className="text-[#f4d35e] font-medium">{roleBadge}</p>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#26533e] text-[#f4d35e] font-bold border border-[#f4d35e]/40"
                      : "text-[#e2ece5] hover:bg-white/10"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-white/10">
          {condo?.whatsappGroupUrl && (
            <a
              href={condo.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#25D366] text-[#0b2617] font-bold py-2.5 px-3 text-sm hover:brightness-105 transition"
            >
              <MessageCircle className="w-4 h-4" />
              Voltar ao Grupo WhatsApp
            </a>
          )}
          <Link
            href="/manual"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#26533e]/80 hover:bg-[#26533e] border border-[#f4d35e]/30 text-[#f4d35e] font-semibold py-2.5 px-3 text-sm transition"
          >
            <BookOpen className="w-4 h-4" />
            Manual de Uso
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 text-[#f4f7f2] py-2.5 px-3 text-sm transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>

      {/* Header Mobile estilo Instagram */}
      <header className="md:hidden sticky top-0 z-30 bg-[#142d21]/95 backdrop-blur border-b border-white/15 px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {condo?.imageUrl ? (
            <img
              src={condo.imageUrl}
              alt={condo.name}
              className="w-9 h-9 rounded-full object-cover border-2 border-[#f4d35e] shrink-0"
            />
          ) : (
            <CminioLogo size={36} />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-black tracking-wider text-base text-[#f4f7f2]">
                C<span className="text-[#f4d35e]">MINIO</span>
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#26533e] text-[#f4d35e] font-semibold">
                {roleBadge}
              </span>
            </div>
            <p className="text-[11px] text-[#c2d4c8] truncate">
              {condo ? `Cond. #${condo.number} • ${condo.name}` : "Administração"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {condo?.whatsappGroupUrl && (
            <a
              href={condo.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Voltar ao Grupo do WhatsApp"
              className="flex items-center gap-1 rounded-full bg-[#25D366] text-[#0b2617] font-bold px-2.5 py-1.5 text-xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Grupo</span>
            </a>
          )}
          <Link
            href="/manual"
            target="_blank"
            rel="noopener noreferrer"
            title="Manual de Uso"
            className="p-2 rounded-full bg-[#26533e] text-[#f4d35e] border border-[#f4d35e]/30"
          >
            <BookOpen className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={onLogout}
            title="Sair"
            className="p-2 rounded-full bg-white/10 text-[#f4f7f2] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Feed Principal Centralizado (Celular e Computador) */}
      <main className="flex-1 md:ml-64 lg:ml-72 pb-24 md:pb-10">
        <div className="max-w-2xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6">
          {children}
        </div>
      </main>

      {/* Bottom Navigation Mobile estilo Instagram */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#142d21]/95 backdrop-blur border-t border-white/15 px-1 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-lg min-w-[56px] transition cursor-pointer ${
                active ? "text-[#f4d35e]" : "text-[#c2d4c8]"
              }`}
            >
              {item.icon}
              <span className="text-[10px] font-medium truncate max-w-[68px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

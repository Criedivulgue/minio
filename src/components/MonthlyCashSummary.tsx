"use client";

import React from "react";
import { CondoDocument, PaymentRecord } from "@/types/minio";

interface MonthlyCashSummaryProps {
  payments: PaymentRecord[];
  expenses: CondoDocument[];
  monthRef: string;
}

export function MonthlyCashSummary({
  payments,
  expenses,
  monthRef,
}: MonthlyCashSummaryProps) {
  const totalIn = payments
    .filter((p) => p.status === "pago" && p.monthRef === monthRef)
    .reduce((acc, p) => acc + p.amount, 0);

  const totalOut = expenses
    .filter((d) => d.uploadedAt.startsWith(monthRef))
    .reduce((acc, d) => acc + (d.amount || 0), 0);

  const balance = totalIn - totalOut;

  return (
    <div className="chalk-card p-4 space-y-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-[#f4d35e]">
          Resumo de Caixa ({monthRef})
        </h3>
        <span className="text-[11px] text-[#c2d4c8]">
          Transparência mensal
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="chalk-card-soft p-2.5">
          <p className="text-[#c2d4c8]">Entrou</p>
          <p className="font-extrabold text-sm text-emerald-300">
            R$ {totalIn.toFixed(2)}
          </p>
        </div>
        <div className="chalk-card-soft p-2.5">
          <p className="text-[#c2d4c8]">Saiu</p>
          <p className="font-extrabold text-sm text-rose-300">
            R$ {totalOut.toFixed(2)}
          </p>
        </div>
        <div className="chalk-card-soft p-2.5">
          <p className="text-[#c2d4c8]">Saldo</p>
          <p
            className={`font-extrabold text-sm ${
              balance >= 0 ? "text-[#f4d35e]" : "text-rose-300"
            }`}
          >
            R$ {balance.toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}

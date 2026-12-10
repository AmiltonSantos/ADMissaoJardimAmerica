"use client";

import { useState } from "react";
import { mascaraData } from "@/lib/mascaras";
import { dataBrParaIso, dataIsoParaBr } from "@/lib/texto";
import { inputClass, labelClass } from "./estilos";

interface Props {
  value: string;
  onChange: (value: string) => void;
  label: string;
}

export default function DatePicker({ value, onChange, label }: Props) {
  const [inputText, setInputText] = useState(() => dataIsoParaBr(value));

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const masked = mascaraData(e.target.value);
    setInputText(masked);
    // Data inexistente (ex.: 31/02) fica vazia e o passo não avança
    const iso = dataBrParaIso(masked);
    onChange(iso ?? "");
  }

  return (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        type="text"
        inputMode="numeric"
        placeholder="dd/mm/aaaa"
        value={inputText}
        onChange={handleInputChange}
        className={inputClass}
      />
    </div>
  );
}

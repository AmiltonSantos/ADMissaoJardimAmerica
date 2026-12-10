import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { lerPlanilha } from "@/lib/credencial/excel";
import { carregarFoto } from "@/lib/credencial/foto";
import { gerarFrente, gerarVerso } from "@/lib/credencial/credencial";
import { gerarPDF } from "@/lib/credencial/pdf";
import type { Registro } from "@/lib/credencial/types";

// Defina CREDENCIAL_SENHA no ambiente (.env.local / painel da hospedagem).
// O valor padrão só existe para não quebrar o deploy atual: troque assim que configurar a variável.
const SENHA = process.env.CREDENCIAL_SENHA || "admissaojardimamerica";

function senhaValida(recebida: FormDataEntryValue | null): boolean {
  if (typeof recebida !== "string") return false;
  const a = Buffer.from(recebida);
  const b = Buffer.from(SENHA);
  return a.length === b.length && timingSafeEqual(a, b);
}

const CAMPOS_TEXTO = ["nome", "cargo", "cpf", "nascimento", "batismo", "naturalidade", "emissao"] as const;

// Aceita só os campos de texto esperados; `foto` digitada nunca é usada
// (evita o servidor baixar URLs ou ler arquivos escolhidos por quem chama a API)
function registroDoFormulario(json: string): Registro | null {
  try {
    const bruto = JSON.parse(json);
    if (!bruto || typeof bruto !== "object") return null;
    const registro = { foto: "" } as Registro;
    for (const campo of CAMPOS_TEXTO) {
      registro[campo] = typeof bruto[campo] === "string" ? bruto[campo] : "";
    }
    return registro;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();

  if (!senhaValida(formData.get("senha"))) {
    return NextResponse.json({ erro: "Senha incorreta" }, { status: 401 });
  }

  const excel = formData.get("excel");
  const dados = formData.get("dados");

  let registro: Registro;

  // Dados digitados no formulário têm prioridade sobre a planilha
  if (typeof dados === "string") {
    const doFormulario = registroDoFormulario(dados);
    if (!doFormulario) {
      return NextResponse.json({ erro: "Dados do formulário inválidos" }, { status: 400 });
    }
    registro = doFormulario;
  } else if (excel instanceof File) {
    let registros: Registro[];
    try {
      registros = await lerPlanilha(Buffer.from(await excel.arrayBuffer()));
    } catch {
      return NextResponse.json({ erro: "Não foi possível ler a planilha (.xlsx)" }, { status: 400 });
    }

    if (registros.length === 0) {
      return NextResponse.json({ erro: "Planilha sem registros" }, { status: 400 });
    }

    registro = registros[0];
  } else {
    return NextResponse.json({ erro: "Campo 'excel' ou 'dados' é obrigatório" }, { status: 400 });
  }

  // Foto enviada pelo form tem prioridade sobre caminho no Excel
  let fotoBuffer: Buffer | null = null;
  const fotoUpload = formData.get("foto");
  if (fotoUpload instanceof File && fotoUpload.size > 0) {
    fotoBuffer = Buffer.from(await fotoUpload.arrayBuffer());
  } else if (registro.foto) {
    fotoBuffer = await carregarFoto(registro.foto);
  }

  const frente = await gerarFrente(registro, fotoBuffer);
  const verso = await gerarVerso(registro);
  const pdf = await gerarPDF(frente, verso);

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="credencial.pdf"',
    },
  });
}

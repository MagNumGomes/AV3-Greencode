import { Type, type TSchema } from "@sinclair/typebox";
import {
  DimensaoEficiencia, EscopoChaveApi, EstadoFisico, FormatoRelatorio,
  NivelRentabilidade, OrigemAnalise, PapelUsuario, StatusLote,
  StatusRastreamento, StatusTarefa, TipoAnalise, TipoEquipamento, TipoMovimentacao,
} from "@prisma/client";

export const VERSAO_API_PUBLICA = "1.0.0";

const UUID_EXEMPLO = "11111111-1111-4111-8111-111111111101";
const UUID_EXEMPLO_2 = "22222222-2222-4222-8222-222222222202";
const DATA_EXEMPLO = "2026-10-20T14:30:00.000Z";
const DATA_FUTURA_EXEMPLO = "2027-10-20T14:30:00.000Z";

export const texto = (maxLength = 200, description?: string, example?: string) =>
  Type.String({
    minLength: 1, maxLength, pattern: "\\S",
    ...(description ? { description } : {}),
    ...(example ? { examples: [example] } : {}),
  });
export const uuid = Type.String({
  format: "uuid",
  description: "Identificador único no formato UUID v4.",
  examples: [UUID_EXEMPLO],
});
const uuidCom = (description: string) => Type.String({ format: "uuid", description, examples: [UUID_EXEMPLO] });
export const dataHora = Type.String({
  format: "date-time",
  description: "Data e hora no padrão ISO 8601 com fuso horário.",
  examples: [DATA_EXEMPLO],
});
const dataHoraCom = (description: string, example = DATA_EXEMPLO) =>
  Type.String({ format: "date-time", description, examples: [example] });
export const versao = Type.Integer({
  minimum: 1,
  description: "Versão atual obtida em uma consulta. Uma alteração incrementa este valor (controle otimista de concorrência).",
  examples: [1],
});
const dinheiro = Type.String({
  pattern: "^\\d{1,12}(\\.\\d{1,2})?$",
  description: "Valor monetário em BRL com até duas casas decimais.",
  examples: ["1500.00"],
});
const peso = Type.String({
  pattern: "^\\d{1,9}(\\.\\d{1,3})?$",
  description: "Peso em quilogramas (kg) positivo com até três casas decimais.",
  examples: ["2.500"],
});
const objeto = { additionalProperties: false } as const;

export const CabecalhosApiPublica = Type.Object({
  "x-api-version": Type.Optional(Type.String({
    description: `Versão semântica solicitada para a API pública (aceita 1, 1.0 ou ${VERSAO_API_PUBLICA}).`,
    examples: [VERSAO_API_PUBLICA],
  })),
});

export const IdParams = Type.Object({
  id: uuidCom("Identificador UUID v4 do recurso."),
}, objeto);
export const CodigoParams = Type.Object({
  codigo: Type.String({
    minLength: 1, maxLength: 100, pattern: "^[A-Za-z0-9_-]+$",
    description: "Código de barras interno único do equipamento.",
    examples: ["GC-DEMO-1"],
  }),
}, objeto);
export const Paginacao = Type.Object({
  pagina: Type.Optional(Type.Integer({
    minimum: 1, maximum: 1000000, default: 1,
    description: "Número da página desejada (inicia em 1).",
    examples: [1],
  })),
  limite: Type.Optional(Type.Integer({
    minimum: 1, maximum: 100, default: 20,
    description: "Quantidade máxima de registros retornados por página (1 a 100).",
    examples: [20],
  })),
}, objeto);
export const Periodo = Type.Object({
  inicio: dataHoraCom("Data/hora inicial obrigatória do período de consulta (ISO 8601)."),
  fim: dataHoraCom("Data/hora final obrigatória do período de consulta (ISO 8601).", DATA_FUTURA_EXEMPLO),
}, objeto);
export const PeriodoOpcional = Type.Object({
  inicio: Type.Optional(dataHoraCom("Data/hora inicial opcional do filtro de período (ISO 8601).")),
  fim: Type.Optional(dataHoraCom("Data/hora final opcional do filtro de período (ISO 8601).", DATA_FUTURA_EXEMPLO)),
}, objeto);

const exemploContratoEntrada = {
  dataAssinatura: DATA_EXEMPLO,
  dataVencimento: DATA_FUTURA_EXEMPLO,
  clausulas: ["Coleta de resíduos eletrônicos", "Rastreabilidade por equipamento"],
  valorMensal: "1500.50",
  renovacaoAutomatica: true,
};

export const ContratoEntrada = Type.Object({
  dataAssinatura: dataHoraCom("Data/hora de assinatura do contrato (ISO 8601)."),
  dataVencimento: dataHoraCom("Data/hora de vencimento do contrato (ISO 8601).", DATA_FUTURA_EXEMPLO),
  clausulas: Type.Array(texto(2000, "Texto descritivo de uma cláusula contratual."), {
    maxItems: 100,
    description: "Lista de cláusulas comerciais do contrato.",
  }),
  valorMensal: dinheiro,
  renovacaoAutomatica: Type.Optional(Type.Boolean({ description: "Indica se o contrato possui renovação automática." })),
}, { ...objeto, examples: [exemploContratoEntrada] });

export const ContratoCriacao = Type.Object({
  ...ContratoEntrada.properties,
  versao,
}, { ...objeto, examples: [{ ...exemploContratoEntrada, versao: 1 }] });

export const ContratoRenovacao = Type.Object({
  versao,
  dataVencimento: dataHoraCom("Nova data/hora de vencimento do contrato (ISO 8601).", DATA_FUTURA_EXEMPLO),
}, { ...objeto, examples: [{ versao: 1, dataVencimento: DATA_FUTURA_EXEMPLO }] });

const camposOrganizacao = {
  razaoSocial: texto(200, "Razão social da organização cliente ou cooperativa.", "Circular Tecnologia Ltda."),
  inscricaoEstadual: Type.Optional(Type.String({
    maxLength: 30,
    description: "Inscrição estadual (opcional).",
    examples: ["123456789012"],
  })),
  enderecoCompleto: texto(500, "Endereço completo da sede da organização.", "Rua da Economia Circular, 100 — São Paulo/SP"),
  telefone: texto(30, "Telefone comercial de contato.", "11999990000"),
  email: Type.String({
    format: "email", maxLength: 254,
    description: "E-mail principal de contato da organização.",
    examples: ["contato@circular.example"],
  }),
};

const exemploOrganizacaoEntrada = {
  razaoSocial: "Circular Tecnologia Ltda.",
  cnpj: "11.222.333/0001-81",
  enderecoCompleto: "Rua da Economia Circular, 100 — São Paulo/SP",
  telefone: "11999990000",
  email: "contato@circular.example",
  contrato: exemploContratoEntrada,
};

export const OrganizacaoEntrada = Type.Object({
  ...camposOrganizacao,
  cnpj: Type.String({
    minLength: 14, maxLength: 18,
    description: "CNPJ válido (com ou sem máscara; normalizado para 14 dígitos).",
    examples: ["11.222.333/0001-81"],
  }),
  contrato: Type.Optional(ContratoEntrada),
}, { ...objeto, examples: [exemploOrganizacaoEntrada] });

export const OrganizacaoAlteracao = Type.Object({
  ...Type.Partial(Type.Object(camposOrganizacao)).properties,
  versao,
  ativo: Type.Optional(Type.Boolean({ description: "Define se a organização permanece ativa." })),
}, { ...objeto, minProperties: 2, examples: [{ versao: 1, telefone: "11988887777", ativo: true }] });

export const OrganizacaoFiltro = Type.Object({
  ...Paginacao.properties,
  ativo: Type.Optional(Type.Boolean({ description: "Filtra organizações ativas (true) ou inativas (false)." })),
}, objeto);

const exemploEquipamentoEntrada = {
  codigoBarrasInterno: "GC-PARCEIRO-01",
  tipo: "NOTEBOOK",
  marca: "Dell",
  modelo: "Latitude 5420",
  anoFabricacao: 2023,
  estadoFisico: "USADO_MODERADO",
  pesoQuilogramas: "1.850",
};

export const EquipamentoEntrada = Type.Object({
  codigoBarrasInterno: Type.Optional(Type.String({
    minLength: 1, maxLength: 100, pattern: "^[A-Za-z0-9_-]+$",
    description: "Código de barras interno opcional (gerado automaticamente no padrão GC-<uuid> quando omitido).",
    examples: ["GC-PARCEIRO-01"],
  })),
  tipo: Type.Enum(TipoEquipamento, { description: "Categoria tecnológica do equipamento eletrônico." }),
  marca: texto(100, "Fabricante ou marca do equipamento.", "Dell"),
  modelo: texto(100, "Modelo comercial do equipamento.", "Latitude 5420"),
  anoFabricacao: Type.Integer({
    minimum: 1900, maximum: 9999,
    description: "Ano de fabricação do equipamento (não pode ser futuro).",
    examples: [2023],
  }),
  estadoFisico: Type.Enum(EstadoFisico, { description: "Condição física avaliada na entrada ou inspeção." }),
  pesoQuilogramas: peso,
  valorRecuperado: Type.Optional(dinheiro),
}, { ...objeto, examples: [exemploEquipamentoEntrada] });

export const LoteEntrada = Type.Object({
  organizacaoId: uuidCom("UUID da organização remetente com contrato vigente."),
  dataEntrada: dataHoraCom("Data/hora de recebimento do lote (últimos 90 dias até o instante atual)."),
  notaFiscal: texto(100, "Número da nota fiscal vinculada ao recebimento.", "NF-2026-001"),
  transportadora: texto(200, "Nome da transportadora responsável pela entrega.", "Transporte Circular"),
  observacoes: Type.Optional(Type.String({ maxLength: 2000, description: "Observações operacionais opcionais do lote." })),
  equipamentos: Type.Optional(Type.Array(EquipamentoEntrada, { maxItems: 100, description: "Lista opcional de até 100 equipamentos recebidos atomicamente." })),
}, {
  ...objeto,
  examples: [{
    organizacaoId: UUID_EXEMPLO,
    dataEntrada: DATA_EXEMPLO,
    notaFiscal: "NF-2026-001",
    transportadora: "Transporte Circular",
    observacoes: "Lote recebido com conferência física.",
    equipamentos: [exemploEquipamentoEntrada],
  }],
});

export const LoteParceiroEntrada = Type.Object({
  dataEntrada: dataHoraCom("Data/hora de envio/entrada do lote (últimos 90 dias até o instante atual)."),
  notaFiscal: texto(100, "Número da nota fiscal do lote submetido pelo parceiro.", "NF-PARCEIRO-01"),
  transportadora: texto(200, "Transportadora responsável pela logística reversa.", "Logística Parceira"),
  observacoes: Type.Optional(Type.String({ maxLength: 2000, description: "Observações complementares do parceiro." })),
  equipamentos: Type.Optional(Type.Array(EquipamentoEntrada, { maxItems: 100, description: "Lista opcional de até 100 equipamentos vinculados ao lote." })),
}, {
  ...objeto,
  examples: [{
    dataEntrada: DATA_EXEMPLO,
    notaFiscal: "NF-PARCEIRO-01",
    transportadora: "Logística Parceira",
    equipamentos: [exemploEquipamentoEntrada],
  }],
});

export const AdicionarEquipamentos = Type.Object({
  versao,
  equipamentos: Type.Array(EquipamentoEntrada, {
    minItems: 1, maxItems: 100,
    description: "Lista de 1 a 100 novos equipamentos a adicionar ao lote ainda em RECEBIDO.",
  }),
}, { ...objeto, examples: [{ versao: 1, equipamentos: [exemploEquipamentoEntrada] }] });

export const LoteStatus = Type.Object({
  versao,
  status: Type.Enum(StatusLote, { description: "Próxima etapa sequencial válida do processamento do lote." }),
  justificativa: texto(2000, "Justificativa operacional registrada na movimentação dos equipamentos.", "Início da triagem técnica na bancada 2."),
}, { ...objeto, examples: [{ versao: 1, status: "EM_TRIAGEM", justificativa: "Início da triagem técnica na bancada 2." }] });

export const EquipamentoStatus = Type.Object({
  versao,
  status: Type.Enum(StatusRastreamento, { description: "Novo status de rastreamento permitido pela máquina de estados." }),
  justificativa: texto(2000, "Motivo técnico da mudança de status.", "Destinado para reaproveitamento de componentes."),
  valorRecuperado: Type.Optional(dinheiro),
}, { ...objeto, examples: [{ versao: 2, status: "PECAS_REAPROVEITADAS", justificativa: "Destinado para reaproveitamento de componentes.", valorRecuperado: "320.00" }] });

export const EquipamentoEstado = Type.Object({
  versao,
  estadoFisico: Type.Enum(EstadoFisico, { description: "Novo estado físico após inspeção técnica." }),
  justificativa: Type.Optional(texto(2000, "Obrigatória quando houver rebaixamento de duas ou mais categorias.", "Placa-mãe oxidada detectada na triagem.")),
}, { ...objeto, examples: [{ versao: 2, estadoFisico: "DANIFICADO_LEVE", justificativa: "Placa-mãe oxidada detectada na triagem." }] });

export const MovimentacaoEntrada = Type.Object({
  versao,
  destino: texto(200, "Nova localização física interna do equipamento.", "Bancada de Desmonte 03"),
  justificativa: texto(2000, "Justificativa da movimentação física.", "Transferência para desmonte controlado."),
}, { ...objeto, examples: [{ versao: 2, destino: "Bancada de Desmonte 03", justificativa: "Transferência para desmonte controlado." }] });

export const LoteFiltro = Type.Object({
  ...Paginacao.properties,
  organizacaoId: Type.Optional(uuidCom("Filtra lotes por UUID da organização.")),
  status: Type.Optional(Type.Enum(StatusLote, { description: "Filtra lotes pelo status de processamento." })),
  inicio: Type.Optional(dataHoraCom("Data/hora inicial de entrada do lote (ISO 8601).")),
  fim: Type.Optional(dataHoraCom("Data/hora final de entrada do lote (ISO 8601).", DATA_FUTURA_EXEMPLO)),
}, objeto);

export const LoteParceiroFiltro = Type.Object({
  ...Paginacao.properties,
  status: Type.Optional(Type.Enum(StatusLote, { description: "Filtra os lotes do parceiro pelo status de processamento." })),
  inicio: Type.Optional(dataHoraCom("Data/hora inicial de entrada do lote (ISO 8601).")),
  fim: Type.Optional(dataHoraCom("Data/hora final de entrada do lote (ISO 8601).", DATA_FUTURA_EXEMPLO)),
}, objeto);

export const EquipamentoFiltro = Type.Object({
  ...Paginacao.properties,
  loteId: Type.Optional(uuidCom("Filtra equipamentos pertencentes a um lote específico.")),
  status: Type.Optional(Type.Enum(StatusRastreamento, { description: "Filtra equipamentos pelo status atual de rastreamento." })),
  codigoBarrasInterno: Type.Optional(texto(100, "Busca exata pelo código de barras interno do equipamento.", "GC-DEMO-1")),
}, objeto);

export const StatusFiltro = Type.Object({
  ...Paginacao.properties,
  status: Type.Enum(StatusRastreamento, { description: "Status de rastreamento obrigatório para o relatório." }),
}, objeto);

export const AuditoriaFiltro = Type.Object({
  ...Paginacao.properties,
  entidade: Type.Optional(texto(40, "Nome da entidade auditada (ex.: Lote, Equipamento, ChaveApi).", "Lote")),
  entidadeId: Type.Optional(uuidCom("UUID do registro auditado.")),
}, objeto);

export const LoginEntrada = Type.Object({
  usuario: texto(60, "Nome de usuário interno.", "admin"),
  senha: Type.String({ minLength: 1, maxLength: 128, description: "Senha de acesso da conta interna.", examples: ["Greencode-demo-2026!"] }),
}, { ...objeto, examples: [{ usuario: "admin", senha: "Greencode-demo-2026!" }] });

export const UsuarioEntrada = Type.Object({
  usuario: Type.String({
    pattern: "^[A-Za-z0-9._-]{3,60}$",
    description: "Identificador de login único (3 a 60 caracteres alfanuméricos, ponto, hífen ou sublinhado).",
    examples: ["auditor.externo"],
  }),
  senha: Type.String({ minLength: 10, maxLength: 128, description: "Senha forte com no mínimo 10 caracteres.", examples: ["Senha-Segura-2026!"] }),
  papel: Type.Enum(PapelUsuario, { description: "Papel RBAC atribuído ao usuário interno." }),
}, { ...objeto, examples: [{ usuario: "auditor.externo", senha: "Senha-Segura-2026!", papel: "AUDITOR" }] });

export const UsuarioAlteracao = Type.Object({
  versao,
  papel: Type.Optional(Type.Enum(PapelUsuario, { description: "Novo papel RBAC do usuário." })),
  ativo: Type.Optional(Type.Boolean({ description: "Ativa ou desativa a conta (revoga tokens anteriores)." })),
}, { ...objeto, minProperties: 2, examples: [{ versao: 1, papel: "GESTOR_ALMOXARIFADO", ativo: true }] });

export const SenhaAlteracao = Type.Object({
  versao,
  senhaAntiga: Type.String({ minLength: 1, maxLength: 128, description: "Senha atual do usuário autenticado." }),
  senhaNova: Type.String({ minLength: 10, maxLength: 128, description: "Nova senha com no mínimo 10 caracteres." }),
}, { ...objeto, examples: [{ versao: 1, senhaAntiga: "Greencode-demo-2026!", senhaNova: "Nova-Senha-Segura-2026!" }] });

// ---------- AV3: Chaves de API ----------

export const ChaveApiEntrada = Type.Object({
  parceiro: texto(200, "Nome comercial ou sistema do parceiro externo.", "Portal de Ativos Circular"),
  organizacaoId: uuidCom("UUID da organização ativa à qual a chave ficará isolada."),
  escopos: Type.Array(Type.Enum(EscopoChaveApi), {
    minItems: 1, maxItems: 10, uniqueItems: true,
    description: "Permissões contratuais concedidas à chave na API pública.",
  }),
  limitePorMinuto: Type.Optional(Type.Integer({
    minimum: 1, maximum: 10000, default: 60,
    description: "Cota máxima de requisições por minuto para esta chave (1 a 10.000; padrão 60).",
    examples: [120],
  })),
  expiraEm: Type.Optional(dataHoraCom("Data/hora futura opcional de expiração automática da chave.", DATA_FUTURA_EXEMPLO)),
}, {
  ...objeto,
  examples: [{
    parceiro: "Portal de Ativos Circular",
    organizacaoId: UUID_EXEMPLO,
    escopos: ["RASTREABILIDADE_LEITURA", "LOTES_ESCRITA", "RELATORIOS_ANALITICOS"],
    limitePorMinuto: 120,
    expiraEm: DATA_FUTURA_EXEMPLO,
  }],
});

export const ChaveApiAlteracao = Type.Object({
  versao,
  escopos: Type.Optional(Type.Array(Type.Enum(EscopoChaveApi), {
    minItems: 1, maxItems: 10, uniqueItems: true,
    description: "Novo conjunto de escopos autorizados para a chave.",
  })),
  limitePorMinuto: Type.Optional(Type.Integer({
    minimum: 1, maximum: 10000,
    description: "Nova cota máxima de requisições por minuto (1 a 10.000).",
    examples: [240],
  })),
  ativa: Type.Optional(Type.Boolean({ description: "Define se a chave está ativa (false revoga imediatamente)." })),
}, { ...objeto, minProperties: 2, examples: [{ versao: 1, limitePorMinuto: 240, ativa: true }] });

export const ChaveApiFiltro = Type.Object({
  ...Paginacao.properties,
  organizacaoId: Type.Optional(uuidCom("Filtra chaves emitidas para uma organização específica.")),
  ativa: Type.Optional(Type.Boolean({ description: "Filtra chaves ativas (true) ou revogadas (false)." })),
}, objeto);

const exemploChaveApiResposta = {
  id: UUID_EXEMPLO,
  parceiro: "Portal de Ativos Circular",
  prefixo: "gc_live_c0ffee26",
  escopos: ["RASTREABILIDADE_LEITURA", "LOTES_ESCRITA", "RELATORIOS_ANALITICOS"],
  organizacaoId: UUID_EXEMPLO_2,
  limitePorMinuto: 120,
  ativa: true,
  expiraEm: DATA_FUTURA_EXEMPLO,
  ultimoUsoEm: DATA_EXEMPLO,
  revogadaEm: null,
  criadoEm: DATA_EXEMPLO,
  criadoPorId: UUID_EXEMPLO,
  versao: 1,
};

export const ChaveApiResposta = Type.Object({
  id: uuid, parceiro: Type.String(), prefixo: Type.String(),
  escopos: Type.Array(Type.Enum(EscopoChaveApi)), organizacaoId: uuid,
  limitePorMinuto: Type.Integer(), ativa: Type.Boolean(),
  expiraEm: Type.Union([dataHora, Type.Null()]),
  ultimoUsoEm: Type.Union([dataHora, Type.Null()]),
  revogadaEm: Type.Union([dataHora, Type.Null()]),
  criadoEm: dataHora, criadoPorId: uuid, versao,
}, { examples: [exemploChaveApiResposta] });

export const ChaveApiCriadaResposta = Type.Object({
  ...ChaveApiResposta.properties,
  chave: Type.String({
    description: "Chave secreta completa; exibida apenas no momento da criação.",
    examples: ["gc_live_c0ffee26_11223344556677889900aabbccddeeff0011223344556677"],
  }),
}, {
  examples: [{
    ...exemploChaveApiResposta,
    chave: "gc_live_c0ffee26_11223344556677889900aabbccddeeff0011223344556677",
  }],
});

// ---------- AV3: Camada analítica e tarefas ----------

export const AnaliseFiltro = Type.Object({
  organizacaoId: Type.Optional(uuidCom("UUID opcional da organização para restringir o cálculo analítico.")),
  inicio: Type.Optional(dataHoraCom("Data/hora inicial opcional da janela de dados analisados (ISO 8601).")),
  fim: Type.Optional(dataHoraCom("Data/hora final opcional da janela de dados analisados (ISO 8601).", DATA_FUTURA_EXEMPLO)),
}, objeto);

export const RentabilidadeFiltro = Type.Object({
  ...AnaliseFiltro.properties,
  nivel: Type.Optional(Type.Enum(NivelRentabilidade, { description: "Nível de agregação desejado (padrão: gera todos os quatro níveis)." })),
  tipo: Type.Optional(Type.Enum(TipoEquipamento, { description: "Filtra a análise de rentabilidade para uma categoria específica." })),
}, objeto);

export const RentabilidadeParceiroFiltro = Type.Object({
  ...PeriodoOpcional.properties,
  nivel: Type.Optional(Type.Enum(NivelRentabilidade, { description: "Nível de agregação desejado (padrão: gera todos os quatro níveis)." })),
  tipo: Type.Optional(Type.Enum(TipoEquipamento, { description: "Filtra a análise de rentabilidade para uma categoria específica." })),
}, objeto);

export const HistoricoAnaliseFiltro = Type.Object({
  ...Paginacao.properties,
  tipo: Type.Optional(Type.Enum(TipoAnalise, { description: "Filtra relatórios históricos por categoria analítica." })),
  organizacaoId: Type.Optional(uuidCom("Filtra relatórios históricos por UUID da organização.")),
  inicio: Type.Optional(dataHoraCom("Data/hora inicial de geração do relatório (ISO 8601).")),
  fim: Type.Optional(dataHoraCom("Data/hora final de geração do relatório (ISO 8601).", DATA_FUTURA_EXEMPLO)),
}, objeto);

export const HistoricoAnaliseParceiroFiltro = Type.Object({
  ...Paginacao.properties,
  tipo: Type.Optional(Type.Enum(TipoAnalise, { description: "Filtra relatórios históricos do parceiro por categoria analítica." })),
  inicio: Type.Optional(dataHoraCom("Data/hora inicial de geração do relatório (ISO 8601).")),
  fim: Type.Optional(dataHoraCom("Data/hora final de geração do relatório (ISO 8601).", DATA_FUTURA_EXEMPLO)),
}, objeto);

export const IndicadorEficienciaResposta = Type.Object({
  id: uuid, relatorioId: uuid, dimensao: Type.Enum(DimensaoEficiencia), chave: Type.String(),
  lotes: Type.Integer(), esperaMediaHoras: Type.Number(), triagemMediaHoras: Type.Number(),
  totalMediaHoras: Type.Number(), totalMedianaHoras: Type.Number(),
  totalDesvioHoras: Type.Number(), totalP90Horas: Type.Number(),
});

export const IndicadorRentabilidadeResposta = Type.Object({
  id: uuid, relatorioId: uuid, nivel: Type.Enum(NivelRentabilidade),
  tipoEquipamento: Type.Enum(TipoEquipamento),
  marca: Type.Union([Type.String(), Type.Null()]),
  modelo: Type.Union([Type.String(), Type.Null()]),
  estadoFisico: Type.Union([Type.Enum(EstadoFisico), Type.Null()]),
  amostras: Type.Integer(), valorMedio: Type.String(), valorMediano: Type.String(),
  desvioPadrao: Type.String(), valorTotal: Type.String(),
});

export const ModeloVidaUtilResposta = Type.Object({
  id: uuid, relatorioId: uuid, tipoEquipamento: Type.Enum(TipoEquipamento),
  amostras: Type.Integer(),
  intercepto: Type.Union([Type.Number(), Type.Null()]),
  inclinacao: Type.Union([Type.Number(), Type.Null()]),
  r2: Type.Union([Type.Number(), Type.Null()]),
  idadeInservivelAnos: Type.Union([Type.Number(), Type.Null()]),
  confiavel: Type.Boolean(), observacao: Type.String(),
});

export const PrevisaoVidaUtilResposta = Type.Object({
  id: uuid, relatorioId: uuid, modeloId: uuid, equipamentoId: uuid,
  idadeAtualAnos: Type.Number(), vidaRemanescenteAnos: Type.Number(),
  dataPrevistaInservivel: dataHora,
  equipamento: Type.Optional(Type.Object({
    codigoBarrasInterno: Type.String(), tipo: Type.Enum(TipoEquipamento),
    marca: Type.String(), modelo: Type.String(), anoFabricacao: Type.Integer(),
    estadoFisico: Type.Enum(EstadoFisico),
  })),
});

const exemploRelatorioResumo = {
  id: UUID_EXEMPLO,
  tipo: "VIDA_UTIL",
  origem: "API_PUBLICA",
  organizacaoId: UUID_EXEMPLO_2,
  parametros: {},
  resumo: {
    equipamentosAvaliados: 4,
    equipamentosAtivosProjetados: 3,
    modelosAjustados: 1,
    modelosConfiaveisOls: 1,
    vidaRemanescenteMediaAnos: 3.25,
    equipamentosCriticosMenosDeUmAno: 1,
  },
  versaoModelo: "av3-ols-1.0",
  amostras: 4,
  duracaoMs: 18,
  geradoEm: DATA_EXEMPLO,
  solicitanteUsuarioId: null,
  solicitanteChaveApiId: UUID_EXEMPLO,
};

export const RelatorioAnaliticoResumoResposta = Type.Object({
  id: uuid, tipo: Type.Enum(TipoAnalise), origem: Type.Enum(OrigemAnalise),
  organizacaoId: Type.Union([uuid, Type.Null()]),
  parametros: Type.Unknown(), resumo: Type.Unknown(),
  versaoModelo: Type.String(), amostras: Type.Integer(), duracaoMs: Type.Integer(),
  geradoEm: dataHora,
  solicitanteUsuarioId: Type.Union([uuid, Type.Null()]),
  solicitanteChaveApiId: Type.Union([uuid, Type.Null()]),
}, { examples: [exemploRelatorioResumo] });

export const RelatorioAnaliticoResposta = Type.Object({
  ...RelatorioAnaliticoResumoResposta.properties,
  indicadoresEficiencia: Type.Optional(Type.Array(IndicadorEficienciaResposta)),
  indicadoresRentabilidade: Type.Optional(Type.Array(IndicadorRentabilidadeResposta)),
  modelosVidaUtil: Type.Optional(Type.Array(ModeloVidaUtilResposta)),
  previsoesVidaUtil: Type.Optional(Type.Array(PrevisaoVidaUtilResposta)),
}, {
  examples: [{
    ...exemploRelatorioResumo,
    indicadoresEficiencia: [],
    indicadoresRentabilidade: [],
    modelosVidaUtil: [{
      id: UUID_EXEMPLO, relatorioId: UUID_EXEMPLO, tipoEquipamento: "NOTEBOOK",
      amostras: 4, intercepto: 1.0, inclinacao: 0.85, r2: 0.98,
      idadeInservivelAnos: 5.88, confiavel: true, observacao: "Regressão OLS ajustada com 4 observações (R² = 0.98).",
    }],
    previsoesVidaUtil: [{
      id: UUID_EXEMPLO_2, relatorioId: UUID_EXEMPLO, modeloId: UUID_EXEMPLO, equipamentoId: UUID_EXEMPLO_2,
      idadeAtualAnos: 2.0, vidaRemanescenteAnos: 3.88, dataPrevistaInservivel: DATA_FUTURA_EXEMPLO,
      equipamento: { codigoBarrasInterno: "GC-DEMO-1", tipo: "NOTEBOOK", marca: "Dell", modelo: "Latitude 5420", anoFabricacao: 2024, estadoFisico: "BOM_ESTADO" },
    }],
  }],
});

export const DownloadRelatorioResposta = Type.Union([
  RelatorioAnaliticoResposta,
  Type.String({
    description: "Arquivo CSV com os registros do relatório analítico.",
    examples: ["relatorioId,geradoEm,equipamentoId,codigoBarrasInterno,tipo,marca,modelo,anoFabricacao,estadoFisico,idadeAtualAnos,vidaRemanescenteAnos,dataPrevistaInservivel\n"],
  }),
], {
  description: "Relatório analítico em JSON ou CSV conforme o formato solicitado na tarefa.",
  examples: ["relatorioId,geradoEm,equipamentoId,codigoBarrasInterno,tipo,marca,modelo,anoFabricacao,estadoFisico,idadeAtualAnos,vidaRemanescenteAnos,dataPrevistaInservivel\n"],
});

export const TarefaEntrada = Type.Object({
  tipo: Type.Enum(TipoAnalise, { description: "Tipo de relatório analítico a ser gerado em segundo plano." }),
  formato: Type.Optional(Type.Enum(FormatoRelatorio, { default: "JSON", description: "Formato do arquivo para download quando concluído (JSON ou CSV)." })),
  organizacaoId: Type.Optional(uuidCom("UUID opcional da organização a ser analisada.")),
  inicio: Type.Optional(dataHoraCom("Data/hora inicial opcional da janela de dados (ISO 8601).")),
  fim: Type.Optional(dataHoraCom("Data/hora final opcional da janela de dados (ISO 8601).", DATA_FUTURA_EXEMPLO)),
}, { ...objeto, examples: [{ tipo: "VIDA_UTIL", formato: "CSV", organizacaoId: UUID_EXEMPLO }] });

export const TarefaParceiroEntrada = Type.Object({
  tipo: Type.Enum(TipoAnalise, { description: "Tipo de relatório analítico solicitado pelo parceiro." }),
  formato: Type.Optional(Type.Enum(FormatoRelatorio, { default: "JSON", description: "Formato de exportação do relatório (JSON ou CSV)." })),
  inicio: Type.Optional(dataHoraCom("Data/hora inicial opcional do período dos dados analisados (ISO 8601).")),
  fim: Type.Optional(dataHoraCom("Data/hora final opcional do período dos dados analisados (ISO 8601).", DATA_FUTURA_EXEMPLO)),
}, { ...objeto, examples: [{ tipo: "VIDA_UTIL", formato: "CSV" }] });

export const TarefaFiltro = Type.Object({
  ...Paginacao.properties,
  status: Type.Optional(Type.Enum(StatusTarefa, { description: "Filtra tarefas assíncronas pelo estado atual na fila." })),
  tipo: Type.Optional(Type.Enum(TipoAnalise, { description: "Filtra tarefas assíncronas pelo tipo de análise." })),
}, objeto);

export const TarefaResposta = Type.Object({
  id: uuid, tipo: Type.Enum(TipoAnalise), formato: Type.Enum(FormatoRelatorio),
  status: Type.Enum(StatusTarefa),
  organizacaoId: Type.Union([uuid, Type.Null()]),
  solicitanteUsuarioId: Type.Union([uuid, Type.Null()]),
  solicitanteChaveApiId: Type.Union([uuid, Type.Null()]),
  tentativas: Type.Integer(),
  ultimoErro: Type.Union([Type.String(), Type.Null()]),
  relatorioId: Type.Union([uuid, Type.Null()]),
  criadaEm: dataHora,
  iniciadaEm: Type.Union([dataHora, Type.Null()]),
  concluidaEm: Type.Union([dataHora, Type.Null()]),
}, {
  examples: [{
    id: UUID_EXEMPLO,
    tipo: "VIDA_UTIL",
    formato: "CSV",
    status: "CONCLUIDA",
    organizacaoId: UUID_EXEMPLO_2,
    solicitanteUsuarioId: null,
    solicitanteChaveApiId: UUID_EXEMPLO,
    tentativas: 1,
    ultimoErro: null,
    relatorioId: UUID_EXEMPLO_2,
    criadaEm: DATA_EXEMPLO,
    iniciadaEm: DATA_EXEMPLO,
    concluidaEm: DATA_EXEMPLO,
  }],
});

const exemploUsuarioResposta = {
  id: UUID_EXEMPLO, usuario: "admin", papel: "ADMINISTRADOR", ativo: true, versao: 1, criadoEm: DATA_EXEMPLO,
};
export const UsuarioResposta = Type.Object({
  id: uuid, usuario: Type.String(), papel: Type.Enum(PapelUsuario), ativo: Type.Boolean(), versao, criadoEm: dataHora,
}, { examples: [exemploUsuarioResposta] });

export const LoginResposta = Type.Object({
  token: Type.String(), tipo: Type.Literal("Bearer"), expiraEm: Type.String(),
  usuario: Type.Pick(UsuarioResposta, ["id", "usuario", "papel", "versao"]),
}, {
  examples: [{
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.exemplo",
    tipo: "Bearer",
    expiraEm: "30m",
    usuario: { id: UUID_EXEMPLO, usuario: "admin", papel: "ADMINISTRADOR", versao: 1 },
  }],
});

const exemploContratoResposta = {
  ...exemploContratoEntrada,
  id: UUID_EXEMPLO,
  organizacaoId: UUID_EXEMPLO_2,
  versao: 1,
};
export const ContratoResposta = Type.Object({
  ...ContratoEntrada.properties, id: uuid, organizacaoId: uuid, versao, renovacaoAutomatica: Type.Boolean(), valorMensal: Type.String(),
}, { examples: [exemploContratoResposta] });

const exemploOrganizacaoResposta = {
  id: UUID_EXEMPLO_2,
  razaoSocial: "Circular Tecnologia Ltda.",
  cnpj: "11222333000181",
  inscricaoEstadual: "",
  enderecoCompleto: "Rua da Economia Circular, 100 — São Paulo/SP",
  telefone: "11999990000",
  email: "contato@circular.example",
  dataCadastro: DATA_EXEMPLO,
  ativo: true,
  versao: 1,
  contrato: exemploContratoResposta,
};
export const OrganizacaoResposta = Type.Object({
  ...camposOrganizacao, id: uuid, cnpj: Type.String(), dataCadastro: dataHora, ativo: Type.Boolean(), versao,
  contrato: Type.Union([ContratoResposta, Type.Null()]),
}, { examples: [exemploOrganizacaoResposta] });

const exemploMovimentacaoResposta = {
  id: UUID_EXEMPLO, sequencia: 1, equipamentoId: UUID_EXEMPLO_2, dataHora: DATA_EXEMPLO,
  tipo: "RECEBIMENTO", origem: "ENTRADA", destino: "AGUARDANDO_TRIAGEM",
  responsavelId: null, chaveApiId: UUID_EXEMPLO, responsavel: "parceiro:gc_live_c0ffee26",
  observacao: "Recebimento do equipamento no lote.", versao: 1,
};
export const MovimentacaoResposta = Type.Object({
  id: uuid, sequencia: Type.Integer(), equipamentoId: uuid, dataHora, tipo: Type.Enum(TipoMovimentacao),
  origem: Type.String(), destino: Type.String(),
  responsavelId: Type.Union([uuid, Type.Null()]),
  chaveApiId: Type.Union([uuid, Type.Null()]),
  responsavel: Type.String(), observacao: Type.String(), versao,
}, { examples: [exemploMovimentacaoResposta] });

const exemploEquipamentoResposta = {
  ...exemploEquipamentoEntrada,
  id: UUID_EXEMPLO_2,
  valorRecuperado: null,
  loteId: UUID_EXEMPLO,
  posicaoNoLote: 1,
  statusRastreamento: "AGUARDANDO_TRIAGEM",
  localizacaoAtual: "Recebimento",
  versao: 1,
  depreciacaoPercentual: 40,
};
export const EquipamentoResposta = Type.Object({
  ...EquipamentoEntrada.properties, id: uuid, codigoBarrasInterno: Type.String(), pesoQuilogramas: Type.String(),
  valorRecuperado: Type.Optional(Type.Union([Type.String(), Type.Null()])),
  loteId: uuid, posicaoNoLote: Type.Integer(), statusRastreamento: Type.Enum(StatusRastreamento), localizacaoAtual: Type.String(), versao,
  depreciacaoPercentual: Type.Optional(Type.Number()),
}, { examples: [exemploEquipamentoResposta] });

const exemploLoteResposta = {
  id: UUID_EXEMPLO, organizacaoId: UUID_EXEMPLO_2, dataEntrada: DATA_EXEMPLO,
  notaFiscal: "NF-PARCEIRO-01", transportadora: "Logística Parceira", observacoes: "",
  statusProcessamento: "RECEBIDO", versao: 1,
  equipamentos: [exemploEquipamentoResposta], pesoTotalQuilogramas: "1.850",
};
export const LoteResposta = Type.Object({
  id: uuid, organizacaoId: uuid, dataEntrada: dataHora, notaFiscal: Type.String(), transportadora: Type.String(),
  observacoes: Type.String(), statusProcessamento: Type.Enum(StatusLote), versao,
  equipamentos: Type.Optional(Type.Array(EquipamentoResposta)), pesoTotalQuilogramas: Type.Optional(Type.String()),
}, { examples: [exemploLoteResposta] });

export const RastreabilidadeResposta = Type.Object({
  ...EquipamentoResposta.properties, lote: LoteResposta, historicoMovimentacao: Type.Array(MovimentacaoResposta),
}, {
  examples: [{
    ...exemploEquipamentoResposta,
    lote: exemploLoteResposta,
    historicoMovimentacao: [exemploMovimentacaoResposta],
  }],
});

export const AuditoriaResposta = Type.Object({
  id: uuid, dataHora, operacao: Type.String(), entidade: Type.String(), entidadeId: uuid,
  dadosAntes: Type.Unknown(), dadosDepois: Type.Unknown(),
  usuarioResponsavelId: Type.Union([uuid, Type.Null()]),
  chaveApiId: Type.Union([uuid, Type.Null()]),
  versao,
}, {
  examples: [{
    id: UUID_EXEMPLO, dataHora: DATA_EXEMPLO, operacao: "CRIAR", entidade: "Lote", entidadeId: UUID_EXEMPLO_2,
    dadosAntes: null, dadosDepois: { notaFiscal: "NF-PARCEIRO-01" },
    usuarioResponsavelId: null, chaveApiId: UUID_EXEMPLO, versao: 1,
  }],
});

export const RelatorioOrganizacao = Type.Object({
  organizacao: OrganizacaoResposta, periodo: Periodo, totalLotes: Type.Integer(), totalEquipamentos: Type.Integer(),
  pesoTotalQuilogramas: Type.String(), lotes: Type.Array(LoteResposta),
}, {
  examples: [{
    organizacao: exemploOrganizacaoResposta,
    periodo: { inicio: DATA_EXEMPLO, fim: DATA_FUTURA_EXEMPLO },
    totalLotes: 1, totalEquipamentos: 1, pesoTotalQuilogramas: "1.850", lotes: [exemploLoteResposta],
  }],
});

export const RelatorioFinanceiro = Type.Object({
  periodo: Periodo, moeda: Type.Literal("BRL"), totalContratos: Type.Integer(), valorMensalTotal: Type.String(),
  criterio: Type.String(), contratos: Type.Array(ContratoResposta),
}, {
  examples: [{
    periodo: { inicio: DATA_EXEMPLO, fim: DATA_FUTURA_EXEMPLO },
    moeda: "BRL", totalContratos: 1, valorMensalTotal: "1500.50",
    criterio: "Contratos vigentes no período informado", contratos: [exemploContratoResposta],
  }],
});

const erroCom = (description: string, codigo: string, mensagem: string) => Type.Object({
  erro: Type.Object({
    codigo: Type.String({ description: "Código máquina padronizado do erro." }),
    mensagem: Type.String({ description: "Mensagem legível explicando a causa do erro." }),
  }),
  requestId: Type.String({ description: "Identificador de correlação da requisição HTTP." }),
}, {
  description,
  examples: [{ erro: { codigo, mensagem }, requestId: "req-1a2b3c" }],
});

export const ErroResposta = erroCom("Resposta padronizada de erro da API.", "ENTRADA_INVALIDA", "Os dados informados não atendem ao contrato da requisição.");

export const paginaDe = (schema: TSchema) => {
  const exemplosItem = (schema as { examples?: unknown[] }).examples;
  return Type.Object({
    dados: Type.Array(schema, { description: "Itens da página atual." }),
    total: Type.Integer({ description: "Total de registros encontrados para o filtro aplicado." }),
    pagina: Type.Integer({ description: "Página atual retornada." }),
    limite: Type.Integer({ description: "Limite de registros por página." }),
  }, exemplosItem?.length ? { examples: [{ dados: [exemplosItem[0]], total: 1, pagina: 1, limite: 20 }] } : {});
};

export type ModoAutenticacao = "jwt" | "apiKey" | "publico";

export function documentar(tag: string, summary: string, resposta: TSchema, status = 200, modo: boolean | ModoAutenticacao = false) {
  const autenticacao: ModoAutenticacao = typeof modo === "boolean" ? (modo ? "publico" : "jwt") : modo;
  const security = autenticacao === "publico" ? [] : autenticacao === "apiKey" ? [{ apiKeyAuth: [] }] : [{ bearerAuth: [] }];
  return {
    tags: [tag],
    summary,
    security,
    ...(autenticacao === "apiKey" ? { headers: CabecalhosApiPublica } : {}),
    response: {
      [status]: resposta,
      400: erroCom("Parâmetros inválidos ou versão de API incompatível.", "ENTRADA_INVALIDA", "Informe parâmetros válidos conforme a especificação OpenAPI."),
      401: erroCom("Credencial ausente, inválida, expirada ou revogada.", autenticacao === "apiKey" ? "CHAVE_API_INVALIDA" : "TOKEN_INVALIDO", autenticacao === "apiKey" ? "Informe uma chave válida no cabeçalho X-API-Key." : "Informe um token Bearer válido e não expirado."),
      403: erroCom("Permissão ou escopo insuficiente para a operação.", autenticacao === "apiKey" ? "ESCOPO_INSUFICIENTE" : "ACESSO_NEGADO", autenticacao === "apiKey" ? "A chave de API não possui permissão para esta operação." : "Seu papel não permite esta operação."),
      404: erroCom("Recurso não encontrado ou fora do escopo da organização.", "NAO_ENCONTRADO", "O recurso solicitado não foi encontrado."),
      409: erroCom("Conflito de versão otimista, duplicidade ou tarefa ainda em processamento.", "CONFLITO_VERSAO", "O registro foi alterado concorrentemente ou já existe."),
      422: erroCom("Violação de regra de negócio ou falha na geração assíncrona.", "REGRA_NEGOCIO", "A operação viola uma regra de negócio do domínio."),
      429: erroCom("Limite de taxa de requisições por minuto excedido para este cliente.", "LIMITE_REQUISICOES_EXCEDIDO", "Limite de requisições por minuto excedido. Aguarde a próxima janela."),
      500: erroCom("Erro interno inesperado do servidor.", "ERRO_INTERNO", "Não foi possível concluir a operação."),
      503: erroCom("Serviço, banco PostgreSQL ou fila assíncrona temporariamente indisponível.", "BANCO_INDISPONIVEL", "Serviço temporariamente indisponível."),
    },
  };
}

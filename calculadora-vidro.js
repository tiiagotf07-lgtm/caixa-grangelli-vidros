
const FATORES_PARA_METROS = {
  mm: 0.001,
  cm: 0.01,
  m: 1
};

function validarMedidas(valores, unidade) {
  if (!FATORES_PARA_METROS[unidade]) {
    throw new Error("Unidade inválida. Use mm, cm ou m.");
  }

  for (const valor of valores) {
    if (!Number.isFinite(valor) || valor <= 0) {
      throw new Error("As medidas e a quantidade devem ser maiores que zero.");
    }
  }
}

function calcularAreaM2(largura, altura, quantidade = 1, unidade = "mm") {
  validarMedidas([largura, altura, quantidade], unidade);

  const larguraMetros = largura * FATORES_PARA_METROS[unidade];
  const alturaMetros = altura * FATORES_PARA_METROS[unidade];

  return larguraMetros * alturaMetros * quantidade;
}

function calcularMetroLinear(comprimento, quantidade = 1, unidade = "mm") {
  validarMedidas([comprimento, quantidade], unidade);

  return comprimento * FATORES_PARA_METROS[unidade] * quantidade;
}

function calcularPerimetroLinear(
  largura,
  altura,
  quantidade = 1,
  unidade = "mm"
) {
  validarMedidas([largura, altura, quantidade], unidade);

  const larguraMetros = largura * FATORES_PARA_METROS[unidade];
  const alturaMetros = altura * FATORES_PARA_METROS[unidade];

  return 2 * (larguraMetros + alturaMetros) * quantidade;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    calcularAreaM2,
    calcularMetroLinear,
    calcularPerimetroLinear
  };
}

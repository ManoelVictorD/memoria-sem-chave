# Segurança

Para relatar vulnerabilidade, use o relato privado do GitHub neste repositório (Private Vulnerability Reporting). Não abra issue pública com detalhe explorável nem com segredo real.

Escopo: página, CLI e relatório. A ferramenta não faz rede nem explora ponte alguma; se você encontrar caminho de rede, vazamento de segredo colado ou execução de HTML do nome de servidor, isso é vulnerabilidade e queremos saber.

Resposta: confirmação em até 7 dias e correção publicada com crédito, se você quiser.

## Origem verificável da CLI e da página (29/12/2026, SSDF PS.2)

A release publica `sbom.spdx.json` com atestação de proveniência do
workflow. Verificação de quem baixa:
`gh attestation verify sbom.spdx.json --repo ManoelVictorD/memoria-sem-chave`.
Ferramenta que audita exposição alheia não pode ser ela mesma de origem
duvidosa: atestação inválida, não execute. Revisão do processo de
assinatura a cada rotação de especialistas.

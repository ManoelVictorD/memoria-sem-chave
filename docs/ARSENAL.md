# Arsenal aplicado: Memória Sem Chave

| Referência | Decisão | Evidência |
|---|---|---|
| Model Context Protocol, especificação de transporte e autenticação | Inventário por transporte e presença de credencial, sem presumir segurança do padrão | `src/lib/auditor.js` |
| OWASP, guia de segurança de APIs e de agentes de IA | Regras de autenticação, TLS, CORS e menor privilégio na memória | regras M01 a M15 |
| CVE-2026-97392, caso Prism Coder publicado em 18/12/2026 | Regra M03 de versão vulnerável e frescor com validade | `FONTE_CASO` em `src/lib/auditor.js` |
| Canarytokens, tripwire de cópia | Canário A49 no README e no modelo de ameaças, nunca acessado | workflow `canary-trava.yml` |
| CodeQL e Scorecard do GitHub | Análise estática e postura do repositório no CI | workflows |
| Princípio de zero dependência | Superfície mínima de cadeia de suprimento | `package.json` sem dependências |

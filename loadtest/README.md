# Teste de carga — 30 pessoas ao mesmo tempo (só local)

Roda contra os **emuladores** do Firebase, com o mesmo schema e as mesmas
regras de permissão de produção. Nada toca a produção, nenhuma conta real é
criada e nenhum e-mail é enviado.

```
firebase emulators:start --config firebase.loadtest.json --project demo-trackwise
node loadtest/simulate.mjs            # USAGE_SECONDS=45 por padrão
```

O que ele faz: cria 30 contas em 2 empresas (admin, gestores, financeiros,
motoristas, um intruso sem convite, um convidado tardio e um cliente novo),
faz todo mundo entrar no mesmo segundo, simula uso simultâneo por cargo,
testa o que cada perfil NÃO pode fazer e corridas (mesmo código de ativação,
hodômetro, convite, desligamento). Resultado em `loadtest/report.json`.

Os tempos medidos no emulador servem para comparar versões, não como número
de produção (o banco do emulador roda na própria máquina).

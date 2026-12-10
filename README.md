# LogFit

App mobile para registrar treinos de musculação: divisões, exercícios, séries, repetições e cargas, com o histórico sempre à mão durante o treino.

Nasceu para substituir a planilha de Excel que uso há anos para acompanhar meus treinos.

## Funcionalidades

- **Divisões de treino** (Upper, Lower, Push, Pull, Legs...) com metas por exercício: séries, faixa de repetições, aquecimento, descanso, técnica da última série e substituições
- **Registro do treino** com o resultado da última sessão ao lado de cada série
- **Sugestão de progressão**: avisa quando você bateu o topo da faixa de repetições e deve subir a carga
- **Funciona offline**: todos os dados ficam no celular (SQLite)

## Stack

- [React Native](https://reactnative.dev/) + [Expo](https://expo.dev/) (SDK 58)
- TypeScript
- [Expo Router](https://docs.expo.dev/router/introduction/) para navegação baseada em arquivos
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) para persistência local, com migrações versionadas

## Estrutura

```
src/
  app/                  # telas (cada arquivo é uma rota)
    index.tsx           # início: divisões e últimos treinos
    routine/[id].tsx    # detalhes de uma divisão
    workout/[routineId].tsx  # registro do treino
  db/
    migrations.ts       # schema do banco e versionamento
    seed.ts             # programa inicial
    queries.ts          # consultas tipadas
  theme.ts              # cores e formatadores
```

## Modelo de dados

```
exercises ─┐
           ├─< routine_exercises >── routines
           └─< set_logs >── workouts >── routines
```

## Rodando o projeto

```bash
npm install
npx expo start
```

Escaneie o QR code com o app **Expo Go** (Android/iOS).

## Roadmap

- [ ] Timer de descanso
- [ ] Importar histórico do Excel/CSV
- [ ] Gráfico de evolução e 1RM estimado por exercício
- [ ] Recordes pessoais (PRs)
- [ ] Volume semanal por grupo muscular
- [ ] Criar/editar divisões e exercícios pelo app
- [ ] RPE/RIR por série

# PetVet Agenda

Site em React (com Vite) para agendar consultas de pets. As consultas aparecem em um calendário mensal: dá para navegar entre os meses, selecionar um dia para ver os detalhes e cancelar uma consulta por ali. A página também tem uma seção de contato com telefone, e-mail e endereço. As consultas ficam salvas no navegador (localStorage), sem servidor.

Prévia: https://mkrosz.github.io/petvet-agenda/

## Como rodar
Instale as dependências com `npm install` e inicie com `npm run dev`.

Para gerar a versão final, use `npm run build`.

## Estrutura
- `index.html`: o shell da página
- `src/main.jsx`: ponto de entrada do React
- `src/App.jsx`: a agenda e o calendário (salva no navegador)
- `css/estilo.css`: o visual
- `package.json`: dependências e scripts
- `vite.config.js`: configuração do Vite
- 'README.md': Você está aqui

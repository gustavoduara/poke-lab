# Temakeria Lages · proposta de site

Versão do [Poke Lab](https://github.com/gustavoduara/poke-lab) adaptada para a Temakeria Lages (branch `temakeria`).

**É uma demonstração:** nenhum pedido é enviado nem cobrado.

## O que tem

- Camarão ao bafo em modelo 3D (gerado no Tripo a partir de imagem criada por IA, reduzido para 1.500 triângulos), com o desenho por código como reserva
- "Me surpreenda": poke sorteado dentro das regras da loja, com opção de desfazer
- Link para compartilhar o poke montado (funciona para quem tiver acesso ao site)
- Sugestões na sacola, observação por item e "Pedir de novo", guardado só no aparelho
- Cardápio completo com abas por categoria, busca e sacola ao lado
- Monte seu Poke em 3D com as opções da loja: proteína (define o preço), base, 4 complementos, molho e cortesia
- Sushi em 3D: temakis, hot rolls, combinados, uramakis, joes, niguiris e sashimi, com maçarico nos flambados
- Página inicial com o Monte seu Poke em destaque e, logo abaixo, o combinado de 48 peças servido na barca em 3D
- Fotos dos ingredientes no montador, tiradas do próprio 3D (sem foto, aparece a bolinha de cor)
- Aviso de aberto ou fechado pelo horário de Lages (18h às 23h30)
- Tela de carregamento com a marca, pedido simulado e animação da embalagem

## Antes de publicar, confirmar com a loja

- [ ] Se o camarão ao bafo vai com ou sem cauda (o modelo atual tem cauda; a foto da loja parece não ter)
- [ ] Se os termos do Tripo permitem publicar o arquivo do modelo no repositório
- [ ] Quais itens oferecer em "Que tal acrescentar?" (lista em `src/loja.ts`)
- [ ] Se as observações dos itens podem ser atendidas pela cozinha
- [ ] Autorização para usar nome, marca e cardápio
- [ ] Arquivo oficial da logo (a marca atual é desenhada por código) e fotos próprias
- [ ] Itens e preços, copiados do cardápio público em 28/11/2026
- [ ] As ilustrações em 3D são aproximadas: conferir recheios e acabamentos com a loja
- [ ] As fotos dos ingredientes são imagens do 3D, não fotos reais: trocar pelas da loja, se houver
- [ ] Quantidade de peças não informada no cardápio: o 3D mostra 10 no Hot Roll Salmão e 5 no Uramaki Flambado; o Combo Kids mostra 3 fatias para os 50g de sashimi
- [ ] Pokes prontos da casa, se houver, para voltarem como cartões
- [ ] Folgas e feriados, que o aviso de horário ainda não considera
- [ ] "Tarê de maracujá" aparece duas vezes na lista de molhos da página atual
- [ ] Adicionais pagos do poke, que ainda não estão no montador
- [ ] Taxa de entrega, hoje exibida como "a confirmar"
- [ ] Como os pedidos reais serão recebidos (sistema atual, WhatsApp ou outro)

## Celulares

- **Aparelhos muito lentos:** abaixo de 10 quadros por segundo no modo leve, o prato aparece pronto e parado, com um botão para religar as animações. `?parado` força essa situação.
- **Modo leve:** ativado em aparelhos modestos ou quando a animação fica lenta; também há um botão no rodapé.
- **Plano B:** se o 3D não abrir, aparece uma ilustração e o pedido continua funcionando.
- **Para testar:** acrescente `?fps` ao endereço para ver quadros por segundo. `?qualidade=leve` e `?sem3d` forçam cada situação.
- Para abrir no celular pela mesma rede Wi-Fi: `npm run dev -- --host` e use o endereço "Network".

## Como rodar

```bash
npm install
npm run dev
```

Depois de mudar ou acrescentar um ingrediente, refaça as fotos dele a partir do 3D (precisa do Google Chrome instalado):

```bash
npm run fotos
```

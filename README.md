# Oki Delivery · proposta de site

Versão do [Poke Lab](https://github.com/gustavoduara/poke-lab) adaptada para a Oki Delivery (branch `okiDelivery`).

**É uma demonstração:** nenhum pedido é enviado nem cobrado.

## O que tem

- "Me surpreenda": poke sorteado dentro das regras da loja, com opção de desfazer
- Link para compartilhar o poke montado (funciona para quem tiver acesso ao site)
- Sugestões na sacola, observação por item e "Pedir de novo", guardado só no aparelho
- Cardápio completo com abas por categoria, busca e sacola ao lado
- Pokes da Casa com preço fechado e montagem em 3D
- Poke montado numa caixa quadrada de papel, como a da loja, sobre uma mesa azul pintada; a parede da caixa fica meio transparente para dar para ver o que tem dentro, e a tampa com o selo fecha a caixa no fim do pedido
- Fotos tiradas do próprio 3D: os ingredientes no montador, os Pokes da Casa na caixa (cartões e capa) e os oniguiris. Sem foto, aparece o desenho
- Montador com as regras da loja: Tradicional (1 proteína, terra ou mar) ou Big Poke (2 proteínas, preço fechado), base, até 4 acompanhamentos, molho, chips e top
- Adicionais pagos com quantidade (também nos Pokes da Casa) e finalização: shoyu, hashi, wasabi e gengibre
- Oniguiri em 3D, mostrando a embalagem abrindo e a alga envolvendo o arroz
- Aviso de aberto ou fechado: terça a domingo, das 18h às 22h30
- Peças de sushi em 3D nos itens em que o desenho corresponde ao prato
- Tela de carregamento com a marca, pedido simulado e animação da embalagem

## Antes de publicar, confirmar com a loja

- [ ] Quais itens oferecer em "Que tal acrescentar?" (lista em `src/loja.ts`)
- [ ] Se as observações dos itens podem ser atendidas pela cozinha
- [ ] Autorização para usar nome, marca e cardápio
- [ ] Arquivo oficial da logo (a marca atual é desenhada por código) e fotos próprias
- [ ] As fotos dos ingredientes, dos Pokes da Casa e dos oniguiris são imagens do 3D, não fotos reais: trocar pelas da loja, se houver
- [ ] Itens e preços, copiados do cardápio público em 24/12/2026
- [ ] Acompanhamentos: a descrição fala em 3 (Tradicional) e 5 (Big), mas o pedido atual aceita até 4 nos dois
- [ ] Adicionais: conferidos no poke Terra, no Big e no Makai 2.0; confirmar nos demais. O 3D não desenha os adicionais
- [ ] Molho Coco fresh extra aparece sem preço na página e ficou de fora
- [ ] Combinados de 25 e de 48 peças: a composição escrita na página soma 24 e 40 peças
- [ ] Oniguiri Pupu (porco) saiu da página de pedidos e foi retirado daqui; confirmar se volta
- [ ] Como a embalagem do oniguiri abre de verdade; a animação é uma ilustração
- [ ] Descrição do oniguiri Salmão com cream cheese
- [ ] Folgas e feriados, que o aviso de horário ainda não considera
- [ ] Molho Bilabong: aparece nos pokes Pupu, mas não na lista do montador atual
- [ ] Opção sem base, sachês extras de shoyu e tarê, adicional de wasabi e gengibre e campo de observações ainda não estão no montador
- [ ] Patyni (hambúrguer) ficou de fora
- [ ] Taxa de entrega, hoje exibida como "a confirmar"
- [ ] Como os pedidos reais serão recebidos (sistema atual, WhatsApp ou outro)

## Celulares

- **Aparelhos muito lentos:** abaixo de 10 quadros por segundo no modo leve, o prato aparece pronto e parado, com um botão para religar as animações. `?parado` força essa situação.
- **Modo leve:** ativado em aparelhos modestos ou quando a animação fica lenta; também há um botão no rodapé.
- **Plano B:** se o 3D não abrir, aparece uma foto ou ilustração e o pedido continua funcionando.
- **Para testar:** acrescente `?fps` ao endereço para ver quadros por segundo. `?qualidade=leve` e `?sem3d` forçam cada situação.
- Para abrir no celular pela mesma rede Wi-Fi: `npm run dev -- --host` e use o endereço "Network".

## Como rodar

```bash
npm install
npm run dev
```

Depois de mudar ou acrescentar um ingrediente, um Poke da Casa ou um oniguiri, refaça as fotos a partir do 3D (precisa do Google Chrome instalado):

```bash
npm run fotos
```

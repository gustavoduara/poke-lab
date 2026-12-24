# Poke Lab

Site de um restaurante de poke com um montador de bowl: a pessoa escolhe cada ingrediente e vê o pedido sendo montado. O objetivo é que essa montagem aconteça em **3D**.

## Situação atual

- [x] Base do projeto (React, TypeScript e Vite)
- [x] Cardápio com limite por etapa e cálculo do preço
- [x] Bowl em 3D de plástico transparente que gira (arraste para ver de outros ângulos)
- [x] Bases em 3D: arroz gohan, arroz integral e mix de folhas
- [x] Proteínas em 3D: salmão, atum, camarão e tofu
- [x] Complementos em 3D: manga, abacate, pepino, edamame, cenoura e repolho roxo
- [x] Molhos em 3D: shoyu, tarê e maionese spicy
- [x] Crocantes em 3D: gergelim, nori e couve crispy
- [x] Animação: ingredientes caindo no bowl e molho sendo despejado
- [x] Clique no pote para separar as camadas na vertical, com o nome de cada ingrediente
- [x] Giro livre com o mouse e tampa fechando o poke ao ir para o carrinho
- [x] Formas e texturas próprias, feitas por código, para salmão, atum, camarão, tofu, manga, arroz e folhas
- [x] Modelos 3D detalhados para todos os ingredientes e peças de sushi
- [x] Páginas do restaurante: início, cardápio, montador e sobre
- [x] Página inicial com pokes prontos que se montam em 3D e podem ser personalizados
- [x] Carrinho com quantidades, salvo no navegador
- [x] Finalização do pedido (simulada): entrega ou retirada, forma de pagamento e confirmação
- [x] Animação do pedido finalizado, feita com Remotion, com o poke montado dentro da embalagem
- [x] Bisnaga em 3D aplicando o molho
- [x] Sushi: peças avulsas e combinados em 3D, com maçarico animado
- [x] Tela de carregamento com a logo e círculo de progresso
- [x] Fotos dos ingredientes no montador e no cardápio, tiradas do próprio 3D (sem foto, aparece a bolinha de cor)

O restaurante, o cardápio e os preços são fictícios. Nenhum pedido é enviado ou cobrado, e não há servidor: o carrinho fica salvo apenas no navegador.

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

import type { Recipe } from "@/types/figado";

export const BEBIDAS_RECIPES: Recipe[] = [
  {
    id: 91,
    ebookNumber: 1,
    name: "Água Aromatizada com Limão, Pepino e Hortelã",
    category: "Bebidas",
    time: 15,
    timeLabel: "~15 min",
    subtitle:
      "Receita leve e refrescante para aumentar a hidratação e substituir bebidas açucaradas no dia a dia.",
    whyGoodChoice:
      "A hidratação adequada ajuda o organismo a funcionar melhor e favorece uma rotina alimentar mais equilibrada.",
    howToConsume:
      "Pode ser consumida ao longo do dia, principalmente no lugar de refrigerantes e sucos industrializados.",
    importantCares:
      "Esta bebida não substitui tratamento médico. Para melhores resultados, associe o consumo a uma alimentação equilibrada e acompanhamento profissional.",
    emoji: "🍋",
    ingredients: [
      "500 ml de água filtrada",
      "1/2 limão em rodelas",
      "6 rodelas finas de pepino",
      "6 folhas de hortelã fresca",
      "Gelo a gosto",
    ],
    steps: [
      "Lave bem o limão, o pepino e a hortelã.",
      "Coloque todos os ingredientes em uma jarra ou copo grande.",
      "Misture delicadamente e deixe descansar por 10 a 15 minutos.",
      "Sirva gelada.",
    ],
  },
  {
    id: 92,
    ebookNumber: 2,
    name: "Chá Verde Natural sem Açúcar",
    category: "Bebidas",
    time: 10,
    timeLabel: "~10 min",
    subtitle: "Infusão simples para variar a rotina e substituir bebidas muito açucaradas.",
    whyGoodChoice:
      "Trocar bebidas açucaradas por infusões sem açúcar pode ajudar a reduzir o excesso de calorias da alimentação.",
    howToConsume: "Pode ser consumido 1 a 2 vezes ao dia, de preferência entre as refeições.",
    importantCares:
      "Contém cafeína. Pessoas sensíveis, gestantes ou quem tem orientação médica específica devem consumir com moderação.",
    emoji: "🍵",
    ingredients: ["200 ml de água", "1 colher de chá de chá verde em folhas ou 1 sachê"],
    steps: [
      "Aqueça a água sem deixar ferver intensamente.",
      "Desligue o fogo e adicione o chá verde.",
      "Deixe em infusão por 3 a 5 minutos.",
      "Coe ou retire o sachê e sirva sem açúcar.",
    ],
  },
  {
    id: 93,
    ebookNumber: 3,
    name: "Café Puro sem Açúcar",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle:
      "Uma opção simples para quem deseja evitar adoçantes e bebidas industrializadas no dia a dia.",
    whyGoodChoice:
      "Consumir o café sem açúcar ajuda a evitar calorias extras e reduz o hábito de adoçar bebidas.",
    howToConsume: "Pode ser consumido em porções moderadas, de preferência 1 a 2 xícaras ao dia.",
    importantCares:
      "Evite o excesso. Pessoas com sensibilidade à cafeína, gastrite, ansiedade ou insônia devem ter atenção ao consumo.",
    emoji: "☕",
    ingredients: ["200 ml de água quente", "1 colher de sopa rasa de café moído"],
    steps: [
      "Ferva a água.",
      "Coloque o café no coador.",
      "Despeje a água quente lentamente sobre o pó.",
      "Sirva sem açúcar.",
    ],
  },
  {
    id: 94,
    ebookNumber: 4,
    name: "Infusão de Gengibre com Limão",
    category: "Bebidas",
    time: 10,
    timeLabel: "~10 min",
    subtitle: "Bebida aromática e reconfortante, ideal para variar a hidratação com sabor natural.",
    whyGoodChoice:
      "Preparações simples com ingredientes frescos ajudam a diversificar o consumo de líquidos ao longo do dia.",
    howToConsume:
      "Pode ser consumida 1 vez ao dia, especialmente em momentos de preferência por bebidas quentes ou refrescantes.",
    importantCares:
      "Pessoas com desconforto gástrico, refluxo ou sensibilidade ao gengibre devem consumir com moderação.",
    emoji: "🍵",
    ingredients: ["250 ml de água", "3 rodelas finas de gengibre", "Suco de 1/2 limão"],
    steps: [
      "Ferva a água com o gengibre por 3 minutos.",
      "Desligue o fogo e deixe descansar por 5 minutos.",
      "Coe, adicione o suco de limão e misture.",
      "Sirva morna ou gelada, sem açúcar.",
    ],
  },
  {
    id: 95,
    ebookNumber: 5,
    name: "Água com Limão Espremido",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle: "Receita prática e acessível para aumentar a ingestão de água de forma simples.",
    whyGoodChoice:
      "Substituir bebidas adoçadas por água saborizada naturalmente pode favorecer uma rotina alimentar mais leve.",
    howToConsume: "Pode ser consumida pela manhã ou ao longo do dia, sempre sem adição de açúcar.",
    importantCares:
      "O limão é ácido. Pessoas com sensibilidade dentária, gastrite ou refluxo devem observar a tolerância individual.",
    emoji: "🍋",
    ingredients: ["300 ml de água filtrada", "Suco de 1/2 limão", "Gelo a gosto"],
    steps: [
      "Coloque a água em um copo grande.",
      "Esprema o limão e adicione o suco à água.",
      "Misture bem.",
      "Acrescente gelo e sirva em seguida.",
    ],
  },
  {
    id: 96,
    ebookNumber: 6,
    name: "Chá de Hibisco sem Açúcar",
    category: "Bebidas",
    time: 10,
    timeLabel: "~10 min",
    subtitle:
      "Infusão floral e saborosa para quem busca mais variedade no consumo de bebidas naturais.",
    whyGoodChoice:
      "Infusões sem açúcar são alternativas interessantes para diminuir o consumo de refrigerantes e bebidas industrializadas.",
    howToConsume: "Pode ser consumido quente ou gelado, em porções moderadas, ao longo do dia.",
    importantCares:
      "Pessoas com pressão baixa, gestantes ou quem usa medicação contínua devem buscar orientação profissional antes do consumo frequente.",
    emoji: "🍵",
    ingredients: ["250 ml de água", "1 colher de sopa de hibisco seco"],
    steps: [
      "Ferva a água.",
      "Desligue o fogo e adicione o hibisco seco.",
      "Deixe em infusão por 5 a 10 minutos.",
      "Coe e sirva sem açúcar.",
    ],
  },
  {
    id: 97,
    ebookNumber: 7,
    name: "Água Aromatizada com Maçã e Canela",
    category: "Bebidas",
    time: 15,
    timeLabel: "~15 min",
    subtitle: "Bebida naturalmente aromática, ótima para diversificar a hidratação sem açúcar.",
    whyGoodChoice:
      "Bebidas aromatizadas com frutas e especiarias ajudam a tornar a ingestão de água mais agradável.",
    howToConsume: "Pode ser consumida ao longo do dia como alternativa às bebidas adoçadas.",
    importantCares: "Use a bebida fresca e descarte se ficar muitas horas fora da refrigeração.",
    emoji: "🍎",
    ingredients: ["500 ml de água filtrada", "1/2 maçã fatiada", "1 pau de canela", "Gelo a gosto"],
    steps: [
      "Lave bem a maçã e corte em fatias finas.",
      "Coloque a maçã e a canela em uma jarra com a água.",
      "Adicione gelo e deixe descansar por 15 minutos.",
      "Sirva em seguida.",
    ],
  },
  {
    id: 98,
    ebookNumber: 8,
    name: "Água Aromatizada com Abacaxi e Hortelã",
    category: "Bebidas",
    time: 15,
    timeLabel: "~15 min",
    subtitle:
      "Combinação refrescante e tropical para aumentar a ingestão de líquidos no dia a dia.",
    whyGoodChoice:
      "Preparações com frutas frescas podem ajudar a reduzir o desejo por bebidas muito doces.",
    howToConsume: "Pode ser consumida ao longo do dia como substituta de bebidas industrializadas.",
    importantCares:
      "Conserve sob refrigeração e consuma no mesmo dia para melhor sabor e qualidade.",
    emoji: "🍍",
    ingredients: [
      "500 ml de água filtrada",
      "3 fatias pequenas de abacaxi",
      "6 folhas de hortelã",
      "Gelo a gosto",
    ],
    steps: [
      "Corte o abacaxi em pedaços ou fatias pequenas.",
      "Coloque o abacaxi, a hortelã e a água em uma jarra.",
      "Adicione gelo e deixe descansar por 10 a 15 minutos.",
      "Sirva gelada.",
    ],
  },
  {
    id: 99,
    ebookNumber: 9,
    name: "Água de Morango com Limão",
    category: "Bebidas",
    time: 15,
    timeLabel: "~15 min",
    subtitle: "Bebida leve e refrescante para variar a hidratação sem adicionar açúcar.",
    whyGoodChoice:
      "Bebidas aromatizadas com frutas ajudam a tornar a ingestão de água mais saborosa e agradável.",
    howToConsume: "Pode ser consumida ao longo do dia como alternativa às bebidas adoçadas.",
    importantCares:
      "Consuma de preferência no mesmo dia e mantenha sob refrigeração para melhor qualidade.",
    emoji: "🍓",
    ingredients: [
      "500 ml de água filtrada",
      "4 morangos fatiados",
      "3 rodelas de limão",
      "gelo a gosto",
      "folhas de hortelã a gosto",
    ],
    steps: [
      "Lave bem os morangos, o limão e a hortelã.",
      "Coloque os morangos e as rodelas de limão em uma jarra com a água.",
      "Adicione gelo e a hortelã.",
      "Deixe descansar por 10 a 15 minutos e sirva.",
    ],
  },
  {
    id: 100,
    ebookNumber: 10,
    name: "Bebida Natural de Maracujá sem Açúcar",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle: "Opção simples com sabor marcante para quem deseja evitar bebidas artificiais.",
    whyGoodChoice:
      "Preparar bebidas naturais em casa ajuda a controlar melhor os ingredientes e evitar excesso de açúcar.",
    howToConsume: "Pode ser consumida em porção individual, de preferência logo após o preparo.",
    importantCares:
      "Evite adoçar. Se houver orientação nutricional específica, respeite a quantidade indicada pelo profissional que acompanha você.",
    emoji: "🍊",
    ingredients: ["300 ml de água gelada", "Polpa de 1 maracujá", "Gelo a gosto"],
    steps: [
      "Retire a polpa do maracujá.",
      "Coloque a polpa e a água no liquidificador.",
      "Bata rapidamente, apenas para misturar.",
      "Coe se desejar e sirva com gelo, sem açúcar.",
    ],
  },
  {
    id: 101,
    ebookNumber: 11,
    name: "Vitamina de Mamão sem Açúcar",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle: "Opção cremosa e natural para incluir frutas no dia a dia sem adicionar açúcar.",
    whyGoodChoice:
      "Frutas combinadas com fibras ajudam a aumentar a saciedade e a tornar a refeição mais equilibrada.",
    howToConsume:
      "Pode ser consumida no café da manhã ou no lanche, de preferência logo após o preparo.",
    importantCares:
      "Use mamão maduro para melhor sabor. Se houver orientação nutricional específica, ajuste a porção conforme necessário.",
    emoji: "🥭",
    ingredients: [
      "1 xícara de mamão picado",
      "200 ml de água gelada",
      "2 colheres de sopa de aveia fina",
      "Gelo a gosto",
    ],
    steps: [
      "Coloque o mamão, a água e a aveia no liquidificador.",
      "Bata até obter uma mistura cremosa.",
      "Adicione gelo, se desejar.",
      "Sirva em seguida, sem açúcar.",
    ],
  },
  {
    id: 102,
    ebookNumber: 12,
    name: "Suco de Goiaba com Água",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle: "Bebida simples e natural para variar o consumo de frutas sem adicionar açúcar.",
    whyGoodChoice:
      "Preparar sucos com a fruta in natura ajuda a evitar excesso de açúcar presente em bebidas prontas.",
    howToConsume: "Pode ser consumida em porção individual, de preferência logo após o preparo.",
    importantCares:
      "Lave bem a fruta antes do preparo. Se as sementes causarem desconforto, coe antes de servir.",
    emoji: "🥤",
    ingredients: ["1 goiaba vermelha madura picada", "250 ml de água gelada", "Gelo a gosto"],
    steps: [
      "Lave bem a goiaba e corte em pedaços.",
      "Coloque a fruta e a água no liquidificador.",
      "Bata até misturar bem.",
      "Coe, se desejar, adicione gelo e sirva sem açúcar.",
    ],
  },
  {
    id: 103,
    ebookNumber: 13,
    name: "Vitamina Verde de Couve e Pepino",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle: "Combinação leve e refrescante para incluir vegetais na rotina sem adicionar açúcar.",
    whyGoodChoice:
      "Bebidas com vegetais frescos ajudam a diversificar o cardápio e aumentar o consumo de líquidos.",
    howToConsume:
      "Pode ser consumida no café da manhã ou entre as refeições, de preferência logo após o preparo.",
    importantCares:
      "Use folhas bem higienizadas. Pessoas com sensibilidade digestiva devem observar a tolerância individual.",
    emoji: "🥬",
    ingredients: [
      "1 folha de couve",
      "1/2 pepino pequeno em rodelas",
      "200 ml de água gelada",
      "suco de 1/2 limão",
      "gelo a gosto",
    ],
    steps: [
      "Lave bem a couve e o pepino.",
      "Coloque todos os ingredientes no liquidificador.",
      "Bata até obter uma mistura homogênea.",
      "Sirva em seguida, sem açúcar.",
    ],
  },
  {
    id: 104,
    ebookNumber: 14,
    name: "Bebida de Cenoura com Laranja",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle: "Mistura colorida e cítrica para variar as bebidas naturais do dia a dia.",
    whyGoodChoice:
      "Bebidas feitas com frutas e hortaliças frescas podem substituir opções industrializadas do dia a dia.",
    howToConsume: "Pode ser consumida em porção individual, de preferência logo após o preparo.",
    importantCares:
      "Consuma logo após o preparo para melhor sabor. Higienize bem os ingredientes antes de usar.",
    emoji: "🍊",
    ingredients: [
      "1 cenoura pequena picada",
      "suco de 2 laranjas",
      "100 ml de água gelada",
      "gelo a gosto",
    ],
    steps: [
      "Lave, descasque e pique a cenoura.",
      "Esprema as laranjas.",
      "Bata a cenoura, o suco de laranja e a água no liquidificador.",
      "Coe, se desejar, adicione gelo e sirva sem açúcar.",
    ],
  },
  {
    id: 105,
    ebookNumber: 15,
    name: "Refresco de Melancia sem Açúcar",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle: "Opção leve e refrescante para dias quentes, feita apenas com ingredientes simples.",
    whyGoodChoice:
      "Frutas com alto teor de água ajudam a tornar a hidratação mais saborosa e agradável.",
    howToConsume: "Pode ser consumida ao longo do dia, especialmente em dias mais quentes.",
    importantCares:
      "Mantenha a bebida refrigerada e consuma logo após o preparo para melhor qualidade.",
    emoji: "🍉",
    ingredients: [
      "2 xícaras de melancia picada e sem sementes",
      "100 ml de água gelada",
      "Gelo a gosto",
      "Folhas de hortelã a gosto",
    ],
    steps: [
      "Retire as sementes da melancia.",
      "Coloque a fruta e a água no liquidificador.",
      "Bata até ficar homogêneo.",
      "Sirva com gelo e hortelã, sem açúcar.",
    ],
  },
  {
    id: 106,
    ebookNumber: 16,
    name: "Vitamina de Pera com Aveia",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle: "Receita cremosa e prática para incluir frutas e fibras na rotina sem açúcar.",
    whyGoodChoice:
      "A combinação de fruta com aveia pode ajudar a aumentar a saciedade e tornar a bebida mais equilibrada.",
    howToConsume:
      "Pode ser consumida no café da manhã ou no lanche, de preferência logo após o preparo.",
    importantCares:
      "Use pera madura para melhor sabor. Ajuste a consistência com mais água, se necessário.",
    emoji: "🍐",
    ingredients: [
      "1 pera madura picada",
      "200 ml de água gelada",
      "2 colheres de sopa de aveia fina",
      "Gelo a gosto",
    ],
    steps: [
      "Lave a pera e corte em pedaços.",
      "Coloque a fruta, a água e a aveia no liquidificador.",
      "Bata até obter textura cremosa.",
      "Adicione gelo, se desejar, e sirva em seguida.",
    ],
  },
  {
    id: 107,
    ebookNumber: 17,
    name: "Chá de Camomila",
    category: "Bebidas",
    time: 10,
    timeLabel: "~10 min",
    subtitle:
      "Infusão suave e aromática para variar o consumo de bebidas naturais ao longo do dia.",
    whyGoodChoice:
      "Infusões sem açúcar ajudam a reduzir o consumo de bebidas industrializadas e adoçadas.",
    howToConsume: "Pode ser consumida morno ou gelado, em porções moderadas, ao longo do dia.",
    importantCares:
      "Pessoas com alergia a plantas da família da camomila devem evitar o consumo sem orientação profissional.",
    emoji: "🍵",
    ingredients: ["250 ml de água", "1 colher de sopa de camomila seca ou 1 sachê"],
    steps: [
      "Ferva a água.",
      "Desligue o fogo e adicione a camomila.",
      "Deixe em infusão por 5 minutos.",
      "Coe ou retire o sachê e sirva sem açúcar.",
    ],
  },
  {
    id: 108,
    ebookNumber: 18,
    name: "Chá Gelado de Limão sem Açúcar",
    category: "Bebidas",
    time: 15,
    timeLabel: "~15 min",
    subtitle:
      "Alternativa caseira e refrescante para substituir bebidas industrializadas no dia a dia.",
    whyGoodChoice:
      "Preparações caseiras sem açúcar ajudam a controlar melhor os ingredientes consumidos.",
    howToConsume:
      "Pode ser consumido gelado ao longo do dia, especialmente no lugar de refrigerantes.",
    importantCares:
      "Contém cafeína. Pessoas sensíveis devem consumir com moderação e observar a tolerância individual.",
    emoji: "🍵",
    ingredients: ["250 ml de água", "1 sachê de chá-preto", "1/2 limão em rodelas", "gelo a gosto"],
    steps: [
      "Ferva a água.",
      "Faça a infusão do chá por 3 a 5 minutos.",
      "Deixe esfriar, adicione o limão e o gelo.",
      "Sirva sem açúcar.",
    ],
  },
  {
    id: 109,
    ebookNumber: 19,
    name: "Vitamina Cremosa de Abacate",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle: "Receita cremosa e prática para variar o cardápio com uma bebida sem açúcar.",
    whyGoodChoice:
      "O abacate contém gorduras insaturadas e pode compor preparações equilibradas quando consumido com moderação.",
    howToConsume:
      "Pode ser consumida em porção moderada, de preferência no café da manhã ou no lanche.",
    importantCares:
      "Por ser mais calórica, prefira porções moderadas e ajuste o consumo conforme sua rotina alimentar.",
    emoji: "🥑",
    ingredients: [
      "1/2 abacate pequeno",
      "200 ml de água gelada",
      "suco de 1/2 limão",
      "Gelo a gosto",
    ],
    steps: [
      "Retire a polpa do abacate.",
      "Coloque a polpa, a água e o suco de limão no liquidificador.",
      "Bata até obter uma mistura cremosa.",
      "Adicione gelo e sirva sem açúcar.",
    ],
  },
  {
    id: 110,
    ebookNumber: 20,
    name: "Bebida de Kefir Natural sem Açúcar",
    category: "Bebidas",
    time: 5,
    timeLabel: "~5 min",
    subtitle: "Opção fermentada e simples para quem já utiliza kefir natural na rotina alimentar.",
    whyGoodChoice:
      "Bebidas fermentadas podem variar o cardápio e ajudar quem busca alternativas às bebidas adoçadas.",
    howToConsume:
      "Pode ser consumida em porção individual, de preferência bem gelada e logo após o preparo.",
    importantCares:
      "Mantenha o kefir sob refrigeração. Pessoas com sensibilidade a laticínios devem avaliar a tolerância individual.",
    emoji: "🥛",
    ingredients: [
      "200 ml de kefir natural",
      "100 ml de água gelada",
      "Gelo a gosto",
      "Canela em pó a gosto",
    ],
    steps: [
      "Coloque o kefir e a água em um copo ou no liquidificador.",
      "Misture ou bata rapidamente.",
      "Adicione gelo e canela, se desejar.",
      "Sirva em seguida, sem açúcar.",
    ],
  },
];

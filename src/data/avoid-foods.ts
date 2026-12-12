import type { AvoidFoodsGuide } from "@/types/figado";

export const AVOID_FOODS_GUIDE: AvoidFoodsGuide = {
  title: "Alimentos a evitar para cuidar do fígado",
  presentation:
    "Bem-vindo(a). Este guia foi criado para ajudar você a entender quais alimentos podem piorar a gordura no fígado e como fazer escolhas mais inteligentes no dia a dia. O objetivo não é gerar medo, e sim orientar de forma simples, prática e aplicável. O material é educativo e não substitui orientação médica ou nutricional; pequenas mudanças consistentes costumam trazer mais resultado do que dietas extremas, com foco em aprender a identificar excessos e melhorar a rotina alimentar.",
  howToUse: [
    "leia um tema por vez.",
    "compare o conteúdo com a sua rotina real.",
    "identifique quais alimentos aparecem com frequência no seu dia.",
    "escolha apenas 1 mudança prática por semana.",
    "repita o processo até criar consistência.",
  ],
  whatIsFattyLiver:
    "Entenda o problema: a gordura no fígado acontece quando esse órgão acumula gordura em excesso. Isso pode ocorrer por má alimentação, excesso de peso, resistência à insulina, sedentarismo e também pelo consumo de álcool. Em muitos casos, a condição evolui de forma silenciosa. Comparação visual: Fígado saudável (funciona bem e com pouca gordura) vs. Fígado com gordura (com acúmulo excessivo de gordura).",
  riskFactors: [
    "Excesso de açúcar e alimentos ultraprocessados",
    "Ganho de peso e gordura abdominal",
    "Pouca atividade física",
    "Consumo de álcool",
  ],
  commonMistakes: [
    "consumir esses alimentos todos os dias.",
    "usar 'pequenas porções' várias vezes ao longo do dia.",
    "ignorar bebidas calóricas e lanches rápidos.",
    "confiar apenas no rótulo 'fit' ou 'light'.",
  ],
  categories: [
    {
      id: "acucares-doces-e-sobremesas",
      number: 5,
      title: "Açúcares, doces e sobremesas",
      summary:
        "Um dos maiores excessos da rotina. Açúcares em excesso favorecem o aumento da gordura no fígado, especialmente quando aparecem em sobremesas, doces prontos e produtos consumidos todos os dias. O problema não está apenas no açúcar de mesa, mas também no açúcar escondido em vários alimentos.",
      foods: [
        {
          name: "Bolos, tortas e sobremesas prontas",
          reason:
            "Concentram açúcares em excesso que favorecem o aumento da gordura no fígado, especialmente quando consumidos todos os dias.",
          swap: "Frutas frescas ou assadas com canela; planejar dias específicos para a sobremesa, sem exageros.",
        },
        {
          name: "Biscoitos recheados e chocolates ao leite em excesso",
          reason:
            "Concentram açúcares em excesso (além de açúcar escondido em produtos prontos), favorecendo o aumento da gordura no fígado.",
          swap: "Pequena porção de chocolate com maior teor de cacau.",
        },
        {
          name: "Sorvetes, brigadeiros e doces caseiros frequentes",
          reason:
            "Excesso de açúcar consumido com frequência favorece o acúmulo de gordura no fígado.",
          swap: "Frutas frescas ou assadas com canela; planejar dias específicos para a sobremesa, sem exageros.",
        },
        {
          name: "Cereais açucarados e iogurtes muito adoçados",
          reason:
            "Contêm açúcar escondido que eleva o consumo diário de açúcares e favorece o aumento da gordura no fígado.",
          swap: "Iogurte natural com fruta.",
        },
      ],
      tips: [
        "Atenção ao açúcar escondido em vários alimentos industrializados e prontos, não apenas ao açúcar de mesa.",
        "Trocas mais inteligentes: frutas frescas ou assadas com canela.",
        "Trocas mais inteligentes: iogurte natural com fruta.",
        "Trocas mais inteligentes: pequena porção de chocolate com maior teor de cacau.",
        "Trocas mais inteligentes: planejar dias específicos para a sobremesa, sem exageros.",
      ],
      dailyActions: [
        "escolha 1 doce que você mais consome.",
        "reduza a frequência pela metade nesta semana.",
        "tenha uma alternativa simples já preparada em casa.",
      ],
    },
    {
      id: "refrigerantes-e-bebidas-acucaradas",
      number: 6,
      title: "Refrigerantes e bebidas açucaradas",
      summary:
        "Calorias líquidas também contam. Refrigerantes, sucos industrializados e outras bebidas açucaradas podem aumentar muito o consumo de açúcar sem gerar saciedade. Como são líquidos, costumam ser ingeridos com facilidade e em grandes quantidades.",
      foods: [
        {
          name: "Refrigerante comum",
          reason:
            "Fornece calorias líquidas e grande quantidade de açúcar sem gerar saciedade, sendo ingerido com facilidade e em grandes quantidades.",
          swap: "Água natural ao longo do dia; água com gás e limão; água saborizada com frutas e hortelã.",
        },
        {
          name: "Suco de caixinha, néctar e refresco em pó",
          reason:
            "Bebidas açucaradas que aumentam muito o consumo de açúcar sem gerar saciedade e costumam ser ingeridas em grandes quantidades.",
          swap: "Água natural ao longo do dia; água com gás e limão; água saborizada com frutas e hortelã.",
        },
        {
          name: "Chás prontos adoçados",
          reason: "Aumentam o consumo de açúcar líquido sem promover saciedade.",
          swap: "Chá sem açúcar.",
        },
        {
          name: "Energéticos e bebidas lácteas açucaradas",
          reason:
            "Concentram calorias líquidas e açúcar sem gerar saciedade, facilitando o consumo em grandes quantidades.",
          swap: "Água natural ao longo do dia; chá sem açúcar; água saborizada com frutas e hortelã.",
        },
      ],
      tips: [
        "Melhores escolhas para o dia a dia: água natural ao longo do dia.",
        "Melhores escolhas para o dia a dia: água com gás e limão.",
        "Melhores escolhas para o dia a dia: chá sem açúcar.",
        "Melhores escolhas para o dia a dia: água saborizada com frutas e hortelã.",
      ],
      dailyActions: [
        "troque 1 bebida açucarada por água hoje.",
        "leve uma garrafa com você para lembrar de beber água.",
        "se consome refrigerante todos os dias, comece diminuindo a frequência.",
      ],
    },
    {
      id: "farinhas-brancas-e-ultraprocessados",
      number: 7,
      title: "Farinhas brancas e ultraprocessados",
      summary:
        "O excesso de praticidade pode custar caro. Farinhas brancas e ultraprocessados aparecem com facilidade na rotina porque são práticos e saborosos. O problema é que muitos desses alimentos combinam carboidrato refinado, gordura ruim, sódio e aditivos, favorecendo o aumento da gordura no fígado.",
      foods: [
        {
          name: "Pão branco em excesso",
          reason:
            "Feito com farinha branca (carboidrato refinado), favorece o aumento da gordura no fígado quando consumido em excesso.",
          swap: "Versões integrais com lista de ingredientes simples; aveia, frutas, legumes, raízes e feijões.",
        },
        {
          name: "Biscoitos, bolachas e salgadinhos",
          reason:
            "Combinam carboidrato refinado, gordura ruim, sódio e aditivos, favorecendo o aumento da gordura no fígado.",
          swap: "Mais alimentos in natura e minimamente processados; lanches montados em casa.",
        },
        {
          name: "Macarrão instantâneo e refeições congeladas",
          reason:
            "Ultraprocessados que combinam carboidrato refinado, gordura ruim, sódio e aditivos, favorecendo o aumento da gordura no fígado.",
          swap: "Mais alimentos in natura e minimamente processados; aveia, frutas, legumes, raízes e feijões.",
        },
        {
          name: "Cereais matinais muito processados",
          reason:
            "Ultraprocessados com carboidrato refinado e aditivos que favorecem o aumento da gordura no fígado.",
          swap: "Aveia, frutas, versões integrais com lista de ingredientes simples.",
        },
      ],
      tips: [
        "Trocas melhores: mais alimentos in natura e minimamente processados.",
        "Trocas melhores: versões integrais com lista de ingredientes simples.",
        "Trocas melhores: aveia, frutas, legumes, raízes e feijões.",
        "Trocas melhores: lanches montados em casa.",
      ],
      dailyActions: [
        "observe quantos itens de pacote você consumiu hoje.",
        "substitua 1 lanche ultraprocessado por uma opção simples e natural.",
        "na compra da semana, escolha menos produtos de pacote.",
      ],
    },
    {
      id: "frituras-e-alimentos-muito-gordurosos",
      number: 8,
      title: "Frituras e alimentos muito gordurosos",
      summary:
        "O excesso de gordura pesa no fígado. Frituras e alimentos muito gordurosos costumam concentrar muitas calorias e podem conter grande quantidade de gordura saturada ou trans. Quando aparecem com frequência, dificultam o controle do peso e da saúde do fígado.",
      foods: [
        {
          name: "Pastel, coxinha, salgados fritos e batata frita",
          reason:
            "Frituras concentram muitas calorias e podem conter grande quantidade de gordura saturada ou trans, dificultando o controle do peso e da saúde do fígado.",
          swap: "Assados, grelhados e cozidos; air fryer como estratégia de redução de óleo; mais legumes e saladas para equilibrar a refeição.",
        },
        {
          name: "Carnes muito gordurosas, torresmo e pele de frango em excesso",
          reason:
            "Concentram muitas calorias e grande quantidade de gordura saturada, pesando no fígado e dificultando o controle do peso.",
          swap: "Carnes magras e porções moderadas (preparadas assadas, grelhadas ou cozidas).",
        },
        {
          name: "Empanados e produtos fritos prontos",
          reason:
            "Concentram muitas calorias e gorduras saturada ou trans; quando frequentes, prejudicam a saúde do fígado e o controle do peso.",
          swap: "Assados, grelhados e cozidos; air fryer como estratégia de redução de óleo.",
        },
        {
          name: "Combinações com muito molho e queijo",
          reason:
            "Elevam muito o teor calórico e de gordura saturada da refeição, dificultando o controle do peso e a saúde do fígado.",
          swap: "Mais legumes e saladas para equilibrar a refeição; grelhados e acompanhamentos mais leves.",
        },
      ],
      tips: [
        "Trocas mais leves: assados, grelhados e cozidos.",
        "Trocas mais leves: air fryer como estratégia de redução de óleo.",
        "Trocas mais leves: carnes magras e porções moderadas.",
        "Trocas mais leves: mais legumes e saladas para equilibrar a refeição.",
      ],
      dailyActions: [
        "escolha uma refeição do dia para fazer sem fritura.",
        "evite repetir o óleo ou pedir frituras por impulso.",
        "se for comer fora, prefira grelhados e acompanhamentos mais leves.",
      ],
    },
    {
      id: "embutidos-e-carnes-processadas",
      number: 9,
      title: "Embutidos e carnes processadas",
      summary:
        "Práticos, mas problemáticos. Embutidos e carnes processadas são muito consumidos pela praticidade, mas costumam ter excesso de sódio, conservantes e gordura. Isso faz com que eles não sejam boas escolhas para quem quer cuidar do fígado com mais consistência.",
      foods: [
        {
          name: "Salsicha, linguiça e bacon",
          reason:
            "Costumam ter excesso de sódio, conservantes e gordura, não sendo boas escolhas para quem quer cuidar do fígado com consistência.",
          swap: "Ovos, peixes e carnes frescas em porções adequadas; frango desfiado preparado em casa.",
        },
        {
          name: "Presunto, mortadela e salame",
          reason:
            "Embutidos ricos em sódio, conservantes e gordura, prejudicando o cuidado consistente com o fígado.",
          swap: "Frango desfiado preparado em casa; patês caseiros e recheios simples.",
        },
        {
          name: "Nuggets e carnes processadas prontas",
          reason: "Carnes processadas com excesso de sódio, conservantes e gordura.",
          swap: "Ovos, peixes e carnes frescas em porções adequadas; frango desfiado preparado em casa.",
        },
        {
          name: "Hambúrgueres ultraprocessados",
          reason:
            "Contêm excesso de sódio, conservantes e gordura, não sendo adequados para cuidar do fígado.",
          swap: "Carnes frescas em porções adequadas; planejamento de proteínas para a semana.",
        },
      ],
      tips: [
        "Opções melhores para o dia a dia: frango desfiado preparado em casa.",
        "Opções melhores para o dia a dia: ovos, peixes e carnes frescas em porções adequadas.",
        "Opções melhores para o dia a dia: patês caseiros e recheios simples.",
        "Opções melhores para o dia a dia: planejamento de proteínas para a semana.",
      ],
      dailyActions: [
        "veja quantas vezes você usa embutidos no café da manhã ou lanche.",
        "troque 1 refeição com embutido por proteína fresca nesta semana.",
        "deixe opções práticas caseiras já preparadas.",
      ],
    },
    {
      id: "bebidas-alcoolicas",
      number: 10,
      title: "Bebidas alcoólicas",
      summary:
        "Álcool e fígado não combinam. O fígado é o principal órgão responsável por metabolizar o álcool. Para quem já tem gordura no fígado, o consumo de bebidas alcoólicas tende a dificultar ainda mais a recuperação e pode favorecer inflamação e piora do quadro.",
      foods: [
        {
          name: "Cerveja, vinho, drinks e destilados",
          reason:
            "O fígado é o principal órgão responsável por metabolizar o álcool; para quem já tem gordura no fígado, o álcool dificulta ainda mais a recuperação e pode favorecer inflamação e piora do quadro. Mesmo pequenas doses frequentes ou beber apenas nos fins de semana geram impacto, além de o álcool costumar vir acompanhado de petiscos e excessos.",
          swap: "Estabelecer períodos sem álcool; trocar eventos regados a bebida por alternativas mais leves; intercalar com água e planejar o que beber no lugar.",
        },
      ],
      tips: [
        "Fique atento: cerveja, vinho, drinks e destilados também contam.",
        "Fique atento: pequenas doses frequentes podem atrapalhar o progresso.",
        "Fique atento: beber apenas nos fins de semana não significa ausência de impacto.",
        "Fique atento: álcool costuma vir acompanhado de petiscos e excessos.",
        "Estratégias para reduzir: estabeleça períodos sem álcool.",
        "Estratégias para reduzir: troque eventos regados a bebida por alternativas mais leves quando possível.",
        "Estratégias para reduzir: intercale com água e tenha um plano antes de sair.",
        "Estratégias para reduzir: se houver dificuldade, busque apoio profissional.",
      ],
      dailyActions: [
        "defina um período inicial sem álcool, mesmo que curto.",
        "planeje o que vai beber no lugar.",
        "associe essa escolha ao cuidado com sua saúde e seu fígado.",
      ],
    },
    {
      id: "fast-food-e-refeicoes-prontas",
      number: 11,
      title: "Fast food e refeições prontas",
      summary:
        "Praticidade que pode virar excesso. Fast food e refeições prontas costumam concentrar excesso de calorias, gorduras de pior qualidade, sódio, farinha refinada, molhos e porções grandes. O consumo frequente desses alimentos pode piorar a gordura no fígado e dificultar o controle do peso, aumentando o risco de outros problemas de saúde.",
      foods: [
        {
          name: "Hambúrguer, pizza, cachorro-quente e combo com fritas",
          reason:
            "Concentram excesso de calorias, gorduras de pior qualidade, sódio, farinha refinada, molhos e porções grandes, podendo piorar a gordura no fígado, dificultar o controle de peso e aumentar risco de outros problemas de saúde.",
          swap: "Grelhados, marmitas simples e pratos com salada; dividir porções grandes ou evitar combos; montar um prato mais simples e sem combo no delivery.",
        },
        {
          name: "Lasanhas, empanados e refeições congeladas prontas",
          reason:
            "Concentram excesso de calorias, gorduras de pior qualidade, sódio, farinha refinada e molhos; consumo frequente piora a gordura no fígado.",
          swap: "Opção mais caseira; marmitas simples e pratos com salada.",
        },
        {
          name: "Sanduíches com molhos, bacon e queijo em excesso",
          reason: "Somam excesso de calorias, gordura de baixa qualidade e sódio.",
          swap: "Observar e reduzir a quantidade de molhos, frituras e refrigerantes; preferir grelhados e salada.",
        },
        {
          name: "Pedidos frequentes por delivery sem equilíbrio no restante do dia",
          reason:
            "Aumentam a frequência de refeições muito calóricas e desequilibradas, piorando a gordura no fígado e o controle de peso.",
          swap: "Substituir ao menos 1 refeição da semana por opção mais caseira; se pedir fora, compensar com refeições mais leves no restante do dia.",
        },
      ],
      tips: [
        "Como fazer melhores escolhas: prefira grelhados, marmitas simples e pratos com salada.",
        "Como fazer melhores escolhas: divida porções grandes ou evite combos.",
        "Como fazer melhores escolhas: observe a quantidade de molhos, frituras e refrigerantes.",
        "Como fazer melhores escolhas: se pedir fora, compense com refeições mais leves no restante do dia.",
      ],
      dailyActions: [
        "escolha 1 refeição da semana para substituir por uma opção mais caseira.",
        "se pedir delivery, monte um prato mais simples e sem combo.",
        "observe como você se sente após refeições muito pesadas.",
      ],
    },
    {
      id: "molhos-industrializados-e-excesso-de-sodio",
      number: 12,
      title: "Molhos industrializados e excesso de sódio",
      summary:
        "Pequenos detalhes que pesam no fígado. Molhos prontos, sachês de tempero, caldos instantâneos, ketchup, maionese, molho barbecue e muitos outros condimentos industrializados podem conter excesso de sódio, açúcar e aditivos. Com o tempo, isso pode contribuir para a retenção de líquidos, piorar a qualidade da alimentação e dificultar uma dieta mais favorável à recuperação do fígado.",
      foods: [
        {
          name: "Molhos prontos para salada, maionese, ketchup e molho barbecue em grande quantidade",
          reason:
            "Podem conter excesso de sódio, açúcar e aditivos, contribuindo para retenção de líquidos, piora da qualidade alimentar e dificultando a recuperação do fígado.",
          swap: "Ervas, alho, cebola, limão e azeite para temperar; versões caseiras ou menor quantidade do molho.",
        },
        {
          name: "Temperos prontos, caldos em cubo e misturas em pó",
          reason:
            "Contêm excesso de sódio e aditivos que contribuem para retenção de líquidos e pioram a qualidade da alimentação.",
          swap: "Ervas, alho, cebola, limão e azeite; preparações caseiras.",
        },
        {
          name: "Macarrão instantâneo e refeições com sachês de tempero",
          reason: "Concentram excesso de sódio e aditivos vindos dos sachês de tempero.",
          swap: "Preparações caseiras temperadas com ervas, alho, cebola, limão e azeite.",
        },
        {
          name: "Petiscos e pratos congelados muito salgados",
          reason:
            "Excesso de sódio e aditivos que favorecem retenção de líquidos e prejudicam uma dieta favorável à recuperação do fígado.",
          swap: "Preparações caseiras com menor teor de sódio e leitura de rótulos para comparar o sódio.",
        },
      ],
      tips: [
        "Trocas e cuidados simples: use ervas, alho, cebola, limão e azeite para temperar.",
        "Trocas e cuidados simples: leia o rótulo e compare o teor de sódio.",
        "Trocas e cuidados simples: diminua a quantidade do molho antes de cortar totalmente.",
        "Trocas e cuidados simples: prefira preparações caseiras sempre que possível.",
      ],
      dailyActions: [
        "escolha 1 molho industrializado que você usa com frequência.",
        "teste uma versão caseira ou use menos quantidade hoje.",
        "prove a comida antes de adicionar mais sal ou molho.",
      ],
    },
  ],
  balancedPlate: [
    "metade do prato com legumes e verduras.",
    "uma porção de proteína magra.",
    "uma porção moderada de carboidrato simples ou integral.",
    "planejamento básico para não depender de improviso.",
  ],
  quickSwaps: [
    {
      avoid: "Sobremesas açucaradas",
      choose: "Frutas frescas no lugar de sobremesas açucaradas.",
    },
    {
      avoid: "Refrigerantes",
      choose: "Água, chá sem açúcar ou água saborizada no lugar de refrigerantes.",
    },
    {
      avoid: "Fast food frequente",
      choose: "Arroz, feijão, legumes e proteínas magras no lugar de fast food frequente.",
    },
    {
      avoid: "Ultraprocessados",
      choose:
        "Lanches com ovos, iogurte natural, castanhas ou frutas no lugar de ultraprocessados.",
    },
    {
      avoid: "Molhos industrializados",
      choose: "Temperos naturais no lugar de molhos industrializados.",
    },
  ],
  dailyStrategies: [
    "planeje compras com uma lista simples.",
    "evite ir ao mercado com fome.",
    "deixe frutas, água e lanches práticos à vista.",
    "cozinhe ou adiante parte das refeições da semana.",
    "leia rótulos dos produtos que você compra com frequência.",
    "organize sua rotina para reduzir pedidos por impulso.",
  ],
  outOfRoutineTips: [
    "volte na próxima refeição, sem culpa.",
    "evite o pensamento de 'já estraguei tudo'.",
    "observe gatilhos de fome emocional e cansaço.",
    "procure apoio profissional se sentir dificuldade em manter as mudanças.",
  ],
  conclusion:
    "Comece com um passo possível. Melhorar o fígado gorduroso não depende de perfeição nem de dietas radicais, mas de reduzir excessos, fazer escolhas alimentares mais inteligentes e manter a constância ao longo do tempo. Cada pequena mudança conta e faz diferença na saúde do seu fígado. Você consegue!",
};

import type { Pagina } from './tipos'

export const pagina: Pagina = {
  titulo: [
    "Como cuidamos da imparcialidade",
    "How we stay impartial"
  ],
  resumo: [
    [
      "Ser **imparcial** é tratar todo mundo do mesmo jeito, sem torcer por ninguém. Aqui estão as regras que o site segue, e onde você pode ver cada uma funcionando.",
      "Being **impartial** means treating everyone the same way, without rooting for anyone. Here are the rules this site follows, and where you can see each one at work."
    ]
  ],
  secoes: [
    {
      id: "promessa",
      titulo: [
        "A nossa promessa",
        "Our promise"
      ],
      resto: [
        [
          "Este site **explica** como a política funciona e **mostra dados** de quem está no poder. **Ninguém aqui diz em quem você deve votar.** Quem decide é você.",
          "This site **explains** how politics works and **shows data** about who is in power. **No one here tells you who to vote for.** That choice is yours."
        ],
        [
          "Ser imparcial não é deixar todo mundo empatado. Se uma pessoa propôs mais projetos do que outra, isso aparece, porque é fato. O que é igual para todos é a **régua**: as mesmas perguntas, o mesmo tipo de fonte e o mesmo cuidado.",
          "Being impartial does not mean making everyone come out even. If one person proposed more bills than another, that shows up, because it is a fact. What is the same for everyone is the **ruler** used to measure them: the same questions, the same kind of sources and the same care."
        ]
      ]
    },
    {
      id: "regras",
      titulo: [
        "As 8 regras que valem para todos",
        "The 8 rules that apply to everyone"
      ],
      intro: [
        [
          "Valem para o presidente, para o vereador da menor cidade e para todo mundo no meio do caminho.",
          "They apply to the President, to a city councilor in the smallest town and to everyone in between."
        ]
      ],
      itens: [
        {
          titulo: [
            "1. A mesma régua para todos",
            "1. The same ruler for everyone"
          ],
          corpo: [
            [
              "Todo mundo é medido do mesmo jeito: os mesmos campos, calculados pelo mesmo programa, com as mesmas regras.",
              "Everyone is measured the same way: the same fields, calculated by the same program, with the same rules."
            ],
            [
              "**Onde ver:**",
              "**Where to see it:**"
            ],
            {
              lista: [
                [
                  "O perfil de cada deputado federal é montado pelo mesmo programa, com as mesmas partes: quem é, o que propôs, como votou, gastos e eleições.",
                  "Every federal deputy's profile is put together by the same program, with the same parts: who they are, what they proposed, how they voted, spending and elections."
                ],
                [
                  "A profissão que aparece é, para todo mundo, a ocupação que a pessoa declarou ao TSE na candidatura mais recente.",
                  "The occupation shown is, for everyone, the one the person declared to the TSE (the electoral court) in their most recent candidacy."
                ],
                [
                  "“Mandatos anteriores” mostra só os mandatos no mesmo cargo, para todo mundo: na Câmara para deputados, no Senado para senadores e na Presidência para o presidente.",
                  "“Previous terms” shows only terms in the same office, for everyone: in the Chamber of Deputies for deputies, in the Senate for senators and in the Presidency for the President."
                ],
                [
                  "O selo “Eleito em 2026” segue a mesma regra para todos.",
                  "The “Elected in 2026” badge follows the same rule for everyone."
                ],
                [
                  "Nos mandatos anteriores, todo mundo aparece do mesmo jeito: quem foi eleito, segundo o TSE, com o partido da eleição, em ordem alfabética e sem foto. O que aconteceu durante um mandato só aparece quando é fato oficial com fonte (ex.: o impeachment de 2016, contado com as datas e as palavras da Agência Senado).",
                  "In earlier terms, everyone appears the same way: who was elected, according to the TSE, with the party they had in the election, in alphabetical order and without photos. What happened during a term only appears when it is an official fact with a source (for example, the 2016 impeachment, told with the dates and words of Agência Senado, the Senate's news agency)."
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "2. Fonte em tudo",
            "2. Sources for everything"
          ],
          corpo: [
            [
              "Cada informação mostra de onde veio. Primeiro, órgãos oficiais: Câmara, Senado, TSE, IBGE, Planalto e Diários Oficiais. Notícias só entram quando não existe fonte oficial, e só manchetes que contam o fato, sem opinião.",
              "Every piece of information shows where it came from. Official bodies come first: the Chamber of Deputies, the Senate, the TSE (Superior Electoral Court), IBGE (the national statistics institute), the Presidency and the official gazettes. News reports are used only when there is no official source, and only headlines that state the fact, without opinion."
            ],
            [
              "**Onde ver:** perto de cada informação está o link da fonte ou um botão com o número de fontes, como “3 fontes”, que abre a lista. [[dados.html|Veja de onde vêm todos os dados]].",
              "**Where to see it:** next to each piece of information there is a link to the source or a button with the number of sources, such as “3 sources”, which opens the list. [[dados.html|See where all the data comes from]]."
            ]
          ]
        },
        {
          titulo: [
            "3. Ordem neutra",
            "3. Neutral order"
          ],
          corpo: [
            [
              "As listas de pessoas ficam em ordem alfabética. A exceção é o Supremo Tribunal Federal (STF): os ministros aparecem na ordem oficial do próprio tribunal (o presidente, o vice e os outros por antiguidade, isto é, pela data da posse), nunca agrupados por quem os indicou. Não existe ranking de “melhor” ou “pior” político.",
              "Lists of people are in alphabetical order. The exception is the Federal Supreme Court (STF): its justices appear in the court's own official order (the President, the Vice President and the others by seniority, that is, by the date they took office), never grouped by who nominated them. There is no ranking of “best” or “worst” politicians."
            ],
            [
              "**Onde ver:** os 513 deputados federais, os 81 senadores e os ministérios aparecem de A a Z. Quando uma lista vai do maior para o menor, é só uma conta, como os tipos de gasto de um deputado.",
              "**Where to see it:** the 513 federal deputies, the 81 senators and the ministries are listed from A to Z. When a list goes from biggest to smallest, it is just a count, like a deputy's types of spending."
            ]
          ]
        },
        {
          titulo: [
            "4. Sem cores de partido",
            "4. No party colors"
          ],
          corpo: [
            [
              "Nenhum partido tem cor própria. Todos usam os mesmos tons neutros. Assim, nenhum chama mais atenção que os outros.",
              "No party has its own color. All of them use the same neutral shades, so none of them stands out more than the others."
            ],
            [
              "**Onde ver:** na página [[brasil.html|A política do Brasil]], as barras de todos os partidos têm a mesma cor. No desenho de cada plenário, os partidos ficam em ordem alfabética, em tons neutros que se alternam só para separar um do outro, e qualquer partido acende em amarelo quando você passa o mouse ou toca nele. Nos jogos do [[entenda.html|Mapa da Política]], os partidos são inventados e têm nome de forma: Círculo, Quadrado, Triângulo e Losango. Nenhum deles existe de verdade. Até a situação de cada proposta usa só tons neutros, sem verde nem vermelho, para nada parecer vitória ou derrota.",
              "**Where to see it:** on the [[brasil.html|Brazil's politics]] page, the bars of all parties have the same color. In the drawing of each chamber, the parties are in alphabetical order, in neutral shades that alternate only to separate one from the next, and any party lights up in yellow when you hover over it or tap it. In the games on the [[entenda.html|Politics Map]], the parties are made up and named after shapes: Circle, Square, Triangle and Diamond. None of them is a real party. Even the status of each bill uses only neutral shades, with no green or red, so nothing looks like a victory or a defeat."
            ]
          ]
        },
        {
          titulo: [
            "5. Palavras neutras",
            "5. Neutral words"
          ],
          corpo: [
            [
              "Nada de palavras que dão opinião, como “bom”, “ruim”, “polêmico” ou “importante”. Os textos do site dizem o que as coisas são e o que fazem, nunca se são boas.",
              "No words that give an opinion, like “good”, “bad”, “controversial” or “important”. The site's texts say what things are and what they do, never whether they are good."
            ],
            [
              "**Onde ver:** cada proposta aparece com o texto oficial, do jeito que foi publicado, sem comentário nosso. E a situação de cada uma aparece em poucas palavras, como “Virou lei” ou “Arquivada”. Nas [[votacoes.html|votações]], a orientação do partido aparece como um fato publicado (“Sim”, “Não” ou “liberou o voto”), sem palavras como “fiel” ou “rebelde”, e sem ranking de quem segue mais o partido. Os votos “Sim” e “Não” usam dois tons neutros (azul e laranja), sem verde nem vermelho.",
              "**Where to see it:** each bill appears with its official text, exactly as it was published, with no comment from us. And the status of each bill appears in a few words, like “Became law” or “Shelved”. In the [[votacoes.html|votes]], the party's orientation appears as a published fact (“Yes”, “No” or “left members free to vote”), with no words such as “loyal” or “rebel”, and with no ranking of who follows the party more. The votes “Yes” and “No” use two neutral shades (blue and orange), with no green or red."
            ]
          ]
        },
        {
          titulo: [
            "6. Quem fez de verdade",
            "6. Who really did it"
          ],
          corpo: [
            [
              "Separamos quem escreveu a proposta de quem só assinou junto.",
              "We separate the person who wrote a bill from the people who only signed it along with them."
            ],
            [
              "**Onde ver:** no perfil, cada proposta tem a marca “Autor principal” ou “Autora principal” (escreveu e foi o primeiro a assinar) ou “Assinou junto” (coautor). Quem só deu uma assinatura de apoio aparece à parte e não conta como autor. [[dados.html#autor|Veja quem conta como autor]].",
              "**Where to see it:** in a profile, each bill is marked “Main author” (wrote it and was the first to sign) or “Co-signed” (co-author). People who only gave a support signature are shown separately and do not count as authors. [[dados.html#autor|See who counts as an author]]."
            ]
          ]
        },
        {
          titulo: [
            "7. Números com explicação",
            "7. Numbers with context"
          ],
          corpo: [
            [
              "Um número sozinho pode enganar. Por isso, os números vêm com uma explicação.",
              "A number on its own can be misleading. That is why the numbers come with an explanation."
            ],
            [
              "**Onde ver:** nos perfis, perto dos números:",
              "**Where to see it:** in the profiles, next to the numbers:"
            ],
            {
              lista: [
                [
                  "Propor muitos projetos não quer dizer trabalhar mais ou melhor: um projeto pode ser bem simples ou muito grande.",
                  "Proposing many bills does not mean working more or better: a bill can be very simple or very big."
                ],
                [
                  "Votar “Não” não é ruim, e faltar a uma votação pode ter vários motivos, como licença ou missão oficial.",
                  "Voting “No” is not bad, and missing a vote can happen for many reasons, like being on leave or on an official mission."
                ],
                [
                  "Os gastos são os da cota oficial, uma verba para despesas do trabalho. Não é salário.",
                  "Spending comes from the official allowance, money for work expenses. It is not a salary."
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "8. Canal para corrigir",
            "8. A way to fix mistakes"
          ],
          corpo: [
            [
              "Se você achar um erro, ou algo que parece puxar para um lado, pode avisar. Cada aviso é conferido.",
              "If you find a mistake, or something that seems to take sides, you can tell us. Every report is checked."
            ],
            [
              "**Onde ver:** no rodapé de todas as páginas e mais abaixo, nesta página, em [[#avisar|Avisar um erro]].",
              "**Where to see it:** at the bottom of every page and further down this page, in [[#avisar|Report a mistake]]."
            ]
          ]
        }
      ]
    },
    {
      id: "nao-faz",
      titulo: [
        "O que este site não faz",
        "What this site does not do"
      ],
      intro: [
        [
          "Para não puxar para nenhum lado, algumas coisas ficam de fora, de propósito.",
          "To avoid taking sides, some things are left out on purpose."
        ]
      ],
      itens: [
        {
          corpo: [
            [
              "**Não diz em quem votar.** Nem para presidente, nem para vereador.",
              "**It does not tell you who to vote for.** Not for President, not for city councilor."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Não dá nota** para nenhum político.",
              "**It does not give grades** to any politician."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Não faz ranking** de melhor ou pior.",
              "**It does not rank** anyone as best or worst."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Não mostra pesquisas** de intenção de voto nem de aprovação de governo.",
              "**It does not show polls:** neither voting-intention polls nor government approval polls."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Não publica opinião.** Só fatos, com fonte.",
              "**It does not publish opinions.** Only facts, with sources."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Não usa notícias de escândalo como fonte.** A única exceção é o fato oficial que explica por que alguém está no cargo, como uma cassação: aí o site conta o que aconteceu e quem assumiu.",
              "**It does not use scandal stories as sources.** The only exception is an official fact that explains why someone is in office, like a removal from office ({{cassação}}): then the site says what happened and who took over."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Não tem patrocínio** nem impulsionamento pago (pagar para o site aparecer mais nas redes sociais).",
              "**It has no sponsors** and no paid promotion (paying for the site to show up more on social media)."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Não tem ligação com partidos.** É feito por um cidadão, como pessoa física.",
              "**It has no ties to any party.** It is made by a citizen, as a private individual."
            ]
          ]
        }
      ]
    },
    {
      id: "ia",
      titulo: [
        "O texto oficial das propostas",
        "The official text of bills"
      ],
      intro: [
        [
          "Toda proposta tem um resumo oficial, chamado ementa. O site mostra esse texto do jeito que a Casa publicou.",
          "Every bill has an official summary, called the {{ementa}}. The site shows it exactly as the legislature published it."
        ]
      ],
      itens: [
        {
          titulo: [
            "Sem reescrever",
            "We do not rewrite it"
          ],
          corpo: [
            [
              "O site não reescreve as propostas com as próprias palavras e não usa inteligência artificial para resumi-las. Assim, nenhuma opinião entra no texto: você lê o que a Casa publicou.",
              "The site does not rewrite bills in its own words, and it does not use artificial intelligence to summarize them. That way, no opinion gets into the text: you read what the legislature published (in Portuguese)."
            ]
          ]
        },
        {
          titulo: [
            "Com o link oficial",
            "With the official link"
          ],
          corpo: [
            [
              "Cada proposta tem o link para a página dela no site oficial (Câmara, Senado, Assembleia ou Câmara Municipal), onde está o texto completo. Assim, você pode conferir.",
              "Each bill has a link to its page on the official website (the Chamber of Deputies, the Senate, the state legislature or the city council), where the full text is. That way, you can check it."
            ]
          ]
        },
        {
          titulo: [
            "Palavras difíceis",
            "Hard words"
          ],
          corpo: [
            [
              "O texto oficial usa palavras de lei, como “institui” (cria), “altera” (muda) ou “veda” (proíbe). Na [[entenda.html#parte-6|parada 6 do Mapa da Política]], você aprende como nasce uma lei e o que é cada tipo de proposta.",
              "The official text uses the words of the law, like {{institui}} (creates), {{altera}} (changes) or {{veda}} (bans). At [[entenda.html#parte-6|stop 6 of the Politics Map]], you learn how a law is made and what each kind of bill is."
            ]
          ]
        }
      ],
      resto: [
        [
          "Se o texto de uma proposta parecer errado ou cortado no site, [[#avisar|veja como avisar]].",
          "If a bill's text looks wrong or cut off on the site, [[#avisar|see how to tell us]]."
        ]
      ]
    },
    {
      id: "avisar",
      titulo: [
        "Viu algo errado ou que parece puxar para um lado?",
        "Did you see something wrong, or something that seems to take sides?"
      ],
      intro: [
        [
          "Avise! Cada aviso ajuda o site a ficar mais certo e mais justo.",
          "Tell us! Every report helps the site be more accurate and fairer."
        ]
      ],
      itens: [{corpo: [["Você conta o que viu e onde viu: o nome da pessoa ou o endereço da página ajuda muito.", "You tell us what you saw and where: the person's name or the page address helps a lot."]]}, {corpo: [["O aviso é conferido com a fonte.", "We check the report against the source."]]}, {corpo: [["Se estiver errado, é corrigido. Se a informação estiver certa, ela continua, com a fonte para você conferir.", "If something is wrong, it gets fixed. If the information is right, it stays, with its source so you can check it."]]}],
      resto: [
        [
          "O formulário para avisar erros está sendo preparado e vai aparecer aqui.",
          "The form to report mistakes is being prepared and will appear here."
        ],
        {
          h3: [
            "O que acontece depois",
            "What happens next"
          ]
        }
      ]
    }
  ]
}

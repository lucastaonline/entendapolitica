import type { Pagina } from './tipos'

export const pagina: Pagina = {
  titulo: [
    "De onde vêm os dados",
    "Where the data comes from"
  ],
  resumo: [],
  secoes: [
    {
      id: "fontes",
      titulo: [
        "De onde vem cada informação",
        "Where each piece of information comes from"
      ],
      intro: [
        [
          "Cada parte mostra um lugar de onde os dados vêm e o que usamos de lá. Os links abrem a página oficial.",
          "Each card shows a place the data comes from and what we use from it. The links open the official pages, which are in Portuguese."
        ]
      ],
      itens: [
        {
          titulo: [
            "Câmara dos Deputados",
            "Chamber of Deputies ({{Câmara dos Deputados}})"
          ],
          corpo: [
            [
              "**O que usamos:** os 513 deputados federais, as propostas de cada um e quem assinou, a situação de cada proposta, as votações do Plenário em que o voto de cada um fica registrado, os gastos da cota, as comissões e os mandatos anteriores de cada um na Câmara.",
              "**What we use:** the 513 federal deputies, the bills of each one and who signed them, the status of each bill, the votes in the full Chamber where each member's vote is recorded, the spending of the office allowance, the committees and each deputy's previous terms in the Chamber."
            ],
            {
              lista: [
                [
                  "[[https://dadosabertos.camara.leg.br/|Dados Abertos da Câmara]]",
                  "[[https://dadosabertos.camara.leg.br/|Chamber of Deputies open data]]"
                ],
                [
                  "[[https://www.camara.leg.br/cota-parlamentar/|Consulta da cota parlamentar]]",
                  "[[https://www.camara.leg.br/cota-parlamentar/|Office allowance lookup ({{cota parlamentar}})]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "Senado Federal",
            "Federal Senate ({{Senado Federal}})"
          ],
          corpo: [
            [
              "**O que usamos:** os 81 senadores, as propostas de cada um, as votações abertas do Plenário, os gastos da cota (no Senado, ela se chama CEAPS), as comissões e os mandatos anteriores de cada um no Senado.",
              "**What we use:** the 81 senators, the bills of each one, the open votes in the full Senate, the spending of the office allowance (in the Senate it is called {{CEAPS}}), the committees and each senator's previous terms in the Senate."
            ],
            {
              lista: [
                [
                  "[[https://www12.senado.leg.br/dados-abertos|Dados Abertos do Senado]]",
                  "[[https://www12.senado.leg.br/dados-abertos|Senate open data]]"
                ],
                [
                  "[[https://www25.senado.leg.br/web/atividade/votacoes-nominais|Votações nominais do Senado]]",
                  "[[https://www25.senado.leg.br/web/atividade/votacoes-nominais|Senate roll-call votes]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "Presidência da República",
            "The Presidency"
          ],
          corpo: [
            [
              "**O que usamos:** as propostas que o presidente enviou ao Congresso desde 2023, com a situação de cada uma, e quantas leis ele sancionou e vetou. Isso vem dos dados abertos da Câmara, do Senado e do Congresso Nacional. As biografias do presidente e do vice vêm dos sites oficiais do governo.",
              "**What we use:** the bills the President has sent to Congress since 2023, with the status of each one, and how many laws he signed and vetoed. This comes from the open data of the Chamber of Deputies, the Senate and the National Congress. The biographies of the President and the Vice President come from official government websites."
            ],
            {
              lista: [
                [
                  "[[https://www.gov.br/planalto/pt-br|Site do Palácio do Planalto]]",
                  "[[https://www.gov.br/planalto/pt-br|Website of the Presidency (Planalto)]]"
                ],
                [
                  "[[https://www.congressonacional.leg.br/materias/medidas-provisorias|Medidas provisórias no Congresso Nacional]]",
                  "[[https://www.congressonacional.leg.br/materias/medidas-provisorias|Provisional measures in the National Congress]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "TSE (Tribunal Superior Eleitoral)",
            "TSE (Superior Electoral Court)"
          ],
          corpo: [
            [
              "**O que usamos:** as candidaturas, os resultados das eleições de 2022, 2024 e 2026, os bens que cada candidato declarou, as fotos dos candidatos e as eleições suplementares (eleições fora de época, feitas, por exemplo, quando um prefeito eleito tem o mandato cassado). A profissão que aparece em todos os perfis é a ocupação que a pessoa declarou ao TSE na candidatura mais recente. Para os mandatos anteriores, as candidaturas de 1994 a 2026 e o resultado de 1990.",
              "**What we use:** the candidacies, the results of the 2022, 2024 and 2026 elections, the assets each candidate declared, the candidates' photos and the special elections (out-of-season elections, held for example when an elected mayor is removed from office). The occupation shown in every profile is the one the person declared to the TSE in their most recent candidacy. For earlier terms, the candidacies from 1994 to 2026 and the 1990 results."
            ],
            [
              "Na parada 10 do Mapa da Política (a urna eletrônica por dentro), usamos as páginas do TSE e do Portal da Justiça Eleitoral sobre a urna, as Resoluções 23.673/2021 e 23.751/2026, os relatórios do Teste Público da Urna, as notícias do TSE sobre cada etapa das Eleições 2026 e os conjuntos de dados abertos dos boletins de urna. Cada passo tem o botão “De onde veio isso?”.",
              "In stop 10 of the Politics Map (inside the voting machine), we use the TSE and Electoral Justice pages about the voting machine, Resolutions 23,673/2021 and 23,751/2026, the reports of the Public Voting Machine Test, the TSE news about each step of the 2026 Elections and the open datasets of the voting machine reports. Each step has the “Where does this come from?” button."
            ],
            {
              lista: [
                [
                  "[[https://dadosabertos.tse.jus.br/|Portal de Dados Abertos do TSE]]",
                  "[[https://dadosabertos.tse.jus.br/|TSE open data portal]]"
                ],
                [
                  "[[https://divulgacandcontas.tse.jus.br/divulga/|Candidaturas no DivulgaCandContas]]",
                  "[[https://divulgacandcontas.tse.jus.br/divulga/|Candidacies on {{DivulgaCandContas}}]]"
                ],
                [
                  "[[https://www.justicaeleitoral.jus.br/urna-eletronica/oportunidades-de-auditoria-e-fiscalizacao.html|Auditoria e fiscalização da urna (Justiça Eleitoral)]]",
                  "[[https://www.justicaeleitoral.jus.br/urna-eletronica/oportunidades-de-auditoria-e-fiscalizacao.html|Voting machine audits and oversight (Electoral Justice)]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "Assembleias Legislativas e Câmaras Municipais",
            "State legislatures and city councils"
          ],
          corpo: [
            [
              "**O que usamos:** a lista oficial de quem está no cargo hoje, as propostas, as votações nominais e os gastos que cada Assembleia Legislativa e cada Câmara Municipal publica no seu site oficial ou nos seus dados abertos (cada uma tem o seu sistema). A página de cada estado e de cada cidade diz o que já temos daquela Casa, o que falta e por quê, com o link do site oficial. Muitas Câmaras e algumas Assembleias usam o SAPL, um sistema gratuito do Interlegis, um programa do Senado Federal. As Câmaras com SAPL (818 cidades) são lidas uma vez por semana, respeitando o intervalo de 60 segundos entre pedidos que o próprio sistema pede; a primeira leitura de uma Câmara grande leva alguns dias.",
              "**What we use:** the official list of who is in office today, the bills, the roll-call votes and the spending that each state legislature and each city council publishes on its official website or in its open data (each one has its own system). Each state's and each city's page says what we already have from that legislature, what is missing and why, with a link to the official website. Many city councils and some state legislatures use {{SAPL}}, a free system from {{Interlegis}}, a Federal Senate program. City councils with {{SAPL}} (818 cities) are read once a week, respecting the 60-second interval between requests that the system itself asks for; the first reading of a large council takes a few days."
            ],
            {
              lista: [
                [
                  "[[https://www12.senado.leg.br/interlegis/produtos/sapl|SAPL (Interlegis, Senado Federal)]]",
                  "[[https://www12.senado.leg.br/interlegis/produtos/sapl|{{SAPL}} ({{Interlegis}}, Federal Senate)]]"
                ],
                [
                  "[[estado.html|Escolha um estado para ver a Assembleia dele]]",
                  "[[estado.html|Choose a state to see its legislature]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "Diários Oficiais dos municípios",
            "Municipal official gazettes"
          ],
          corpo: [
            [
              "**O que usamos:** nas cidades em que a Câmara não tem um sistema aberto, contamos as leis que a prefeitura publicou no Diário Oficial ou nas páginas oficiais de legislação do município desde o começo do mandato, e os vetos quando a prefeitura publica todos com número. Usamos os Diários das associações de municípios (SIGPub e Diário Oficial MS), a Imprensa Oficial Municipal, a página de leis do site oficial da prefeitura e o portal de legislação do município no CESPRO. Só mostramos o número quando dá para conferir que a lista está completa: os números das leis seguem quase sem buracos. Quando não dá, o perfil diz por quê e leva ao lugar onde procuramos. Cada estado é conferido uma vez por semana.",
              "**What we use:** in cities whose city council has no open system, we count the laws the city government published in its official gazette ({{Diário Oficial}}) or in the municipality's official legislation pages since the start of the current term, and the vetoes when the city publishes all of them with a number. We use the gazettes of the associations of municipalities ({{SIGPub}} and {{Diário Oficial MS}}), the {{Imprensa Oficial Municipal}}, the laws page of the city government's official website and the municipal legislation portal {{CESPRO}}. We only show the number when we can check that the list is complete: the law numbers follow each other with almost no gaps. When we cannot, the profile says why and links to the place where we looked. Each state is checked once a week."
            ],
            {
              lista: [
                [
                  "[[https://www.diariomunicipal.com.br/|Diários Oficiais dos Municípios (SIGPub)]]",
                  "[[https://www.diariomunicipal.com.br/|{{Diários Oficiais dos Municípios}} ({{SIGPub}})]]"
                ],
                [
                  "[[https://www.diariooficialms.com.br/assomasul|Diário Oficial MS (Assomasul)]]",
                  "[[https://www.diariooficialms.com.br/assomasul|{{Diário Oficial MS}} ({{Assomasul}})]]"
                ],
                [
                  "[[https://imprensaoficialmunicipal.com.br/|Imprensa Oficial Municipal]]",
                  "[[https://imprensaoficialmunicipal.com.br/|{{Imprensa Oficial Municipal}}]]"
                ],
                [
                  "[[https://cespro.com.br/|CESPRO (portais de legislação dos municípios)]]",
                  "[[https://cespro.com.br/|{{CESPRO}} (municipal legislation portals)]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "IBGE",
            "IBGE (the national statistics institute)"
          ],
          corpo: [
            [
              "**O que usamos:** a lista oficial dos estados e dos municípios, com o nome e o código de cada um. É ela que diz quais cidades existem. O contorno de cada estado no mapa da página [[estado.html|A política do meu estado]] também vem do IBGE (a malha oficial dos estados).",
              "**What we use:** the official list of states and municipalities, with the name and code of each one. It is this list that tells us which cities exist. The outline of each state on the map of the [[estado.html|Politics in my state]] page also comes from IBGE (its official map of the states)."
            ],
            {
              lista: [
                [
                  "[[https://www.ibge.gov.br/explica/codigos-dos-municipios.php|Códigos dos municípios no IBGE]]",
                  "[[https://www.ibge.gov.br/explica/codigos-dos-municipios.php|IBGE municipality codes]]"
                ],
                [
                  "[[https://servicodados.ibge.gov.br/api/docs/localidades|Serviço de dados de localidades (API)]]",
                  "[[https://servicodados.ibge.gov.br/api/docs/localidades|IBGE places data service (API)]]"
                ],
                [
                  "[[https://servicodados.ibge.gov.br/api/docs/malhas?versao=3|Serviço de dados de malhas, o mapa dos estados (API)]]",
                  "[[https://servicodados.ibge.gov.br/api/docs/malhas?versao=3|IBGE maps data service (API)]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "LexML, Senado e Planalto",
            "LexML, the Senate and the Presidency"
          ],
          corpo: [
            [
              "**O que usamos:** quando uma proposta virou lei, o perfil mostra o link para o texto da lei, no LexML (a rede oficial de informação legislativa e jurídica) ou no site de legislação do Senado. As leis e a Constituição citadas no site vêm do Portal da Legislação do Planalto.",
              "**What we use:** when a bill became law, the profile links to the text of the law, on LexML (the official network of legislative and legal information) or on the Senate's federal legislation website. The laws and the Constitution quoted on the site come from the Presidency's legislation portal."
            ],
            {
              lista: [
                [
                  "[[https://www.lexml.gov.br/|LexML Brasil]]",
                  "[[https://www.lexml.gov.br/|LexML Brazil]]"
                ],
                [
                  "[[https://legis.senado.leg.br/norma/|Legislação federal no site do Senado]]",
                  "[[https://legis.senado.leg.br/norma/|Federal legislation on the Senate website]]"
                ],
                [
                  "[[https://www4.planalto.gov.br/legislacao/|Portal da Legislação do Planalto]]",
                  "[[https://www4.planalto.gov.br/legislacao/|Legislation portal of the Presidency (Planalto)]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "Pesquisa à mão, com fonte",
            "Research by hand, with sources"
          ],
          corpo: [
            [
              "**O que usamos:** algumas informações não vêm prontas em dados abertos: quem é governador e vice hoje, os ministros e os prefeitos das capitais que mudaram depois da eleição. Isso foi pesquisado à mão e conferido em sites oficiais, como o e-Agendas da CGU (Controladoria-Geral da União), o site do Planalto, Diários Oficiais, governos, prefeituras, Assembleias Legislativas e o TSE. Quando não há página oficial, usamos notícias que contam só o fato.",
              "**What we use:** some information does not come ready as open data: who the governor and the vice governor are today, the ministers, and the mayors of state capitals who changed after the election. This was researched by hand and checked on official websites, such as {{e-Agendas}} of the CGU (the federal comptroller's office), the Presidency's website, official gazettes, state and city governments, state legislatures and the TSE. When there is no official page, we use news reports that only state the fact."
            ],
            {
              lista: [
                [
                  "[[https://eagendas.cgu.gov.br/|e-Agendas da CGU]]",
                  "[[https://eagendas.cgu.gov.br/|{{e-Agendas}} (CGU)]]"
                ],
                [
                  "[[https://www.gov.br/planalto/pt-br/conheca-a-presidencia/ministros-e-ministras|Lista de ministros e ministras (Planalto)]]",
                  "[[https://www.gov.br/planalto/pt-br/conheca-a-presidencia/ministros-e-ministras|List of ministers (Planalto)]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "Fotos",
            "Photos"
          ],
          corpo: [
            [
              "**O que usamos:** as fotos oficiais da Câmara, do Senado, do TSE e do STF. As do presidente e do vice são fotos oficiais publicadas no Wikimedia Commons com licença CC BY, que deixa qualquer pessoa usar a foto, desde que diga quem tirou. O nome de quem tirou aparece no perfil.",
              "**What we use:** the official photos from the Chamber of Deputies, the Senate, the TSE and the Federal Supreme Court (STF). The photos of the President and the Vice President are official photos published on Wikimedia Commons under a CC BY license, which lets anyone use them as long as they credit the photographer. The photographer's name is shown in the profile."
            ],
            {
              lista: [
                [
                  "[[https://commons.wikimedia.org/wiki/Main_Page|Wikimedia Commons]]",
                  "[[https://commons.wikimedia.org/wiki/Main_Page|Wikimedia Commons]]"
                ],
                [
                  "[[https://creativecommons.org/licenses/by/2.0/deed.pt-br|O que a licença CC BY 2.0 permite]]",
                  "[[https://creativecommons.org/licenses/by/2.0/deed.en|What the CC BY 2.0 license allows]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "Vozes das histórias do Entenda",
            "Voices of the Learn stories"
          ],
          corpo: [
            [
              "**O que usamos:** as três vozes que leem as histórias do Entenda não são de pessoas. Elas foram feitas por computador com o programa Kokoro-82M, de licença Apache 2.0, que deixa qualquer pessoa usar. As vozes leem o mesmo texto que está na tela. Nas outras páginas, quem lê é a voz do seu navegador.",
              "**What we use:** the three voices that read the Learn stories are not real people. They were made by computer with a program called Kokoro-82M, under the Apache 2.0 license, which lets anyone use it. The voices read the same text shown on the screen. On the other pages, your browser's own voice does the reading."
            ],
            {
              lista: [
                [
                  "[[https://huggingface.co/hexgrad/Kokoro-82M|Kokoro-82M (página do programa, em inglês)]]",
                  "[[https://huggingface.co/hexgrad/Kokoro-82M|Kokoro-82M (the program's page)]]"
                ],
                [
                  "[[https://www.apache.org/licenses/LICENSE-2.0|Licença Apache 2.0 (em inglês)]]",
                  "[[https://www.apache.org/licenses/LICENSE-2.0|Apache License 2.0]]"
                ]
              ]
            }
          ]
        },
        {
          titulo: [
            "Supremo Tribunal Federal (STF)",
            "Federal Supreme Court ({{Supremo Tribunal Federal}}, STF)"
          ],
          corpo: [
            [
              "**O que usamos:** quem está no tribunal hoje, na ordem oficial do STF (o presidente, o vice e os outros por antiguidade), quem preside o tribunal e cada Turma e, de cada ministro, a data de nascimento, a mensagem do presidente da República ao Senado, o decreto de nomeação no Diário Oficial (a cópia guardada na Biblioteca do STF) e a posse. Isso vem do site do STF e das Pastas dos Ministros da Biblioteca do STF. O resultado na Comissão de Constituição e Justiça (CCJ) e no Plenário do Senado vem dos dados abertos do Senado. As fotos dos ministros são as oficiais do STF.",
              "**What we use:** who is on the court today, in the court's official order (the President, the Vice President and the others by seniority), who presides over the court and over each Chamber ({{Turma}}), and, for each justice, the date of birth, the President of Brazil's message to the Senate, the appointment decree in the Official Gazette (the copy kept in the STF Library) and the swearing-in. This comes from the STF website and from the justices' files ({{Pastas dos Ministros}}) of the STF Library. The results in the Senate committee (CCJ) and in the full Senate come from the Senate's open data. The justices' photos are the STF's official photos."
            ],
            {
              lista: [
                [
                  "[[https://portal.stf.jus.br/ostf/|O STF: composição, Turmas e presidência]]",
                  "[[https://portal.stf.jus.br/ostf/|The STF: members, Chambers and presidency]]"
                ],
                [
                  "[[https://portal.stf.jus.br/textos/verTexto.asp?servico=bibliotecaConsultaProdutoBibliotecaPastaMinistro&pagina=ComposicaoAtual|Pastas dos Ministros (Biblioteca do STF)]]",
                  "[[https://portal.stf.jus.br/textos/verTexto.asp?servico=bibliotecaConsultaProdutoBibliotecaPastaMinistro&pagina=ComposicaoAtual|Justices' files ({{Pastas dos Ministros}}), STF Library]]"
                ],
                [
                  "[[https://portal.stf.jus.br/hotsites/corteaberta/|Estatísticas do STF (Corte Aberta)]]",
                  "[[https://portal.stf.jus.br/hotsites/corteaberta/|STF statistics ({{Corte Aberta}})]]"
                ]
              ]
            }
          ]
        }
      ]
    },
    {
      id: "situacao",
      titulo: [
        "O que quer dizer cada situação de proposta",
        "What each bill status means"
      ],
      intro: [
        [
          "A Câmara e o Senado escrevem a situação de cada proposta do seu jeito, com palavras difíceis. O site traduz para uma destas 9 situações, com a mesma regra para todo mundo.",
          "The Chamber of Deputies and the Senate each describe where a bill stands in their own way, with difficult words. The site turns that into one of these 9 statuses, with the same rule for everyone."
        ]
      ],
      situacoes: [
        {
          chave: "lei",
          nome: [
            "Virou lei",
            "Became law"
          ],
          sentido: [
            "Foi aprovada e virou lei, ou outra regra oficial, como uma emenda à Constituição ou um decreto legislativo.",
            "It was approved and became a law, or another official rule, like an amendment to the Constitution or a legislative decree."
          ],
          exemplo: [
            "“Transformado em Norma Jurídica”",
            "{{“Transformado em Norma Jurídica”}} (turned into a legal rule)"
          ]
        },
        {
          chave: "aprovada",
          nome: [
            "Aprovada numa etapa (ainda não é lei)",
            "Approved at one stage (not law yet)"
          ],
          sentido: [
            "Passou por uma etapa: foi aprovada numa Casa do Congresso e foi para a outra, ou está esperando o presidente assinar.",
            "It passed one stage: it was approved in one house of Congress and sent to the other, or it is waiting for the President to sign it."
          ],
          exemplo: [
            "“Aguardando Apreciação pelo Senado Federal”",
            "{{“Aguardando Apreciação pelo Senado Federal”}} (waiting to be considered by the Federal Senate)"
          ]
        },
        {
          chave: "andando",
          nome: [
            "Ainda em discussão",
            "Still under discussion"
          ],
          sentido: [
            "Ainda está sendo analisada: falta alguém estudar o texto, dar um parecer (uma opinião oficial sobre ele) ou colocar em votação.",
            "It is still being analyzed: someone has to study it, give an official opinion on it (a report) or put it to a vote."
          ],
          exemplo: [
            "“Aguardando Parecer”, “Pronta para Pauta”",
            "{{“Aguardando Parecer”}} (waiting for a report), {{“Pronta para Pauta”}} (ready to be put on the agenda)"
          ]
        },
        {
          chave: "junta",
          nome: [
            "Andando junto com outra parecida",
            "Joined to a similar bill"
          ],
          sentido: [
            "Foi juntada a outra proposta sobre o mesmo assunto, e as duas andam juntas (a palavra oficial é “apensada”).",
            "It was attached to another bill on the same subject, and they move forward together (the official word is apensada)."
          ],
          exemplo: [
            "“Tramitando em Conjunto”",
            "{{“Tramitando em Conjunto”}} (moving forward together)"
          ]
        },
        {
          chave: "arquivada",
          nome: [
            "Arquivada",
            "Shelved"
          ],
          sentido: [
            "Foi para o arquivo e parou de andar.",
            "It was sent to the archive and stopped moving forward."
          ],
          exemplo: [
            "“Arquivada”",
            "{{“Arquivada”}} (shelved)"
          ]
        },
        {
          chave: "rejeitada",
          nome: [
            "Rejeitada",
            "Rejected"
          ],
          sentido: [
            "Votaram contra ela, ou o presidente vetou a proposta inteira.",
            "It was voted down, or the President vetoed the whole bill."
          ],
          exemplo: [
            "“Rejeitada”, “Vetado totalmente”",
            "{{“Rejeitada”}} (rejected), {{“Vetado totalmente”}} (fully vetoed)"
          ]
        },
        {
          chave: "parada",
          nome: [
            "Parou",
            "Stopped"
          ],
          sentido: [
            "Parou sem uma votação contra: perdeu a validade (uma medida provisória que o Congresso não votou a tempo), ficou prejudicada (não vai mais ser votada, porque outra decisão tornou a votação desnecessária), foi devolvida ao autor pela Presidência da Casa ou não pôde seguir (por exemplo, porque assinaturas foram retiradas).",
            "It stopped without a vote against it: it expired (a provisional measure that Congress did not vote on in time), it became moot (it will no longer be voted on, because another decision made the vote unnecessary), it was returned to the author by the head of the house, or it could not go ahead (for example, because signatures were withdrawn)."
          ],
          exemplo: [
            "“Sem eficácia”, “Prejudicada”, “Devolvida ao(à) Autor(a)”",
            "{{“Sem eficácia”}} (no longer in effect), {{“Prejudicada”}} (moot), {{“Devolvida ao(à) Autor(a)”}} (returned to the author)"
          ]
        },
        {
          chave: "retirada",
          nome: [
            "O autor desistiu",
            "Withdrawn by the author"
          ],
          sentido: [
            "Quem apresentou a proposta pediu para tirá-la.",
            "The person who filed the bill asked to withdraw it."
          ],
          exemplo: [
            "“Retirado pelo(a) Autor(a)”",
            "{{“Retirado pelo(a) Autor(a)”}} (withdrawn by the author)"
          ]
        },
        {
          chave: "outra",
          nome: [
            "Situação não classificada",
            "Status not classified"
          ],
          sentido: [
            "Não deu para colocar com segurança em nenhuma das outras. Abra a página oficial da proposta para ver como ela está.",
            "It could not be safely placed in any of the other statuses. Open the official page of the bill to see where it stands."
          ],
          exemplo: [
            "“Transformado em nova proposição”",
            "{{“Transformado em nova proposição”}} (turned into a new bill)"
          ]
        }
      ],
      resto: [
        [
          "Essas palavras são só um resumo. Cada proposta do perfil tem o link para a página oficial, na Câmara ou no Senado, onde está a situação escrita pela própria Casa.",
          "These words are just a summary. Each bill in a profile has a link to its official page, at the Chamber of Deputies or the Senate, where you can see the status written by Congress itself."
        ],
        [
          "**“Rejeitada” e “Parou” são coisas diferentes.** Rejeitada é quando votaram contra ou o presidente vetou tudo. Parou é quando a proposta deixou de andar sem uma votação contra. Um exemplo é a medida provisória: uma regra que o presidente publica e que já vale como lei, mas que o Congresso precisa aprovar em até 120 dias (sem contar as férias do Congresso). Se o Congresso vota contra, ela foi rejeitada; se o prazo acaba sem votação, ela perde a validade e para. A própria Constituição trata essas duas coisas de um jeito diferente.",
          "**“Rejected” and “Stopped” are different things.** Rejected means it was voted down, or the President vetoed all of it. Stopped means the bill stopped moving forward without a vote against it. One example is a provisional measure: a rule that the President publishes and that already works like a law, but that Congress must approve within 120 days (not counting Congress's recess). If Congress votes against it, it was rejected; if time runs out with no vote, it expires and stops. Brazil's Constitution itself treats these two things differently."
        ],
        {
          fontes: [
            {
              veiculo: "Câmara dos Deputados",
              titulo: [
                "Dados Abertos: proposições e a situação de cada uma",
                "Open data: bills and the status of each one (in Portuguese)"
              ],
              url: "https://dadosabertos.camara.leg.br/swagger/api.html"
            },
            {
              veiculo: "Senado Federal",
              titulo: [
                "Dados Abertos Legislativos: processos e a situação de cada proposta",
                "Legislative open data: bills and the status of each one (in Portuguese)"
              ],
              url: "https://www12.senado.leg.br/dados-abertos/legislativo"
            },
            {
              veiculo: "Planalto",
              titulo: [
                "Constituição Federal, art. 62, §§ 3º e 11: a medida provisória pode ser rejeitada ou perder a eficácia (a validade) se não for votada no prazo; são coisas diferentes",
                "Federal Constitution, art. 62, §§ 3 and 11: a provisional measure can be rejected, or it can lose its effect (expire) if it is not voted on in time; these are different things (in Portuguese)"
              ],
              url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art62",
              data: "1988-10-05"
            }
          ]
        }
      ]
    },
    {
      id: "autor",
      titulo: [
        "Quem conta como autor",
        "Who counts as an author"
      ],
      intro: [
        [
          "Uma proposta pode ter muitas assinaturas. Mas assinar não é tudo igual.",
          "A bill can have many signatures. But not every signature means the same thing."
        ]
      ],
      itens: [
        {
          titulo: [
            "Autor principal",
            "Main author"
          ],
          corpo: [
            [
              "É quem assinou primeiro. Na Câmara, é quem tem o número 1 na ordem de assinatura. No Senado, é o primeiro autor da lista oficial.",
              "The person who signed first. In the Chamber of Deputies, it is whoever is number 1 in the signing order. In the Senate, it is the first author on the official list."
            ]
          ]
        },
        {
          titulo: [
            "Coautor (assinou junto)",
            "Co-author (co-signed)"
          ],
          corpo: [
            [
              "É quem assinou junto, também como autor da proposta. No perfil, aparece como “Assinou junto”.",
              "Someone who signed along with the main author, also as an author of the bill. In profiles, it shows as “Co-signed”."
            ]
          ]
        },
        {
          titulo: [
            "Só apoio (não é autor)",
            "Support only (not an author)"
          ],
          corpo: [
            [
              "Algumas propostas só podem ser apresentadas com muitas assinaturas. Uma mudança na Constituição (PEC) que começa na Câmara precisa de 171, um terço dos deputados. Quem assina só para ajudar não conta como autor nem como coautor: essas assinaturas aparecem separadas no perfil.",
              "Some bills can only be filed with many signatures. A change to the Constitution (a PEC, proposed constitutional amendment) that starts in the Chamber of Deputies needs 171, one third of the deputies. People who sign only to help do not count as authors or co-authors: those signatures are shown separately in the profile."
            ],
            {
              fontes: [
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Constituição Federal, art. 60, I: uma emenda à Constituição pode ser proposta por, no mínimo, um terço dos deputados (171 de 513)",
                    "Federal Constitution, art. 60, I: an amendment to the Constitution can be proposed by at least one third of the deputies (171 of 513) (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art60",
                  data: "1988-10-05"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "limites",
      titulo: [
        "Limites que você precisa saber",
        "Limits you should know about"
      ],
      intro: [
        [
          "Nenhum site sabe tudo. Aqui está o que não aparece, ou aparece só em parte, e por quê.",
          "No website knows everything. Here is what is not shown, or is only partly shown, and why."
        ]
      ],
      itens: [
        {
          titulo: [
            "Votações",
            "Votes"
          ],
          corpo: [
            [
              "Só entram as votações do Plenário (a reunião com todos os deputados ou todos os senadores) em que o voto de cada um fica registrado, as votações nominais, desde fevereiro de 2023. As votações secretas, como a escolha de autoridades no Senado, não entram, porque o voto de cada um não é divulgado. As votações nas comissões não entram. Na Câmara, a lista oficial traz só quem registrou voto: quem faltou não aparece. A orientação dos partidos aparece só quando a Câmara ou o Senado a publicou; quando o partido estava num bloco cujo nome a Câmara publica cortado (ex.: “Bl UniPpPsd...”), não dá para saber se a orientação do bloco valia para ele, e ela não é mostrada no partido. O tipo de cada votação (texto principal, mudança, procedimento ou outra) é dado por uma regra fixa que lê a descrição oficial, que aparece sempre junto.",
              "Only votes in the full Chamber or the full Senate where each member's vote is recorded (roll-call votes), since February 2023, are included. Secret votes, such as the Senate's choice of some authorities, are not included, because individual votes are not published. Committee votes are not included. In the Chamber, the official list only has those who registered a vote: those who were absent do not appear. Party orientations appear only when the Chamber or the Senate published them; when a party was in a bloc whose name the Chamber publishes cut off (e.g. “Bl UniPpPsd...”), it is not possible to know whether the bloc's orientation applied to it, so it is not shown for that party. The type of each vote (main text, change, procedure or other) is given by a fixed rule that reads the official description, which is always shown next to it."
            ],
            [
              "Ao abrir uma votação (na página do Brasil, aba “Votações”), aparece o voto de cada pessoa, em grupos (Sim, Não, Abstenção, Obstrução e quem não votou, com o nome oficial que a Câmara ou o Senado dá), em ordem alfabética, e o voto de cada partido. Na Câmara, quem não registrou voto aparece só na conta, porque a Câmara não publica esses nomes.",
              "When you open a vote (on the Brazil page, “Votes” tab), each person's vote is shown in groups (Yes, No, Abstained, Obstruction and those who did not vote, with the official name the Chamber or the Senate uses), in alphabetical order, along with each party's vote. In the Chamber, those who did not register a vote appear only in the count, because the Chamber does not publish their names."
            ],
            {
              fontes: [
                {
                  veiculo: "Câmara dos Deputados",
                  titulo: [
                    "Dados Abertos: votações do Plenário e o voto de cada deputado",
                    "Open data: votes in the full Chamber and each deputy's vote (in Portuguese)"
                  ],
                  url: "https://dadosabertos.camara.leg.br/swagger/api.html"
                },
                {
                  veiculo: "Senado Federal",
                  titulo: [
                    "Votações nominais do Plenário do Senado",
                    "Roll-call votes in the full Senate (in Portuguese)"
                  ],
                  url: "https://www25.senado.leg.br/web/atividade/votacoes-nominais"
                },
                {
                  veiculo: "Câmara dos Deputados",
                  titulo: [
                    "Dados Abertos: arquivos votacoesOrientacoes (a orientação de cada liderança em cada votação)",
                    "Open data: votacoesOrientacoes files (the orientation of each party leadership in each vote) (in Portuguese)"
                  ],
                  url: "https://dadosabertos.camara.leg.br/swagger/api.html#staticfile"
                },
                {
                  veiculo: "Senado Federal",
                  titulo: [
                    "Dados Abertos Legislativos: orientação das lideranças nas votações do Plenário",
                    "Legislative open data: party leaderships' orientations in votes in the full Senate (in Portuguese)"
                  ],
                  url: "https://legis.senado.leg.br/dadosabertos/docs/"
                },
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Constituição Federal, art. 52, III e IV: o Senado aprova, por voto secreto, a escolha de algumas autoridades",
                    "Federal Constitution, art. 52, III and IV: the Senate approves the choice of some authorities by secret ballot (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art52",
                  data: "1988-10-05"
                }
              ]
            }
          ]
        },
        {
          titulo: [
            "Gastos",
            "Spending"
          ],
          corpo: [
            [
              "Só a cota parlamentar: a verba para despesas do trabalho, como passagens, escritório e combustível. Os valores são os mesmos da página oficial de cada deputado e senador (na Câmara, o valor líquido, que é o que a Câmara aceitou pagar). Não entram o salário nem a verba de gabinete (o dinheiro para pagar os assessores), que são pagos à parte.",
              "Only the office allowance (the {{cota}}): money for work expenses, such as flights, offices and fuel. The amounts are the same as on the official page of each deputy and senator (in the Chamber of Deputies, the net amount, which is what the Chamber agreed to pay). Salaries and the office budget used to pay aides are not included: they are paid separately."
            ],
            {
              fontes: [
                {
                  veiculo: "Câmara dos Deputados",
                  titulo: [
                    "Cota parlamentar: consulta oficial dos gastos de cada deputado",
                    "Office allowance (cota parlamentar): official lookup of each deputy's spending (in Portuguese)"
                  ],
                  url: "https://www.camara.leg.br/cota-parlamentar/"
                },
                {
                  veiculo: "Senado Federal",
                  titulo: [
                    "Dados Abertos do Senado: gastos da cota dos senadores (CEAPS)",
                    "Senate open data: senators' office allowance spending (CEAPS) (in Portuguese)"
                  ],
                  url: "https://www12.senado.leg.br/dados-abertos"
                }
              ]
            }
          ]
        },
        {
          titulo: [
            "Deputados estaduais",
            "State deputies"
          ],
          corpo: [
            [
              "Nos 27 estados, a lista é a oficial da Assembleia: quem está no cargo hoje, inclusive suplentes que assumiram. As propostas aparecem em 22 Assembleias, as votações nominais em 10 (Amazonas, Ceará, Goiás, Pará, Paraíba, Piauí, Rio Grande do Norte, Rio Grande do Sul, Rondônia e Santa Catarina) e os gastos em 14 (Amapá, Amazonas, Bahia, Ceará, Espírito Santo, Goiás, Maranhão, Mato Grosso do Sul, Minas Gerais, Paraíba, Pernambuco, Rondônia, Santa Catarina e São Paulo). Só entra o que a Assembleia publica num formato que dá para conferir; a página de cada estado diz o que o site tem da Assembleia, o que não entra e por quê. Onde há votações nominais, a aba “Votações” da página do estado mostra as 30 mais recentes, com o voto de cada deputado de hoje (o placar oficial conta também quem já saiu da Assembleia; no Amazonas, em Goiás, no Pará e em Rondônia, a Assembleia não publica o placar junto com a votação, e os números são a conta dos votos de quem está lá hoje).",
              "In all 27 states, the list is the official one from the state legislature: who is in office today, including substitutes who took a seat. Bills appear for 22 legislatures, roll-call votes for 10 (Amazonas, Ceará, Goiás, Pará, Paraíba, Piauí, Rio Grande do Norte, Rio Grande do Sul, Rondônia and Santa Catarina) and spending for 14 (Amapá, Amazonas, Bahia, Ceará, Espírito Santo, Goiás, Maranhão, Mato Grosso do Sul, Minas Gerais, Paraíba, Pernambuco, Rondônia, Santa Catarina and São Paulo). Only what the legislature publishes in a format that can be checked is included; each state's page says what this site has from its legislature, what is not included and why. Where there are roll-call votes, the “Votes” tab on the state page shows the 30 most recent ones, with the vote of each current deputy (the official count also includes those who have left the legislature; in Amazonas, Goiás, Pará and Rondônia, the legislature does not publish the count with the vote, and the numbers are the sum of the votes of those in office today)."
            ]
          ]
        },
        {
          titulo: [
            "Governadores",
            "Governors"
          ],
          corpo: [
            [
              "O perfil de cada governador mostra o que o governo do estado fez desde que quem está no cargo assumiu (1º de janeiro de 2023, ou o dia da posse, para quem assumiu depois), a partir dos sistemas oficiais de cada Assembleia e dos portais oficiais de legislação dos estados: os projetos que o governo mandou para a Assembleia (23 estados), as leis sancionadas (23) e os vetos (18). A régua é a mesma do presidente: conta tudo o que o governo assinou no período, inclusive quando outra pessoa estava no exercício do cargo; ficam fora as leis promulgadas pela própria Assembleia, quando a fonte as separa. O texto “Como contamos”, em cada perfil, explica a conta, e o que não entra aparece no quadro “Onde ver mais”, com os links oficiais.",
              "Each governor's profile shows what the state government did since the person in office took over (January 1, 2023, or the day they took office, for those who took over later), from the official systems of each legislature and the state's official legislation portals: the bills the government sent to the legislature (23 states), the laws signed (23) and the vetoes (18). The rule is the same as for the President: everything the government signed in the period counts, including when someone else was acting as governor; laws promulgated by the legislature itself are left out when the source separates them. The “How we count” text on each profile explains the count, and what is not included shows up in the “Where to find more” box, with the official links."
            ]
          ]
        },
        {
          titulo: [
            "Prefeitos, vice-prefeitos e vereadores",
            "Mayors, vice mayors and city councilors"
          ],
          corpo: [
            [
              "Prefeitos e vices são os eleitos em 2024, segundo o TSE, mais os eleitos em eleições suplementares (os dados de 2024 do TSE, onde elas aparecem, são baixados de novo toda semana). Quando quem está no cargo mudou depois (por morte, renúncia, cassação ou porque o prefeito deixou o cargo para concorrer a outro), corrigimos à mão, sempre com fonte e com o dia da pesquisa: nas capitais e em mais 73 cidades, entre elas as 58 em que o prefeito deixou o cargo para concorrer em 2026 e as que são governadas pelo presidente da Câmara até a posse de quem vai ser ou foi eleito numa eleição suplementar. Pela Constituição (art. 14, § 6º), o prefeito que concorre a outro cargo deixa a prefeitura 6 meses antes da eleição: se alguém que o site mostra como prefeito pedir registro de candidatura e não houver correção à mão feita depois do prazo, a página da cidade diz isso, diz que quem governa hoje não foi conferido e leva ao site oficial da prefeitura. Em Buritis (MG), Tucuruí (PA), Equador (RN) e Mercês (MG), a página diz que não conferimos quem governa hoje, sem mostrar ninguém. Vereadores: em 791 cidades (19 capitais e 772 Câmaras que usam o SAPL, um sistema gratuito oferecido pelo Senado Federal), a lista é a oficial da Câmara Municipal (inclusive suplentes que assumiram); ali aparecem também as propostas de 7.123 vereadores e os projetos que 772 prefeitos mandaram à Câmara. Nas capitais em que a Câmara mostra as propostas só em páginas do site (Rio de Janeiro, Belo Horizonte, Porto Alegre, Salvador, Belém, Vitória, Teresina e Cuiabá), elas são lidas nessas páginas, uma a uma, seguindo as regras de cada site; Curitiba fica só com a lista, porque o sistema da Câmara pede um código de imagem (CAPTCHA) para entrar. Em Recife, que continua com a lista de quem foi eleito em 2024, aparecem também as propostas e as votações de cada eleito, e os projetos que o prefeito mandou à Câmara. Nas outras cidades, a lista é de quem foi eleito em 2024, segundo o TSE. As votações nominais (o voto de cada vereador em projetos, emendas e vetos, desde 1º de janeiro de 2025) aparecem em 524 Câmaras que as registram no SAPL e em São Paulo, Porto Alegre e Recife, com o resultado, o placar e o link para a página oficial de cada votação (na página da cidade, a parte “Como votaram na Câmara Municipal” mostra as 30 mais recentes, com o voto de cada vereador de hoje); os gastos do mandato aparecem em São Paulo (pelo sistema SisGV da Câmara), em Teresina (a verba de atividade parlamentar), em Goiânia (a cota parlamentar, CEAP), em Porto Alegre (a cota mensal de cada gabinete) e em João Pessoa (a verba indenizatória, só os totais), pelos portais da transparência e sites das Câmaras. Nas outras Câmaras, as notas de cada uma dizem por que não entram: o SAPL não tem os gastos, e muitas Câmaras publicam votações e gastos só em PDF ou em páginas de consulta. Em cada cidade, o quadro “Onde ver mais” dos perfis leva aos sites oficiais da Câmara Municipal e da prefeitura, ao sistema de propostas da Câmara, ao Diário Oficial e à página de pedido de informação; cada endereço foi conferido no próprio site oficial, e o mapa das 5.569 cidades é conferido de novo toda semana. O perfil do prefeito mostra as leis que a prefeitura sancionou desde 1º de janeiro de 2025 em 1.210 cidades (e os vetos em 420), pelo sistema da Câmara (SAPL) ou contadas no Diário Oficial ou na página oficial de leis do município, só onde dá para conferir que a lista está completa; quem assumiu depois, numa eleição suplementar, fica sem a conta, porque ela juntaria as leis de quem governava antes. Nas outras cidades, o quadro “Onde ver mais” diz por quê.",
              "Mayors and vice mayors are the people elected in 2024, according to the TSE, plus those elected in special elections (the TSE's 2024 data, where special elections appear, is downloaded again every week). When the person in office changed later (because of a death, a resignation, a removal from office or because the mayor left to run for another office), we fix it by hand, always with a source and the date of the check: in the state capitals and in 73 other cities, including the 58 where the mayor left to run in 2026 and those run by the president of the City Council until the winners of a special election take office. Under the Federal Constitution (art. 14, § 6), a mayor who runs for another office must leave 6 months before the election: if someone the site shows as mayor files to run and there is no fix by hand made after the deadline, the city page says so, says that the current mayor has not been checked and links to the city government's official website. In Buritis (MG), Tucuruí (PA), Equador (RN) and Mercês (MG), the page says that we have not checked who is in office today, without showing anyone. City councilors: in 791 cities (19 state capitals and 772 city councils that use SAPL, a free system offered by the Federal Senate), the list is the official one from the City Council (including substitutes who took a seat); there, the bills of 7,123 councilors and the bills that 772 mayors sent to the council also appear. In state capitals whose City Council only shows bills as pages on its website (Rio de Janeiro, Belo Horizonte, Porto Alegre, Salvador, Belém, Vitória, Teresina and Cuiabá), they are read from those pages one by one, following each website's rules; Curitiba only has the list, because the City Council's system asks for an image code (CAPTCHA) to get in. In Recife, where the list still shows who was elected in 2024, each elected councilor's bills and votes also appear, as well as the bills the mayor sent to the council. In the other cities, the list shows who was elected in 2024, according to the TSE. Roll-call votes (each councilor's vote on bills, amendments and vetoes, since January 1, 2025) appear for 524 city councils that record them in SAPL and for São Paulo, Porto Alegre and Recife, with the result, the tally and a link to each vote's official page (on the city page, “How the City Council voted” shows the 30 most recent ones, with each current councilor's vote); office spending appears for São Paulo (from the City Council's SisGV system), Teresina (the parliamentary activity allowance), Goiânia (the office allowance, CEAP), Porto Alegre (each office's monthly allowance) and João Pessoa (the office allowance, totals only), from the City Councils' transparency portals and websites. For the other city councils, each council's notes say why they are not included: SAPL has no spending data, and many councils publish votes and spending only as PDFs or on-screen searches. For every city, the “Where to find more” box on the profiles links to the official websites of the City Council and the city government, the council's bill system, the official gazette and the page for information requests; each address was checked on the official website itself, and the map of the 5,569 cities is checked again every week. The mayor's profile shows the laws the city government signed since January 1, 2025 in 1,210 cities (and the vetoes in 420), from the City Council's system (SAPL) or counted in the official gazette or on the municipality's official laws page, only where we can check that the list is complete; mayors who took office later, in a special election, have no count, because it would include the laws of whoever governed before. In the other cities, the “Where to find more” box says why."
            ],
            {
              fontes: [
                {
                  veiculo: "Interlegis (Senado Federal)",
                  titulo: [
                    "SIGI: órgãos legislativos atendidos (domínio .leg.br e sistemas de cada Câmara Municipal)",
                    "SIGI: legislative bodies served (the .leg.br domain and systems of each city council) (in Portuguese)"
                  ],
                  url: "https://sigi.interlegis.leg.br/servicos/casasatendidas/"
                },
                {
                  veiculo: "Diários Oficiais das associações de municípios (SIGPub)",
                  titulo: [
                    "Municípios que publicam em cada Diário Oficial das associações",
                    "Municipalities that publish in each official gazette run by the municipal associations (in Portuguese)"
                  ],
                  url: "https://www.diariomunicipal.com.br/"
                }
              ]
            }
          ]
        },
        {
          titulo: [
            "Troca de mandato (e a eleição de 2026)",
            "Changes of term (and the 2026 election)"
          ],
          corpo: [
            [
              "Quem está no cargo continua até a posse de quem foi eleito. Aí as listas do site trocam sozinhas, no dia que a lei marca: para os eleitos em 2026, o presidente toma posse em 5 de janeiro de 2027 e os governadores, em 6 de janeiro (Emenda Constitucional 111, de 2021); deputados federais e senadores, em 1º de fevereiro de 2027; deputados estaduais, em 1º de fevereiro na maioria dos estados (31 de janeiro no Rio Grande do Sul, 6 de janeiro no Distrito Federal e 1º de janeiro em Roraima, pela Constituição de cada estado). Prefeitos e vereadores eleitos em 2028 tomam posse em 1º de janeiro de 2029. Até a posse, os selos “Eleito em 2026” e “Reeleito em 2026”, que vêm do TSE, mostram quem ganhou. No campo do mandato, nas páginas do Brasil e do estado, o mandato 2027 a 2030 (eleitos em 2026) mostra todos os eleitos, nas mesmas abas de hoje, e a data da posse de cada cargo. Depois de um 2º turno, os dados abertos de candidaturas do TSE demoram alguns dias para trazer o resultado; enquanto isso, o site usa a totalização final do sistema de resultados do TSE para quem disputou o 2º turno, com a fonte. Se uma Assembleia ou Câmara ainda não tiver trocado a lista oficial, o site mostra quem foi eleito, segundo o TSE. Os ministros são escolhidos por cada presidente: quando um mandato novo começa, a lista ganha um aviso até ser atualizada.",
              "Whoever is in office stays until the people elected take office. Then the lists on the site change by themselves, on the day set by law: for those elected in 2026, the President on January 5, 2027, and governors on January 6, 2027 (Constitutional Amendment 111 of 2021); federal deputies and senators on February 1, 2027; state deputies on February 1 in most states (January 31 in Rio Grande do Sul, January 6 in the Federal District and January 1 in Roraima, according to each state's Constitution). Mayors and city councilors elected in 2028 take office on January 1, 2029. Until then, the “Elected in 2026” and “Re-elected in 2026” badges, which come from the TSE, show who won. In the term field of the Brazil and state pages, the 2027–2030 term (elected in 2026) shows everyone elected, in the same tabs as today, and the date each office is taken. After a runoff, the TSE’s open data on candidacies takes a few days to show the result; meanwhile, the site uses the final count from the TSE’s results system for whoever ran in the runoff, with the source. If a legislature has not updated its official list yet, the site shows who was elected, according to the TSE. The ministers are chosen by each President: when a new term begins, the list shows a notice until it is updated."
            ],
            {
              fontes: [
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Emenda Constitucional nº 111, de 2021: a partir das eleições de 2026, o presidente toma posse em 5 de janeiro e os governadores, em 6 de janeiro",
                    "Constitutional Amendment No. 111 of 2021: starting with the 2026 elections, the President takes office on January 5 and governors on January 6 (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc111.htm",
                  data: "2021-09-28"
                },
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Constituição Federal, art. 57, § 4º: deputados e senadores tomam posse a partir de 1º de fevereiro do primeiro ano da legislatura",
                    "Federal Constitution, art. 57, § 4: deputies and senators take office from February 1 of the first year of the legislative term (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art57",
                  data: "1988-10-05"
                },
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Constituição Federal, art. 29, III: prefeitos e vereadores tomam posse em 1º de janeiro do ano seguinte à eleição",
                    "Federal Constitution, art. 29, III: mayors and city councilors take office on January 1 of the year after the election (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art29",
                  data: "1988-10-05"
                },
                {
                  veiculo: "Assembleia Legislativa do RS",
                  titulo: [
                    "Constituição do Rio Grande do Sul, art. 49, § 3º: a primeira sessão de cada legislatura, para a posse dos deputados, é em 31 de janeiro",
                    "Constitution of Rio Grande do Sul, art. 49, § 3: the first session of each legislative term, when deputies take office, is on January 31 (in Portuguese)"
                  ],
                  url: "https://www2.al.rs.gov.br/dal/LinkClick.aspx?fileticket=WQdIfqNoXO4%3d&tabid=3683&mid=5359"
                },
                {
                  veiculo: "Sistema Integrado de Normas Jurídicas do DF (SINJ-DF)",
                  titulo: [
                    "Emenda à Lei Orgânica nº 131, de 2024: a Câmara Legislativa se reúne em 6 de janeiro do primeiro ano da legislatura para a posse dos deputados distritais",
                    "Amendment No. 131 of 2024 to the Organic Law of the Federal District: the Legislative Chamber meets on January 6 of the first year of the term for district deputies to take office (in Portuguese)"
                  ],
                  url: "https://www.sinj.df.gov.br/sinj/Norma/c50c92bdd30e4a04ae0c20c0d1dd89f2/ELO_131_2024.html"
                },
                {
                  veiculo: "Assembleia Legislativa de Roraima",
                  titulo: [
                    "Constituição de Roraima, art. 30, § 4º (Emenda 75/2021): a posse dos deputados estaduais é em 1º de janeiro do primeiro ano da legislatura",
                    "Constitution of Roraima, art. 30, § 4 (Amendment 75/2021): state deputies take office on January 1 of the first year of the term (in Portuguese)"
                  ],
                  url: "https://sapl.al.rr.leg.br/norma/3912"
                },
                {
                  veiculo: "TSE",
                  titulo: [
                    "Resultados das eleições de 2026: 2º turno para presidente (totalização final)",
                    "2026 election results: presidential runoff (final count) (in Portuguese)"
                  ],
                  url: "https://resultados.tse.jus.br/oficial/ele2026/6258/dados/br/br-c0001-e006258-u.json",
                  data: "2026-10-25"
                }
              ]
            }
          ]
        },
        {
          titulo: [
            "Quem foi eleito em 2026 (até a posse)",
            "People elected in 2026 (until they take office)"
          ],
          corpo: [
            [
              "Até a posse, as páginas do Brasil, do estado e da cidade mostram quem foi eleito em 2026 e quando cada um toma posse, segundo o TSE (as candidaturas, com a situação depois do 2º turno, e os votos somados de cada município e zona eleitoral). Quem já tem um cargo eletivo leva ao perfil de hoje, com o selo “Eleito em 2026”; quem não tem ganha um perfil com os dados que entregou ao TSE: foto, partido, votos, ficha e bens declarados. Dos bens, o site mostra só o tipo e o valor de cada um: a descrição pode ter endereço ou número de conta, por isso fica na página da candidatura, no site do TSE. Bens são o que a pessoa disse ter; não mostram dívidas nem renda. Para ligar quem foi eleito a quem tem cargo hoje, usamos o CPF que está nos dados do TSE; ele nunca aparece no site. Quando o site ainda mostra alguém num cargo que a pessoa teve de deixar para concorrer a outro (presidente, governador ou prefeito: pela Constituição, saem 6 meses antes da eleição), ela conta como sem cargo eletivo hoje. Na página da cidade, a data da próxima eleição municipal vem da Constituição e da Lei das Eleições (o TSE publica o calendário de cada eleição perto dela), e as eleições suplementares vêm do TSE, sem o número de votos. No dia da posse de cada grupo, ele sai dessa parte do site e entra nas listas de quem está no cargo.",
              "Until they take office, the Brazil, state and city pages show who was elected in 2026 and when each person takes office, according to the TSE (the candidacies, with the status after the runoff, and the votes added up from each municipality and electoral zone). People who already hold an elected office link to their current profile, with the “Elected in 2026” badge; people who do not get a profile with the data they gave the TSE: photo, party, votes, personal details and declared assets. For assets, the site shows only the type and the value of each one: the description may include an address or an account number, so it stays on the candidacy page, on the TSE website. Assets are what the person said they own; they do not show debts or income. To link the people elected to the people in office today, we use the CPF (the Brazilian taxpayer number) in the TSE data; it never appears on the site. When the site still shows someone in an office they had to leave to run for another one (President, governor or mayor: under the Constitution, they leave 6 months before the election), they count as having no elected office today. On the city page, the date of the next city election comes from the Constitution and the Elections Law (the TSE publishes the calendar of each election close to it), and special elections come from the TSE, without the number of votes. On the day each group takes office, it leaves this part of the site and joins the lists of people in office."
            ],
            {
              fontes: [
                {
                  veiculo: "TSE",
                  titulo: [
                    "Dados Abertos: candidaturas de 2026 (situação depois da totalização) e bens declarados",
                    "Open data: 2026 candidacies (status after the final count) and declared assets (in Portuguese)"
                  ],
                  url: "https://dadosabertos.tse.jus.br/dataset/candidatos-2026"
                },
                {
                  veiculo: "TSE",
                  titulo: [
                    "Dados Abertos: resultados de 2026 (votação de cada candidatura por município e zona)",
                    "Open data: 2026 results (votes for each candidacy by municipality and electoral zone) (in Portuguese)"
                  ],
                  url: "https://dadosabertos.tse.jus.br/dataset/resultados-2026"
                },
                {
                  veiculo: "TSE",
                  titulo: [
                    "Eleições suplementares: calendário e cidades",
                    "Special elections: calendar and cities (in Portuguese)"
                  ],
                  url: "https://www.tse.jus.br/eleicoes/eleicoes-suplementares"
                },
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Constituição Federal, art. 14, § 6º: para concorrer a outro cargo, o presidente, os governadores e os prefeitos deixam o cargo até 6 meses antes da eleição",
                    "Federal Constitution, art. 14, § 6: to run for another office, the President, governors and mayors must leave office up to 6 months before the election (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art14",
                  data: "1988-10-05"
                },
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Constituição Federal, art. 29, III: prefeitos e vereadores tomam posse em 1º de janeiro do ano seguinte à eleição",
                    "Federal Constitution, art. 29, III: mayors and city councilors take office on January 1 of the year after the election (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art29",
                  data: "1988-10-05"
                },
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Lei nº 9.504/1997 (Lei das Eleições), arts. 1º e 3º: as eleições são no primeiro domingo de outubro; nas cidades com mais de 200 mil eleitores, pode haver 2º turno para prefeito",
                    "Law No. 9,504/1997 (Elections Law), arts. 1 and 3: elections are held on the first Sunday of October; in cities with more than 200,000 voters, there may be a runoff for mayor (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/leis/l9504.htm",
                  data: "1997-09-30"
                },
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Emenda Constitucional nº 111, de 2021: a partir das eleições de 2026, o presidente toma posse em 5 de janeiro e os governadores, em 6 de janeiro",
                    "Constitutional Amendment No. 111 of 2021: starting with the 2026 elections, the President takes office on January 5 and governors on January 6 (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc111.htm",
                  data: "2021-09-28"
                },
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Constituição Federal, art. 57, § 4º: deputados e senadores tomam posse a partir de 1º de fevereiro do primeiro ano da legislatura",
                    "Federal Constitution, art. 57, § 4: deputies and senators take office from February 1 of the first year of the legislative term (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art57",
                  data: "1988-10-05"
                }
              ]
            }
          ]
        },
        {
          titulo: [
            "Fotos do TSE",
            "Photos from the TSE"
          ],
          corpo: [
            [
              "As fotos que vêm do TSE são carregadas direto do site do TSE. Se ele estiver fora do ar, aparece só a primeira letra do nome no lugar da foto.",
              "Photos that come from the TSE are loaded straight from the TSE website. If that website is down, only the first letter of the name appears instead of the photo."
            ]
          ]
        },
        {
          titulo: [
            "Mandatos anteriores",
            "Earlier terms"
          ],
          corpo: [
            [
              "O campo do mandato mostra quem foi eleito em cada mandato anterior (desde 1995 no Brasil e nos estados, desde 1997 nas cidades), segundo o TSE, com o partido da eleição. Durante um mandato, pessoas podem ter saído e vices ou suplentes podem ter assumido: isso não aparece. Eleições suplementares e votos não entram. Em 1994 e 1996 o TSE não liga o vice à chapa e em 1998 e 2000 não publica o nome dos vices, por isso eles não aparecem; em 2012, registra o vice-prefeito com o partido do prefeito, por isso esse partido não aparece. Nos arquivos mais antigos (1990 a 1996), os nomes estão sem acento e os longos foram cortados. Os ministros de cada governo, de 1995 a 2022, vêm das listas da Biblioteca da Presidência da República (FHC, Lula e Dilma) e dos decretos de nomeação e exoneração do Diário Oficial da União (órgãos da Presidência no governo Dilma, Temer e Bolsonaro), cada um com a sua fonte. Nos governos que vêm só do Diário Oficial, não aparecem as substituições de poucos dias que não saem em decreto; o advogado-geral da União e o presidente do Banco Central não entram. Os mandatos anteriores e o de 2027 aparecem com as mesmas partes da página de hoje; o que o site não tem daquele período (votações, composição do STF) é dito na própria aba, com o link oficial.",
              "The term field shows who was elected for each earlier term (since 1995 for Brazil and the states, since 1997 for cities), according to the TSE, with the party they had in the election. During a term, people may have left and vices or alternates may have taken over: that is not shown. Special elections and vote counts are not included. The TSE does not link the vice to the ticket in 1994 and 1996 and does not publish the vices’ names in 1998 and 2000, so they do not appear; in 2012, it records the vice mayor with the mayor’s party, so that party is not shown. In the oldest files (1990 to 1996), names have no accents and long names were cut short. The ministers of each government, from 1995 to 2022, come from the lists of the Presidency Library (Fernando Henrique Cardoso, Lula and Dilma Rousseff) and from the appointment and dismissal decrees in the Official Gazette (the Presidency offices under Dilma Rousseff, and the Temer and Bolsonaro governments), each with its source. For governments that come only from the Official Gazette, short substitutions that are not published as decrees do not appear; the Attorney General and the Central Bank governor are not included. Earlier terms and the 2027 one are shown with the same parts as today's page; whatever the site does not have for that period (votes, the STF's composition) is stated in the tab itself, with the official link."
            ],
            {
              fontes: [
                {
                  veiculo: "TSE",
                  titulo: [
                    "Dados Abertos: candidatos (um conjunto por eleição, de 1994 a 2026; o de 1994 é o primeiro)",
                    "Open data: candidates (one dataset per election, from 1994 to 2026; 1994 is the first) (in Portuguese)"
                  ],
                  url: "https://dadosabertos.tse.jus.br/dataset/candidatos-1994"
                },
                {
                  veiculo: "TSE",
                  titulo: [
                    "Dados Abertos: resultados da eleição de 1990 (senadores eleitos em 1990, no Senado de 1995 a 1998)",
                    "Open data: 1990 election results (senators elected in 1990, who served in the Senate from 1995 to 1998) (in Portuguese)"
                  ],
                  url: "https://dadosabertos.tse.jus.br/dataset/resultados-1990"
                },
                {
                  veiculo: "Senado Federal",
                  titulo: [
                    "Dados Abertos: senadores da 50ª legislatura (1995 a 1999)",
                    "Open data: senators of the 50th legislative term (1995 to 1999) (in Portuguese)"
                  ],
                  url: "https://legis.senado.leg.br/dadosabertos/senador/lista/legislatura/50"
                },
                {
                  veiculo: "Biblioteca da Presidência da República",
                  titulo: [
                    "Galeria dos ex-presidentes: ministérios do governo Fernando Henrique Cardoso (lista em PDF)",
                    "Gallery of former presidents: ministries of the Fernando Henrique Cardoso government (PDF list) (in Portuguese)"
                  ],
                  url: "https://www.gov.br/secretariageral/pt-br/centrais-de-conteudo/biblioteca-da-pr/galeria-dos-ex-presidentes/fernando-henrique-cardoso/ministerios-fhc"
                },
                {
                  veiculo: "Biblioteca da Presidência da República",
                  titulo: [
                    "Galeria dos ex-presidentes: ministérios do governo Luiz Inácio Lula da Silva, de 2003 a 2010 (lista em PDF)",
                    "Gallery of former presidents: ministries of the Luiz Inácio Lula da Silva government, 2003 to 2010 (PDF list) (in Portuguese)"
                  ],
                  url: "https://www.gov.br/secretariageral/pt-br/centrais-de-conteudo/biblioteca-da-pr/galeria-dos-ex-presidentes/luiz-inacio-lula-da-silva/ministerios-lula.pdf"
                },
                {
                  veiculo: "Biblioteca da Presidência da República",
                  titulo: [
                    "Galeria dos ex-presidentes: ministérios do governo Dilma Rousseff (lista em PDF)",
                    "Gallery of former presidents: ministries of the Dilma Rousseff government (PDF list) (in Portuguese)"
                  ],
                  url: "https://www.gov.br/secretariageral/pt-br/centrais-de-conteudo/biblioteca-da-pr/galeria-dos-ex-presidentes/dilma-vana-rousseff/ministerios-dilma.pdf"
                },
                {
                  veiculo: "Diário Oficial da União (Imprensa Nacional)",
                  titulo: [
                    "Busca do Diário Oficial: decretos de nomeação e de exoneração de ministros de Estado",
                    "Official Gazette search: appointment and dismissal decrees of ministers of State (in Portuguese)"
                  ],
                  url: "https://www.in.gov.br/consulta/-/buscar/dou"
                }
              ]
            }
          ]
        },
        {
          titulo: [
            "Ministros do STF",
            "Federal Supreme Court (STF) justices"
          ],
          corpo: [
            [
              "Os ministros do STF não são eleitos: o presidente da República indica, o Senado aprova (pela maioria absoluta, em votação secreta) e a pessoa fica no tribunal até os 75 anos, quando a aposentadoria é obrigatória. O site mostra quem está no STF hoje, na ordem oficial do tribunal (o presidente, o vice e os outros por antiguidade), e, do mesmo jeito para todos: quem indicou, o resultado na Comissão de Constituição, Justiça e Cidadania (CCJ) e no Plenário do Senado (só o placar é público, porque o voto de cada senador é secreto), o decreto de nomeação, a posse, a Turma e a data da aposentadoria obrigatória. Os números do trabalho de cada gabinete (decisões e processos) ficam nos painéis do Corte Aberta, do próprio STF, que não têm um arquivo de dados com endereço fixo: o site leva o link e mostra só o total de decisões do tribunal inteiro que a página oficial publica. A carreira antes do STF não é resumida, porque o STF publica a biografia em texto só de alguns ministros: o perfil de cada um leva ao currículo oficial. O decreto de nomeação é citado pela cópia do Diário Oficial guardada na Biblioteca do STF. Nos mandatos anteriores, a página mostra só como alguém chega ao STF, sem a composição de cada época. Os sites do STF e do Senado são conferidos uma vez por semana.",
              "STF justices are not elected: the President of Brazil nominates them, the Senate approves them (by an absolute majority, in a secret ballot), and they stay on the court until age 75, when retirement is mandatory. The site shows who is on the STF today, in the court's official order (the President, the Vice President and the others by seniority), and, in the same way for everyone: who nominated them, the result in the Senate's Constitution, Justice and Citizenship Committee (CCJ) and in the full Senate (only the totals are public, because each senator's vote is secret), the appointment decree, the swearing-in, the Chamber ({{Turma}}) and the date of mandatory retirement. The numbers on the work of each justice's office (decisions and cases) are on the STF's own dashboards ({{Corte Aberta}}), which have no data file at a fixed address: the site links to them and shows only the total number of decisions of the whole court that the official page publishes. The career before the STF is not summarized, because the STF publishes a text biography for only some of the justices: each profile links to the official résumé. The appointment decree is cited from the copy of the Official Gazette kept in the STF Library. For earlier terms, the page only shows how someone gets to the STF, without the court's composition at the time. The STF and Senate websites are checked once a week."
            ],
            {
              fontes: [
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Constituição Federal, art. 101: o STF tem 11 ministros, com mais de 35 e menos de 70 anos, nomeados pelo presidente da República depois de aprovados pela maioria absoluta do Senado",
                    "Federal Constitution, art. 101: the STF has 11 justices, older than 35 and younger than 70, appointed by the President after approval by an absolute majority of the Senate (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art101",
                  data: "2022-05-17"
                },
                {
                  veiculo: "Planalto",
                  titulo: [
                    "Constituição Federal, art. 52, III e IV: o Senado aprova, por voto secreto, a escolha de algumas autoridades",
                    "Federal Constitution, art. 52, III and IV: the Senate approves the choice of some authorities by secret ballot (in Portuguese)"
                  ],
                  url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm#art52",
                  data: "1988-10-05"
                },
                {
                  veiculo: "Senado Federal",
                  titulo: [
                    "Emenda Constitucional nº 88, de 2015: os ministros do STF se aposentam obrigatoriamente aos 75 anos",
                    "Constitutional Amendment No. 88 of 2015: STF justices must retire at 75 (in Portuguese)"
                  ],
                  url: "https://legis.senado.leg.br/norma/540691/publicacao/15624167",
                  data: "2015-05-07"
                },
                {
                  veiculo: "Supremo Tribunal Federal",
                  titulo: [
                    "O STF: composição do Plenário, Turmas e presidência",
                    "The STF: members of the full court, Chambers (Turmas) and presidency (in Portuguese)"
                  ],
                  url: "https://portal.stf.jus.br/ostf/"
                },
                {
                  veiculo: "Supremo Tribunal Federal (Biblioteca)",
                  titulo: [
                    "Pastas dos Ministros: a composição atual, na ordem oficial, e as datas de cada ministro (indicação, aprovação no Senado, nomeação e posse)",
                    "Justices' files: the current composition, in the official order, and each justice's dates (nomination, Senate approval, appointment and swearing-in) (in Portuguese)"
                  ],
                  url: "https://portal.stf.jus.br/textos/verTexto.asp?servico=bibliotecaConsultaProdutoBibliotecaPastaMinistro&pagina=ComposicaoAtual"
                },
                {
                  veiculo: "Senado Federal",
                  titulo: [
                    "Dados Abertos: mensagens (MSF) com a indicação de autoridades, o parecer da CCJ e o resultado no Plenário",
                    "Open data: messages (MSF) nominating authorities, the CCJ committee report and the result in the full Senate (in Portuguese)"
                  ],
                  url: "https://legis.senado.leg.br/dadosabertos/processo?sigla=MSF&ano=2026"
                },
                {
                  veiculo: "Supremo Tribunal Federal",
                  titulo: [
                    "Corte Aberta: os painéis de estatísticas do STF, com as decisões e o acervo de cada gabinete",
                    "Corte Aberta: the STF statistics dashboards, with the decisions and the caseload of each justice's office (in Portuguese)"
                  ],
                  url: "https://portal.stf.jus.br/hotsites/corteaberta/"
                }
              ]
            }
          ]
        },
        {
          titulo: [
            "História de cada político",
            "Each politician's career"
          ],
          corpo: [
            [
              "A aba “Histórico” do perfil: candidaturas desde 1994 nos dados abertos do TSE (candidaturas e votação por município e zona) e no DivulgaCandContas; mandatos e propostas nos Dados Abertos da Câmara (desde 1987) e do Senado. As eleições são ligadas pelo CPF, pelo título de eleitor ou pelo nome completo com a data de nascimento — nunca só pelo nome; na dúvida, a candidatura fica de fora. Em 1994 e 1996 o TSE não tem CPF nem título, por isso o perfil avisa quando pode faltar uma candidatura desses anos. Essa história é refeita de tempos em tempos, não todo dia.",
              "**The “History” tab of the profile:** candidacies since 1994 from the TSE open data (candidacies and votes by municipality and electoral zone) and DivulgaCandContas; terms and bills from the open data of the Chamber of Deputies (since 1987) and the Senate. Elections are linked by the CPF, the voter ID number or the full name together with the date of birth — never by the name alone; if in doubt, the candidacy is left out. In 1994 and 1996 the TSE has neither CPF nor voter ID, so the profile warns when a candidacy from those years may be missing. This history is rebuilt from time to time, not every day."
            ],
            {
              fontes: [
                {
                  veiculo: "TSE",
                  titulo: [
                    "Dados Abertos: candidatos (um conjunto por eleição, de 1994 a 2026; o de 1994 é o primeiro)",
                    "Open data: candidates (one dataset per election, from 1994 to 2026; 1994 is the first) (in Portuguese)"
                  ],
                  url: "https://dadosabertos.tse.jus.br/dataset/candidatos-1994"
                },
                {
                  veiculo: "Câmara dos Deputados",
                  titulo: [
                    "Dados Abertos: proposições e a situação de cada uma",
                    "Open data: bills and the status of each one (in Portuguese)"
                  ],
                  url: "https://dadosabertos.camara.leg.br/swagger/api.html"
                },
                {
                  veiculo: "Senado Federal",
                  titulo: [
                    "Dados Abertos Legislativos: processos e a situação de cada proposta",
                    "Legislative open data: bills and the status of each one (in Portuguese)"
                  ],
                  url: "https://www12.senado.leg.br/dados-abertos/legislativo"
                }
              ]
            }
          ]
        },
        {
          titulo: [
            "Perfil por mandato",
            "Profile by term"
          ],
          corpo: [
            [
              "Os mandatos de cada pessoa vêm da linha do tempo (TSE, Câmara e Senado). O que quem já foi deputado(a) federal ou senador(a) propôs em mandatos antigos vem dos Dados Abertos da Câmara (proposições e autores, desde 1987) e do Senado (processos de autoria). Votações e gastos: só do mandato em curso.",
              "Each person's terms come from the career timeline (TSE, Chamber of Deputies and Senate). What former federal deputies and senators proposed in past terms comes from the open data of the Chamber of Deputies (bills and authors, since 1987) and the Senate (bills by author). Votes and spending: only for the term in progress."
            ],
            {
              fontes: [
                {
                  veiculo: "TSE",
                  titulo: [
                    "Dados Abertos: candidatos (um conjunto por eleição, de 1994 a 2026; o de 1994 é o primeiro)",
                    "Open data: candidates (one dataset per election, from 1994 to 2026; 1994 is the first) (in Portuguese)"
                  ],
                  url: "https://dadosabertos.tse.jus.br/dataset/candidatos-1994"
                },
                {
                  veiculo: "Câmara dos Deputados",
                  titulo: [
                    "Dados Abertos: proposições e a situação de cada uma",
                    "Open data: bills and the status of each one (in Portuguese)"
                  ],
                  url: "https://dadosabertos.camara.leg.br/swagger/api.html"
                },
                {
                  veiculo: "Senado Federal",
                  titulo: [
                    "Dados Abertos Legislativos: processos e a situação de cada proposta",
                    "Legislative open data: bills and the status of each one (in Portuguese)"
                  ],
                  url: "https://www12.senado.leg.br/dados-abertos/legislativo"
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "atualizacao",
      titulo: [
        "Quando os dados são atualizados",
        "When the data is updated"
      ],
      intro: [
        [
          "Ninguém precisa lembrar de atualizar o site: isso acontece sozinho.",
          "Nobody needs to remember to update the site: it happens by itself."
        ]
      ],
      itens: [
        {
          corpo: [
            [
              "**Todo dia, sozinho.** Um programa começa a buscar os dados às 6h da manhã (horário de Brasília) e guarda o que mudou. O site é publicado com os dados novos no dia 1º de cada mês, nos dias de posse e quando há uma correção ou novidade no site.",
              "**Every day, automatically.** A program starts fetching the data at 6 a.m. Brasília time and keeps what changed. The site is published with the new data on the 1st of each month, on the days when elected officials take office and whenever there is a fix or something new on the site."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Cidades, uma vez por semana.** Outro programa confere os sites oficiais das Câmaras e das prefeituras, as leis e os vetos de cada prefeitura e as Câmaras que usam o SAPL (vereadores e propostas), um grupo de estados por dia: cada estado e cada Câmara são conferidos uma vez por semana.",
              "**Cities, once a week.** Another program checks the official websites of city councils and city governments, the laws and vetoes of each city government and the city councils that use {{SAPL}} (councilors and bills), one group of states per day: each state and each council is checked once a week."
            ]
          ]
        },
        {
          corpo: [
            [
              "**STF, uma vez por semana.** O programa diário confere os sites do Supremo Tribunal Federal e do Senado uma vez por semana: quem está no tribunal, a presidência, as Turmas e as indicações para uma cadeira vazia. Se um site estiver fora do ar, fica o que já estava publicado.",
              "**The STF, once a week.** The daily program checks the websites of the Federal Supreme Court and the Senate once a week: who is on the court, the presidency, the Chambers ({{Turmas}}) and the nominations for an empty seat. If a website is down, what was already published stays."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Alguns sites oficiais não aceitam o nosso robô**, que roda fora do Brasil (de algumas Assembleias e Câmaras Municipais). Esses dados são atualizados à mão, de um computador no Brasil. A página de cada estado e de cada cidade, e cada perfil com dados de uma Assembleia ou Câmara, mostra a **data da última atualização** e avisa quando ela tem mais de 8 dias.",
              "**Some official websites do not accept our robot**, which runs outside Brazil (some state legislatures and city councils). That data is updated by hand, from a computer in Brazil. Each state and city page, and each profile with data from a legislature, shows the **date of the last update** and says so when it is more than 8 days old."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Só muda o que mudou de verdade.** Se nada mudou na fonte oficial, a informação fica igual.",
              "**Only what really changed is updated.** If nothing changed in the official source, the information stays the same."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Os perfis do Congresso, do presidente, do vice e dos ministros do STF mostram a data da última atualização**, no fim da página.",
              "**The profiles of members of Congress, the President, the Vice President and the STF justices show the date of their last update**, at the end of the page."
            ]
          ]
        },
        {
          corpo: [
            [
              "**Perto de cada informação está a fonte**, com o link. Quando são várias, um botão abre a lista.",
              "**The source is next to each piece of information**, with the link. When there are several, a button opens the list."
            ]
          ]
        }
      ]
    },
    {
      id: "publicos",
      titulo: [
        "Os dados são públicos",
        "The data is public"
      ],
      resto: [
        [
          "Os órgãos públicos têm o dever de divulgar as informações que interessam a todos, num lugar fácil de achar. É o que diz a [[https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm|Lei de Acesso à Informação (Lei nº 12.527, de 2011)]]. Por isso, você pode conferir tudo nos links desta página e nas fontes de cada perfil. E qualquer pessoa pode usar esses dados.",
          "Public bodies must publish information that matters to everyone, in a place that is easy to find. That is what Brazil's [[https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm|Access to Information Law (Law No. 12,527 of 2011)]] says. That is why you can check everything through the links on this page and the sources in each profile. And anyone can use this data."
        ]
      ]
    }
  ]
}

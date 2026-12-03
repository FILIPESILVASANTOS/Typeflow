# Typeflow

**Typeflow** é uma demonstração estática e gratuita de treino de digitação, com foco em velocidade, precisão e prática de código. Funciona como visitante e não oferece contas, API, sincronização ou rankings online.

Projeto independente desenvolvido com HTML, CSS e JavaScript puro. Não exige conta, backend ou envio do texto digitado para um servidor.

## Recursos

- Testes cronometrados de 15, 30, 60, 120 e 300 segundos
- Exercícios por quantidade de palavras, incluindo tamanho personalizado de 1 a 1.000 palavras
- Modos de frases, Zen, trechos originais de código em 14 linguagens e texto personalizado
- WPM líquido e bruto, precisão, consistência e pico de velocidade
- Identificação das teclas com maior quantidade de erros
- Gráfico de velocidade ao longo da sessão
- Histórico local das sessões
- Temas Noite, Claro, Oceano e Sakura
- Layout responsivo para desktop e celular

## Métricas

- **WPM líquido:** caracteres corretos ÷ 5 ÷ minutos decorridos.
- **Raw WPM:** caracteres digitados ÷ 5 ÷ minutos decorridos.
- **Precisão:** caracteres corretos ÷ caracteres digitados; uma sessão vazia mostra 100% durante a preparação.
- **Pico e consistência:** calculados sobre intervalos de digitação de até um segundo. Consistência é `max(0, 100 − desvio-padrão ÷ média × 100)`; sem velocidade mensurável, é 0%.

O cronômetro usa tempo de parede. No modo Zen, a sessão segue sem limite e pode ser encerrada com `Esc`. O texto personalizado e o modo Zen não são resultados competitivos. Exercícios padrão bloqueiam colagem, mas, sem validação de servidor, essa restrição não constitui mecanismo antifraude.

## Executar localmente

Clone o repositório e abra `index.html` no navegador. Para usar um servidor local, execute:

```powershell
python -m http.server 5500
```

Depois acesse http://localhost:5500.

## Testes

Com Node.js 18 ou superior, execute os testes unitários do motor:

```powershell
node --test tests/typing-engine.test.cjs
```

## Publicação de teste

O projeto pode ser visualizado pelo GitHub Pages enquanto estiver em desenvolvimento:

https://filipesilvasantos.github.io/Typeflow/

O GitHub é o ambiente de desenvolvimento e demonstração desta versão. A implantação comercial e a eventual monetização serão avaliadas posteriormente em domínio próprio e hospedagem adequada.

## Limitações e próximos passos

Texto digitado, histórico e tema ficam no armazenamento local do navegador (`localStorage`); não há autenticação nem dados sincronizados. A demonstração não inventa resultados online: contas, recuperação de senha, PostgreSQL, API, rankings, antifraude, conquistas e desafios precisam de uma aplicação backend e infraestrutura de produção, inexistentes neste repositório. O desenvolvimento futuro deve começar pela especificação do backend, migrações e contratos de API antes de expor recursos competitivos.

Consulte [a política de privacidade](privacidade.html) para detalhes sobre hospedagem, fontes externas e dados locais. Não insira informações confidenciais em textos personalizados.

## Tecnologias

HTML5 · CSS3 · JavaScript · Canvas API · localStorage

## Licença

A licença ainda não foi definida.
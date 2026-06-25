-- ===================== TRILHA 2: WINDOWS 11 =================================
-- Quiz 7 (Lição: Introdução ao Windows 11)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000033', 'a4a4a4a4-0000-4000-8000-000000000007', 'O Windows 11 é um exemplo de qual tipo de programa?', 'multipla_escolha', 0, 'O Windows 11 é um sistema operacional, o software que gerencia todo o computador.', '🪟', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000034', 'a4a4a4a4-0000-4000-8000-000000000007', 'No Windows 11, o Menu Iniciar fica centralizado por padrão.', 'verdadeiro_falso', 1, 'O Windows 11 trouxe o Menu Iniciar centralizado na barra de tarefas.', '🎯', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000035', 'a4a4a4a4-0000-4000-8000-000000000007', 'Qual versão do Windows introduziu o Menu Iniciar pela primeira vez?', 'multipla_escolha', 2, 'O Windows 95 foi o primeiro a trazer o Menu Iniciar.', '🕘', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000036', 'a4a4a4a4-0000-4000-8000-000000000007', 'Qual é o navegador de internet que já vem instalado no Windows 11?', 'multipla_escolha', 3, 'O Microsoft Edge é o navegador padrão do Windows.', '🌐', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000037', 'a4a4a4a4-0000-4000-8000-000000000007', 'A loja de aplicativos do Windows 11 se chama Microsoft Store.', 'verdadeiro_falso', 4, 'A Microsoft Store é a loja oficial de apps e jogos do Windows.', '🛒', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Sistema operacional', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Antivírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Navegador', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Planilha', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000034'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000034'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows 95', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows 11', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows XP', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows 10', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Microsoft Edge', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Google Chrome', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Mozilla Firefox', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Safari', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000037'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000037'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 8 (Lição: Janelas, Barra de Tarefas e Área de Trabalho)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000038', 'a4a4a4a4-0000-4000-8000-000000000008', 'Qual botão da janela a faz desaparecer da tela, mas mantém o programa aberto na barra de tarefas?', 'multipla_escolha', 0, 'O botão Minimizar esconde a janela sem fechar o programa.', '🗕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000039', 'a4a4a4a4-0000-4000-8000-000000000008', 'Usar vários programas ao mesmo tempo no Windows é chamado de multitarefa.', 'verdadeiro_falso', 1, 'Multitarefa é a capacidade de executar vários programas simultaneamente.', '🔀', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000040', 'a4a4a4a4-0000-4000-8000-000000000008', 'Para que serve a Lixeira na Área de Trabalho?', 'multipla_escolha', 2, 'A Lixeira guarda arquivos apagados, permitindo restaurá-los depois.', '🗑️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000041', 'a4a4a4a4-0000-4000-8000-000000000008', 'A Barra de Tarefas do Windows 11 fica na parte inferior da tela com os ícones centralizados.', 'verdadeiro_falso', 3, 'A barra de tarefas fica embaixo e, no Windows 11, traz os ícones ao centro.', '📊', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000042', 'a4a4a4a4-0000-4000-8000-000000000008', 'Pela barra de títulos de uma janela é possível:', 'multipla_escolha', 4, 'Clicando e arrastando a barra de títulos, movemos a janela pela tela.', '🗔', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Minimizar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Fechar', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Maximizar', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Restaurar', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000039'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000039'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Guardar arquivos apagados para poder restaurá-los', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Instalar novos programas', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Navegar na internet', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Aumentar a memória RAM', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000041'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000041'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Mover a janela pela tela', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Apagar o arquivo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Imprimir o documento', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Desligar o computador', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 9 (Lição: Teclas de Atalho do Windows)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000043', 'a4a4a4a4-0000-4000-8000-000000000009', 'Qual atalho COPIA o item selecionado?', 'multipla_escolha', 0, 'Ctrl + C copia o item selecionado para a área de transferência.', '⌨️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000044', 'a4a4a4a4-0000-4000-8000-000000000009', 'O atalho Ctrl + V serve para COLAR o item copiado.', 'verdadeiro_falso', 1, 'Ctrl + V cola o conteúdo da área de transferência.', '📋', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000045', 'a4a4a4a4-0000-4000-8000-000000000009', 'Qual atalho abre o Explorador de Arquivos?', 'multipla_escolha', 2, 'Windows + E abre o Explorador de Arquivos.', '📁', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000046', 'a4a4a4a4-0000-4000-8000-000000000009', 'O atalho Alt + F4 fecha o aplicativo ativo.', 'verdadeiro_falso', 3, 'Alt + F4 fecha a janela ou programa que está em uso.', '❌', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000047', 'a4a4a4a4-0000-4000-8000-000000000009', 'Qual atalho serve para DESFAZER a última ação?', 'multipla_escolha', 4, 'Ctrl + Z desfaz a última ação realizada.', '↩️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + C', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + V', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + X', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000043'::uuid, 'Ctrl + Z', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000044'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000044'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + E', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + D', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + L', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000045'::uuid, 'Windows + R', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000046'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000046'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'Ctrl + Z', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'Ctrl + C', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'Ctrl + S', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000047'::uuid, 'F2', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 10 (Lição: Gerenciamento de Arquivos e Pastas)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000048', 'a4a4a4a4-0000-4000-8000-000000000010', 'Como se chama o programa do Windows usado para encontrar e organizar arquivos?', 'multipla_escolha', 0, 'O Explorador de Arquivos (Windows Explorer) gerencia pastas e arquivos.', '📂', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000049', 'a4a4a4a4-0000-4000-8000-000000000010', 'PNG e JPEG são tipos de arquivos de:', 'multipla_escolha', 1, 'PNG e JPEG são formatos de arquivos de imagem.', '🖼️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000050', 'a4a4a4a4-0000-4000-8000-000000000010', 'Os arquivos no Windows são organizados dentro de pastas e subpastas.', 'verdadeiro_falso', 2, 'As pastas servem para organizar e agrupar os arquivos.', '🗂️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000051', 'a4a4a4a4-0000-4000-8000-000000000010', 'Qual atalho exclui um arquivo de forma PERMANENTE (sem ir para a lixeira)?', 'multipla_escolha', 3, 'Shift + Delete exclui o arquivo definitivamente, sem passar pela Lixeira.', '🗑️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000052', 'a4a4a4a4-0000-4000-8000-000000000010', 'MP3 e WAV são formatos de arquivos de música/áudio.', 'verdadeiro_falso', 4, 'MP3 e WAV são formatos comuns de arquivos de som.', '🎵', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Explorador de Arquivos', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Painel de Controle', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Bloco de Notas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000048'::uuid, 'Calculadora', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Imagem', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Texto', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Música', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000049'::uuid, 'Vídeo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000050'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000050'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Shift + Delete', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Ctrl + Delete', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Apenas Delete', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000051'::uuid, 'Alt + Delete', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000052'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000052'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 11 (Lição: Painel de Controle e Contas de Usuário)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000053', 'a4a4a4a4-0000-4000-8000-000000000011', 'Para que serve o Painel de Controle do Windows?', 'multipla_escolha', 0, 'O Painel de Controle permite configurar e personalizar o sistema.', '⚙️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000054', 'a4a4a4a4-0000-4000-8000-000000000011', 'Quais são os dois tipos de conta de usuário no Windows 11?', 'multipla_escolha', 1, 'As contas são: Usuário Padrão e Administrador.', '👥', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000055', 'a4a4a4a4-0000-4000-8000-000000000011', 'A conta de Administrador tem mais permissões que a conta de Usuário Padrão.', 'verdadeiro_falso', 2, 'O Administrador pode instalar programas e gerenciar outras contas.', '🔑', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000056', 'a4a4a4a4-0000-4000-8000-000000000011', 'O que é um software livre?', 'multipla_escolha', 3, 'Software livre pode ser executado, copiado, modificado e redistribuído livremente.', '🆓', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000057', 'a4a4a4a4-0000-4000-8000-000000000011', 'Para desinstalar um programa, usamos a opção "Desinstalar um programa" do Painel de Controle.', 'verdadeiro_falso', 4, 'Pelo Painel de Controle é possível desinstalar programas com segurança.', '🧹', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Configurar e personalizar o sistema', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Navegar na internet', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Editar fotos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Criar apresentações', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Usuário Padrão e Administrador', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Básica e Avançada', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Visitante e Convidado', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Local e Global', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000055'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000055'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Programa que pode ser usado, copiado e modificado livremente', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Programa que custa muito caro', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Programa que só funciona no Mac', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Um tipo de vírus', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000057'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000057'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 12 (Lição: E-mail e Correio Eletrônico)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000058', 'a4a4a4a4-0000-4000-8000-000000000012', 'Qual é o serviço de e-mail da empresa Google?', 'multipla_escolha', 0, 'O Gmail é o serviço de e-mail do Google.', '📧', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000059', 'a4a4a4a4-0000-4000-8000-000000000012', 'O Outlook é o serviço de e-mail da Microsoft.', 'verdadeiro_falso', 1, 'O Outlook pertence à Microsoft e dá acesso a serviços como a Microsoft Store.', '📨', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000060', 'a4a4a4a4-0000-4000-8000-000000000012', 'Para enviar um arquivo junto com o e-mail, usamos o recurso de:', 'multipla_escolha', 2, 'O anexo permite enviar arquivos junto da mensagem de e-mail.', '📎', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000061', 'a4a4a4a4-0000-4000-8000-000000000012', 'O ícone usado para anexar arquivos costuma ser um clipe de papel.', 'verdadeiro_falso', 3, 'O símbolo de anexar é um clipe de papel na maioria dos serviços de e-mail.', '📌', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000062', 'a4a4a4a4-0000-4000-8000-000000000012', 'É possível enviar o mesmo e-mail para várias pessoas ao mesmo tempo.', 'verdadeiro_falso', 4, 'Basta adicionar vários endereços no campo de destinatários.', '👨‍👩‍👧', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000058'::uuid, 'Gmail', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000058'::uuid, 'Outlook', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000058'::uuid, 'iCloud', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000058'::uuid, 'Yahoo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000059'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000059'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000060'::uuid, 'Anexo', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000060'::uuid, 'Assunto', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000060'::uuid, 'Assinatura', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000060'::uuid, 'Rascunho', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000061'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000061'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000062'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000062'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 13 (Lição: Armazenamento em Nuvem e Extensões)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000063', 'a4a4a4a4-0000-4000-8000-000000000013', 'O que é armazenamento em nuvem?', 'multipla_escolha', 0, 'É guardar arquivos em servidores remotos, acessíveis pela internet.', '☁️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000064', 'a4a4a4a4-0000-4000-8000-000000000013', 'O Google Drive é um serviço de armazenamento em nuvem.', 'verdadeiro_falso', 1, 'O Google Drive guarda arquivos na nuvem, acessíveis de qualquer dispositivo.', '📁', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000065', 'a4a4a4a4-0000-4000-8000-000000000013', 'Qual destes NÃO é um serviço de armazenamento em nuvem?', 'multipla_escolha', 2, 'O Paint é um programa de desenho, não um serviço de nuvem.', '🖌️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000066', 'a4a4a4a4-0000-4000-8000-000000000013', 'Para acessar arquivos na nuvem é necessário ter conexão com a internet.', 'verdadeiro_falso', 3, 'A nuvem depende da internet para acessar e sincronizar os arquivos.', '🌐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000067', 'a4a4a4a4-0000-4000-8000-000000000013', 'O que são extensões do Google Chrome?', 'multipla_escolha', 4, 'Extensões são pequenos programas que adicionam recursos ao navegador.', '🧩', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Guardar arquivos em servidores acessíveis pela internet', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Guardar arquivos apenas no HD do PC', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Imprimir documentos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000063'::uuid, 'Um tipo de vírus', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000064'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000064'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'Paint', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'OneDrive', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'Dropbox', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000065'::uuid, 'iCloud', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000066'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000066'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Pequenos programas que adicionam funções ao navegador', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Tipos de cabo de internet', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Peças do computador', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000067'::uuid, 'Modelos de impressora', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Quiz 14 (BOSS: Desafio Final Windows 11)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000068', 'a4a4a4a4-0000-4000-8000-000000000014', 'Em que ano o Windows 11 foi lançado?', 'multipla_escolha', 0, 'O Windows 11 foi lançado em 2021.', '📅', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000069', 'a4a4a4a4-0000-4000-8000-000000000014', 'Qual atalho RECORTA o item selecionado?', 'multipla_escolha', 1, 'Ctrl + X recorta (move) o item selecionado.', '✂️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000070', 'a4a4a4a4-0000-4000-8000-000000000014', 'O atalho Windows + D exibe a Área de Trabalho minimizando as janelas.', 'verdadeiro_falso', 2, 'Windows + D mostra a área de trabalho rapidamente.', '🖥️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000071', 'a4a4a4a4-0000-4000-8000-000000000014', 'Qual a melhor forma de armazenar arquivos para acessá-los de qualquer dispositivo?', 'multipla_escolha', 3, 'A nuvem permite acesso de qualquer lugar com internet.', '☁️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000072', 'a4a4a4a4-0000-4000-8000-000000000014', 'EXE, DLL e SYS são exemplos de arquivos do sistema.', 'verdadeiro_falso', 4, 'Esses formatos fazem parte do funcionamento do sistema operacional.', '🛠️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000073', 'a4a4a4a4-0000-4000-8000-000000000014', 'Qual atalho serve para RENOMEAR um arquivo selecionado?', 'multipla_escolha', 5, 'A tecla F2 renomeia o item selecionado.', '✏️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000074', 'a4a4a4a4-0000-4000-8000-000000000014', 'Apenas a conta de Administrador pode excluir outras contas de usuário.', 'verdadeiro_falso', 6, 'Somente o Administrador tem permissão para gerenciar e excluir contas.', '🔐', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2021', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2015', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2001', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2010', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + X', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + C', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + V', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + A', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000070'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000070'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Na nuvem (Google Drive, OneDrive)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Apenas em um caderno', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Apenas no Bloco de Notas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Apenas imprimindo tudo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000072'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000072'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'F2', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'F5', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'Ctrl + R', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'Alt + Tab', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000074'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000074'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);


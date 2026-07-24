-- convert bad ordenacao e8e8e8e8-0000-4000-8000-000000200063
UPDATE questoes SET
    tipo = 'resposta_digitada',
    dificuldade = 'basico',
    enunciado = CASE
      WHEN enunciado ILIKE '%negrito%' THEN 'Qual o atalho de teclado para negrito no Word?'
      WHEN enunciado ILIKE '%LibreOffice%' OR enunciado ILIKE '%pares%' THEN 'Qual o nome do equivalente ao Word no LibreOffice?'
      WHEN enunciado ILIKE '%extensão%' OR enunciado ILIKE '%programa%' THEN 'Qual a extensão padrão dos documentos atuais do Word?'
      WHEN enunciado ILIKE '%ambientes%' THEN 'Em que tipo de ambiente o Word é amplamente utilizado?'
      WHEN enunciado ILIKE '%ideia%' OR enunciado ILIKE '%popular%' THEN 'O Word é o software mais popular de edição de qual tipo de conteúdo?'
      ELSE 'Digite o termo principal relacionado a: ' || left(enunciado, 80)
    END
  WHERE id = 'e8e8e8e8-0000-4000-8000-000000200063';
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200063';
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
  VALUES (
    gen_random_uuid(),
    'e8e8e8e8-0000-4000-8000-000000200063',
    CASE
      WHEN 'Ordene os pares Microsoft → LibreOffice:' ILIKE '%negrito%' THEN 'Ctrl+B'
      WHEN 'Ordene os pares Microsoft → LibreOffice:' ILIKE '%LibreOffice%' OR 'Ordene os pares Microsoft → LibreOffice:' ILIKE '%pares%' THEN 'Writer'
      WHEN 'Ordene os pares Microsoft → LibreOffice:' ILIKE '%extensão%' OR 'Ordene os pares Microsoft → LibreOffice:' ILIKE '%programa%' THEN '.docx'
      WHEN 'Ordene os pares Microsoft → LibreOffice:' ILIKE '%ambientes%' THEN 'escritório'
      WHEN 'Ordene os pares Microsoft → LibreOffice:' ILIKE '%ideia%' OR 'Ordene os pares Microsoft → LibreOffice:' ILIKE '%popular%' THEN 'texto'
      ELSE 'ok'
    END,
    true,
    0
  );
-- convert bad ordenacao e8e8e8e8-0000-4000-8000-000000200453
UPDATE questoes SET
    tipo = 'resposta_digitada',
    dificuldade = 'basico',
    enunciado = CASE
      WHEN enunciado ILIKE '%negrito%' THEN 'Qual o atalho de teclado para negrito no Word?'
      WHEN enunciado ILIKE '%LibreOffice%' OR enunciado ILIKE '%pares%' THEN 'Qual o nome do equivalente ao Word no LibreOffice?'
      WHEN enunciado ILIKE '%extensão%' OR enunciado ILIKE '%programa%' THEN 'Qual a extensão padrão dos documentos atuais do Word?'
      WHEN enunciado ILIKE '%ambientes%' THEN 'Em que tipo de ambiente o Word é amplamente utilizado?'
      WHEN enunciado ILIKE '%ideia%' OR enunciado ILIKE '%popular%' THEN 'O Word é o software mais popular de edição de qual tipo de conteúdo?'
      ELSE 'Digite o termo principal relacionado a: ' || left(enunciado, 80)
    END
  WHERE id = 'e8e8e8e8-0000-4000-8000-000000200453';
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200453';
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
  VALUES (
    gen_random_uuid(),
    'e8e8e8e8-0000-4000-8000-000000200453',
    CASE
      WHEN 'Ordene ambientes típicos de uso do Word:' ILIKE '%negrito%' THEN 'Ctrl+B'
      WHEN 'Ordene ambientes típicos de uso do Word:' ILIKE '%LibreOffice%' OR 'Ordene ambientes típicos de uso do Word:' ILIKE '%pares%' THEN 'Writer'
      WHEN 'Ordene ambientes típicos de uso do Word:' ILIKE '%extensão%' OR 'Ordene ambientes típicos de uso do Word:' ILIKE '%programa%' THEN '.docx'
      WHEN 'Ordene ambientes típicos de uso do Word:' ILIKE '%ambientes%' THEN 'escritório'
      WHEN 'Ordene ambientes típicos de uso do Word:' ILIKE '%ideia%' OR 'Ordene ambientes típicos de uso do Word:' ILIKE '%popular%' THEN 'texto'
      ELSE 'ok'
    END,
    true,
    0
  );
-- convert bad ordenacao e8e8e8e8-0000-4000-8000-000000200463
UPDATE questoes SET
    tipo = 'resposta_digitada',
    dificuldade = 'basico',
    enunciado = CASE
      WHEN enunciado ILIKE '%negrito%' THEN 'Qual o atalho de teclado para negrito no Word?'
      WHEN enunciado ILIKE '%LibreOffice%' OR enunciado ILIKE '%pares%' THEN 'Qual o nome do equivalente ao Word no LibreOffice?'
      WHEN enunciado ILIKE '%extensão%' OR enunciado ILIKE '%programa%' THEN 'Qual a extensão padrão dos documentos atuais do Word?'
      WHEN enunciado ILIKE '%ambientes%' THEN 'Em que tipo de ambiente o Word é amplamente utilizado?'
      WHEN enunciado ILIKE '%ideia%' OR enunciado ILIKE '%popular%' THEN 'O Word é o software mais popular de edição de qual tipo de conteúdo?'
      ELSE 'Digite o termo principal relacionado a: ' || left(enunciado, 80)
    END
  WHERE id = 'e8e8e8e8-0000-4000-8000-000000200463';
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200463';
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
  VALUES (
    gen_random_uuid(),
    'e8e8e8e8-0000-4000-8000-000000200463',
    CASE
      WHEN 'Ordene a ideia central sobre o Word:' ILIKE '%negrito%' THEN 'Ctrl+B'
      WHEN 'Ordene a ideia central sobre o Word:' ILIKE '%LibreOffice%' OR 'Ordene a ideia central sobre o Word:' ILIKE '%pares%' THEN 'Writer'
      WHEN 'Ordene a ideia central sobre o Word:' ILIKE '%extensão%' OR 'Ordene a ideia central sobre o Word:' ILIKE '%programa%' THEN '.docx'
      WHEN 'Ordene a ideia central sobre o Word:' ILIKE '%ambientes%' THEN 'escritório'
      WHEN 'Ordene a ideia central sobre o Word:' ILIKE '%ideia%' OR 'Ordene a ideia central sobre o Word:' ILIKE '%popular%' THEN 'texto'
      ELSE 'ok'
    END,
    true,
    0
  );
-- convert bad ordenacao e8e8e8e8-0000-4000-8000-000000200473
UPDATE questoes SET
    tipo = 'resposta_digitada',
    dificuldade = 'basico',
    enunciado = CASE
      WHEN enunciado ILIKE '%negrito%' THEN 'Qual o atalho de teclado para negrito no Word?'
      WHEN enunciado ILIKE '%LibreOffice%' OR enunciado ILIKE '%pares%' THEN 'Qual o nome do equivalente ao Word no LibreOffice?'
      WHEN enunciado ILIKE '%extensão%' OR enunciado ILIKE '%programa%' THEN 'Qual a extensão padrão dos documentos atuais do Word?'
      WHEN enunciado ILIKE '%ambientes%' THEN 'Em que tipo de ambiente o Word é amplamente utilizado?'
      WHEN enunciado ILIKE '%ideia%' OR enunciado ILIKE '%popular%' THEN 'O Word é o software mais popular de edição de qual tipo de conteúdo?'
      ELSE 'Digite o termo principal relacionado a: ' || left(enunciado, 80)
    END
  WHERE id = 'e8e8e8e8-0000-4000-8000-000000200473';
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200473';
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
  VALUES (
    gen_random_uuid(),
    'e8e8e8e8-0000-4000-8000-000000200473',
    CASE
      WHEN 'Ordene: programa → tipo → extensão:' ILIKE '%negrito%' THEN 'Ctrl+B'
      WHEN 'Ordene: programa → tipo → extensão:' ILIKE '%LibreOffice%' OR 'Ordene: programa → tipo → extensão:' ILIKE '%pares%' THEN 'Writer'
      WHEN 'Ordene: programa → tipo → extensão:' ILIKE '%extensão%' OR 'Ordene: programa → tipo → extensão:' ILIKE '%programa%' THEN '.docx'
      WHEN 'Ordene: programa → tipo → extensão:' ILIKE '%ambientes%' THEN 'escritório'
      WHEN 'Ordene: programa → tipo → extensão:' ILIKE '%ideia%' OR 'Ordene: programa → tipo → extensão:' ILIKE '%popular%' THEN 'texto'
      ELSE 'ok'
    END,
    true,
    0
  );
-- convert bad ordenacao e8e8e8e8-0000-4000-8000-000000200173
UPDATE questoes SET
    tipo = 'resposta_digitada',
    dificuldade = 'basico',
    enunciado = CASE
      WHEN enunciado ILIKE '%negrito%' THEN 'Qual o atalho de teclado para negrito no Word?'
      WHEN enunciado ILIKE '%LibreOffice%' OR enunciado ILIKE '%pares%' THEN 'Qual o nome do equivalente ao Word no LibreOffice?'
      WHEN enunciado ILIKE '%extensão%' OR enunciado ILIKE '%programa%' THEN 'Qual a extensão padrão dos documentos atuais do Word?'
      WHEN enunciado ILIKE '%ambientes%' THEN 'Em que tipo de ambiente o Word é amplamente utilizado?'
      WHEN enunciado ILIKE '%ideia%' OR enunciado ILIKE '%popular%' THEN 'O Word é o software mais popular de edição de qual tipo de conteúdo?'
      ELSE 'Digite o termo principal relacionado a: ' || left(enunciado, 80)
    END
  WHERE id = 'e8e8e8e8-0000-4000-8000-000000200173';
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200173';
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
  VALUES (
    gen_random_uuid(),
    'e8e8e8e8-0000-4000-8000-000000200173',
    CASE
      WHEN 'Ordene as teclas do atalho de negrito:' ILIKE '%negrito%' THEN 'Ctrl+B'
      WHEN 'Ordene as teclas do atalho de negrito:' ILIKE '%LibreOffice%' OR 'Ordene as teclas do atalho de negrito:' ILIKE '%pares%' THEN 'Writer'
      WHEN 'Ordene as teclas do atalho de negrito:' ILIKE '%extensão%' OR 'Ordene as teclas do atalho de negrito:' ILIKE '%programa%' THEN '.docx'
      WHEN 'Ordene as teclas do atalho de negrito:' ILIKE '%ambientes%' THEN 'escritório'
      WHEN 'Ordene as teclas do atalho de negrito:' ILIKE '%ideia%' OR 'Ordene as teclas do atalho de negrito:' ILIKE '%popular%' THEN 'texto'
      ELSE 'ok'
    END,
    true,
    0
  );
-- convert bad ordenacao e8e8e8e8-0000-4000-8000-000000200183
UPDATE questoes SET
    tipo = 'resposta_digitada',
    dificuldade = 'basico',
    enunciado = CASE
      WHEN enunciado ILIKE '%negrito%' THEN 'Qual o atalho de teclado para negrito no Word?'
      WHEN enunciado ILIKE '%LibreOffice%' OR enunciado ILIKE '%pares%' THEN 'Qual o nome do equivalente ao Word no LibreOffice?'
      WHEN enunciado ILIKE '%extensão%' OR enunciado ILIKE '%programa%' THEN 'Qual a extensão padrão dos documentos atuais do Word?'
      WHEN enunciado ILIKE '%ambientes%' THEN 'Em que tipo de ambiente o Word é amplamente utilizado?'
      WHEN enunciado ILIKE '%ideia%' OR enunciado ILIKE '%popular%' THEN 'O Word é o software mais popular de edição de qual tipo de conteúdo?'
      ELSE 'Digite o termo principal relacionado a: ' || left(enunciado, 80)
    END
  WHERE id = 'e8e8e8e8-0000-4000-8000-000000200183';
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200183';
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
  VALUES (
    gen_random_uuid(),
    'e8e8e8e8-0000-4000-8000-000000200183',
    CASE
      WHEN 'Ordene: ação → atalho → resultado:' ILIKE '%negrito%' THEN 'Ctrl+B'
      WHEN 'Ordene: ação → atalho → resultado:' ILIKE '%LibreOffice%' OR 'Ordene: ação → atalho → resultado:' ILIKE '%pares%' THEN 'Writer'
      WHEN 'Ordene: ação → atalho → resultado:' ILIKE '%extensão%' OR 'Ordene: ação → atalho → resultado:' ILIKE '%programa%' THEN '.docx'
      WHEN 'Ordene: ação → atalho → resultado:' ILIKE '%ambientes%' THEN 'escritório'
      WHEN 'Ordene: ação → atalho → resultado:' ILIKE '%ideia%' OR 'Ordene: ação → atalho → resultado:' ILIKE '%popular%' THEN 'texto'
      ELSE 'ok'
    END,
    true,
    0
  );
-- convert bad ordenacao e8e8e8e8-0000-4000-8000-000000200413
UPDATE questoes SET
    tipo = 'resposta_digitada',
    dificuldade = 'basico',
    enunciado = CASE
      WHEN enunciado ILIKE '%negrito%' THEN 'Qual o atalho de teclado para negrito no Word?'
      WHEN enunciado ILIKE '%LibreOffice%' OR enunciado ILIKE '%pares%' THEN 'Qual o nome do equivalente ao Word no LibreOffice?'
      WHEN enunciado ILIKE '%extensão%' OR enunciado ILIKE '%programa%' THEN 'Qual a extensão padrão dos documentos atuais do Word?'
      WHEN enunciado ILIKE '%ambientes%' THEN 'Em que tipo de ambiente o Word é amplamente utilizado?'
      WHEN enunciado ILIKE '%ideia%' OR enunciado ILIKE '%popular%' THEN 'O Word é o software mais popular de edição de qual tipo de conteúdo?'
      ELSE 'Digite o termo principal relacionado a: ' || left(enunciado, 80)
    END
  WHERE id = 'e8e8e8e8-0000-4000-8000-000000200413';
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200413';
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
  VALUES (
    gen_random_uuid(),
    'e8e8e8e8-0000-4000-8000-000000200413',
    CASE
      WHEN 'Ordene o conceito de kerning:' ILIKE '%negrito%' THEN 'Ctrl+B'
      WHEN 'Ordene o conceito de kerning:' ILIKE '%LibreOffice%' OR 'Ordene o conceito de kerning:' ILIKE '%pares%' THEN 'Writer'
      WHEN 'Ordene o conceito de kerning:' ILIKE '%extensão%' OR 'Ordene o conceito de kerning:' ILIKE '%programa%' THEN '.docx'
      WHEN 'Ordene o conceito de kerning:' ILIKE '%ambientes%' THEN 'escritório'
      WHEN 'Ordene o conceito de kerning:' ILIKE '%ideia%' OR 'Ordene o conceito de kerning:' ILIKE '%popular%' THEN 'texto'
      ELSE 'ok'
    END,
    true,
    0
  );
-- convert bad ordenacao e8e8e8e8-0000-4000-8000-000000200423
UPDATE questoes SET
    tipo = 'resposta_digitada',
    dificuldade = 'basico',
    enunciado = CASE
      WHEN enunciado ILIKE '%negrito%' THEN 'Qual o atalho de teclado para negrito no Word?'
      WHEN enunciado ILIKE '%LibreOffice%' OR enunciado ILIKE '%pares%' THEN 'Qual o nome do equivalente ao Word no LibreOffice?'
      WHEN enunciado ILIKE '%extensão%' OR enunciado ILIKE '%programa%' THEN 'Qual a extensão padrão dos documentos atuais do Word?'
      WHEN enunciado ILIKE '%ambientes%' THEN 'Em que tipo de ambiente o Word é amplamente utilizado?'
      WHEN enunciado ILIKE '%ideia%' OR enunciado ILIKE '%popular%' THEN 'O Word é o software mais popular de edição de qual tipo de conteúdo?'
      ELSE 'Digite o termo principal relacionado a: ' || left(enunciado, 80)
    END
  WHERE id = 'e8e8e8e8-0000-4000-8000-000000200423';
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200423';
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
  VALUES (
    gen_random_uuid(),
    'e8e8e8e8-0000-4000-8000-000000200423',
    CASE
      WHEN 'Ordene o significado de Vincular ao Anterior:' ILIKE '%negrito%' THEN 'Ctrl+B'
      WHEN 'Ordene o significado de Vincular ao Anterior:' ILIKE '%LibreOffice%' OR 'Ordene o significado de Vincular ao Anterior:' ILIKE '%pares%' THEN 'Writer'
      WHEN 'Ordene o significado de Vincular ao Anterior:' ILIKE '%extensão%' OR 'Ordene o significado de Vincular ao Anterior:' ILIKE '%programa%' THEN '.docx'
      WHEN 'Ordene o significado de Vincular ao Anterior:' ILIKE '%ambientes%' THEN 'escritório'
      WHEN 'Ordene o significado de Vincular ao Anterior:' ILIKE '%ideia%' OR 'Ordene o significado de Vincular ao Anterior:' ILIKE '%popular%' THEN 'texto'
      ELSE 'ok'
    END,
    true,
    0
  );
-- convert bad ordenacao e8e8e8e8-0000-4000-8000-000000200343
UPDATE questoes SET
    tipo = 'resposta_digitada',
    dificuldade = 'basico',
    enunciado = CASE
      WHEN enunciado ILIKE '%negrito%' THEN 'Qual o atalho de teclado para negrito no Word?'
      WHEN enunciado ILIKE '%LibreOffice%' OR enunciado ILIKE '%pares%' THEN 'Qual o nome do equivalente ao Word no LibreOffice?'
      WHEN enunciado ILIKE '%extensão%' OR enunciado ILIKE '%programa%' THEN 'Qual a extensão padrão dos documentos atuais do Word?'
      WHEN enunciado ILIKE '%ambientes%' THEN 'Em que tipo de ambiente o Word é amplamente utilizado?'
      WHEN enunciado ILIKE '%ideia%' OR enunciado ILIKE '%popular%' THEN 'O Word é o software mais popular de edição de qual tipo de conteúdo?'
      ELSE 'Digite o termo principal relacionado a: ' || left(enunciado, 80)
    END
  WHERE id = 'e8e8e8e8-0000-4000-8000-000000200343';
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200343';
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
  VALUES (
    gen_random_uuid(),
    'e8e8e8e8-0000-4000-8000-000000200343',
    CASE
      WHEN 'Ordene exemplos de propriedades do documento:' ILIKE '%negrito%' THEN 'Ctrl+B'
      WHEN 'Ordene exemplos de propriedades do documento:' ILIKE '%LibreOffice%' OR 'Ordene exemplos de propriedades do documento:' ILIKE '%pares%' THEN 'Writer'
      WHEN 'Ordene exemplos de propriedades do documento:' ILIKE '%extensão%' OR 'Ordene exemplos de propriedades do documento:' ILIKE '%programa%' THEN '.docx'
      WHEN 'Ordene exemplos de propriedades do documento:' ILIKE '%ambientes%' THEN 'escritório'
      WHEN 'Ordene exemplos de propriedades do documento:' ILIKE '%ideia%' OR 'Ordene exemplos de propriedades do documento:' ILIKE '%popular%' THEN 'texto'
      ELSE 'ok'
    END,
    true,
    0
  );
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200062' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200062' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200172' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200172' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200182' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200182' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200472' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200472' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200132' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200132' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200212' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200212' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200402' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200402' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'c7c7c7c7-0000-4000-8000-000000000007' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'c7c7c7c7-0000-4000-8000-000000000007' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200452' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200452' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200122' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200122' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200232' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200232' AND correta = false;
UPDATE questoes SET tipo = 'resposta_digitada', dificuldade = 'basico'
    WHERE id = 'e8e8e8e8-0000-4000-8000-000000200482' AND tipo IN ('complete_lacuna', 'resposta_digitada');
DELETE FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200482' AND correta = false;

-- Distratores mais controversos (amostra Word)
UPDATE alternativas SET texto = 'Apenas cria slides e animações, como o PowerPoint'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 1;

UPDATE alternativas SET texto = 'Serve só para editar planilhas e gráficos financeiros'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 2;

UPDATE alternativas SET texto = 'É um antivírus que protege arquivos .docx'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 3;

UPDATE alternativas SET texto = 'Ctrl + N'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000112' AND correta = false AND ordem = 1;

UPDATE alternativas SET texto = 'Ctrl + I'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000112' AND correta = false AND ordem = 2;

UPDATE alternativas SET texto = 'Alt + B'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000112' AND correta = false AND ordem = 3;

UPDATE alternativas SET texto = 'Ctrl + Shift + S'
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200171' AND correta = false AND ordem = 1;

UPDATE alternativas SET texto = 'Ctrl + N'
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200171' AND correta = false AND ordem = 2;

UPDATE alternativas SET texto = 'Ctrl + Shift + B'
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200171' AND correta = false AND ordem = 3;


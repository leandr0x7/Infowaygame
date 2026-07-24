UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Qual o nome do equivalente ao Word no LibreOffice?' WHERE id='e8e8e8e8-0000-4000-8000-000000200063';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200063';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200063','Writer',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Cite um tipo de ambiente em que o Word e muito usado (ex.: escritorio).' WHERE id='e8e8e8e8-0000-4000-8000-000000200453';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200453';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200453','escritorio',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='O Word e o software mais popular de edicao de qual tipo de conteudo?' WHERE id='e8e8e8e8-0000-4000-8000-000000200463';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200463';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200463','texto',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Qual a extensao padrao dos documentos atuais do Word?' WHERE id='e8e8e8e8-0000-4000-8000-000000200473';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200473';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200473','.docx',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Qual o atalho de teclado para negrito no Word?' WHERE id='e8e8e8e8-0000-4000-8000-000000200173';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200173';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200173','Ctrl+B',true,0);
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200173','Ctrl + B',true,1),(gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200173','B',true,2);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Qual o atalho padrao de negrito na maioria dos editores?' WHERE id='e8e8e8e8-0000-4000-8000-000000200183';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200183';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200183','Ctrl+B',true,0);
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200183','Ctrl + B',true,1),(gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200183','B',true,2);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Kerning no Word ajusta o espaco entre o que?' WHERE id='e8e8e8e8-0000-4000-8000-000000200413';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200413';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200413','caracteres',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Vincular ao Anterior no cabecalho liga a secao atual a qual secao?' WHERE id='e8e8e8e8-0000-4000-8000-000000200423';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200423';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200423','anterior',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Cite um exemplo de propriedade do documento (ex.: autor).' WHERE id='e8e8e8e8-0000-4000-8000-000000200343';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200343';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200343','autor',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200062' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200062' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200172' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200172' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200182' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200182' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200472' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200472' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200132' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200132' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200212' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200212' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200402' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200402' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='c7c7c7c7-0000-4000-8000-000000000007' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='c7c7c7c7-0000-4000-8000-000000000007' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200452' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200452' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200122' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200122' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200232' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200232' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200482' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200482' AND correta=false;

UPDATE alternativas SET texto = 'Apenas cria slides e animacoes, como o PowerPoint'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 1;
UPDATE alternativas SET texto = 'Serve so para editar planilhas e graficos financeiros'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 2;
UPDATE alternativas SET texto = 'E um antivirus que protege arquivos .docx'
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

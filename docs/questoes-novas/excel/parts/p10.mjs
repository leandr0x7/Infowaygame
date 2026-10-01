import { T, mc, cl, vf, ms, or, rd } from "../h.mjs";

T("Desafios de interpretação");
mc("D", "Em uma coluna de A1 a A4 há 4, 9, 9 e 12. Quanto dá =MÁXIMO(A1:A4)-MÍNIMO(A1:A4)?", ["8", "12", "4", "34"], "O maior é 12 e o menor é 4. A diferença é 12 - 4 = 8.");
mc("D", "Em A1:A4 há 10, 20, 30 e 40. Quanto dá =MÉDIA(A1:A4)?", ["25", "100", "40", "10"], "A soma é 100 e 100 ÷ 4 = 25.");
mc("D", "Em A1:A4 há 10, 20, 30 e 40. Quanto dá =SOMASE(A1:A4;\">15\")?", ["90", "100", "70", "60"], "Somam-se os valores maiores que 15: 20 + 30 + 40 = 90.");
mc("D", "Em A1:A4 há 10, 20, 30 e 40. Quanto dá =CONT.SE(A1:A4;\"<=20\")?", ["2", "1", "3", "4"], "Dois valores são menores ou iguais a 20: o 10 e o 20.");
mc("D", "Uma venda é de 1.500 e a regra é: menos de 2.000, comissão de 3%; a partir de 2.000, comissão de 5%. Qual é a comissão?", ["45", "75", "30", "150"], "1.500 é menor que 2.000, então vale 3%: 1.500 × 0,03 = 45.");
mc("D", "Uma loja dá 5% de desconto para compras de 5 ou mais itens. Uma compra de 6 itens totaliza 200. Qual é o desconto?", ["10", "5", "0", "20"], "6 ≥ 5, então o desconto é 5% de 200 = 10.");
mc("D", "Se A1 vale 50, o que aparece com =SE(A1>100;\"Alto\";SE(A1>20;\"Médio\";\"Baixo\"))?", ["Médio", "Alto", "Baixo", "50"], "50 não é maior que 100, mas é maior que 20, então aparece Médio.");
mc("D", "Quanto dá =SOMA(2;3)*2?", ["10", "7", "12", "5"], "A soma é 5, e 5 × 2 = 10.");
mc("M", "Quanto dá =MÉDIA(2;4;6;8)?", ["5", "20", "8", "4"], "A soma é 20 e 20 ÷ 4 = 5.");
mc("F", "Qual tecla finaliza a digitação de uma fórmula em uma célula?", ["Enter", "Esc", "Caps Lock", "Delete"], "Ao apertar Enter, a fórmula é confirmada e o resultado aparece na célula.");
mc("F", "O que aparece na célula ao terminar de digitar =2+3 e apertar Enter?", ["5", "=2+3", "23", "6"], "O Excel calcula e mostra o resultado, 5, na célula.");

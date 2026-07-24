-- Enum separado: PostgreSQL exige commit antes de usar novo valor em funções.
ALTER TYPE public.tipo_notificacao ADD VALUE IF NOT EXISTS 'conquista_moedas';

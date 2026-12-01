-- Duração (minutos) de cada agendamento, para bloquear os horários ocupados
ALTER TABLE bookings ADD COLUMN duration INTEGER;

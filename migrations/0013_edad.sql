-- Cuándo se cambió la edad por última vez: una cuenta menor solo puede cumplir un año por año
ALTER TABLE usuarios ADD COLUMN edad_en INTEGER;

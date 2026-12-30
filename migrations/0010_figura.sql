-- Figuras con las que cada persona ve su meta diaria (JSON [["AAAA-MM-DD", "figura:tono"], ...]): cada día conserva la que tenía
ALTER TABLE usuarios ADD COLUMN meta_fig TEXT;

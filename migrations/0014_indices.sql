CREATE INDEX idx_adj_ret ON adjuntos(id) WHERE estado='retenido';
CREATE INDEX idx_msg_adj ON mensajes(adj) WHERE adj IS NOT NULL;
CREATE INDEX idx_inc_ref ON incidentes(ref) WHERE ref IS NOT NULL;

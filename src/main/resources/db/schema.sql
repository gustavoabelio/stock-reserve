-- MySQL 8.4 / InnoDB. Executado uma vez na criação do volume pelo Compose.
-- Complementos à imagem: NOT NULL, CHECKs, FK composta da saída e saída única por item.
CREATE TABLE USUARIO (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    perfil VARCHAR(20) NOT NULL,
    CONSTRAINT ck_usuario_perfil CHECK (perfil IN ('ADMIN', 'OPERADOR'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_as_cs;

CREATE TABLE CLIENTE (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_as_cs;

CREATE TABLE PRODUTO (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    sku VARCHAR(40) NOT NULL UNIQUE,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    preco_atual DECIMAL(10,2) NOT NULL,
    CONSTRAINT ck_produto_preco CHECK (preco_atual > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_as_cs;

CREATE TABLE PEDIDO (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    data_criacao DATETIME NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDENTE',
    CONSTRAINT fk_pedido_cliente FOREIGN KEY (cliente_id) REFERENCES CLIENTE(id),
    CONSTRAINT ck_pedido_status CHECK (status IN ('PENDENTE', 'CONFIRMADO', 'CANCELADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_as_cs;

CREATE TABLE ITEM_PEDIDO (
    pedido_id INT NOT NULL,
    produto_id INT NOT NULL,
    quantidade INT NOT NULL,
    preco_unitario DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (pedido_id, produto_id),
    CONSTRAINT fk_item_pedido FOREIGN KEY (pedido_id) REFERENCES PEDIDO(id),
    CONSTRAINT fk_item_produto FOREIGN KEY (produto_id) REFERENCES PRODUTO(id),
    CONSTRAINT ck_item_quantidade CHECK (quantidade > 0),
    CONSTRAINT ck_item_preco CHECK (preco_unitario > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_as_cs;

CREATE TABLE MOVIMENTACAO_ESTOQUE (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT NULL,
    produto_id INT NOT NULL,
    usuario_id INT NOT NULL,
    tipo VARCHAR(10) NOT NULL,
    quantidade INT NOT NULL,
    data_movimentacao DATETIME NOT NULL,
    CONSTRAINT fk_movimento_pedido FOREIGN KEY (pedido_id) REFERENCES PEDIDO(id),
    CONSTRAINT fk_movimento_produto FOREIGN KEY (produto_id) REFERENCES PRODUTO(id),
    CONSTRAINT fk_movimento_usuario FOREIGN KEY (usuario_id) REFERENCES USUARIO(id),
    CONSTRAINT fk_movimento_item FOREIGN KEY (pedido_id, produto_id) REFERENCES ITEM_PEDIDO(pedido_id, produto_id),
    CONSTRAINT uq_saida_item UNIQUE (pedido_id, produto_id),
    CONSTRAINT ck_movimento_quantidade CHECK (quantidade > 0),
    CONSTRAINT ck_movimento_vinculo CHECK (
        (tipo = 'ENTRADA' AND pedido_id IS NULL) OR (tipo = 'SAIDA' AND pedido_id IS NOT NULL)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_as_cs;

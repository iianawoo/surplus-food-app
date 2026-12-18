CREATE TABLE users (
                       id BIGSERIAL PRIMARY KEY,
                       name VARCHAR(100) NOT NULL,
                       email VARCHAR(150) NOT NULL UNIQUE,
                       password_hash VARCHAR(255) NOT NULL,
                       role VARCHAR(20) NOT NULL,
                       reliability_score INTEGER NOT NULL DEFAULT 100,
                       created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE stores (
                        id BIGSERIAL PRIMARY KEY,
                        owner_id BIGINT NOT NULL REFERENCES users(id),
                        name VARCHAR(150) NOT NULL,
                        address VARCHAR(255) NOT NULL,
                        latitude DOUBLE PRECISION NOT NULL,
                        longitude DOUBLE PRECISION NOT NULL,
                        verified BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE offers (
                        id BIGSERIAL PRIMARY KEY,
                        store_id BIGINT NOT NULL REFERENCES stores(id),
                        category VARCHAR(30) NOT NULL,
                        description VARCHAR(500),
                        min_value NUMERIC(10, 2) NOT NULL,
                        price NUMERIC(10, 2) NOT NULL,
                        quantity_total INTEGER NOT NULL,
                        quantity_left INTEGER NOT NULL CHECK (quantity_left >= 0),
                        pickup_start TIMESTAMPTZ NOT NULL,
                        pickup_end TIMESTAMPTZ NOT NULL,
                        status VARCHAR(20) NOT NULL,
                        version INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE reservations (
                              id BIGSERIAL PRIMARY KEY,
                              offer_id BIGINT NOT NULL REFERENCES offers(id),
                              buyer_id BIGINT NOT NULL REFERENCES users(id),
                              status VARCHAR(20) NOT NULL,
                              qr_token VARCHAR(64) NOT NULL UNIQUE,
                              payment_method VARCHAR(20) NOT NULL,
                              created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
                              picked_up_at TIMESTAMPTZ
);

-- one active reservation per buyer per offer
CREATE UNIQUE INDEX ux_active_reservation
    ON reservations (offer_id, buyer_id)
    WHERE status = 'RESERVED';
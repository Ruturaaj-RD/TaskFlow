
CREATE TABLE refresh_tokens (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL
        REFERENCES users(id)
        ON DELETE CASCADE,

    family_id UUID NOT NULL,

    token_hash TEXT NOT NULL UNIQUE,

    expires_at TIMESTAMPTZ NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    used_at TIMESTAMPTZ,

    revoked_at TIMESTAMPTZ,

    replaced_by_token_id BIGINT
        REFERENCES refresh_tokens(id)
        ON DELETE SET NULL,

    CONSTRAINT chk_refresh_token_hash
        CHECK (token_hash ~ '^[a-f0-9]{64}$')
);

-- Find all sessions belonging to a user.
CREATE INDEX idx_refresh_tokens_user_id
ON refresh_tokens(user_id);

-- Find every token belonging to a session family.
CREATE INDEX idx_refresh_tokens_family_id
ON refresh_tokens(family_id);

-- Support expiration cleanup.
CREATE INDEX idx_refresh_tokens_expires_at
ON refresh_tokens(expires_at);

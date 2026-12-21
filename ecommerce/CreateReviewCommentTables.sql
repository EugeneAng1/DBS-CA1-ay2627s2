-- DROP EXISTING TABLES

DROP TABLE IF EXISTS comment;
DROP TABLE IF EXISTS review;

-- CREATE DATABASE (Run separately in psql (postgresql))
-- CREATE DATABASE for Review and Comment
CREATE TABLE review (
    review_id    SERIAL PRIMARY KEY,
    member_id    INT NOT NULL REFERENCES member(id),
    product_id   INT NOT NULL REFERENCES product(id),
    rating       INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text  TEXT,
    created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE comment (
    comment_id        SERIAL PRIMARY KEY,
    review_id         INT NOT NULL REFERENCES review(review_id) ON DELETE CASCADE,
    member_id         INT NOT NULL REFERENCES member(id),
    parent_comment_id INT NULL REFERENCES comment(comment_id) ON DELETE CASCADE,
    comment_text      TEXT NOT NULL CHECK (btrim(comment_text) <> ''),
    created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE FUNCTION create_review(
    p_member_id INT,
    p_product_id INT,
    p_rating INT,
    p_review_text TEXT
)
RETURNS INT AS $$
DECLARE
    new_review_id INT;
BEGIN
    INSERT INTO review (
        member_id,
        product_id,
        rating,
        review_text
    )
    VALUES (
        p_member_id,
        p_product_id,
        p_rating,
        p_review_text
    )
    RETURNING review_id INTO new_review_id;

    RETURN new_review_id;
END;

$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_review(
    p_review_id INT,
    p_member_id INT,
    p_rating INT,
    p_review_text TEXT
)
RETURNS VOID AS $$
BEGIN
    UPDATE review
    SET
        rating = p_rating,
        review_text = p_review_text,
        last_updated = CURRENT_TIMESTAMP
    WHERE review_id = p_review_id
      AND member_id = p_member_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Review not found or unauthorised.';
    END IF;
END;
$$ LANGUAGE plpgsql;
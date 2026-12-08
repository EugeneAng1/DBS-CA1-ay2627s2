-- CREATE DATABASE for Review
-- DROP TABLES (for clean setup)
DROP TABLE IF EXISTS review;

CREATE TABLE review (
    review_id    SERIAL PRIMARY KEY,
    member_id    INT NOT NULL REFERENCES member(id),
    product_id   INT NOT NULL REFERENCES product(id),
    rating       INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text  TEXT,
    last_updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
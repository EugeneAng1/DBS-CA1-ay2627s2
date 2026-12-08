-- CREATE DATABASE for Review and Comment
-- DROP TABLES (for clean setup)
DROP TABLE IF EXISTS comment;
DROP TABLE IF EXISTS review;

CREATE TABLE review (
    review_id    SERIAL PRIMARY KEY,
    member_id    INT NOT NULL REFERENCES member(id),
    product_id   INT NOT NULL REFERENCES product(id),
    rating       INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text  TEXT,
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
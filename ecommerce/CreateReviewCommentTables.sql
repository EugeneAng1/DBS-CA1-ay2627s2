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
    created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_deleted        BOOLEAN NOT NULL DEFAULT FALSE
);
-- 1. get_product_reviews
CREATE OR REPLACE FUNCTION get_product_reviews(p_product_id INT)
RETURNS TABLE (review_id INT, member_id INT, username TEXT, rating INT,
               review_text TEXT, last_updated TIMESTAMP) AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM product p WHERE p.id = p_product_id) THEN
        RAISE EXCEPTION 'Product not found.';
    END IF;
    RETURN QUERY
    SELECT r.review_id, r.member_id, m.username::TEXT, r.rating,
           r.review_text, r.last_updated
    FROM review r JOIN member m ON m.id = r.member_id
    WHERE r.product_id = p_product_id
    ORDER BY r.last_updated DESC;
END;
$$ LANGUAGE plpgsql;
-- 2. create_review
CREATE OR REPLACE FUNCTION create_review(
    p_member_id INT, p_product_id INT, p_rating INT, p_review_text TEXT
) RETURNS INT AS $$
DECLARE
    v_id INT;
BEGIN
    IF p_rating IS NULL OR p_rating NOT BETWEEN 1 AND 5 THEN
        RAISE EXCEPTION 'Rating must be between 1 and 5.';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM sale_order so
        JOIN sale_order_item soi ON soi.sale_order_id = so.id
        WHERE so.member_id = p_member_id
          AND soi.product_id = p_product_id
          AND so.status = 'COMPLETED'
    ) THEN
        RAISE EXCEPTION 'You can only review products from your completed orders.';
    END IF;
    IF EXISTS (SELECT 1 FROM review r
               WHERE r.member_id = p_member_id AND r.product_id = p_product_id) THEN
        RAISE EXCEPTION 'You have already reviewed this product.';
    END IF;

    INSERT INTO review (member_id, product_id, rating, review_text)
    VALUES (p_member_id, p_product_id, p_rating, p_review_text)
    RETURNING review_id INTO v_id;
    RETURN v_id;
END;
$$ LANGUAGE plpgsql;
-- 3. update_review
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
-- 4. delete_review
CREATE OR REPLACE FUNCTION delete_review(p_review_id INT, p_member_id INT)
RETURNS VOID AS $$
BEGIN
    DELETE FROM review WHERE review_id = p_review_id AND member_id = p_member_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Review not found or unauthorised.';
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_reviews(p_member_id INT)
RETURNS TABLE (review_id INT, product_name TEXT, rating INT,
               review_text TEXT, last_updated TIMESTAMP) AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM member m WHERE m.id = p_member_id) THEN
        RAISE EXCEPTION 'Member not found.';
    END IF;
    RETURN QUERY
    SELECT r.review_id, p.name::TEXT, r.rating, r.review_text, r.last_updated
    FROM review r JOIN product p ON p.id = r.product_id
    WHERE r.member_id = p_member_id
    ORDER BY r.review_id DESC;
END;
$$ LANGUAGE plpgsql;
-- 5. get_reviews
CREATE OR REPLACE FUNCTION get_reviews(p_member_id INT)
RETURNS TABLE (review_id INT, product_name TEXT, rating INT,
               review_text TEXT, last_updated TIMESTAMP) AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM member m WHERE m.id = p_member_id) THEN
        RAISE EXCEPTION 'Member not found.';
    END IF;
    RETURN QUERY
    SELECT r.review_id, p.name::TEXT, r.rating, r.review_text, r.last_updated
    FROM review r JOIN product p ON p.id = r.product_id
    WHERE r.member_id = p_member_id
    ORDER BY r.review_id DESC;
END;
$$ LANGUAGE plpgsql;

-- 6. create_comment
CREATE OR REPLACE FUNCTION create_comment(
    p_review_id INT, p_member_id INT, p_comment_text TEXT,
    p_parent_comment_id INT DEFAULT NULL
) RETURNS INT AS $$
DECLARE
    v_author INT;
    v_parent_member INT;
    v_new_id INT;
BEGIN
    IF p_comment_text IS NULL OR btrim(p_comment_text) = '' THEN
        RAISE EXCEPTION 'Comment cannot be empty.';
    END IF;

    SELECT r.member_id INTO v_author FROM review r WHERE r.review_id = p_review_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Review not found.';
    END IF;

    IF p_parent_comment_id IS NULL THEN
        IF v_author = p_member_id THEN
            RAISE EXCEPTION 'You cannot comment on your own review. You may only reply to others.';
        END IF;
    ELSE
        SELECT c.member_id INTO v_parent_member FROM comment c
        WHERE c.comment_id = p_parent_comment_id
          AND c.review_id = p_review_id
          AND NOT c.is_deleted;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'The comment you are replying to is not available.';
        END IF;
        IF v_author = p_member_id AND v_parent_member = p_member_id THEN
            RAISE EXCEPTION 'As the review author, you can only reply to other members.';
        END IF;
    END IF;

    INSERT INTO comment (review_id, member_id, parent_comment_id, comment_text)
    VALUES (p_review_id, p_member_id, p_parent_comment_id, btrim(p_comment_text))
    RETURNING comment_id INTO v_new_id;
    RETURN v_new_id;
END;
$$ LANGUAGE plpgsql;
-- 6. get_comments
CREATE OR REPLACE FUNCTION get_comments(p_review_id INT)
RETURNS TABLE (comment_id INT, parent_comment_id INT, member_id INT,
               username TEXT, comment_text TEXT, created_at TIMESTAMP,
               is_deleted BOOLEAN, depth INT) AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM review r WHERE r.review_id = p_review_id) THEN
        RAISE EXCEPTION 'Review not found.';
    END IF;
    RETURN QUERY
    WITH RECURSIVE tree AS (
        SELECT c.*, 0 AS lvl, ARRAY[c.comment_id] AS path
        FROM comment c
        WHERE c.review_id = p_review_id AND c.parent_comment_id IS NULL
        UNION ALL
        SELECT c.*, t.lvl + 1, t.path || c.comment_id
        FROM comment c JOIN tree t ON c.parent_comment_id = t.comment_id
    )
    SELECT t.comment_id, t.parent_comment_id, t.member_id, m.username::TEXT,
           CASE WHEN t.is_deleted THEN '[deleted]' ELSE t.comment_text END,
           t.created_at, t.is_deleted, t.lvl
    FROM tree t JOIN member m ON m.id = t.member_id
    ORDER BY t.path;
END;
$$ LANGUAGE plpgsql;
-- 7. delete_comment
CREATE OR REPLACE FUNCTION delete_comment(p_comment_id INT, p_member_id INT)
RETURNS VOID AS $$
BEGIN
    UPDATE comment SET is_deleted = TRUE
    WHERE comment_id = p_comment_id AND member_id = p_member_id AND NOT is_deleted;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Comment not found, already deleted, or unauthorised.';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- 8. get_sale_order_summary
-- p_group_by: detail, all, product, category, member, gender, age_group, month
-- p_sort: date_desc, date_asc, orders, spending, quantity
-- NULL filter = no filtering
CREATE OR REPLACE FUNCTION get_sale_order_summary(
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL,
    p_gender TEXT DEFAULT NULL,
    p_product_type TEXT DEFAULT NULL,
    p_status TEXT DEFAULT NULL,
    p_min_age INT DEFAULT NULL,
    p_max_age INT DEFAULT NULL,
    p_group_by TEXT DEFAULT 'detail',
    p_sort TEXT DEFAULT 'date_desc'
)
RETURNS TABLE (
    group_label TEXT, order_id INT, order_date TIMESTAMP, customer_name TEXT,
    gender TEXT, product_name TEXT, category TEXT, unit_price NUMERIC,
    status TEXT, total_orders BIGINT, total_customers BIGINT,
    total_quantity NUMERIC, total_amount NUMERIC, avg_order_value NUMERIC
) AS $$
BEGIN
    IF p_start_date > p_end_date THEN
        RAISE EXCEPTION 'Start date cannot be after end date.';
    END IF;
    IF p_min_age > p_max_age THEN
        RAISE EXCEPTION 'Minimum age cannot exceed maximum age.';
    END IF;
    IF p_group_by IS NULL OR p_group_by NOT IN
       ('detail','all','product','category','member','gender','age_group','month') THEN
        RAISE EXCEPTION 'Invalid group by option.';
    END IF;
    IF p_sort IS NULL OR p_sort NOT IN
       ('date_desc','date_asc','orders','spending','quantity') THEN
        RAISE EXCEPTION 'Invalid sort option.';
    END IF;

    RETURN QUERY
    WITH base AS (
        SELECT so.id AS oid, so.order_datetime AS odate, so.status::TEXT AS ostatus,
               m.id AS mid, m.username::TEXT AS uname, m.gender::TEXT AS sex,
               date_part('year', age(m.dob))::INT AS yrs,
               soi.id AS item_id, soi.quantity AS qty,
               p.id AS pid, p.name::TEXT AS pname, p.product_type::TEXT AS ptype,
               p.unit_price AS price
        FROM sale_order so
        JOIN member m ON m.id = so.member_id
        JOIN sale_order_item soi ON soi.sale_order_id = so.id
        JOIN product p ON p.id = soi.product_id
        WHERE (p_start_date IS NULL OR so.order_datetime >= p_start_date)
          AND (p_end_date IS NULL OR so.order_datetime < p_end_date + 1)
          AND (p_gender IS NULL OR m.gender = p_gender)
          AND (p_product_type IS NULL OR p.product_type = p_product_type)
          AND (p_status IS NULL OR so.status = p_status)
    ),
    keyed AS (
        SELECT b.*,
            CASE p_group_by
                WHEN 'detail' THEN b.item_id::TEXT
                WHEN 'product' THEN b.pid::TEXT
                WHEN 'category' THEN b.ptype
                WHEN 'member' THEN b.mid::TEXT
                WHEN 'gender' THEN b.sex
                WHEN 'age_group' THEN CASE
                    WHEN b.yrs IS NULL THEN 'Unknown'
                    WHEN b.yrs < 18 THEN 'Under 18'
                    WHEN b.yrs < 30 THEN '18-29'
                    WHEN b.yrs < 45 THEN '30-44'
                    ELSE '45+' END
                WHEN 'month' THEN to_char(b.odate, 'YYYY-MM')
                ELSE 'All'
            END AS gkey
        FROM base b
        WHERE (p_min_age IS NULL OR b.yrs >= p_min_age)
          AND (p_max_age IS NULL OR b.yrs <= p_max_age)
    ),
    grouped AS (
        SELECT
            CASE p_group_by WHEN 'product' THEN MIN(k.pname)
                            WHEN 'member' THEN MIN(k.uname)
                            ELSE k.gkey END AS label,
            CASE WHEN p_group_by = 'detail' THEN MIN(k.oid) END AS d_oid,
            MAX(k.odate) AS latest,
            CASE WHEN p_group_by = 'detail' THEN MIN(k.uname) END AS d_uname,
            CASE WHEN p_group_by = 'detail' THEN MIN(k.sex) END AS d_sex,
            CASE WHEN p_group_by = 'detail' THEN MIN(k.pname) END AS d_pname,
            CASE WHEN p_group_by = 'detail' THEN MIN(k.ptype) END AS d_ptype,
            CASE WHEN p_group_by = 'detail' THEN MIN(k.price) END AS d_price,
            CASE WHEN p_group_by = 'detail' THEN MIN(k.ostatus) END AS d_status,
            COUNT(DISTINCT k.oid) AS orders,
            COUNT(DISTINCT k.mid) AS customers,
            SUM(k.qty) AS quantity,
            SUM(k.qty * k.price) AS amount
        FROM keyed k
        GROUP BY k.gkey
    )
    SELECT g.label, g.d_oid, g.latest, g.d_uname, g.d_sex, g.d_pname, g.d_ptype,
           g.d_price, g.d_status, g.orders, g.customers, g.quantity, g.amount,
           ROUND(g.amount / g.orders, 2)
    FROM grouped g
    ORDER BY
        CASE WHEN p_sort = 'date_desc' THEN g.latest END DESC,
        CASE WHEN p_sort = 'date_asc' THEN g.latest END ASC,
        CASE WHEN p_sort = 'orders' THEN g.orders END DESC,
        CASE WHEN p_sort = 'spending' THEN g.amount END DESC,
        CASE WHEN p_sort = 'quantity' THEN g.quantity END DESC,
        g.label;
END;
$$ LANGUAGE plpgsql;
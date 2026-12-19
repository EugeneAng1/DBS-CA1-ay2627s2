-- INSERT into database for review and comments
INSERT INTO review (
    member_id,
    product_id,
    rating,
    review_text,
    last_updated
)
SELECT
    member_id,
    product_id,
    CASE rn
        WHEN 1 THEN 5
        WHEN 2 THEN 1
        ELSE 3
    END,
    CASE rn
        WHEN 1 THEN 'Awesome'
        WHEN 2 THEN 'Poor'
        ELSE 'Decent for the price'
    END,
    CURRENT_TIMESTAMP - (rn || ' days')::interval
FROM (
    SELECT
        member_id,
        product_id,
        ROW_NUMBER() OVER (ORDER BY member_id, product_id) AS rn
    FROM (
        SELECT DISTINCT
            so.member_id,
            soi.product_id
        FROM sale_order so
        JOIN sale_order_item soi
            ON soi.sale_order_id = so.id
        WHERE so.status = 'COMPLETED'
    ) pairs
) eligible
WHERE rn <= 3;
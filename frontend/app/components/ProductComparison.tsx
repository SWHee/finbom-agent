"use client";

import { Product, productHeading } from "../lib/agent-stream";
import { createRateScale, RateScale, ratePosition } from "../lib/rate-scale";

function formatRate(rate: number | null) {
  return rate !== null ? `${rate.toFixed(2)}%` : "—";
}

function RateRange({ product, scale }: { product: Product; scale: RateScale }) {
  const basePosition =
    product.base_interest_rate === null
      ? null
      : ratePosition(product.base_interest_rate, scale);
  const maxPosition =
    product.max_interest_rate === null
      ? null
      : ratePosition(product.max_interest_rate, scale);
  const segmentStart =
    basePosition !== null && maxPosition !== null
      ? Math.min(basePosition, maxPosition)
      : null;
  const segmentWidth =
    basePosition !== null && maxPosition !== null
      ? Math.abs(maxPosition - basePosition)
      : null;
  const ratesMatch =
    product.base_interest_rate !== null &&
    product.base_interest_rate === product.max_interest_rate;

  return (
    <div className="rate-range">
      <div className="rate-track" aria-hidden="true">
        {segmentStart !== null && segmentWidth !== null && segmentWidth > 0 && (
          <span
            className="rate-segment"
            style={{ left: `${segmentStart}%`, width: `${segmentWidth}%` }}
          />
        )}
        {basePosition !== null && (
          <span
            className="rate-marker"
            data-kind={ratesMatch ? "same" : "base"}
            style={{ left: `${basePosition}%` }}
          />
        )}
        {maxPosition !== null && !ratesMatch && (
          <span
            className="rate-marker"
            data-kind="max"
            style={{ left: `${maxPosition}%` }}
          />
        )}
      </div>
      <div className="rate-values">
        <span>기본 {formatRate(product.base_interest_rate)}</span>
        <span>최고 {formatRate(product.max_interest_rate)}</span>
      </div>
    </div>
  );
}

/** 상품 후보를 같은 금리 축 위에서 비교 */
export function ProductComparison({ products }: { products: Product[] }) {
  const rateScale = createRateScale(
    products.flatMap((product) => [
      product.base_interest_rate,
      product.max_interest_rate,
    ]),
  );

  return (
    <div className="counsel-products">
      <div className="group-head">
        <h3>{productHeading(products)}</h3>
        <span className="group-count">{products.length}건</span>
      </div>
      {rateScale && (
        <div className="rate-axis" aria-label="모든 후보에 공통으로 적용된 금리 구간">
          <span>{rateScale.min.toFixed(2)}%</span>
          <span>{rateScale.max.toFixed(2)}%</span>
        </div>
      )}
      <div className="card-list">
        {products.map((product, index) => (
          <article
            className="card"
            key={`${product.product_type}-${product.company_code}-${product.product_code}-${product.term_months}-${product.reserve_type ?? "none"}`}
            style={{ "--i": index } as React.CSSProperties}
          >
            <p className="company-name">
              {product.company_name} · {product.term_months}개월
            </p>
            <p className="product-name">{product.product_name}</p>
            {product.product_type === "saving" && product.reserve_type_name && (
              <p className="product-detail">{product.reserve_type_name}</p>
            )}
            {rateScale && <RateRange product={product} scale={rateScale} />}
            <p className="disclosure">{product.disclosure_month} 공시 기준</p>
          </article>
        ))}
      </div>
    </div>
  );
}

"""
Streamlit UI - Catalog Explorer View
"""
from ..data.catalog import CATALOG
from ..data.categories import CATEGORIES
from ..recommendation.retrieval import retrieve_candidates

def render_catalog_view(st, state):
    st.markdown("### Catalog Explorer & Inventory Signals")
    st.markdown(f"Explore the full **{len(CATALOG)} SKU** auditable product catalog across 10 commercial categories.")

    c1, c2, c3 = st.columns(3)
    with c1:
        cat_filter = st.selectbox("Category Filter:", ["All Categories"] + [c.name for c in CATEGORIES])
    with c2:
        search_query = st.text_input("Search Title or Specs:")
    with c3:
        max_price = st.slider("Max Price (₹):", 500, 100000, 100000, step=1000)

    filtered = retrieve_candidates(
        CATALOG,
        category_filter=cat_filter,
        search_text=search_query,
        max_budget=float(max_price)
    )

    st.caption(f"Showing **{len(filtered)}** matching products")

    for p in filtered[:12]:
        with st.container():
            c_info, c_sig = st.columns([3, 2])
            with c_info:
                st.markdown(f"**{p.name}**  `{p.brand}`")
                st.markdown(f"**₹{int(p.price):,}** ~~(₹{int(p.originalPrice):,})~~ `{int(p.discountPercentage)}% OFF` | {p.rating}★ ({p.reviewCount:,} reviews)")
                st.caption(f"{p.category} > {p.subcategory} | Seller: {p.merchantName}")
                st.write(", ".join(f"`{f}`" for f in p.features[:3]))

            with c_sig:
                st.write(f"- Popularity: `{int(p.popularityScore)}/100`")
                st.write(f"- Quality: `{int(p.qualityScore)}/100`")
                st.write(f"- Recency: `{int(p.recencyScore)}/100`")
                st.write(f"- Merchant Trust: `{int(p.merchantReliabilityScore)}/100`")

            st.divider()

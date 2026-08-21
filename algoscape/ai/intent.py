"""
AlgoScape Intent Extraction Engine
Extracts domain concepts, categories, subcategories, budgets, and priority attributes.
Operates with zero API keys using autonomous NLP parsing, with optional Gemini integration.
"""
import re
import datetime
from typing import Dict, Any, List
from ..data.models import UserIntent

def extract_intent_from_query(query: str) -> UserIntent:
    q_lower = query.lower()

    # Category and subcategory heuristic map
    category_map = [
        ("Electronics", "Headphones", ["headphone", "earphone", "earbud", "anc", "audio", "wireless sound"]),
        ("Electronics", "Laptops", ["laptop", "notebook", "macbook", "computer", "pc", "programming machine"]),
        ("Electronics", "Smartphones", ["phone", "mobile", "smartphone", "iphone", "android"]),
        ("Fitness & Sports", "Running Shoes", ["shoe", "sneaker", "running", "jogging", "cushion"]),
        ("Fitness & Sports", "Fitness Trackers", ["smartwatch", "fitness band", "tracker", "heart rate"]),
        ("Home & Kitchen", "Espresso Makers", ["espresso", "coffee", "barista", "brewer"]),
        ("Home & Kitchen", "Air Fryers", ["air fryer", "fryer", "cooker", "oven"]),
        ("Gaming", "Gaming Mice", ["mouse", "gaming mouse", "optical sensor"]),
        ("Gaming", "Gaming Keyboards", ["keyboard", "mechanical keyboard", "rgb"]),
        ("Travel & Luggage", "Backpacks", ["backpack", "bag", "luggage", "travel bag", "cabin"]),
        ("Education & Study", "Tablets", ["tablet", "ipad", "stylus", "study pad"]),
        ("Accessories", "Wallets", ["wallet", "leather wallet", "cardholder", "rfid"]),
        ("Beauty & Grooming", "Beard Trimmers", ["trimmer", "shaver", "grooming"]),
        ("Books & Media", "Tech & Coding", ["book", "system design", "learning", "guide"]),
    ]

    detected_cat = "Electronics"
    detected_subcat = "General"

    for cat, subcat, triggers in category_map:
        if any(t in q_lower for t in triggers):
            detected_cat = cat
            detected_subcat = subcat
            break

    # Budget extraction (e.g. under 5000, below ₹70,000, max 3000)
    budget_max = 5000.0
    budget_match = re.search(r'(?:under|below|max|budget|within|upto|around|<=|<|₹|\$|rs\.?)\s*(\d+[\d,]*)', q_lower)
    if budget_match:
        val_str = budget_match.group(1).replace(',', '')
        try:
            budget_max = float(val_str)
        except ValueError:
            budget_max = 5000.0
    else:
        # Check for trailing numbers
        trail_match = re.search(r'(\d+[\d,]*)\s*(?:inr|rs|rupees|\/-)?$', q_lower)
        if trail_match:
            try:
                budget_max = float(trail_match.group(1).replace(',', ''))
            except ValueError:
                budget_max = 5000.0

    # Priorities extraction
    priorities: List[str] = []
    if any(w in q_lower for w in ["anc", "noise cancellation", "quiet", "travel"]):
        priorities.append("Active Noise Cancellation")
    if any(w in q_lower for w in ["battery", "long battery", "hours"]):
        priorities.append("Long Battery Life")
    if any(w in q_lower for w in ["programming", "coding", "ram", "developer", "college"]):
        priorities.append("High Performance & SSD")
    if any(w in q_lower for w in ["lightweight", "portable", "compact", "slim"]):
        priorities.append("Lightweight & Portable")
    if any(w in q_lower for w in ["cushion", "comfort", "running", "breathable"]):
        priorities.append("High Cushioning & Comfort")

    if not priorities:
        priorities = ["High build quality", "Value for money", "Reliable merchant fulfillment"]

    # Purpose detection
    purpose = "General Shopping"
    if "travel" in q_lower:
        purpose = "Travel & Commute"
    elif any(w in q_lower for w in ["programming", "coding", "college", "work"]):
        purpose = "Software Development & Study"
    elif any(w in q_lower for w in ["running", "jogging", "marathon", "fitness"]):
        purpose = "Daily Road Running"
    elif "gaming" in q_lower:
        purpose = "Competitive Gaming"
    elif "coffee" in q_lower or "espresso" in q_lower:
        purpose = "Home Espresso Brewing"

    constraints = [
        f"Price must be within ₹{int(budget_max):,}",
        "Must have verified 4.0+ rating",
        "In-stock inventory with active merchant warranty"
    ]

    preferred_attributes = [
        "Durable build",
        "High energy efficiency",
        "Verified positive sentiment"
    ]

    return UserIntent(
        rawQuery=query,
        category=detected_cat,
        subcategory=detected_subcat,
        purpose=purpose,
        budgetMax=budget_max,
        priorities=priorities,
        constraints=constraints,
        preferredAttributes=preferred_attributes,
        urgency="Medium",
        extractedAt=datetime.datetime.now().isoformat(),
        isAiExtracted=True
    )

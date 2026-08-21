"""
AlgoScape Data Loader
Loads and typed-instantiates Categories, Merchants, and Products from JSON datasets.
"""
import os
import json
from typing import List
from .models import CategoryInfo, Merchant, Product

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))

def load_categories() -> List[CategoryInfo]:
    path = os.path.join(CURRENT_DIR, "categories.json")
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return [
        CategoryInfo(
            id=item["id"],
            name=item["name"],
            icon=item["icon"],
            subcategories=item["subcategories"],
            description=item["description"],
            averagePrice=float(item["averagePrice"])
        )
        for item in data
    ]

def load_merchants() -> List[Merchant]:
    path = os.path.join(CURRENT_DIR, "merchants.json")
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return [
        Merchant(
            id=item["id"],
            name=item["name"],
            tier=item["tier"],
            category=item["category"],
            productCount=int(item["productCount"]),
            reliabilityScore=float(item["reliabilityScore"]),
            settlementSpeed=item["settlementSpeed"],
            rating=float(item["rating"]),
            logo=item["logo"],
            foundedYear=int(item["foundedYear"]),
            location=item["location"],
            badge=item["badge"],
            simulatedImpressions=item.get("simulatedImpressions"),
            simulatedAcceptances=item.get("simulatedAcceptances"),
            simulatedCtr=item.get("simulatedCtr")
        )
        for item in data
    ]

def load_catalog() -> List[Product]:
    path = os.path.join(CURRENT_DIR, "catalog.json")
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return [
        Product(
            id=item["id"],
            name=item["name"],
            category=item["category"],
            subcategory=item["subcategory"],
            merchantId=item["merchantId"],
            merchantName=item["merchantName"],
            price=float(item["price"]),
            originalPrice=float(item["originalPrice"]),
            discountPercentage=float(item["discountPercentage"]),
            rating=float(item["rating"]),
            reviewCount=int(item["reviewCount"]),
            brand=item["brand"],
            features=item["features"],
            description=item["description"],
            imageUrl=item["imageUrl"],
            inStock=bool(item["inStock"]),
            popularityScore=float(item["popularityScore"]),
            recencyScore=float(item["recencyScore"]),
            qualityScore=float(item["qualityScore"]),
            offerScore=float(item["offerScore"]),
            merchantReliabilityScore=float(item["merchantReliabilityScore"]),
            tags=item["tags"],
            targetAudience=item.get("targetAudience"),
            useCases=item.get("useCases")
        )
        for item in data
    ]

# Module-level singletons matching TypeScript exports
CATEGORIES: List[CategoryInfo] = load_categories()
MERCHANTS: List[Merchant] = load_merchants()
CATALOG: List[Product] = load_catalog()

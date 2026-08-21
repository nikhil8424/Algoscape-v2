"""
AlgoScape - Root Entry Point for Streamlit
Run with: streamlit run app.py
"""
import sys
import os

# Ensure algoscape package root is in sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from algoscape.app import main

if __name__ == "__main__":
    main()

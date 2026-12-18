import requests
import streamlit as st

API_URL = 'http://localhost:8000'

st.title('OStat Learn')
st.caption("AI learning platform for India's Official Statistical System")

try:
    r = requests.get(f'{API_URL}/health', timeout=3)
    st.success(f'Backend connected: {r.json()}')
except Exception:
    st.error('Backend is not running')

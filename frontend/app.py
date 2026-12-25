import requests
import streamlit as st

API_URL = "http://localhost:8000"

st.set_page_config(page_title="Gyana Saarthi", layout="wide")
st.title("Gyana Saarthi")
st.caption("AI learning platform for India's Official Statistical System (MoSPI / iGOT)")

try:
    r = requests.get(f"{API_URL}/health", timeout=3)
    st.sidebar.success("Backend connected")
except Exception:
    st.sidebar.error("Backend is not running")

tab1, tab2 = st.tabs(["India Statistical System Modules", "Upload Custom Document"])

with tab1:
    st.header("Core Statistical Modules")
    mods = []
    try:
        m_res = requests.get(f"{API_URL}/modules/")
        if m_res.status_code == 200:
            mods = m_res.json()
    except Exception:
        pass

    if mods:
        mod_map = {f"{m['title']} [{m['category']}]": m for m in mods}
        chosen_label = st.selectbox("Choose a Statistical Module", list(mod_map.keys()))
        chosen_mod = mod_map[chosen_label]

        st.info(f"**Concept Brief:** {chosen_mod['summary']}")

        c1, c2 = st.columns(2)
        with c1:
            m_num_q = st.slider("Questions to generate", 1, 10, 5, key="mod_num_q")
        with c2:
            m_diff = st.selectbox("Difficulty level", ["easy", "medium", "hard"], index=1, key="mod_diff")

        if st.button("Generate Module Assessment", type="primary"):
            with st.spinner("Generating questions on " + chosen_mod["title"] + "..."):
                res = requests.post(
                    f"{API_URL}/modules/generate",
                    json={"module_key": chosen_mod["key"], "num_questions": m_num_q, "difficulty": m_diff},
                    timeout=60,
                )
                if res.status_code == 200:
                    st.session_state["latest_module_qs"] = res.json()
                    st.success("Assessment ready!")
                else:
                    st.error(res.json().get("detail", "Failed to generate assessment"))

        if "latest_module_qs" in st.session_state:
            st.subheader("Module Practice Quiz")
            for idx, q in enumerate(st.session_state["latest_module_qs"], start=1):
                st.markdown(f"**Q{idx}. {q['question_text']}**")
                ans = st.radio("Select option:", q["options"], key=f"mod_q_{q['id']}", index=None)
                if ans:
                    if ans == q["correct_answer"]:
                        st.success(f"Correct! {q['explanation']}")
                    else:
                        st.error(f"Incorrect. Correct answer: {q['correct_answer']}. {q['explanation']}")

with tab2:
    st.header("1. Upload Statistical Document")
    uploaded_file = st.file_uploader("Choose a PDF, DOCX, PPTX, or TXT file", type=["pdf", "docx", "pptx", "txt"])

    if uploaded_file and st.button("Extract & Save Text"):
        with st.spinner("Extracting text..."):
            files = {"file": (uploaded_file.name, uploaded_file.getvalue(), uploaded_file.type)}
            res = requests.post(f"{API_URL}/documents/upload", files=files)
            if res.status_code == 200:
                data = res.json()
                st.success(f"Saved '{data['title']}' (ID: {data['id']})")
            else:
                st.error(res.json().get("detail", "Upload failed"))

    st.header("2. Generate & Practice MCQs from Uploaded Files")
    docs = []
    try:
        docs_res = requests.get(f"{API_URL}/documents/")
        if docs_res.status_code == 200:
            docs = [d for d in docs_res.json() if not d["title"].startswith("[Module]")]
    except Exception:
        pass

    if docs:
        doc_map = {f"#{d['id']} - {d['title']}": d["id"] for d in docs}
        selected_label = st.selectbox("Select a document", list(doc_map.keys()))
        selected_id = doc_map[selected_label]

        col1, col2 = st.columns(2)
        with col1:
            num_q = st.slider("Number of questions", min_value=1, max_value=10, value=5)
        with col2:
            difficulty = st.selectbox("Difficulty", ["easy", "medium", "hard"], index=1)

        if st.button("Generate Questions with Gemini"):
            with st.spinner("Generating questions..."):
                gen_res = requests.post(
                    f"{API_URL}/questions/generate",
                    json={"document_id": selected_id, "num_questions": num_q, "difficulty": difficulty},
                    timeout=60,
                )
                if gen_res.status_code == 200:
                    st.success("Questions generated!")
                else:
                    st.error(gen_res.json().get("detail", "Generation failed"))

        q_res = requests.get(f"{API_URL}/questions/{selected_id}")
        if q_res.status_code == 200 and q_res.json():
            st.subheader("Practice Quiz")
            for idx, q in enumerate(q_res.json(), start=1):
                st.markdown(f"**Q{idx}. {q['question_text']}**")
                choice = st.radio("Choose an answer:", q["options"], key=f"q_{q['id']}", index=None)
                if choice:
                    if choice == q["correct_answer"]:
                        st.success(f"Correct! {q['explanation']}")
                    else:
                        st.error(f"Incorrect. Correct answer: {q['correct_answer']}. {q['explanation']}")
    else:
        st.info("Upload a document above to start generating questions.")

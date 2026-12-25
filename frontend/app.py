import requests
import pandas as pd
import plotly.express as px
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

# Sidebar Authentication
st.sidebar.header("Learner Account")
if "auth_user" not in st.session_state:
    st.session_state["auth_user"] = None
    st.session_state["auth_token"] = None

if st.session_state["auth_user"]:
    st.sidebar.info(f"Signed in as **{st.session_state['auth_user']}**")
    if st.sidebar.button("Logout"):
        st.session_state["auth_user"] = None
        st.session_state["auth_token"] = None
        st.rerun()
else:
    auth_mode = st.sidebar.radio("Action", ["Login", "Sign Up"], horizontal=True)
    username_in = st.sidebar.text_input("Username")
    password_in = st.sidebar.text_input("Password", type="password")
    if st.sidebar.button(auth_mode, type="primary"):
        endpoint = "/auth/login" if auth_mode == "Login" else "/auth/signup"
        res = requests.post(f"{API_URL}{endpoint}", json={"username": username_in, "password": password_in})
        if res.status_code == 200:
            data = res.json()
            st.session_state["auth_user"] = data["username"]
            st.session_state["auth_token"] = data["access_token"]
            st.rerun()
        else:
            st.sidebar.error(res.json().get("detail", "Authentication failed"))
    st.warning("Please sign in or create an account in the left sidebar to access modules and quizzes.")
    st.stop()

tab1, tab2, tab3 = st.tabs([
    "India Statistical System Modules",
    "Upload Custom Document",
    "Progress & Analytics",
])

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
                    st.session_state["latest_module_topic"] = chosen_mod["title"]
                    st.session_state["latest_module_diff"] = m_diff
                    st.success("Assessment ready!")
                else:
                    st.error(res.json().get("detail", "Failed to generate assessment"))

        if "latest_module_qs" in st.session_state:
            qs = st.session_state["latest_module_qs"]
            st.subheader("Module Practice Quiz")
            correct_count = 0
            answered_count = 0

            for idx, q in enumerate(qs, start=1):
                st.markdown(f"**Q{idx}. {q['question_text']}**")
                ans = st.radio("Select option:", q["options"], key=f"mod_q_{q['id']}", index=None)
                if ans:
                    answered_count += 1
                    if ans == q["correct_answer"]:
                        correct_count += 1
                        st.success(f"Correct! {q['explanation']}")
                    else:
                        st.error(f"Incorrect. Correct answer: {q['correct_answer']}. {q['explanation']}")

            if answered_count > 0:
                st.divider()
                st.write(f"**Current Score:** {correct_count} / {len(qs)}")
                if st.button("Save Score to Progress Dashboard"):
                    save_res = requests.post(
                        f"{API_URL}/analytics/attempts",
                        json={
                            "topic": st.session_state.get("latest_module_topic", chosen_mod["title"]),
                            "difficulty": st.session_state.get("latest_module_diff", "medium"),
                            "score": correct_count,
                            "total_questions": len(qs),
                        },
                    )
                    if save_res.status_code == 200:
                        st.success("Score saved! Check the Progress & Analytics tab.")
                    else:
                        st.error("Could not save score.")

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

with tab3:
    st.header("Learner Progress & Performance Analytics")
    try:
        att_res = requests.get(f"{API_URL}/analytics/attempts")
        attempts = att_res.json() if att_res.status_code == 200 else []
    except Exception:
        attempts = []

    if attempts:
        df = pd.DataFrame(attempts)
        m1, m2, m3 = st.columns(3)
        m1.metric("Quizzes Completed", len(df))
        m2.metric("Average Accuracy", f"{df['accuracy'].mean():.1f}%")
        m3.metric("Total Questions Practiced", int(df["total_questions"].sum()))

        topic_avg = df.groupby("topic", as_index=False)["accuracy"].mean()
        fig = px.bar(
            topic_avg,
            x="topic",
            y="accuracy",
            title="Average Accuracy (%) by Statistical Topic",
            labels={"topic": "Topic", "accuracy": "Accuracy (%)"},
            range_y=[0, 100],
        )
        st.plotly_chart(fig, use_container_width=True)

        st.subheader("Recent Quiz History")
        st.dataframe(df[["topic", "difficulty", "score", "total_questions", "accuracy", "attempted_at"]], use_container_width=True)
    else:
        st.info("Complete a quiz and click 'Save Score to Progress Dashboard' to see your analytics here.")

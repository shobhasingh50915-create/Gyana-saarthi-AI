import requests
import pandas as pd
import plotly.express as px
import streamlit as st

API_URL = "http://localhost:8000"

st.set_page_config(page_title="Gyana Saarthi", layout="wide")
st.title("Gyana Saarthi")
st.caption("AI learning platform for India's Official Statistical System (MoSPI / iGOT)")

try:
    requests.get(f"{API_URL}/health", timeout=3)
    st.sidebar.success("Backend connected")
except Exception:
    st.sidebar.error("Backend is not running")

st.sidebar.header("Learner Account")
if "auth_user" not in st.session_state:
    st.session_state["auth_user"] = None

if st.session_state["auth_user"]:
    st.sidebar.info(f"Signed in as **{st.session_state['auth_user']}**")
    if st.sidebar.button("Logout"):
        st.session_state["auth_user"] = None
        st.rerun()
else:
    mode = st.sidebar.radio("Action", ["Login", "Sign Up"], horizontal=True)
    user_in = st.sidebar.text_input("Username")
    pass_in = st.sidebar.text_input("Password", type="password")
    if st.sidebar.button(mode, type="primary"):
        url = f"{API_URL}/auth/{'login' if mode == 'Login' else 'signup'}"
        res = requests.post(url, json={"username": user_in, "password": pass_in})
        if res.status_code == 200:
            st.session_state["auth_user"] = res.json()["username"]
            st.rerun()
        else:
            st.sidebar.error(res.json().get("detail", "Authentication failed"))
    st.warning("Please sign in or create an account in the left sidebar.")
    st.stop()

tab1, tab2, tab3, tab4, tab5 = st.tabs([
    "Statistical Modules",
    "AI Tutor Chat",
    "Study Notes & Flashcards",
    "Upload Document",
    "Analytics",
])

mods = requests.get(f"{API_URL}/modules/").json() if requests.get(f"{API_URL}/health").status_code == 200 else []
all_docs = requests.get(f"{API_URL}/documents/").json() if requests.get(f"{API_URL}/health").status_code == 200 else []
docs = [d for d in all_docs if not d["title"].startswith("[Module]")]

with tab1:
    st.header("Core Statistical Modules")
    if mods:
        mod_map = {f"{m['title']} [{m['category']}]": m for m in mods}
        chosen = mod_map[st.selectbox("Choose a Module", list(mod_map.keys()))]
        st.info(f"**Concept Brief:** {chosen['summary']}")
        c1, c2 = st.columns(2)
        m_num = c1.slider("Questions", 1, 10, 5, key="m_num")
        m_diff = c2.selectbox("Difficulty", ["easy", "medium", "hard"], index=1, key="m_diff")
        if st.button("Generate Module Assessment", type="primary"):
            with st.spinner("Generating questions..."):
                res = requests.post(f"{API_URL}/modules/generate", json={"module_key": chosen["key"], "num_questions": m_num, "difficulty": m_diff}, timeout=60)
                if res.status_code == 200:
                    st.session_state["mod_qs"] = res.json()
                    st.session_state["mod_topic"] = chosen["title"]
                    st.session_state["mod_diff"] = m_diff
                else:
                    st.error(res.json().get("detail", "Generation failed"))
        if "mod_qs" in st.session_state:
            qs = st.session_state["mod_qs"]
            score, answered = 0, 0
            for i, q in enumerate(qs, 1):
                st.markdown(f"**Q{i}. {q['question_text']}**")
                ans = st.radio("Select:", q["options"], key=f"mq_{q['id']}", index=None)
                if ans:
                    answered += 1
                    if ans == q["correct_answer"]:
                        score += 1
                        st.success(f"Correct! {q['explanation']}")
                    else:
                        st.error(f"Incorrect. Answer: {q['correct_answer']}. {q['explanation']}")
            if answered > 0 and st.button("Save Score to Analytics"):
                requests.post(f"{API_URL}/analytics/attempts", json={"topic": st.session_state["mod_topic"], "difficulty": st.session_state["mod_diff"], "score": score, "total_questions": len(qs)})
                st.success("Score saved!")

with tab2:
    st.header("AI Tutor Chat (Ask Your Documents & Modules)")
    chat_src = st.radio("Chat context:", ["Uploaded Document", "Statistical Module"], horizontal=True, key="chat_src")
    chat_payload = {}
    if chat_src == "Uploaded Document" and docs:
        d_map = {f"#{d['id']} - {d['title']}": d["id"] for d in docs}
        chat_payload = {"document_id": d_map[st.selectbox("Select document to ask about:", list(d_map.keys()), key="chat_doc")]}
    elif chat_src == "Statistical Module" and mods:
        m_map = {m["title"]: m["key"] for m in mods}
        chat_payload = {"module_key": m_map[st.selectbox("Select module to ask about:", list(m_map.keys()), key="chat_mod")]}
    else:
        st.info("Upload a document in the 'Upload Document' tab or switch to Statistical Module.")

    if "chat_history" not in st.session_state:
        st.session_state["chat_history"] = []

    if st.button("Clear Chat History"):
        st.session_state["chat_history"] = []
        st.rerun()

    for msg in st.session_state["chat_history"]:
        with st.chat_message(msg["role"]):
            st.markdown(msg["content"])

    user_q = st.chat_input("Ask any question about the selected document or statistical topic...")
    if user_q and chat_payload:
        st.session_state["chat_history"].append({"role": "user", "content": user_q})
        with st.chat_message("user"):
            st.markdown(user_q)
        with st.chat_message("assistant"):
            with st.spinner("Thinking..."):
                res = requests.post(f"{API_URL}/chat/ask", json={**chat_payload, "question": user_q}, timeout=60)
                if res.status_code == 200:
                    ans_text = res.json()["answer"]
                    st.markdown(ans_text)
                    st.session_state["chat_history"].append({"role": "assistant", "content": ans_text})
                else:
                    st.error(res.json().get("detail", "Chat request failed"))

with tab3:
    st.header("AI Study Notes & Flashcards")
    src = st.radio("Source:", ["Statistical Module", "Uploaded Document"], horizontal=True)
    payload = {}
    if src == "Statistical Module" and mods:
        m_map = {m["title"]: m["key"] for m in mods}
        payload = {"module_key": m_map[st.selectbox("Select module", list(m_map.keys()))]}
    elif src == "Uploaded Document" and docs:
        d_map = {f"#{d['id']} - {d['title']}": d["id"] for d in docs}
        payload = {"document_id": d_map[st.selectbox("Select document", list(d_map.keys()))]}
    if payload and st.button("Generate Summary & Flashcards", type="primary"):
        with st.spinner("Generating study guide..."):
            res = requests.post(f"{API_URL}/modules/study-guide", json=payload, timeout=60)
            if res.status_code == 200:
                st.session_state["sg"] = res.json()
            else:
                st.error(res.json().get("detail", "Failed"))
    if "sg" in st.session_state:
        sg = st.session_state["sg"]
        st.subheader("Executive Summary")
        st.write(sg.get("executive_summary", ""))
        st.subheader("Key Takeaways")
        for pt in sg.get("key_takeaways", []):
            st.markdown(f"- {pt}")
        st.subheader("Flashcards")
        for card in sg.get("flashcards", []):
            with st.expander(f"Term: {card['term']}"):
                st.write(card["definition"])

with tab4:
    st.header("Upload Statistical Document")
    up = st.file_uploader("Upload PDF, DOCX, PPTX, or TXT", type=["pdf", "docx", "pptx", "txt"])
    if up and st.button("Extract & Save Text"):
        res = requests.post(f"{API_URL}/documents/upload", files={"file": (up.name, up.getvalue(), up.type)})
        st.success(f"Saved '{res.json()['title']}'") if res.status_code == 200 else st.error("Upload failed")
    if docs:
        d_map = {f"#{d['id']} - {d['title']}": d["id"] for d in docs}
        doc_id = d_map[st.selectbox("Choose uploaded file", list(d_map.keys()), key="up_doc")]
        c1, c2 = st.columns(2)
        n_q = c1.slider("Questions", 1, 10, 5, key="up_nq")
        diff = c2.selectbox("Difficulty", ["easy", "medium", "hard"], index=1, key="up_diff")
        if st.button("Generate Document Quiz"):
            with st.spinner("Generating..."):
                requests.post(f"{API_URL}/questions/generate", json={"document_id": doc_id, "num_questions": n_q, "difficulty": diff}, timeout=60)
        qs = requests.get(f"{API_URL}/questions/{doc_id}").json()
        for i, q in enumerate(qs, 1):
            st.markdown(f"**Q{i}. {q['question_text']}**")
            ch = st.radio("Answer:", q["options"], key=f"dq_{q['id']}", index=None)
            if ch:
                st.success(f"Correct! {q['explanation']}") if ch == q["correct_answer"] else st.error(f"Incorrect. Answer: {q['correct_answer']}")

with tab5:
    st.header("Learner Progress & Analytics")
    attempts = requests.get(f"{API_URL}/analytics/attempts").json()
    if attempts:
        df = pd.DataFrame(attempts)
        c1, c2, c3 = st.columns(3)
        c1.metric("Quizzes", len(df))
        c2.metric("Avg Accuracy", f"{df['accuracy'].mean():.1f}%")
        c3.metric("Questions Practiced", int(df["total_questions"].sum()))
        fig = px.bar(df.groupby("topic", as_index=False)["accuracy"].mean(), x="topic", y="accuracy", range_y=[0, 100], title="Accuracy by Topic (%)")
        st.plotly_chart(fig, use_container_width=True)
        st.dataframe(df[["topic", "difficulty", "score", "total_questions", "accuracy", "attempted_at"]], use_container_width=True)
    else:
        st.info("No quiz attempts saved yet.")

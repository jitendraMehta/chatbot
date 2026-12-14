from models import llm, embedding
from langgraph.graph import StateGraph, START, END
from typing import TypedDict, Dict, Annotated
from langchain_core.messages import SystemMessage,  HumanMessage, BaseMessage, AIMessageChunk
from langgraph.graph import add_messages
from langgraph.checkpoint.memory import MemorySaver
from langchain_community.document_loaders import Docx2txtLoader
from langchain_community.vectorstores import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langsmith import traceable
import os


PERSIST_DIR = "./chroma_resume_db"
COLLECTION_NAME = "chatbot-store"
RESUME_PATH = "./Jitendra_Mehta_Resume.docx"

#Loader
# loader = Docx2txtLoader(file_path="./Jitendra_Mehta_Resume.docx").load()

#split
def textSplitter(loader):
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size = 1000,
        chunk_overlap = 20
    )
    return text_splitter.split_documents(loader)

def getRetreiver():
    if os.path.exists(PERSIST_DIR) and os.listdir(PERSIST_DIR):
        print("Loading existing Chroma vector index from disk...")
        return Chroma(
            persist_directory=PERSIST_DIR,
            embedding_function=embedding,
            collection_name=COLLECTION_NAME,
        )
    loader = Docx2txtLoader(file_path="./Jitendra_Mehta_Resume.docx").load()
    doc = textSplitter(loader)
    vector_Store = Chroma.from_documents(documents=doc, embedding=embedding, collection_name="chatbot-store")
    return vector_Store.as_retriever(search_kwargs={"k": 2})
    


class messageState(TypedDict):
    messages: Annotated[list[BaseMessage], add_messages]

@traceable(name='create chat')    
def create_chat(state: messageState) -> Dict:
    messages = state['messages']
    latest_question = messages[-1].content
    retrieved_docs = getRetreiver().invoke(latest_question)
    context = "\n\n".join(d.page_content for d in retrieved_docs)
    system_prompt = SystemMessage(
        content=(
            "You are a helpful assistant answering questions based on the provided resume context. "
            "If the answer is not in the context, say you don't know.\n\n"
            f"Resume Context:\n{context}"
        )
    )
    result = llm.invoke([system_prompt] + messages)
    return {'messages': [result]}

checkpointer = MemorySaver()
graph = StateGraph(messageState)

#node
graph.add_node("create_chat", create_chat)

#edges
graph.add_edge(START, 'create_chat')
graph.add_edge('create_chat', END)


chatbot = graph.compile(checkpointer=checkpointer)

def ask_bot(user_message: str, thread_id: str = "1"):
    config = {"configurable": {"thread_id": thread_id}}

    for message_chunk, metadata in chatbot.stream(
        {"messages": [HumanMessage(content=user_message)]},
        config=config,
        stream_mode="messages",
    ):
        if isinstance(message_chunk, AIMessageChunk) and message_chunk.content:
            # Handle both string content and Gemini list-of-dicts content
            if isinstance(message_chunk.content, str):
                yield message_chunk.content
            elif isinstance(message_chunk.content, list):
                for part in message_chunk.content:
                    if isinstance(part, dict) and "text" in part:
                        yield part["text"]
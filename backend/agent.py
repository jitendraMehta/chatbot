from models import llm
from langgraph.graph import StateGraph, START, END
from typing import TypedDict, Dict, Annotated
from langchain_core.messages import SystemMessage, HumanMessage, BaseMessage, AIMessageChunk
from langgraph.graph import add_messages
from langgraph.checkpoint.memory import MemorySaver

class messageState(TypedDict):
    messages: Annotated[list[BaseMessage], add_messages]
    
def create_chat(state: messageState) -> Dict:
    query = state['messages']
    result = llm.invoke(query)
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
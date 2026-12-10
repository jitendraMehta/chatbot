from models import llm
from langgraph.graph import StateGraph, START, END
from typing import TypedDict, Dict, Annotated
from langchain_core.messages import SystemMessage, HumanMessage, BaseMessage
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
    
def ask_bot(user_message: str, thread_id: str = "1") -> str:
    config = {'configurable': {'thread_id': thread_id}}
    response = chatbot.invoke(
        {'messages': [HumanMessage(content=user_message)]}, 
        config=config
    )
    last_msg = response["messages"][-1]
    return last_msg.text if hasattr(last_msg, "text") else str(last_msg.content)